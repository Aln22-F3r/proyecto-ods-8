import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { showConfirm, showSuccess, showError } from "../../utils/alerts";
import Spinner from "../../components/Spinner";

const AdminUsuarios = () => {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [procesando, setProcesando] = useState(false);

  // Estado para las pestañas: 'activos' o 'eliminados' //
  const [tab, setTab] = useState("activos");

  const fetchUsuarios = async (pageNumber = 1, currentTab = tab) => {
    try {
      setLoading(true);
      let response;

      if (currentTab === "activos") {
        response = await adminService.getUsuarios(pageNumber);
      } else {
        response = await adminService.getUsuariosEliminados(pageNumber);
      }

      setUsuarios(response.data || []);
      setMeta({
        total: response.total,
        current_page: response.current_page,
        last_page: response.last_page,
      });
      setPage(pageNumber);
    } catch (error) {
      console.error("Error al cargar usuarios", error);
      showError("Error", "No se pudieron cargar los usuarios.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios(1, tab);
  }, [tab]);

  // Acción: Eliminar (Soft Delete) //
  const handleEliminar = async (id, correo) => {
    if (user?.id === id) {
      showError("Acción denegada", "No puedes suspender tu propia cuenta.");
      return;
    }

    const confirmado = await showConfirm(
      "¿Suspender usuario?",
      `El usuario ${correo} pasará a la papelera y no podrá iniciar sesión.`,
      "Sí, suspender",
    );
    if (!confirmado) return;

    try {
      setProcesando(true);
      await adminService.eliminarUsuario(id);
      showSuccess(
        "Usuario suspendido",
        "El usuario se ha movido a la papelera.",
      );
      await fetchUsuarios(page, tab);
    } catch (error) {
      showError(
        "Error",
        error.response?.data?.message || "Error al suspender al usuario.",
      );
    } finally {
      setProcesando(false);
    }
  };

  // Acción: Restaurar //
  const handleRestaurar = async (id, correo) => {
    const confirmado = await showConfirm(
      "¿Restaurar usuario?",
      `El usuario ${correo} volverá a tener acceso al sistema.`,
      "Sí, restaurar",
    );
    if (!confirmado) return;

    try {
      setProcesando(true);
      await adminService.restaurarUsuario(id);
      showSuccess("Usuario restaurado", "El usuario ha recuperado su acceso.");
      await fetchUsuarios(page, tab);
    } catch (error) {
      showError(
        "Error",
        error.response?.data?.message || "Error al restaurar al usuario.",
      );
    } finally {
      setProcesando(false);
    }
  };

  // Acción: Borrado Físico Definitivo //
  const handleEliminarDefinitivo = async (id, correo) => {
    const confirmado = await showConfirm(
      "⚠️ ¿Eliminar DEFINITIVAMENTE?",
      `El usuario ${correo} y todos sus datos personales serán borrados de la base de datos para siempre. Esta acción no se puede deshacer.`,
      "Sí, borrar para siempre",
    );
    if (!confirmado) return;

    try {
      setProcesando(true);
      await adminService.eliminarUsuarioDefinitivo(id);
      showSuccess(
        "Usuario eliminado",
        "El usuario ha sido borrado de la base de datos.",
      );
      await fetchUsuarios(page, tab);
    } catch (error) {
      // El backend bloquea la eliminación si el usuario tiene dependencias (postulaciones, etc.) //
      showError(
        "No se puede eliminar",
        error.response?.data?.message ||
          "El usuario tiene registros asociados (postulaciones, ofertas, etc.) que impiden su borrado.",
      );
    } finally {
      setProcesando(false);
    }
  };

  // Función para las etiquetas de los roles //
  const getRolBadge = (rol) => {
    const estilos = {
      Administrador: "bg-purple-100 text-purple-700",
      Empresa: "bg-blue-100 text-blue-700",
      Candidato: "bg-green-100 text-green-700",
    };
    return estilos[rol] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestión de Usuarios
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Total en esta vista: {meta?.total || 0} usuarios
            </p>
          </div>
          <Link to="/admin" className="text-blue-600 hover:underline">
            ← Volver al Panel
          </Link>
        </div>

        {/* Pestañas (Tabs) */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setTab("activos")}
            className={`pb-2 px-4 font-semibold text-lg transition-colors ${
              tab === "activos"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Usuarios Activos
          </button>
          <button
            onClick={() => setTab("eliminados")}
            className={`pb-2 px-4 font-semibold text-lg transition-colors ${
              tab === "eliminados"
                ? "border-b-2 border-red-600 text-red-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Papelera (Suspendidos)
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Spinner />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Nombre / Perfil
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Correo
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">Rol</th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Nivel
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {usuarios.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500">
                        No hay usuarios en esta sección.
                      </td>
                    </tr>
                  ) : (
                    usuarios.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="font-bold text-gray-800">
                            {u.perfil?.nombre || "Sin nombre"}{" "}
                            {u.perfil?.apellido || ""}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            ID: {u.id}
                          </div>
                        </td>
                        <td className="p-4 text-gray-600 text-sm">
                          {u.correo}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-bold ${getRolBadge(u.rol?.nombre)}`}
                          >
                            {u.rol?.nombre || "N/A"}
                          </span>
                        </td>
                        <td className="p-4 text-gray-600 text-sm font-medium">
                          {u.nivel ? `Nivel ${u.nivel}` : "-"}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-3">
                            {/* Acciones para usuarios activos */}
                            {tab === "activos" && user?.nivel === 3 && (
                              <button
                                onClick={() => handleEliminar(u.id, u.correo)}
                                disabled={procesando || user.id === u.id}
                                className={`text-sm font-medium ${
                                  user.id === u.id
                                    ? "text-gray-400 cursor-not-allowed"
                                    : "text-red-500 hover:underline"
                                }`}
                              >
                                {user.id === u.id
                                  ? "Tú (Tú mismo)"
                                  : "Suspender"}
                              </button>
                            )}

                            {/* Acciones para usuarios eliminados */}
                            {tab === "eliminados" && user?.nivel === 3 && (
                              <div className="flex gap-4">
                                <button
                                  onClick={() =>
                                    handleRestaurar(u.id, u.correo)
                                  }
                                  disabled={procesando}
                                  className="text-green-600 hover:underline text-sm font-medium"
                                >
                                  Restaurar
                                </button>
                                <button
                                  onClick={() =>
                                    handleEliminarDefinitivo(u.id, u.correo)
                                  }
                                  disabled={procesando}
                                  className="text-red-600 hover:underline text-sm font-bold"
                                >
                                  Borrar Def.
                                </button>
                              </div>
                            )}

                            {/* Mensaje para niveles inferiores */}
                            {user?.nivel < 3 && (
                              <span className="text-xs text-gray-400 italic">
                                Sin permisos (Nivel 3 requerido)
                              </span>
                            )}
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
              <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                <button
                  onClick={() => fetchUsuarios(page - 1, tab)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50 text-sm font-medium hover:bg-gray-100"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-600">
                  Página {meta.current_page} de {meta.last_page}
                </span>
                <button
                  onClick={() => fetchUsuarios(page + 1, tab)}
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

export default AdminUsuarios;
