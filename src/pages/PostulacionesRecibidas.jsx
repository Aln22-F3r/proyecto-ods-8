import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { postulacionService } from "../services/postulacionService";
import Spinner from "../components/Spinner";

const PostulacionesRecibidas = () => {
  const [postulaciones, setPostulaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actualizandoId, setActualizandoId] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPostulaciones = async () => {
      try {
        const response = await postulacionService.getPostulacionesRecibidas();
        setPostulaciones(response.data || response);
      } catch (error) {
        console.error("Error al cargar postulaciones", error);
        setError("No se pudieron cargar las postulaciones.");
      } finally {
        setLoading(false);
      }
    };

    fetchPostulaciones();
  }, []);

  // Actualizar el estado de una postulación //
  // Actualizar el estado de una postulación //
  const cambiarEstado = async (post, nuevoEstado, silencioso = false) => {
    // Si no es silencioso, pedimos confirmación //
    if (!silencioso) {
      const confirmado = window.confirm(
        `¿Estás seguro de que deseas ${
          nuevoEstado === "Aceptada" ? "aceptar" : "rechazar"
        } esta postulación?`,
      );
      if (!confirmado) return;
    }

    try {
      setActualizandoId(post.id);
      setError("");
      setMensaje("");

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

      // Si no es silencioso, mostramos mensaje de éxito //
      if (!silencioso) {
        setMensaje(
          `La postulación se ha ${
            nuevoEstado === "Aceptada" ? "aceptado" : "rechazado"
          } correctamente.`,
        );
      }
    } catch (error) {
      console.error("Error al actualizar postulación", error);
      setError(
        error.response?.data?.message ||
          "No se pudo actualizar el estado de la postulación.",
      );
    } finally {
      setActualizandoId(null);
    }
  };

  // Colores correspondientes a cada estado //
  const obtenerEstiloEstado = (estado) => {
    const estilos = {
      Pendiente: "bg-blue-50 text-blue-700 border-blue-200",
      "En revisión": "bg-amber-50 text-amber-700 border-amber-200",
      Aceptada: "bg-green-50 text-green-700 border-green-200",
      Rechazada: "bg-red-50 text-red-700 border-red-200",
      Retirada: "bg-gray-100 text-gray-600 border-gray-200",
    };

    return estilos[estado] || "bg-gray-100 text-gray-600 border-gray-200";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Postulaciones recibidas
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Administra y revisa los candidatos de tus ofertas laborales.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2
              text-sm font-semibold text-gray-600
              bg-white border border-gray-200
              hover:bg-gray-100 rounded-lg px-4 py-2
              transition-colors"
          >
            ← Volver al panel
          </Link>
        </div>

        {/* Mensajes */}
        {mensaje && (
          <div className="mb-5 p-4 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm">
            {mensaje}
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Contenido */}
        {postulaciones.length === 0 ? (
          <div className="bg-white p-10 text-center rounded-xl shadow-sm border border-gray-200">
            <div className="text-4xl mb-3">📄</div>
            <h2 className="text-lg font-semibold text-gray-700">
              Todavía no hay postulaciones
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Cuando alguien se postule a tus ofertas, aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Resumen */}
            <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="font-semibold text-gray-800">
                  Lista de candidatos
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  {postulaciones.length}{" "}
                  {postulaciones.length === 1
                    ? "postulación recibida"
                    : "postulaciones recibidas"}
                </p>
              </div>
            </div>

            {/* Tabla */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left border-collapse">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Candidato
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Oferta laboral
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Fecha de aplicación
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Estado
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500 text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {postulaciones.map((post) => (
                    <tr
                      key={post.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {/* Candidato */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-gray-800">
                          {post.usuario || "Candidato"}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {post.correo}
                        </div>
                      </td>

                      {/* Oferta */}
                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-gray-700">
                          {post.oferta}
                        </span>
                      </td>

                      {/* Fecha */}
                      <td className="px-5 py-4">
                        <span className="text-sm text-gray-500">
                          {post.fecha_postulacion}
                        </span>
                      </td>

                      {/* Estado */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border ${obtenerEstiloEstado(
                            post.estado,
                          )}`}
                        >
                          {post.estado}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-3 min-w-[190px]">
                          {/* Ver CV */}
                          {post.cv ? (
                            <a
                              href={post.cv}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => {
                                // Si el estado es Pendiente, lo pasamos a "En revisión" silenciosamente //
                                if (post.estado === "Pendiente") {
                                  cambiarEstado(post, "En revisión", true);
                                }
                              }}
                              className="inline-flex items-center justify-center gap-2
                                text-sm font-semibold text-blue-700
                                bg-blue-50 hover:bg-blue-100
                                border border-blue-100 rounded-lg
                                px-3 py-2 transition-colors"
                            >
                              Ver CV
                            </a>
                          ) : (
                            <span className="text-gray-400 text-sm italic text-center">
                              Sin CV
                            </span>
                          )}

                          {/* Aceptar y rechazar */}
                          {["Pendiente", "En revisión"].includes(
                            post.estado,
                          ) && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={() => cambiarEstado(post, "Aceptada")}
                                disabled={actualizandoId !== null}
                                className="px-3 py-2 text-sm font-semibold
                                  text-white bg-green-600 hover:bg-green-700
                                  rounded-lg transition-colors
                                  disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {actualizandoId === post.id ? "..." : "Aceptar"}
                              </button>

                              <button
                                onClick={() => cambiarEstado(post, "Rechazada")}
                                disabled={actualizandoId !== null}
                                className="px-3 py-2 text-sm font-semibold
                                  text-white bg-red-600 hover:bg-red-700
                                  rounded-lg transition-colors
                                  disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {actualizandoId === post.id
                                  ? "..."
                                  : "Rechazar"}
                              </button>
                            </div>
                          )}

                          {/* Estado final */}
                          {["Aceptada", "Rechazada", "Retirada"].includes(
                            post.estado,
                          ) && (
                            <span className="text-xs text-gray-400 text-center">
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
      </div>
    </div>
  );
};

export default PostulacionesRecibidas;
