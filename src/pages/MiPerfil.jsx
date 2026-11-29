import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { perfilService } from "../services/perfilService";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";

const MiPerfil = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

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

  // Archivos //
  const [cvFile, setCvFile] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);

  // URLs actuales para mostrar //
  const [cvActual, setCvActual] = useState(null);
  const [fotoActual, setFotoActual] = useState(null);

  // Vista previa de la foto seleccionada //
  const [fotoPreview, setFotoPreview] = useState(null);

  useEffect(() => {
    const fetchPerfil = async () => {
      try {
        const data = await perfilService.getMiPerfil();

        setFormData({
          nombre: data.nombre || "",
          apellido: data.apellido || "",
          telefono: data.telefono || "",
          profesion_oficio: data.profesion_oficio || "",
          descripcion: data.descripcion || "",
          experiencia: data.experiencia || "",
          habilidades: data.habilidades || "",
          ciudad: data.ciudad || "",
        });

        setCvActual(data.cv);
        setFotoActual(data.foto);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchPerfil();
  }, []);

  // Liberar memoria de la vista previa //
  useEffect(() => {
    return () => {
      if (fotoPreview) {
        URL.revokeObjectURL(fotoPreview);
      }
    };
  }, [fotoPreview]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Seleccionar foto de perfil //
  const handleFotoChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setFotoFile(file);
      setFotoPreview(URL.createObjectURL(file));
    }
  };

  // Guardar perfil //
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMensaje({ tipo: "", texto: "" });

    const data = new FormData();
    data.append("_method", "PUT");

    // Solo agregar si no están vacíos //
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== "" && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    if (cvFile) data.append("cv", cvFile);
    if (fotoFile) data.append("foto", fotoFile);

    try {
      const res = await perfilService.actualizarPerfil(data);

      setMensaje({
        tipo: "exito",
        texto: "Perfil actualizado correctamente.",
      });

      // Actualizar URLs de Cloudinary //
      setCvActual(res.data.cv);
      setFotoActual(res.data.foto);

      // Limpiar archivos seleccionados //
      setCvFile(null);
      setFotoFile(null);
      setFotoPreview(null);

      // Forzar recarga de la sesión del usuario //
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      setMensaje({
        tipo: "error",
        texto: error.response?.data?.message || "Error al guardar.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="p-12 flex justify-center">
        <Spinner />
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        {/* Encabezado */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Mi Perfil Profesional
          </h1>

          <Link to="/dashboard" className="text-blue-600 hover:underline">
            ← Volver al panel
          </Link>
        </div>

        {/* Mensajes */}
        {mensaje.texto && (
          <div
            className={`p-4 mb-6 rounded ${
              mensaje.tipo === "exito"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow space-y-6"
        >
          {/* Sección de Archivos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded border">
            {/* Currículum */}
            <div>
              <label className="block font-bold text-gray-700 mb-2">
                Currículum (PDF)
              </label>

              {cvActual && (
                <a
                  href={cvActual}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-blue-600 block mb-2 hover:underline"
                >
                  Ver CV actual
                </a>
              )}

              <label className="block w-full cursor-pointer bg-gray-100 border border-gray-300 text-gray-700 text-center py-2 px-3 rounded hover:bg-gray-200 transition font-medium text-sm truncate">
                {cvFile ? cvFile.name : "Seleccionar CV (PDF o Word)"}

                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => setCvFile(e.target.files[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            {/* Foto de perfil */}
            <div>
              <label className="block font-bold text-gray-700 mb-2">
                Foto de Perfil
              </label>

              {/* Vista previa */}
              <div className="flex items-center gap-3 mb-3">
                {fotoPreview || fotoActual ? (
                  <img
                    src={fotoPreview || fotoActual}
                    alt="Vista previa del perfil"
                    className="w-14 h-14 object-cover rounded-full border"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs">
                    Sin foto
                  </div>
                )}

                <span className="text-sm text-gray-500">
                  {fotoFile ? "Nueva foto seleccionada" : "Foto actual"}
                </span>
              </div>

              {/* Selector personalizado */}
              <label className="block w-full cursor-pointer bg-gray-100 border border-gray-300 text-gray-700 text-center py-2 px-3 rounded hover:bg-gray-200 transition font-medium text-sm truncate">
                {fotoFile ? fotoFile.name : "Seleccionar imagen"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFotoChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Datos de texto */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre *
              </label>

              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Apellido
              </label>

              <input
                type="text"
                name="apellido"
                value={formData.apellido}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono
              </label>

              <input
                type="text"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ciudad
              </label>

              <input
                type="text"
                name="ciudad"
                value={formData.ciudad}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Profesión u Oficio
              </label>

              <input
                type="text"
                name="profesion_oficio"
                value={formData.profesion_oficio}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Años de Experiencia
              </label>

              <input
                type="number"
                name="experiencia"
                value={formData.experiencia}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                min="0"
              />
            </div>
          </div>

          {/* Habilidades */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Habilidades (separadas por comas)
            </label>

            <input
              type="text"
              name="habilidades"
              value={formData.habilidades}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción / Sobre mí
            </label>

            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              rows="3"
              className="w-full border p-2 rounded"
            ></textarea>
          </div>

          {/* Botón guardar */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {saving ? "Guardando..." : "Guardar Perfil"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MiPerfil;
