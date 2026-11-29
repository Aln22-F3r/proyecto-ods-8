<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Perfil extends Model
{
    // Sin SoftDeletes: vive y muere con el usuario (cascade) //

    protected $table = 'perfiles';

    protected $fillable = [
        'usuario_id',
        'nombre',
        'apellido',
        'telefono',
        'profesion_oficio',
        'descripcion',
        'experiencia',
        'habilidades',
        'ciudad',
        'cv',
        'cv_public_id',
        'foto',
        'foto_public_id',
    ];

    protected $casts = [
        'experiencia' => 'integer',
    ];

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class);
    }
}
