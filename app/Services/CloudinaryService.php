<?php

namespace App\Services;

use Cloudinary\Configuration\Configuration;
use Cloudinary\Api\Upload\UploadApi;
use Cloudinary\Api\Admin\AdminApi;
use Illuminate\Http\UploadedFile;
use Exception;

class CloudinaryService
{
    public function __construct()
    {
        Configuration::instance([
            'cloud' => [
                'cloud_name' => config('services.cloudinary.cloud_name'),
                'api_key'    => config('services.cloudinary.api_key'),
                'api_secret' => config('services.cloudinary.api_secret'),
            ],
            'url' => ['secure' => true],
        ]);
    }

    public function subirArchivo(
        UploadedFile $file,
        string $carpeta,
        string $tipo = 'image'
    ): array {
        try {
            if (!in_array($tipo, ['image', 'raw'], true)) {
                throw new Exception('Tipo de recurso no válido.');
            }

            $resultado = (new UploadApi())->upload(
                $file->getRealPath(),
                [
                    'folder'          => "proyecto_ods8/{$carpeta}",
                    'resource_type'   => $tipo,
                    'use_filename'    => true,
                    'unique_filename' => true,
                    'filename_override' => $file->getClientOriginalName(),
                ]
            );

            return [
                'url'           => $resultado['secure_url'],
                'public_id'     => $resultado['public_id'],
                'resource_type' => $resultado['resource_type'],
            ];
        } catch (Exception $e) {
            report($e);
            throw new Exception('Error al subir el archivo a Cloudinary.');
        }
    }

    // Elimina un archivo de Cloudinary mediante su public_id. //
    public function borrarArchivo(
        string $publicId,
        string $tipo = 'image'
    ): bool {
        try {
            if (!in_array($tipo, ['image', 'raw'], true)) {
                throw new Exception('Tipo de recurso no válido.');
            }

            $resultado = (new UploadApi())->destroy(
                $publicId,
                ['resource_type' => $tipo]
            );

            return ($resultado['result'] ?? null) === 'ok';
        } catch (Exception $e) {
            report($e);
            throw new Exception('Error al eliminar el archivo de Cloudinary.');
        }
    }
}
