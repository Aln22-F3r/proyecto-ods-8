import { useState, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ofertaService } from "../services/ofertaService";
import { categoriaService } from "../services/categoriaService";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import { showSuccess, showError } from "../utils/alerts";
import {
  ChevronLeft,
  Image as ImageIcon,
  Briefcase,
  Tag,
  MapPin,
  Banknote,
  Clock,
  AlignLeft,
  Save,
} from "lucide-react";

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
          error.response?.data?.message || "No se pudieron cargar los datos.";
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
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      let mensaje = "Error al guardar la oferta.";

      if (erroresValidacion) {
        mensaje = Object.values(erroresValidacion).flat().join(" ");
      } else if (error.response?.data?.message) {
        mensaje = error.response.data.message;
      }

      showError("Error al guardar", mensaje);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <Spinner />
        </div>
      </div>
    );
  }

  if (modoEdicion && error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white max-w-md w-full p-8 rounded-3xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] border-[1.5px] border-slate-300 text-center">
            <h2 className="text-xl font-bold text-slate-800 mb-3">
              No se pudo cargar la oferta
            </h2>
            <p className="text-sm text-red-600 mb-6">{error}</p>
            <Link
              to="/mis-ofertas"
              className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-md shadow-indigo-200"
            >
              Volver a mis ofertas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado */}
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-200">
          <Link
            to="/mis-ofertas"
            title="Volver a mis ofertas"
            className="p-2.5 bg-white rounded-full border border-slate-300 shadow-sm hover:bg-slate-100 hover:border-slate-400 active:scale-90 transition-all duration-150"
          >
            <ChevronLeft className="w-5 h-5 text-slate-700" />
          </Link>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                {modoEdicion ? "Editar Oferta" : "Publicar Nueva Oferta"}
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                {modoEdicion
                  ? "Modifica la información de tu oferta laboral."
                  : "Completa los datos para atraer al mejor talento."}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] border-[1.5px] border-slate-300 space-y-7"
        >
          {/* Zona de Logo */}
          <div className="bg-slate-50 border-[1.5px] border-dashed border-slate-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-slate-100 hover:border-indigo-300 transition-all duration-200 relative">
            {logoFile ? (
              <div className="flex flex-col items-center">
                <ImageIcon className="w-10 h-10 text-indigo-500 mb-2" />
                <p className="text-sm font-bold text-slate-700">
                  Archivo nuevo seleccionado:
                </p>
                <p className="text-xs text-indigo-600 truncate max-w-[200px] mt-1">
                  {logoFile.name}
                </p>
                <button
                  type="button"
                  onClick={handleRemoveLogoFile}
                  className="mt-3 text-xs text-red-600 font-bold hover:underline cursor-pointer active:scale-95 transition-all"
                >
                  Cancelar selección
                </button>
              </div>
            ) : logoActual ? (
              <div className="flex flex-col items-center">
                <img
                  src={logoActual}
                  alt="Logo actual"
                  className="w-20 h-20 object-contain bg-white rounded-xl border border-slate-200 shadow-sm mb-3 p-1"
                />
                <p className="text-sm font-bold text-slate-700">
                  Logo actual de la empresa
                </p>
                <label className="mt-3 cursor-pointer text-sm text-indigo-600 font-bold hover:text-indigo-700 hover:underline transition-colors">
                  Cambiar logo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-3">
                  <ImageIcon className="w-7 h-7" />
                </div>
                <p className="text-sm font-bold text-slate-700">
                  Sube el logotipo de tu empresa
                </p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Formatos permitidos: JPG, PNG (Max. 2MB)
                </p>
                <label className="cursor-pointer bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-100 hover:border-slate-400 active:scale-95 transition-all duration-150 shadow-sm text-sm">
                  Seleccionar imagen
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
              </>
            )}
          </div>

          {/* Título */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Título del puesto *
            </label>
            <div className="relative">
              <Briefcase className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-3 py-3 border-[1.5px] border-slate-300 rounded-xl bg-white hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all duration-150"
                placeholder="Ej. Desarrollador Full Stack Senior"
              />
            </div>
          </div>

          {/* Categoría y Tipo de Empleo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Categoría *
              </label>
              <div className="relative">
                <Tag className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                <select
                  name="categoria_id"
                  value={formData.categoria_id}
                  onChange={handleChange}
                  required
                  disabled={categorias.length === 0}
                  className="w-full pl-10 pr-3 py-3 border-[1.5px] border-slate-300 rounded-xl bg-white hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none appearance-none transition-all duration-150 disabled:bg-slate-100 disabled:cursor-not-allowed"
                >
                  {categorias.length === 0 ? (
                    <option value="">No hay categorías</option>
                  ) : (
                    categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Tipo de empleo *
              </label>
              <div className="relative">
                <Clock className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                <select
                  name="tipo_empleo"
                  value={formData.tipo_empleo}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-3 py-3 border-[1.5px] border-slate-300 rounded-xl bg-white hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none appearance-none transition-all duration-150"
                >
                  <option value="Tiempo completo">Tiempo completo</option>
                  <option value="Medio tiempo">Medio tiempo</option>
                  <option value="Por obra">Por obra</option>
                </select>
              </div>
            </div>
          </div>

          {/* Ubicación y Salario */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Ubicación *
              </label>
              <div className="relative">
                <MapPin className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  name="ubicacion"
                  value={formData.ubicacion}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-3 py-3 border-[1.5px] border-slate-300 rounded-xl bg-white hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all duration-150"
                  placeholder="Ej. Guadalajara, Jalisco (Híbrido)"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Salario (MXN)
              </label>
              <div className="relative">
                <Banknote className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                <input
                  type="number"
                  name="salario"
                  value={formData.salario}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full pl-10 pr-3 py-3 border-[1.5px] border-slate-300 rounded-xl bg-white hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all duration-150"
                  placeholder="Ej. 25000"
                />
              </div>
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Descripción del puesto *
            </label>
            <div className="relative">
              <AlignLeft className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                required
                rows={5}
                className="w-full pl-10 pr-3 py-3 border-[1.5px] border-slate-300 rounded-xl bg-white hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none resize-none transition-all duration-150"
                placeholder="Describe las responsabilidades, requisitos y beneficios..."
              ></textarea>
            </div>
          </div>

          {/* Botones */}
          <div className="flex flex-col-reverse sm:flex-row gap-4 pt-5 border-t border-slate-200">
            <Link
              to="/mis-ofertas"
              className="flex-1 text-center border-[1.5px] border-slate-300 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-100 hover:border-slate-400 active:scale-95 transition-all duration-150"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={saving || categorias.length === 0}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all duration-150 disabled:bg-indigo-400 disabled:shadow-none disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving
                ? "Guardando..."
                : modoEdicion
                  ? "Guardar Cambios"
                  : "Publicar Oferta"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default CrearOferta;
