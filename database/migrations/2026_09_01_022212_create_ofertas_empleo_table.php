<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ofertas_empleo', function (Blueprint $table) {
            $table->id();

            $table->foreignId('usuario_id')
                ->nullable()
                ->constrained('usuarios')
                ->nullOnDelete();

            $table->foreignId('categoria_id')
                ->constrained('categorias');

            $table->string('titulo', 150);
            $table->text('descripcion');
            $table->string('ubicacion', 150);
            $table->decimal('salario', 10, 2)->nullable();
            $table->string('tipo_empleo', 50);
            $table->dateTime('fecha_publicacion');
            $table->string('estado', 30);

            // Destacado de la oferta //
            $table->boolean('destacada')
                ->default(false);

            $table->dateTime('destacada_hasta')
                ->nullable();

            $table->index('destacada');

            // Logotipo //
            $table->string('logo', 255)->nullable();
            $table->string('logo_public_id', 255)->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ofertas_empleo');
    }
};
