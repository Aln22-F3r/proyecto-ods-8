<?php

namespace App\Http\Controllers;

use App\Models\Perfil;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use App\Services\CloudinaryService;
use Throwable;

class PerfilController extends Controller
{
    private const ROL_ADMIN = 'Administrador';        // nombre exacto del rol admin //
    private const ZONA      = 'America/Mexico_City';  // zona horaria para fechas //

    // ================== ENDPOINTS DEL DUEÑO ================== //

    // GET /perfil: devuelve el perfil del usuario autenticado (cualquier rol) //
    public function miPerfil(Request $request): JsonResponse
    {
        $perfil = Perfil::with(['usuario.rol:id,nombre'])
            ->where('usuario_id', $request->user()->id)
            ->first();

        if (!$perfil) {
            return response()->json(['message' => 'No tienes un perfil registrado.'], 404);
        }

        return response()->json(['data' => $this->formatearPerfil($perfil)]);
    }

    // PUT /perfil: actualiza el perfil del usuario autenticado //
    public function actualizarMiPerfil(Request $request): JsonResponse
    {
        $perfil = Perfil::with(['usuario.rol:id,nombre'])
            ->where('usuario_id', $request->user()->id)
            ->first();

        if (!$perfil) {
            return response()->json(['message' => 'No tienes un perfil registrado.'], 404);
        }

        return $this->procesarActualizacion($request, $perfil);
    }

    // ================== ADMIN: LECTURA ================== //

    // GET /admin/perfiles: lista perfiles de usuarios activos //
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('consultar');   // nivel 1, 2 o 3 //

        // whereHas('usuario') oculta perfiles cuyos usuarios fueron soft-deleted //
        $query = Perfil::with(['usuario.rol:id,nombre'])->whereHas('usuario');

        // Nivel <3 no ve perfiles de admins //
        if ($request->user()->nivel < 3) {
            $query->whereHas('usuario.rol', fn($q) => $q->where('nombre', '!=', self::ROL_ADMIN));
        }

        return response()->json(['data' => $query->paginate(15)]);
    }

    // GET /admin/perfiles/eliminados: perfiles cuyos usuarios están soft-deleted (solo nivel 3) //
    public function eliminados(Request $request): JsonResponse
    {
        Gate::authorize('eliminar');   // solo nivel 3 //

        $query = Perfil::with([
            // withTrashed para poder ver los datos del usuario borrado //
            'usuario' => fn($q) => $q->withTrashed()->select('id', 'correo', 'rol_id', 'estado', 'deleted_at'),
            'usuario.rol:id,nombre',
        ])
            ->whereHas('usuario', fn($q) => $q->onlyTrashed());   // solo perfiles de usuarios borrados //

        return response()->json(['data' => $query->paginate(15)]);
    }

    // GET /admin/perfiles/{id}: detalle de un perfil activo //
    public function show(Request $request, $id): JsonResponse
    {
        $actor = $request->user();

        $perfil = Perfil::with(['usuario.rol:id,nombre'])->find($id);

        if (!$perfil) {
            return response()->json(['message' => 'El perfil solicitado no existe o su usuario está eliminado.'], 404);
        }

        if (!$this->puedeVer($actor, $perfil)) {
            return response()->json(['message' => 'No tienes permiso para consultar este perfil.'], 403);
        }

        return response()->json(['data' => $this->formatearPerfil($perfil)]);
    }

    // ================== ADMIN: ESCRITURA ================== //

    // PUT /admin/perfiles/{id}: editar perfil de otro usuario con reglas por nivel //
    public function update(Request $request, $id): JsonResponse
    {
        $perfil = Perfil::with(['usuario.rol:id,nombre'])->find($id);

        if (!$perfil) {
            return response()->json(['message' => 'El perfil solicitado no existe o su usuario está eliminado.'], 404);
        }

        return $this->procesarActualizacion($request, $perfil);
    }

    // ================== LÓGICA COMPARTIDA ================== //

    // Actualización compartida entre 'update' y 'actualizarMiPerfil' //

    private function procesarActualizacion(Request $request, Perfil $perfil): JsonResponse
    {
        $actor = $request->user();

        if (!$this->puedeEditar($actor, $perfil)) {
            return response()->json([
                'message' => 'No tienes permiso para modificar este perfil.'
            ], 403);
        }

        $datos = $this->validar($request);

        // Solo campos de texto; cv y foto se manejan aparte //
        $perfil->fill(collect($datos)->except(['cv', 'foto'])->all());

        $archivoNuevo = $request->hasFile('cv') || $request->hasFile('foto');

        // Sin cambios de texto ni archivos → no hacer UPDATE //
        if (!$perfil->isDirty() && !$archivoNuevo) {
            return response()->json([
                'message' => 'No se realizaron cambios en el perfil.',
                'data'    => $this->formatearPerfil(
                    $perfil->fresh(['usuario.rol:id,nombre'])
                ),
            ]);
        }

        $cloudinary = app(CloudinaryService::class);

        // Identificadores de los archivos nuevos para rollback //
        $archivosNuevos = [];

        // Identificadores anteriores para eliminar después del UPDATE //
        $archivosAnteriores = [];

        try {
            // ==================== CV ==================== //

            if ($request->hasFile('cv')) {
                // Conservar identificador anterior //
                if ($perfil->cv_public_id) {
                    $archivosAnteriores[] = [
                        'public_id' => $perfil->cv_public_id,
                        'tipo'      => 'raw',
                    ];
                }

                // Subir nuevo CV //
                $archivo = $cloudinary->subirArchivo(
                    $request->file('cv'),
                    'cv',
                    'raw'
                );

                $archivosNuevos[] = [
                    'public_id' => $archivo['public_id'],
                    'tipo'      => 'raw',
                ];

                $perfil->cv = $archivo['url'];
                $perfil->cv_public_id = $archivo['public_id'];
            }

            // ==================== FOTO ==================== //

            if ($request->hasFile('foto')) {
                // Conservar identificador anterior //
                if ($perfil->foto_public_id) {
                    $archivosAnteriores[] = [
                        'public_id' => $perfil->foto_public_id,
                        'tipo'      => 'image',
                    ];
                }

                // Subir nueva fotografía //
                $archivo = $cloudinary->subirArchivo(
                    $request->file('foto'),
                    'fotos',
                    'image'
                );

                $archivosNuevos[] = [
                    'public_id' => $archivo['public_id'],
                    'tipo'      => 'image',
                ];

                $perfil->foto = $archivo['url'];
                $perfil->foto_public_id = $archivo['public_id'];
            }

            // Guardar cambios en la base de datos //
            $perfil->save();
        } catch (Throwable $e) {
            report($e);

            // Si falla la actualización, eliminar los archivos nuevos //
            foreach ($archivosNuevos as $archivo) {
                $this->eliminarDeCloudinary(
                    $cloudinary,
                    $archivo['public_id'],
                    $archivo['tipo']
                );
            }

            return response()->json([
                'message' => 'No se pudo actualizar el perfil. Intenta de nuevo.',
            ], 500);
        }

        // ==================== LIMPIEZA DE ARCHIVOS ANTERIORES ==================== //

        // Solo se eliminan después de guardar correctamente el nuevo perfil //
        foreach ($archivosAnteriores as $archivo) {
            $this->eliminarDeCloudinary(
                $cloudinary,
                $archivo['public_id'],
                $archivo['tipo']
            );
        }

        return response()->json([
            'message' => 'Perfil actualizado correctamente.',
            'data'    => $this->formatearPerfil(
                $perfil->fresh(['usuario.rol:id,nombre'])
            ),
        ]);
    }


    // ================== AUTORIZACIÓN ================== //

    // Reglas de quién puede VER un perfil (dueño o admin con nivel) //
    private function puedeVer(Usuario $actor, Perfil $perfil): bool
    {
        if ($actor->id === $perfil->usuario_id) {
            return true;   // dueño siempre ve el suyo //
        }

        if ($actor->rol?->nombre !== self::ROL_ADMIN) {
            return false;  // no admin no ve perfiles ajenos //
        }

        if ($actor->nivel >= 3) {
            return true;   // nivel 3 ve todo //
        }

        // Nivel 1 y 2 no ven perfiles de admins //
        return $perfil->usuario?->rol?->nombre !== self::ROL_ADMIN;
    }

    // Reglas de quién puede EDITAR un perfil (dueño o admin con nivel) //
    private function puedeEditar(Usuario $actor, Perfil $perfil): bool
    {
        if ($actor->id === $perfil->usuario_id) {
            return true;
        }

        if ($actor->rol?->nombre !== self::ROL_ADMIN) {
            return false;
        }

        if ($actor->nivel < 2) {
            return false;  // nivel 1 no edita //
        }

        // Nivel 2 no edita perfiles de admins //
        $targetEsAdmin = $perfil->usuario?->rol?->nombre === self::ROL_ADMIN;

        return !($targetEsAdmin && $actor->nivel < 3);
    }

    // ================== HELPERS ================== //

    // Estructura uniforme de respuesta para un perfil //
    private function formatearPerfil(Perfil $perfil): array
    {
        return [
            'id'                => $perfil->id,
            'usuario_id'        => $perfil->usuario_id,
            'correo'            => $perfil->usuario?->correo,
            'rol'               => $perfil->usuario?->rol?->nombre,
            'usuario_eliminado' => (bool) $perfil->usuario?->trashed(),  // flag útil en admin //
            'nombre'            => $perfil->nombre,
            'apellido'          => $perfil->apellido,
            'telefono'          => $perfil->telefono,
            'profesion_oficio'  => $perfil->profesion_oficio,
            'descripcion'       => $perfil->descripcion,
            'experiencia'       => $perfil->experiencia,
            'habilidades'       => $perfil->habilidades,
            'ciudad'            => $perfil->ciudad,
            'cv'                => $this->urlSiExiste($perfil->cv),
            'foto'              => $this->urlSiExiste($perfil->foto),
            'creado'            => $perfil->created_at?->timezone(self::ZONA)->format('d/m/Y H:i'),
            'actualizado'       => $perfil->updated_at?->timezone(self::ZONA)->format('d/m/Y H:i'),
        ];
    }

    // /storage/cv/x.pdf → cv/x.pdf //
    private function relativa(?string $ruta): ?string
    {
        return $ruta ? Str::after($ruta, '/storage/') : null;
    }


    // Elimina un recurso de Cloudinary sin interrumpir la actualización si ocurre un error durante la limpieza. //
    private function eliminarDeCloudinary(
        CloudinaryService $cloudinary,
        ?string $publicId,
        string $tipo
    ): void {
        if (!$publicId) {
            return;
        }

        try {
            $cloudinary->borrarArchivo($publicId, $tipo);
        } catch (Throwable $e) {
            report($e);
        }
    }


    // Devuelve URL pública si el archivo existe en disco o es una URL de Cloudinary //
    private function urlSiExiste(?string $ruta): ?string
    {
        if (!$ruta) return null;

        // Si ya es una URL de la nube (Cloudinary), la devolvemos tal cual //
        if (str_starts_with($ruta, 'http')) {
            return $ruta;
        }

        $relativa = $this->relativa($ruta);

        return ($relativa && Storage::disk('public')->exists($relativa))
            ? Storage::url($relativa)
            : null;
    }

    // Borra un archivo del disco 'public' si existe //
    private function borrarArchivo(?string $ruta): void
    {
        $relativa = $this->relativa($ruta);

        if ($relativa) {
            Storage::disk('public')->delete($relativa);
        }
    }

    // Validación de actualización: todos 'sometimes' porque PUT/PATCH permiten parciales //
    private function validar(Request $request): array
    {
        return $request->validate([
            'nombre'           => ['sometimes', 'required', 'string', 'min:2', 'max:100'],
            'apellido'         => ['sometimes', 'nullable', 'string', 'min:2', 'max:100'],
            'telefono' => ['sometimes', 'nullable', 'string', 'regex:/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/'],
            'profesion_oficio' => ['sometimes', 'nullable', 'string', 'min:3', 'max:100'],
            'descripcion'      => ['sometimes', 'nullable', 'string', 'min:10'],
            'experiencia'      => ['sometimes', 'nullable', 'integer', 'min:0', 'max:60'],
            'habilidades'      => ['sometimes', 'nullable', 'string', 'min:3'],
            'ciudad'           => ['sometimes', 'nullable', 'string', 'min:2', 'max:100'],
            'cv'               => ['sometimes', 'nullable', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
            'foto'             => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'required'        => 'El campo :attribute es obligatorio.',
            'string'          => 'El campo :attribute debe ser texto.',
            'min'             => 'El campo :attribute debe tener al menos :min caracteres.',
            'max'             => 'El campo :attribute no puede tener más de :max caracteres.',
            'integer'         => 'La experiencia debe ser un número entero.',
            'experiencia.min' => 'La experiencia no puede ser negativa.',
            'experiencia.max' => 'La experiencia no puede ser mayor a :max años.',
            'file'            => 'El campo :attribute debe ser un archivo.',
            'image'           => 'La foto debe ser una imagen.',
            'cv.mimes'        => 'El CV debe ser un archivo PDF o Word (pdf, doc, docx).',
            'cv.max'          => 'El CV no puede pesar más de 5 MB.',
            'foto.mimes'      => 'La foto debe ser de tipo jpg, jpeg, png o webp.',
            'foto.max'        => 'La foto no puede pesar más de 2 MB.',
            'digits_between'  => 'El teléfono debe tener entre :min y :max dígitos.',
        ], [
            'nombre'           => 'nombre',
            'apellido'         => 'apellido',
            'telefono'         => 'teléfono',
            'profesion_oficio' => 'profesión u oficio',
            'descripcion'      => 'descripción',
            'experiencia'      => 'experiencia',
            'ciudad'           => 'ciudad',
            'cv'               => 'CV',
            'foto'             => 'foto',
        ]);
    }
}
