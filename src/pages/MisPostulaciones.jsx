import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { postulacionService } from "../services/postulacionService";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import { showError } from "../utils/alerts";
import {
  Building2,
  Calendar,
  ChevronLeft,
  FileText,
  Search,
} from "lucide-react";

const MisPostulaciones = () => {
  const [postulaciones, setPostulaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPostulaciones = async () => {
      try {
        const response = await postulacionService.getMisPostulaciones();
        setPostulaciones(response.data || response);
      } catch (error) {
        console.error("Error al cargar postulaciones", error);
        showError(
          "Error al cargar postulaciones",
          error.response?.data?.message ||
            "No se pudieron cargar tus postulaciones.",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchPostulaciones();
  }, []);

  // Función para los colores de los estados (estilo pastel con bordes) //
  const getEstadoBadge = (estado) => {
    switch (estado) {
      case "Aceptada":
        return "bg-green-100 text-green-800 border-green-300";
      case "Rechazada":
        return "bg-red-100 text-red-800 border-red-300";
      case "En revisión":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "Retirada":
        return "bg-slate-100 text-slate-700 border-slate-300";
      default:
        return "bg-blue-100 text-blue-800 border-blue-300";
    }
  };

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

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                  Mis Postulaciones
                </h1>
                {!loading && (
                  <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-xs">
                    {postulaciones.length}{" "}
                    {postulaciones.length === 1 ? "aplicación" : "aplicaciones"}
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-sm mt-0.5">
                Da seguimiento al estado de tus aplicaciones laborales.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner />
          </div>
        ) : postulaciones.length === 0 ? (
          /* Estado Vacío */
          <div className="bg-white p-12 lg:p-20 text-center rounded-3xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] flex flex-col items-center justify-center mt-6">
            <div className="w-20 h-20 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-10 h-10 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2.5">
              Aún no tienes postulaciones
            </h2>
            <p className="text-slate-500 max-w-md mx-auto mb-8 text-base leading-relaxed">
              Explora nuestro catálogo, encuentra la oferta perfecta para ti y
              envía tu currículum en un solo clic.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-7 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-md shadow-indigo-200"
            >
              <Search className="w-5 h-5" />
              Explorar Catálogo
            </Link>
          </div>
        ) : (
          /* Lista de Postulaciones */
          <div className="space-y-4">
            {postulaciones.map((postulacion) => (
              <div
                key={postulacion.id}
                className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 transition-all duration-200 flex flex-col md:flex-row justify-between md:items-center gap-6"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-xl text-slate-800 leading-snug">
                    {postulacion.oferta}
                  </h3>

                  <p className="text-slate-600 font-medium flex items-center gap-2 mt-2">
                    <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {postulacion.empresa || "Empresa confidencial"}
                    </span>
                  </p>

                  <p className="text-xs font-medium text-slate-500 mt-3 flex items-center gap-2 bg-slate-50 w-fit px-3 py-1.5 rounded-lg border border-slate-200/80">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    Aplicado el: {postulacion.fecha_postulacion}
                  </p>
                </div>

                <div className="flex-shrink-0 self-start md:self-center">
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border ${getEstadoBadge(postulacion.estado)}`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current opacity-75" />
                    {postulacion.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MisPostulaciones;
