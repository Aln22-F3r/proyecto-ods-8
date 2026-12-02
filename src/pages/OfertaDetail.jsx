import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ofertaService } from "../services/ofertaService";
import { postulacionService } from "../services/postulacionService";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import { showSuccess, showError } from "../utils/alerts";
import {
  ChevronLeft,
  MapPin,
  Briefcase,
  Tag,
  Banknote,
  Calendar,
  Building2,
  CheckCircle2,
  AlertCircle,
  Star,
  FileText,
} from "lucide-react";

const OfertaDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [oferta, setOferta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [postulando, setPostulando] = useState(false);

  const fetchOferta = async () => {
    try {
      setLoading(true);
      const data = await ofertaService.getOfertaById(id);
      setOferta(data);
    } catch (err) {
      setError("Oferta no encontrada o eliminada.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOferta();
  }, [id]);

  const handlePostularme = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setPostulando(true);
      await postulacionService.crear(oferta.id);

      await showSuccess(
        "¡Postulación enviada!",
        "Tu postulación se ha enviado exitosamente.",
      );

      fetchOferta(); // Recargamos para que el botón cambie de estado
    } catch (err) {
      showError(
        "Error al postularse",
        err.response?.data?.message || "Error al postularse.",
      );
    } finally {
      setPostulando(false);
    }
  };

  // Función para renderizar el logo de forma segura (soporta Cloudinary y local) //
  const getLogoUrl = () => {
    if (!oferta.logo) return "https://via.placeholder.com/150?text=Sin+Logo";
    return oferta.logo.startsWith("http")
      ? oferta.logo
      : `${import.meta.env.VITE_API_URL}${oferta.logo}`;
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

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col justify-center items-center text-slate-600 px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mb-4">
            <AlertCircle className="w-10 h-10 text-slate-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Ups...</h2>
          <p className="text-base sm:text-lg mb-6 max-w-md">{error}</p>
          <Link
            to="/"
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-sm"
          >
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  // Lógica para decidir qué mostrar en el botón de acción //
  const renderAccion = () => {
    if (oferta.estado === "Cerrada") {
      return (
        <div className="flex items-center justify-center gap-2 bg-slate-100 text-slate-600 border border-slate-300 px-6 py-4 rounded-xl text-base sm:text-lg font-bold w-full md:w-auto">
          <AlertCircle className="w-5 h-5" />
          Esta oferta está cerrada
        </div>
      );
    }
    if (oferta.es_mi_oferta) {
      return (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 border border-indigo-200 px-6 py-4 rounded-xl text-base sm:text-lg font-bold">
            <Building2 className="w-5 h-5" />
            Esta es tu oferta
          </div>
          <Link
            to="/mis-ofertas"
            className="text-indigo-600 font-semibold hover:underline active:scale-95 transition-transform duration-150"
          >
            Ir a gestionarla →
          </Link>
        </div>
      );
    }
    if (user?.rol === "Empresa") {
      return null; // Una empresa no se postula a ofertas ajenas
    }
    if (oferta.ya_postulado) {
      return (
        <div className="flex items-center justify-center gap-2 bg-green-50 text-green-700 border border-green-300 px-8 py-4 rounded-xl text-base sm:text-lg font-bold w-full md:w-auto">
          <CheckCircle2 className="w-5 h-5" />
          Ya te postulaste (Estado: {oferta.mi_postulacion_estado})
        </div>
      );
    }
    return (
      <button
        onClick={handlePostularme}
        disabled={postulando}
        className="w-full md:w-auto bg-indigo-600 text-white px-10 py-4 rounded-xl text-base sm:text-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 active:scale-95 transition-all duration-150 disabled:bg-indigo-400 disabled:transform-none cursor-pointer"
      >
        {postulando ? "Enviando postulación..." : "Postularme a esta oferta"}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Botón Volver */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 active:scale-95 font-semibold text-sm mb-6 transition-all duration-150"
        >
          <ChevronLeft className="w-4 h-4" />
          Volver al catálogo
        </Link>

        <div
          className={`bg-white rounded-3xl shadow-[0_2px_12px_-2px_rgba(15,23,42,0.08)] overflow-hidden ${
            oferta.destacada
              ? "border-2 border-amber-400"
              : "border-[1.5px] border-slate-300"
          }`}
        >
          {/* Cabecera de la tarjeta */}
          <div
            className={`p-6 sm:p-8 border-b border-slate-200 ${
              oferta.destacada ? "bg-amber-50/40" : "bg-white"
            }`}
          >
            {oferta.destacada && (
              <div className="inline-flex items-center gap-1.5 bg-amber-400 text-amber-950 text-xs font-extrabold px-3.5 py-1 rounded-full mb-4 shadow-2xs">
                <Star className="w-3.5 h-3.5 fill-amber-950" />
                OFERTA DESTACADA
              </div>
            )}

            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <img
                src={getLogoUrl()}
                alt={oferta.empresa}
                className="w-24 h-24 md:w-28 md:h-28 object-contain bg-white border border-slate-300 rounded-2xl p-2.5 shadow-xs shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-800 leading-tight mb-2">
                  {oferta.titulo}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 font-semibold flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-slate-400 shrink-0" />
                  <span className="truncate">{oferta.empresa}</span>
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold border ${
                      oferta.estado === "Abierta"
                        ? "bg-green-100 text-green-800 border-green-300"
                        : "bg-red-100 text-red-800 border-red-300"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current opacity-80" />
                    {oferta.estado}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Datos Clave (Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-px bg-slate-200 border-b border-slate-200">
            <div className="bg-white p-6 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-2.5">
                <Banknote className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                Salario
              </span>
              <strong className="text-base sm:text-lg text-slate-800 mt-1 font-extrabold">
                ${Number(oferta.salario).toLocaleString("es-MX")}{" "}
                <span className="text-xs text-slate-400 font-semibold">
                  MXN
                </span>
              </strong>
            </div>

            <div className="bg-white p-6 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-2.5">
                <MapPin className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                Ubicación
              </span>
              <strong className="text-sm sm:text-base text-slate-800 mt-1 line-clamp-1 font-bold">
                {oferta.ubicacion}
              </strong>
            </div>

            <div className="bg-white p-6 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-2.5">
                <Briefcase className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                Tipo de Empleo
              </span>
              <strong className="text-sm sm:text-base text-slate-800 mt-1 font-bold">
                {oferta.tipo_empleo}
              </strong>
            </div>

            <div className="bg-white p-6 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-2.5">
                <Tag className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                Categoría
              </span>
              <strong className="text-sm sm:text-base text-slate-800 mt-1 font-bold">
                {oferta.categoria}
              </strong>
            </div>
          </div>

          {/* Cuerpo de la oferta (Descripción) */}
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              Descripción del Puesto
            </h2>
            <div className="prose prose-slate max-w-none text-slate-600 bg-slate-50/70 p-5 rounded-2xl border border-slate-200/80">
              <p className="whitespace-pre-line leading-relaxed text-sm sm:text-base">
                {oferta.descripcion}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium">
              <Calendar className="w-4 h-4 text-slate-400" />
              Publicada el: {oferta.fecha_publicacion}
            </div>
          </div>

          {/* Área de Acción (Botón) */}
          <div className="bg-slate-50 px-6 py-6 sm:px-8 border-t border-slate-200 flex justify-center md:justify-end">
            {renderAccion()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default OfertaDetail;
