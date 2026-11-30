import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import Spinner from "../../components/Spinner";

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
    if (!accion) return "bg-gray-100 text-gray-700";
    if (accion.includes("crear") || accion.includes("registro"))
      return "bg-green-100 text-green-700";
    if (accion.includes("eliminar")) return "bg-red-100 text-red-700";
    if (accion.includes("actualizar") || accion.includes("cambiar"))
      return "bg-amber-100 text-amber-700";
    if (accion.includes("login") || accion.includes("logout"))
      return "bg-blue-100 text-blue-700";
    if (accion.includes("pago")) return "bg-purple-100 text-purple-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Auditoría del Sistema
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Total: {meta?.total || 0} registros de actividad
            </p>
          </div>
          <Link to="/admin" className="text-blue-600 hover:underline">
            ← Volver al Panel
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Spinner />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 text-sm font-bold text-gray-600">ID</th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Usuario (Actor)
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Acción
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Descripción
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500">
                        No hay registros de auditoría todavía.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="p-4 text-gray-500 text-sm font-medium">
                          #{log.id}
                        </td>
                        <td className="p-4">
                          {/* Accedemos a los datos anidados del usuario de forma segura */}
                          <div className="font-bold text-gray-800 text-sm">
                            {log.usuario?.perfil?.nombre
                              ? `${log.usuario.perfil.nombre} ${log.usuario.perfil.apellido || ""}`
                              : "Sistema / Desconocido"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {log.usuario?.correo || "N/A"}
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide ${getAccionColor(log.accion)}`}
                          >
                            {log.accion ? log.accion.replace(/-/g, " ") : "N/A"}
                          </span>
                        </td>
                        <td className="p-4 text-gray-700 text-sm max-w-md">
                          {log.descripcion || "-"}
                          {log.tabla_afectada && (
                            <span className="block text-xs text-gray-400 mt-1">
                              Tabla: {log.tabla_afectada} (ID: {log.registro_id}
                              )
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-gray-500 text-sm">
                          {/* Formateamos la fecha de Laravel a algo más legible */}
                          {log.fecha
                            ? new Date(log.fecha).toLocaleString("es-MX")
                            : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {meta && meta.last_page > 1 && (
              <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                <button
                  onClick={() => fetchLogs(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50 text-sm font-medium hover:bg-gray-100"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-600">
                  Página {meta.current_page} de {meta.last_page}
                </span>
                <button
                  onClick={() => fetchLogs(page + 1)}
                  disabled={page === meta.last_page}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50 text-sm font-medium hover:bg-gray-100"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLogs;
