import { useState, useEffect } from "react";
import { adminService } from "../../services/adminService";
import Spinner from "../../components/Spinner";
import Navbar from "../../components/Navbar";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  User,
  CalendarDays,
  Database,
  ChevronLeft,
} from "lucide-react";

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);

  const fetchLogs = async (pageNumber = 1) => {
    try {
      setLoading(true);
      const response = await adminService.getLogs(pageNumber);

      setLogs(response.data || []);
      setMeta({
        total: response.total,
        current_page: response.current_page,
        last_page: response.last_page,
      });
      setPage(pageNumber);
    } catch (error) {
      console.error("Error al cargar logs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Colores según la acción realizada //
  const getAccionColor = (accion) => {
    if (!accion) return "bg-slate-100 text-slate-700 border-slate-200";
    if (accion.includes("crear") || accion.includes("registro"))
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (accion.includes("eliminar"))
      return "bg-red-50 text-red-700 border-red-200";
    if (accion.includes("actualizar") || accion.includes("cambiar"))
      return "bg-amber-50 text-amber-700 border-amber-200";
    if (accion.includes("login") || accion.includes("logout"))
      return "bg-blue-50 text-blue-700 border-blue-200";
    if (accion.includes("pago"))
      return "bg-purple-50 text-purple-700 border-purple-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Encabezado */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              to="/admin"
              className="w-10 h-10 rounded-full bg-white border-[1.5px] border-slate-300 shadow-sm flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-150 active:scale-90 shrink-0"
            >
              <ChevronLeft size={21} />
            </Link>

            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <ClipboardList size={24} className="text-indigo-600" />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                Auditoría del Sistema
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Historial de actividad y movimientos del sistema
              </p>
            </div>

            <div className="ml-auto shrink-0">
              <span className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-600 shadow-sm">
                {meta?.total || 0} registros
              </span>
            </div>
          </div>

          {/* Contenido */}
          {loading ? (
            <div className="flex justify-center items-center p-16 bg-white border-[1.5px] border-slate-300 rounded-2xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]">
              <Spinner />
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] border-[1.5px] border-slate-300 overflow-hidden">
              {/* Tabla */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[950px]">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Usuario (Actor)
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Acción
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Descripción
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Fecha
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-12 text-center">
                          <div className="flex flex-col items-center">
                            <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
                              <ClipboardList
                                size={25}
                                className="text-slate-400"
                              />
                            </div>
                            <p className="text-sm font-semibold text-slate-600">
                              No hay registros de auditoría
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              La actividad del sistema aparecerá aquí.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr
                          key={log.id}
                          className="hover:bg-slate-50 transition-colors duration-150"
                        >
                          <td className="p-4 text-slate-500 text-sm font-semibold tabular-nums">
                            #{log.id}
                          </td>

                          <td className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                                <User size={17} className="text-indigo-600" />
                              </div>

                              <div className="min-w-0">
                                <div className="font-bold text-slate-800 text-sm">
                                  {log.usuario?.perfil?.nombre
                                    ? `${log.usuario.perfil.nombre} ${log.usuario.perfil.apellido || ""}`
                                    : "Sistema / Desconocido"}
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5 break-all">
                                  {log.usuario?.correo || "N/A"}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="p-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase tracking-wide ${getAccionColor(log.accion)}`}
                            >
                              {log.accion
                                ? log.accion.replace(/-/g, " ")
                                : "N/A"}
                            </span>
                          </td>

                          <td className="p-4 text-slate-700 text-sm max-w-md">
                            <p className="leading-relaxed">
                              {log.descripcion || "-"}
                            </p>

                            {log.tabla_afectada && (
                              <div className="inline-flex items-center gap-1.5 mt-2 px-2 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-500">
                                <Database size={12} />
                                <span>
                                  Tabla: {log.tabla_afectada} (ID:{" "}
                                  {log.registro_id})
                                </span>
                              </div>
                            )}
                          </td>

                          <td className="p-4 text-slate-500 text-sm whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <CalendarDays
                                size={15}
                                className="text-slate-400 shrink-0"
                              />
                              {log.fecha
                                ? new Date(log.fecha).toLocaleString("es-MX")
                                : "-"}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginación */}
              {meta && meta.last_page > 1 && (
                <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 bg-slate-50">
                  <button
                    onClick={() => fetchLogs(page - 1)}
                    disabled={page === 1}
                    className="w-full sm:w-auto px-4 py-2 border-[1.5px] border-slate-300 rounded-xl bg-white disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:border-slate-400 transition-all duration-150 active:scale-95"
                  >
                    Anterior
                  </button>

                  <span className="text-sm font-medium text-slate-500">
                    Página{" "}
                    <span className="font-bold text-slate-800">
                      {meta.current_page}
                    </span>{" "}
                    de{" "}
                    <span className="font-bold text-slate-800">
                      {meta.last_page}
                    </span>
                  </span>

                  <button
                    onClick={() => fetchLogs(page + 1)}
                    disabled={page === meta.last_page}
                    className="w-full sm:w-auto px-4 py-2 border-[1.5px] border-slate-300 rounded-xl bg-white disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:border-slate-400 transition-all duration-150 active:scale-95"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminLogs;
