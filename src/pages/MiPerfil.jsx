import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { perfilService } from "../services/perfilService";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import { showSuccess, showError, showInfo } from "../utils/alerts";
import {
  User,
  Phone,
  MapPin,
  Briefcase,
  FileText,
  Image as ImageIcon,
  Save,
  ChevronLeft,
  Calendar,
  ExternalLink,
  Sparkles,
} from "lucide-react";

const MiPerfil = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    telefono: "",
    profesion_oficio: "",
    descripcion: "",
    experiencia: "",
    habilidades: "",
    ciudad: "",
  });

  // Archivos y URLs actuales //
  const [cvFile, setCvFile] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);
  const [cvActual, setCvActual] = useState(null);
  const [fotoActual, setFotoActual] = useState(null);
  const [originalData, setOriginalData] = useState({}); // Guarda los datos originales para comparar

  // Referencias para limpiar los inputs de archivo //
  const cvInputRef = useRef(null);
  const fotoInputRef = useRef(null);

  useEffect(() => {
    const fetchPerfil = async () => {
      try {
        const data = await perfilService.getMiPerfil();
        const datosLimpios = {
          nombre: data.nombre || "",
          apellido: data.apellido || "",
          telefono: data.telefono || "",
          profesion_oficio: data.profesion_oficio || "",
          descripcion: data.descripcion || "",
          experiencia: data.experiencia || "",
          habilidades: data.habilidades || "",
          ciudad: data.ciudad || "",
        };
        setFormData(datosLimpios);
        setOriginalData(datosLimpios); // <-- Guardamos la copia original

        setCvActual(data.cv);
        setFotoActual(data.foto);
      } catch (error) {
        showError("Error", "No se pudo cargar tu perfil.");
      } finally {
        setLoading(false);
      }
    };
    fetchPerfil();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Verificamos si hubo cambios en el texto o si se subieron archivos nuevos //
    const hayCambiosDeTexto =
      JSON.stringify(formData) !== JSON.stringify(originalData);
    const hayArchivosNuevos = cvFile !== null || fotoFile !== null;

    if (!hayCambiosDeTexto && !hayArchivosNuevos) {
      showInfo("Sin cambios", "No has modificado ningún dato de tu perfil.");
      return; // Detenemos la ejecución aquí
    }

    setSaving(true);

    const data = new FormData();
    data.append("_method", "PUT"); // Requerido por Laravel para PUT con archivos //

    // Agregar solo los campos de texto que no estén vacíos //
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== "" && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    if (cvFile) data.append("cv", cvFile);
    if (fotoFile) data.append("foto", fotoFile);

    try {
      const res = await perfilService.actualizarPerfil(data);

      showSuccess(
        "Perfil actualizado",
        "Tus datos se guardaron correctamente.",
      );

      setCvActual(res.data.cv);
      setFotoActual(res.data.foto);
      setOriginalData(formData);

      // Limpiar los inputs de archivos //
      setCvFile(null);
      setFotoFile(null);
      if (cvInputRef.current) cvInputRef.current.value = "";
      if (fotoInputRef.current) fotoInputRef.current.value = "";

      // Recargar para actualizar el Navbar (por si cambió el nombre) //
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      showError(
        "Error al guardar",
        error.response?.data?.message || "Verifica los datos.",
      );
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado */}
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-200">
          <Link
            to="/dashboard"
            title="Volver a mi panel"
            className="p-2.5 bg-white rounded-full border border-slate-300 shadow-sm hover:bg-slate-100 hover:border-slate-400 active:scale-90 transition-all duration-150"
          >
            <ChevronLeft className="w-5 h-5 text-slate-700" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
              Mi Perfil Profesional
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Mantén tu información al día para destacar ante las empresas.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Columna Izquierda: Foto y CV */}
          <div className="lg:col-span-1 space-y-6">
            {/* Tarjeta de Foto */}
            <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] flex flex-col items-center">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-slate-100 border-4 border-indigo-50 ring-1 ring-slate-200 shadow-md mb-4 flex items-center justify-center">
                {fotoActual ? (
                  <img
                    src={fotoActual}
                    alt="Perfil"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-slate-300" />
                )}
              </div>
              <h3 className="font-bold text-slate-800 text-lg text-center">
                {formData.nombre} {formData.apellido}
              </h3>
              {formData.profesion_oficio && (
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-0.5 rounded-full mt-1.5">
                  {formData.profesion_oficio}
                </span>
              )}
              <p className="text-sm text-slate-500 mt-2 mb-5 break-all text-center">
                {user?.correo}
              </p>

              {/* Botón para subir foto */}
              <label className="cursor-pointer w-full text-center bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold py-2.5 px-4 rounded-xl active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 text-sm">
                <ImageIcon className="w-4 h-4 text-slate-600" />
                {fotoFile ? "Cambiar foto" : "Subir nueva foto"}
                <input
                  type="file"
                  accept="image/*"
                  ref={fotoInputRef}
                  onChange={(e) => setFotoFile(e.target.files[0])}
                  className="hidden"
                />
              </label>
              {fotoFile && (
                <p className="text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg mt-2.5 truncate w-full text-center">
                  {fotoFile.name}
                </p>
              )}
            </div>

            {/* Tarjeta de CV */}
            <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-indigo-600" />
                </span>
                Currículum Vitae
              </h3>
              {cvActual ? (
                <a
                  href={cvActual}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-indigo-700 hover:bg-indigo-100 flex items-center justify-between gap-2 mb-4 bg-indigo-50 border border-indigo-200/70 px-3.5 py-2.5 rounded-xl transition-colors"
                >
                  <span className="truncate">Ver CV actual</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ) : (
                <p className="text-sm text-slate-400 italic mb-4 bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 rounded-xl">
                  No has subido un CV todavía.
                </p>
              )}

              <label className="cursor-pointer w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 text-sm shadow-sm">
                <FileText className="w-4 h-4" />
                {cvFile ? "Cambiar archivo" : "Subir CV en PDF"}
                <input
                  type="file"
                  accept=".pdf"
                  ref={cvInputRef}
                  onChange={(e) => setCvFile(e.target.files[0])}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-400 mt-2 text-center">
                Formato PDF (Máx. 5MB)
              </p>
              {cvFile && (
                <p className="text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg mt-2.5 truncate w-full text-center">
                  {cvFile.name}
                </p>
              )}
            </div>
          </div>

          {/* Columna Derecha: Datos Personales y Profesionales */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información Personal */}
            <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]">
              <h3 className="text-lg font-bold text-slate-800 mb-5 border-b border-slate-200 pb-3">
                Información Personal
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nombre *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      required
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Apellido
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      name="apellido"
                      value={formData.apellido}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Teléfono
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Ciudad
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      name="ciudad"
                      value={formData.ciudad}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Información Profesional */}
            <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]">
              <h3 className="text-lg font-bold text-slate-800 mb-5 border-b border-slate-200 pb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Información Profesional
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Profesión u Oficio
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        name="profesion_oficio"
                        value={formData.profesion_oficio}
                        onChange={handleChange}
                        placeholder="Ej. Desarrollador Web"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Años de Experiencia
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="number"
                        name="experiencia"
                        value={formData.experiencia}
                        onChange={handleChange}
                        min="0"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Habilidades (separadas por comas)
                  </label>
                  <input
                    type="text"
                    name="habilidades"
                    value={formData.habilidades}
                    onChange={handleChange}
                    placeholder="Ej. PHP, Laravel, React, MySQL"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Descripción / Sobre mí
                  </label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Cuéntales a las empresas sobre ti, tu experiencia y lo que buscas..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all resize-none"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Botón Guardar */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 active:scale-95 transition-all duration-150 disabled:bg-indigo-400 flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-5 h-5" />
                {saving ? "Guardando cambios..." : "Guardar Perfil"}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default MiPerfil;
