import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { postulacionService } from "../services/postulacionService";
import { showSuccess, showError, showConfirm } from "../utils/alerts";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import {
  ChevronLeft,
  FileText,
  CheckCircle2,
  XCircle,
  Inbox,
  Clock,
  Users,
  ExternalLink,
} from "lucide-react";

const PostulacionesRecibidas = () => {
  const [postulaciones, setPostulaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actualizandoId, setActualizandoId] = useState(null);

  useEffect(() => {
    const fetchPostulaciones = async () => {
      try {
        const response = await postulacionService.getPostulacionesRecibidas();
        setPostulaciones(response.data || response);
      } catch (error) {
        console.error("Error al cargar postulaciones", error);
        showError(
          "Error al cargar postulaciones",
          "No se pudieron cargar las postulaciones.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPostulaciones();
  }, []);

  // Actualizar el estado de una postulación //
  const cambiarEstado = async (post, nuevoEstado, silencioso = false) => {
    if (!silencioso) {
      const confirmado = await showConfirm(
        `¿${nuevoEstado === "Aceptada" ? "Aceptar" : "Rechazar"} postulación?`,
        `¿Estás seguro de que deseas ${
          nuevoEstado === "Aceptada" ? "aceptar" : "rechazar"
        } a ${post.usuario}?`,
        nuevoEstado === "Aceptada" ? "Sí, aceptar" : "Sí, rechazar",
      );

      if (!confirmado) return;
    }

    try {
      setActualizandoId(post.id);

      const response = await postulacionService.actualizarEstado(
        post.id,
        nuevoEstado,
      );
      const actualizada = response.data || response;

      setPostulaciones((prev) =>
        prev.map((item) =>
          item.id === post.id ? { ...item, ...actualizada } : item,
        ),
      );

      if (!silencioso) {
        showSuccess(
          nuevoEstado === "Aceptada"
            ? "Postulación aceptada"
            : "Postulación rechazada",
          `La postulación de ${post.usuario} se ha ${
            nuevoEstado === "Aceptada" ? "aceptado" : "rechazado"
          } correctamente.`,
        );
      }
    } catch (error) {
      console.error("Error al actualizar postulación", error);
      showError(
        "Error al actualizar postulación",
        error.response?.data?.message || "No se pudo actualizar el estado.",
      );
    } finally {
      setActualizandoId(null);
    }
  };

  // Colores correspondientes a cada estado //
  const obtenerEstiloEstado = (estado) => {
    const estilos = {
      Pendiente: "bg-blue-100 text-blue-800 border-blue-300",
      "En revisión": "bg-amber-100 text-amber-800 border-amber-300",
      Aceptada: "bg-green-100 text-green-800 border-green-300",
      Rechazada: "bg-red-100 text-red-800 border-red-300",
      Retirada: "bg-slate-100 text-slate-700 border-slate-300",
    };
    return estilos[estado] || "bg-slate-100 text-slate-700 border-slate-300";
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10 flex-1 w-full">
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
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                  Postulaciones Recibidas
                </h1>
                {!loading && (
                  <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-xs">
                    {postulaciones.length}{" "}
                    {postulaciones.length === 1 ? "recibida" : "recibidas"}
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-sm mt-0.5">
                Administra y revisa a los candidatos de tus ofertas laborales.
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
            <div className="w-20 h-20 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mb-6">
              <Inbox className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2.5">
              Todavía no hay postulaciones
            </h2>
            <p className="text-slate-500 max-w-md mx-auto text-base leading-relaxed">
              Cuando alguien se postule a tus ofertas, aparecerá aquí para que
              puedas revisar su perfil y CV.
            </p>
          </div>
        ) : (
          /* Tabla de Postulaciones */
          <div className="bg-white rounded-2xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] border-[1.5px] border-slate-300 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-indigo-50/30 flex justify-between items-center">
              <div>
                <h2 className="font-bold text-slate-800 text-lg">
                  Lista de Candidatos
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {postulaciones.length}{" "}
                  {postulaciones.length === 1
                    ? "postulación recibida"
                    : "postulaciones recibidas"}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left border-collapse">
                <thead className="bg-slate-50/70 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Candidato
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Oferta
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Fecha
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Estado
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200/80">
                  {postulaciones.map((post) => (
                    <tr
                      key={post.id}
                      className="hover:bg-slate-50/90 transition-colors"
                    >
                      {/* Candidato */}
                      <td className="px-6 py-5">
                        <div className="font-bold text-slate-800">
                          {post.usuario || "Candidato"}
                        </div>
                        <div className="text-sm text-slate-500 mt-0.5">
                          {post.correo}
                        </div>
                      </td>

                      {/* Oferta */}
                      <td className="px-6 py-5">
                        <span className="text-sm font-semibold text-slate-700">
                          {post.oferta}
                        </span>
                      </td>

                      {/* Fecha */}
                      <td className="px-6 py-5">
                        <div className="text-xs font-medium text-slate-500 inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {post.fecha_postulacion}
                        </div>
                      </td>

                      {/* Estado */}
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${obtenerEstiloEstado(post.estado)}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                          {post.estado}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-2 min-w-[205px] items-center">
                          {/* Ver CV */}
                          {post.cv ? (
                            <a
                              href={post.cv}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => {
                                if (post.estado === "Pendiente") {
                                  cambiarEstado(post, "En revisión", true);
                                }
                              }}
                              className="w-full inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded-xl px-3 py-2 active:scale-95 transition-all duration-150 cursor-pointer"
                            >
                              <FileText className="w-4 h-4 shrink-0" />
                              <span>Ver Currículum</span>
                              <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
                            </a>
                          ) : (
                            <span className="text-slate-400 text-xs sm:text-sm italic bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/70 w-full text-center">
                              Sin CV adjunto
                            </span>
                          )}

                          {/* Aceptar y rechazar */}
                          {["Pendiente", "En revisión"].includes(
                            post.estado,
                          ) && (
                            <div className="grid grid-cols-2 gap-2 w-full mt-0.5">
                              <button
                                onClick={() => cambiarEstado(post, "Aceptada")}
                                disabled={actualizandoId !== null}
                                className="flex items-center justify-center gap-1 px-3 py-2 text-xs sm:text-sm font-bold text-white bg-green-600 hover:bg-green-700 active:scale-95 rounded-xl transition-all duration-150 disabled:opacity-50 cursor-pointer shadow-2xs"
                              >
                                {actualizandoId === post.id ? (
                                  "..."
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-4 h-4" /> Aceptar
                                  </>
                                )}
                              </button>

                              <button
                                onClick={() => cambiarEstado(post, "Rechazada")}
                                disabled={actualizandoId !== null}
                                className="flex items-center justify-center gap-1 px-3 py-2 text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-xl transition-all duration-150 disabled:opacity-50 cursor-pointer shadow-2xs"
                              >
                                {actualizandoId === post.id ? (
                                  "..."
                                ) : (
                                  <>
                                    <XCircle className="w-4 h-4" /> Rechazar
                                  </>
                                )}
                              </button>
                            </div>
                          )}

                          {/* Estado final */}
                          {["Aceptada", "Rechazada", "Retirada"].includes(
                            post.estado,
                          ) && (
                            <span className="text-xs font-semibold text-slate-400 text-center mt-1">
                              Proceso finalizado
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PostulacionesRecibidas;
