import { useState, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ofertaService } from "../services/ofertaService";
import { categoriaService } from "../services/categoriaService";
import Spinner from "../components/Spinner";
import { showSuccess, showError } from "../utils/alerts";

const CrearOferta = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const modoEdicion = Boolean(id);

  const [categorias, setCategorias] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    categoria_id: "",
    titulo: "",
    descripcion: "",
    ubicacion: "",
    salario: "",
    tipo_empleo: "Tiempo completo",
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoActual, setLogoActual] = useState(null);

  // Cargar categorías y datos de la oferta si estamos editando //
  useEffect(() => {
    const cargarDatos = async () => {
      setLoading(true);
      setError("");

      try {
        const categoriasData = await categoriaService.getCategorias();

        setCategorias(categoriasData);

        if (modoEdicion) {
          const oferta = await ofertaService.getOfertaById(id);

          setFormData({
            categoria_id: oferta.categoria_id || "",
            titulo: oferta.titulo || "",
            descripcion: oferta.descripcion || "",
            ubicacion: oferta.ubicacion || "",
            salario: oferta.salario ?? "",
            tipo_empleo: oferta.tipo_empleo || "Tiempo completo",
          });

          setLogoActual(oferta.logo || null);
        } else if (categoriasData.length > 0) {
          setFormData((prev) => ({
            ...prev,
            categoria_id: categoriasData[0].id,
          }));
        }
      } catch (error) {
        console.error("Error al cargar el formulario", error);

        const mensaje =
          error.response?.data?.message ||
          "No se pudieron cargar los datos de la oferta.";

        setError(mensaje);
        showError("Error al cargar el formulario", mensaje);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [id, modoEdicion]);

  // Actualizar campos del formulario //
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Seleccionar un nuevo logo //
  const handleLogoChange = (e) => {
    setLogoFile(e.target.files[0] || null);
  };

  // Quitar el archivo nuevo seleccionado //
  const handleRemoveLogoFile = () => {
    setLogoFile(null);
  };

  // Guardar oferta //
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving || loading) return;

    setSaving(true);
    setError("");

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });

    if (logoFile) {
      data.append("logo", logoFile);
    }

    try {
      if (modoEdicion) {
        await ofertaService.actualizarOferta(id, data);
      } else {
        await ofertaService.crearOferta(data);
      }

      await showSuccess(
        modoEdicion ? "Oferta actualizada" : "Oferta publicada",
        modoEdicion
          ? "Los cambios se guardaron correctamente."
          : "Tu oferta de empleo se publicó correctamente.",
      );

      navigate("/mis-ofertas");
    } catch (error) {
      console.error("Error al guardar la oferta", error);

      const erroresValidacion = error.response?.data?.errors;

      let mensaje;

      if (erroresValidacion) {
        mensaje = Object.values(erroresValidacion).flat().join(" ");
      } else {
        mensaje =
          error.response?.data?.message ||
          `Error al ${modoEdicion ? "actualizar" : "crear"} la oferta.`;
      }

      showError(
        `Error al ${modoEdicion ? "actualizar" : "crear"} la oferta`,
        mensaje,
      );
    } finally {
      setSaving(false);
    }
  };

  // Pantalla de carga //
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <Spinner />
      </div>
    );
  }

  // Si falla la carga de una oferta, no permitir editar un formulario vacío //
  if (modoEdicion && error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="bg-white max-w-md w-full p-8 rounded-xl shadow-sm border border-gray-200 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-3">
            No se pudo cargar la oferta
          </h2>

          <p className="text-sm text-red-600 mb-6">{error}</p>

          <Link
            to="/mis-ofertas"
            className="inline-block bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Volver a mis ofertas
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Encabezado */}
        <div className="flex justify-between items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {modoEdicion
                ? "Editar oferta de empleo"
                : "Publicar nueva oferta"}
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              {modoEdicion
                ? "Modifica la información de tu oferta laboral."
                : "Completa los datos para publicar una oportunidad laboral."}
            </p>
          </div>

          <Link
            to="/mis-ofertas"
            className="text-blue-600 hover:underline text-sm whitespace-nowrap"
          >
            ← Cancelar
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-200 space-y-5"
        >
          {/* Logotipo */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Logotipo de la empresa
            </label>

            {logoFile ? (
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm text-green-700 break-all">
                  Nuevo archivo: {logoFile.name}
                </p>

                <button
                  type="button"
                  onClick={handleRemoveLogoFile}
                  className="text-sm text-red-600 hover:text-red-800 font-medium whitespace-nowrap"
                >
                  Quitar
                </button>
              </div>
            ) : logoActual ? (
              <div className="mb-3 flex items-center gap-3">
                <img
                  src={logoActual}
                  alt="Logo actual de la empresa"
                  className="w-16 h-16 object-contain rounded-lg border border-gray-200 bg-white p-1"
                />

                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Logo actual
                  </p>

                  <p className="text-xs text-gray-500">
                    Se conservará si no seleccionas otro.
                  </p>
                </div>
              </div>
            ) : null}

            <label className="block w-full cursor-pointer bg-gray-50 border border-gray-300 text-gray-700 text-center py-3 px-3 rounded-lg hover:bg-gray-100 transition font-medium text-sm">
              {logoFile ? "Cambiar archivo seleccionado" : "Seleccionar imagen"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleLogoChange}
                className="hidden"
              />
            </label>

            <p className="text-xs text-gray-400 mt-2">
              Formatos permitidos: JPG, PNG y WEBP. Tamaño máximo: 2 MB.
            </p>
          </div>

          {/* Título */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Título del puesto *
            </label>

            <input
              type="text"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={150}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ej. Desarrollador web"
            />
          </div>

          {/* Categoría */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Categoría *
            </label>

            <select
              name="categoria_id"
              value={formData.categoria_id}
              onChange={handleChange}
              required
              disabled={categorias.length === 0}
              className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              {categorias.length === 0 ? (
                <option value="">No hay categorías disponibles</option>
              ) : (
                categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Ubicación y salario */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Ubicación *
              </label>

              <input
                type="text"
                name="ubicacion"
                value={formData.ubicacion}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={150}
                className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ej. Guadalajara, Jalisco"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Salario (MXN)
              </label>

              <input
                type="number"
                name="salario"
                value={formData.salario}
                onChange={handleChange}
                min="0"
                max="99999999.99"
                step="0.01"
                className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ej. 15000"
              />
            </div>
          </div>

          {/* Tipo de empleo */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tipo de empleo *
            </label>

            <select
              name="tipo_empleo"
              value={formData.tipo_empleo}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Tiempo completo">Tiempo completo</option>
              <option value="Medio tiempo">Medio tiempo</option>
              <option value="Por obra">Por obra</option>
            </select>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Descripción del puesto *
            </label>

            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              required
              minLength={10}
              rows={6}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="Describe las responsabilidades, requisitos y características del puesto..."
            />
          </div>

          {/* Botones */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-3">
            <Link
              to="/mis-ofertas"
              className="flex-1 text-center border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={saving || categorias.length === 0}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {saving
                ? "Guardando..."
                : modoEdicion
                  ? "Guardar cambios"
                  : "Publicar oferta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CrearOferta;
