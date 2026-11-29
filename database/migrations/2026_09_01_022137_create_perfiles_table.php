<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perfiles', function (Blueprint $table) {
            $table->id();

            // FK 1:1 con usuarios; ON DELETE CASCADE borra el perfil al borrar al usuario //
            $table->foreignId('usuario_id')
                ->unique()
                ->constrained('usuarios')
                ->cascadeOnDelete();

            $table->string('nombre', 100);
            $table->string('apellido', 100)->nullable();
            $table->string('telefono', 20)->nullable();

            $table->string('profesion_oficio', 100)->nullable();
            $table->text('descripcion')->nullable();
            $table->unsignedInteger('experiencia')->nullable();
            $table->text('habilidades')->nullable();
            $table->string('ciudad', 100)->nullable();

            // Currículum //
            $table->string('cv', 255)->nullable();
            $table->string('cv_public_id', 255)->nullable();

            // Fotografía //
            $table->string('foto', 255)->nullable();
            $table->string('foto_public_id', 255)->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('perfiles');
    }
};
