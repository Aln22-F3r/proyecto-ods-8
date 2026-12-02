<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\ListaDeseo;
use App\Models\Log;
use App\Models\Notificacion;
use App\Models\OfertaEmpleo;
use App\Models\Pago;
use App\Models\Perfil;
use App\Models\Postulacion;
use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    // Contraseña común para todos los usuarios de prueba //
    private const PASSWORD = 'password123';

    public function run(): void
    {
        $this->command->info('Sembrando datos de prueba...');

        // ==================== ROLES (inamovibles, solo 3) ==================== //

        $rolCandidato = Rol::updateOrCreate(
            ['nombre' => 'Candidato'],
            ['descripcion' => 'Usuario que busca empleo y se postula a ofertas.']
        );

        $rolEmpresa = Rol::updateOrCreate(
            ['nombre' => 'Empresa'],
            ['descripcion' => 'Usuario que publica ofertas y gestiona postulaciones.']
        );

        $rolAdmin = Rol::updateOrCreate(
            ['nombre' => 'Administrador'],
            ['descripcion' => 'Usuario con permisos administrativos por nivel.']
        );

        // ==================== 5 ADMINISTRADORES ==================== //

        // [correo, nivel, nombre, apellido, telefono, ciudad]
        $admins = [
            ['admin@ejemplo.com',  3, 'Administrador', 'del Sistema', '5555555555', 'Ciudad de México'],
            ['admin2@ejemplo.com', 3, 'Laura',         'Mendoza',     '5550000002', 'Monterrey'],
            ['admin3@ejemplo.com', 2, 'Ricardo',       'Salas',       '5550000003', 'Guadalajara'],
            ['admin4@ejemplo.com', 2, 'Patricia',      'Núñez',       '5550000004', 'Puebla'],
            ['admin5@ejemplo.com', 1, 'Héctor',        'Ibarra',      '5550000005', 'Querétaro'],
        ];

        foreach ($admins as [$correo, $nivel, $nombre, $apellido, $telefono, $ciudad]) {
            $admin = $this->crearUsuario($correo, $rolAdmin->id, $nivel);

            Perfil::updateOrCreate(
                ['usuario_id' => $admin->id],
                compact('nombre', 'apellido', 'telefono', 'ciudad')
            );
        }

        // ==================== 5 CATEGORÍAS ==================== //

        $datosCategorias = [
            ['Tecnología',  'Ofertas de desarrollo, sistemas e IT.'],
            ['Marketing',   'Publicidad, redes sociales y estrategia digital.'],
            ['Finanzas',    'Contabilidad, auditoría y análisis financiero.'],
            ['Salud',       'Enfermería, medicina y atención al paciente.'],
            ['Diseño',      'Diseño gráfico, UX/UI y multimedia.'],
        ];

        $categorias = [];
        foreach ($datosCategorias as [$nombre, $descripcion]) {
            $categorias[] = Categoria::updateOrCreate(
                ['nombre' => $nombre],
                ['descripcion' => $descripcion]
            );
        }

        // ==================== 5 EMPRESAS ==================== //

        // [correo, nombre, giro, descripcion, años, habilidades, telefono, ciudad]
        $datosEmpresas = [
            ['empresa@ejemplo.com',  'TechCorp S.A. de C.V.', 'Desarrollo de software', 'Empresa líder en soluciones tecnológicas.', 10, 'Desarrollo web, móvil y cloud.', '5551234567', 'Guadalajara'],
            ['empresa2@ejemplo.com', 'Impulso Digital',       'Agencia de marketing',   'Agencia enfocada en crecimiento de marcas.', 6, 'SEO, pauta digital y redes sociales.', '5551234502', 'Ciudad de México'],
            ['empresa3@ejemplo.com', 'Grupo Contable Norte',  'Servicios financieros',  'Despacho de contabilidad y auditoría.', 15, 'Contabilidad, impuestos y auditoría.', '5551234503', 'Monterrey'],
            ['empresa4@ejemplo.com', 'Clínica Vida Plena',    'Servicios de salud',     'Clínica privada de atención integral.', 12, 'Consulta, enfermería y urgencias.', '5551234504', 'Puebla'],
            ['empresa5@ejemplo.com', 'Estudio Pixel',         'Estudio de diseño',      'Estudio creativo de productos digitales.', 4, 'Branding, UX/UI y animación.', '5551234505', 'Querétaro'],
        ];

        $empresas = [];
        foreach ($datosEmpresas as [$correo, $nombre, $giro, $descripcion, $experiencia, $habilidades, $telefono, $ciudad]) {
            $empresa = $this->crearUsuario($correo, $rolEmpresa->id);

            Perfil::updateOrCreate(
                ['usuario_id' => $empresa->id],
                [
                    'nombre'           => $nombre,
                    'apellido'         => null,
                    'telefono'         => $telefono,
                    'profesion_oficio' => $giro,
                    'descripcion'      => $descripcion,
                    'experiencia'      => $experiencia,
                    'habilidades'      => $habilidades,
                    'ciudad'           => $ciudad,
                ]
            );

            $empresas[] = $empresa;
        }

        // ==================== 5 CANDIDATOS ==================== //

        // [correo, nombre, apellido, profesion, años, habilidades, telefono, ciudad]
        $datosCandidatos = [
            ['candidato@ejemplo.com',  'Juan',   'Pérez',     'Desarrollador Full Stack',       5, 'PHP, Laravel, JavaScript, Vue, MySQL.', '5559876543', 'Ciudad de México'],
            ['candidato2@ejemplo.com', 'María',  'López',     'Especialista en Marketing',      3, 'SEO, Google Ads, Meta Ads.',            '5559876502', 'Ciudad de México'],
            ['candidato3@ejemplo.com', 'Carlos', 'Ramírez',   'Contador Público',               7, 'Excel, impuestos, auditoría.',          '5559876503', 'Monterrey'],
            ['candidato4@ejemplo.com', 'Ana',    'Torres',    'Licenciada en Enfermería',       4, 'Cuidados intensivos, triage.',          '5559876504', 'Puebla'],
            ['candidato5@ejemplo.com', 'Sofía',  'Hernández', 'Diseñadora UX/UI',               2, 'Figma, prototipado, Illustrator.',      '5559876505', 'Querétaro'],
        ];

        $candidatos = [];
        $perfiles = [];
        foreach ($datosCandidatos as $i => [$correo, $nombre, $apellido, $profesion, $experiencia, $habilidades, $telefono, $ciudad]) {
            $candidato = $this->crearUsuario($correo, $rolCandidato->id);

            $perfiles[] = Perfil::updateOrCreate(
                ['usuario_id' => $candidato->id],
                [
                    'nombre'           => $nombre,
                    'apellido'         => $apellido,
                    'telefono'         => $telefono,
                    'profesion_oficio' => $profesion,
                    'descripcion'      => "{$profesion} con {$experiencia} años de experiencia.",
                    'experiencia'      => $experiencia,
                    'habilidades'      => $habilidades,
                    'ciudad'           => $ciudad,
                    'cv'               => '/storage/cv/demo_cv_' . ($i + 1) . '.pdf',
                    'cv_public_id'     => null,
                    'foto'             => null,
                    'foto_public_id'   => null,
                ]
            );

            $candidatos[] = $candidato;
        }

        // ==================== 5 OFERTAS (una por empresa) ==================== //

        // [titulo, descripcion, ubicacion, salario]
        $datosOfertas = [
            ['Desarrollador Laravel Senior', 'Experiencia en Laravel, Vue y APIs REST.',        'Guadalajara, Jalisco (Híbrido)', 35000.00],
            ['Community Manager',            'Gestión de redes sociales y campañas digitales.', 'Ciudad de México (Remoto)',      18000.00],
            ['Contador General',             'Cierres contables, impuestos y reportes.',        'Monterrey, Nuevo León',          25000.00],
            ['Enfermera/o de Urgencias',     'Atención de pacientes y triage.',                 'Puebla, Puebla',                 16000.00],
            ['Diseñador UX/UI',              'Diseño de interfaces y prototipos en Figma.',     'Querétaro (Híbrido)',            22000.00],
        ];

        $ofertas = [];
        foreach ($datosOfertas as $i => [$titulo, $descripcion, $ubicacion, $salario]) {
            $ofertas[] = OfertaEmpleo::updateOrCreate(
                ['usuario_id' => $empresas[$i]->id, 'titulo' => $titulo],
                [
                    'categoria_id'      => $categorias[$i]->id,
                    'descripcion'       => $descripcion,
                    'ubicacion'         => $ubicacion,
                    'salario'           => $salario,
                    'tipo_empleo'       => 'Tiempo completo',
                    'fecha_publicacion' => now()->subDays(10 - $i),
                    'estado'            => 'Abierta',
                    'logo'              => null,
                    'logo_public_id'    => null,
                    'destacada'         => false,
                    'destacada_hasta'   => null,
                ]
            );
        }

        // ===== 5 POSTULACIONES, DESEOS, NOTIFICACIONES Y LOGS ===== //

        foreach ($candidatos as $i => $candidato) {
            $oferta = $ofertas[$i];
            $nombreCompleto = "{$perfiles[$i]->nombre} {$perfiles[$i]->apellido}";

            $postulacion = Postulacion::updateOrCreate(
                ['usuario_id' => $candidato->id, 'oferta_empleo_id' => $oferta->id],
                [
                    'cv'                => $perfiles[$i]->cv,
                    'fecha_postulacion' => now()->subDays(5 - $i),
                    'estado'            => 'Pendiente',
                    'comentario'        => 'Me interesa mucho esta oportunidad. Adjunto mi CV.',
                ]
            );

            // Guarda como deseada otra oferta distinta a la que ya se postuló //
            ListaDeseo::updateOrCreate(
                ['usuario_id' => $candidato->id, 'oferta_empleo_id' => $ofertas[($i + 1) % 5]->id],
                ['fecha_agregado' => now()]
            );

            Notificacion::updateOrCreate(
                [
                    'usuario_id' => $oferta->usuario_id,
                    'tipo'       => 'postulacion_nueva',
                    'titulo'     => 'Nueva postulación recibida',
                ],
                [
                    'mensaje' => "{$nombreCompleto} se ha postulado a tu oferta «{$oferta->titulo}».",
                    'leida'   => false,
                    'fecha'   => $postulacion->fecha_postulacion,
                ]
            );

            Log::updateOrCreate(
                ['accion' => 'crear-postulacion', 'registro_id' => $postulacion->id],
                [
                    'usuario_id'     => $candidato->id,
                    'descripcion'    => "Se postuló a la oferta «{$oferta->titulo}».",
                    'tabla_afectada' => 'postulaciones',
                    'fecha'          => $postulacion->fecha_postulacion,
                ]
            );
        }

        // ============ 5 PAGOS (destacar oferta, uno por empresa) ============ //

        // Solo los pagos aprobados dejan la oferta destacada //
        $estadosPago = [
            Pago::ESTADO_APROBADO,
            Pago::ESTADO_APROBADO,
            Pago::ESTADO_PENDIENTE,
            Pago::ESTADO_RECHAZADO,
            Pago::ESTADO_CANCELADO,
        ];

        foreach ($estadosPago as $i => $estado) {
            $oferta = $ofertas[$i];
            $aprobado = $estado === Pago::ESTADO_APROBADO;
            $dias = (int) config('services.destacado.dias', 30);

            Pago::updateOrCreate(
                ['referencia_externa' => 'pi_demo_' . ($i + 1)],
                [
                    'usuario_id'       => $oferta->usuario_id,
                    'oferta_empleo_id' => $oferta->id,
                    'monto'            => config('services.destacado.precio', 99.00),
                    'moneda'           => 'MXN',
                    'concepto'         => "Destacar oferta «{$oferta->titulo}» por {$dias} días",
                    'metodo_pago'      => 'tarjeta',
                    'estado'           => $estado,
                    'metadata'         => null,
                    'fecha_pago'       => $aprobado ? now() : null,
                ]
            );

            if ($aprobado) {
                $oferta->update([
                    'destacada'       => true,
                    'destacada_hasta' => now()->addDays($dias),
                ]);
            }
        }

        // ==================== RESUMEN ==================== //

        $this->command->newLine();
        $this->command->info('Datos de prueba listos. Contraseña de todos: ' . self::PASSWORD);
        $this->command->info('  Admins:     admin@ejemplo.com, admin2 ... admin5');
        $this->command->info('  Empresas:   empresa@ejemplo.com, empresa2 ... empresa5');
        $this->command->info('  Candidatos: candidato@ejemplo.com, candidato2 ... candidato5');
    }

    private function crearUsuario(string $correo, int|string $rolId, ?int $nivel = null): Usuario
    {
        return Usuario::updateOrCreate(
            ['correo' => $correo],
            [
                'rol_id'         => $rolId,
                'password'       => Hash::make(self::PASSWORD),
                'nivel'          => $nivel,
                'estado'         => true,
                'fecha_registro' => now(),
            ]
        );
    }
}
