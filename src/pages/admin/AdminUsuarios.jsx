import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { showConfirm, showSuccess, showError } from "../../utils/alerts";
import Spinner from "../../components/Spinner";
import Navbar from "../../components/Navbar";
import {
  ChevronLeft,
  UserX,
  RotateCcw,
  Trash2,
  ShieldCheck,
  Users,
} from "lucide-react";

const AdminUsuarios = () => {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [procesando, setProcesando] = useState(false);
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
      Administrador: "bg-indigo-100 text-indigo-700 border-indigo-200",
      Empresa: "bg-blue-100 text-blue-700 border-blue-200",
      Candidato: "bg-emerald-100 text-emerald-700 border-emerald-200",
    };
    return estilos[rol] || "bg-slate-100 text-slate-700 border-slate-200";
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado */}
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-200">
          <Link
            to="/admin"
            title="Volver al panel administrativo"
            className="p-2.5 bg-white rounded-full border border-slate-300 shadow-sm hover:bg-slate-100 hover:border-slate-400 active:scale-90 transition-all duration-150"
          >
            <ChevronLeft className="w-5 h-5 text-slate-700" />
          </Link>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                  Gestión de Usuarios
                </h1>
                {!loading && meta && (
                  <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-sm">
                    {meta.total} usuarios
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-sm mt-0.5">
                Administra el acceso y los roles del sistema.
              </p>
            </div>
          </div>
        </div>

        {/* Pestañas */}
        <div className="flex gap-2 sm:gap-6 mb-6 border-b border-slate-200 overflow-x-auto">
          <button
            onClick={() => setTab("activos")}
            className={`flex items-center gap-2 pb-3 px-3 font-bold text-sm sm:text-base whitespace-nowrap transition-all duration-150 border-b-[3px] cursor-pointer ${
              tab === "activos"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
          >
            <Users className="w-5 h-5" />
            Usuarios Activos
          </button>

          <button
            onClick={() => setTab("eliminados")}
            className={`flex items-center gap-2 pb-3 px-3 font-bold text-sm sm:text-base whitespace-nowrap transition-all duration-150 border-b-[3px] cursor-pointer ${
              tab === "eliminados"
                ? "border-red-500 text-red-600"
                : "border-transparent text-slate-500 hover:text-red-500 hover:border-slate-300"
            }`}
          >
            <UserX className="w-5 h-5" />
            Papelera (Suspendidos)
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] border-[1.5px] border-slate-300 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-slate-50 border-b-[1.5px] border-slate-300">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Usuario
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Correo
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Rol
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Nivel
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600 text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {usuarios.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-12 text-center">
                        <div className="flex flex-col items-center">
                          <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mb-3">
                            {tab === "activos" ? (
                              <Users className="w-7 h-7 text-slate-400" />
                            ) : (
                              <UserX className="w-7 h-7 text-slate-400" />
                            )}
                          </div>
                          <p className="font-bold text-slate-700">
                            No hay usuarios en esta sección.
                          </p>
                          <p className="text-sm text-slate-500 mt-1">
                            Los registros aparecerán aquí cuando estén
                            disponibles.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    usuarios.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-slate-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-800 text-base">
                            {u.perfil?.nombre || "Sin nombre"}{" "}
                            {u.perfil?.apellido || ""}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            ID: {u.id}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-600 text-sm font-medium">
                          {u.correo}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${getRolBadge(u.rol?.nombre)}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
                            {u.rol?.nombre || "N/A"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {u.nivel ? (
                            <span className="bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-max">
                              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                              Nivel {u.nivel}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            {/* Acciones para usuarios activos */}
                            {tab === "activos" && user?.nivel === 3 && (
                              <button
                                onClick={() => handleEliminar(u.id, u.correo)}
                                disabled={procesando || user.id === u.id}
                                className={`p-2.5 rounded-xl border transition-all duration-150 active:scale-95 ${
                                  user.id === u.id
                                    ? "text-slate-300 bg-slate-50 border-slate-200 cursor-not-allowed"
                                    : "text-slate-500 bg-white border-slate-200 hover:text-red-600 hover:bg-red-50 hover:border-red-200 cursor-pointer"
                                }`}
                                title={
                                  user.id === u.id
                                    ? "No puedes suspenderte a ti mismo"
                                    : "Suspender usuario"
                                }
                              >
                                <UserX className="w-5 h-5" />
                              </button>
                            )}

                            {/* Acciones para usuarios eliminados */}
                            {tab === "eliminados" && user?.nivel === 3 && (
                              <>
                                <button
                                  onClick={() =>
                                    handleRestaurar(u.id, u.correo)
                                  }
                                  disabled={procesando}
                                  className="p-2.5 text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-50 cursor-pointer"
                                  title="Restaurar usuario"
                                >
                                  <RotateCcw className="w-5 h-5" />
                                </button>

                                <button
                                  onClick={() =>
                                    handleEliminarDefinitivo(u.id, u.correo)
                                  }
                                  disabled={procesando}
                                  className="p-2.5 text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 hover:border-red-300 rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-50 cursor-pointer"
                                  title="Borrar definitivamente"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </>
                            )}

                            {/* Mensaje para niveles inferiores */}
                            {user?.nivel < 3 && (
                              <span className="text-xs text-slate-500 italic">
                                Nivel 3 requerido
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
              <div className="px-4 sm:px-6 py-4 border-t-[1.5px] border-slate-300 flex justify-between items-center gap-3 bg-slate-50">
                <button
                  onClick={() => fetchUsuarios(page - 1, tab)}
                  disabled={page === 1}
                  className="px-4 py-2 border-[1.5px] border-slate-300 rounded-xl bg-white text-sm font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 hover:border-slate-400 active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  Anterior
                </button>

                <span className="text-xs sm:text-sm font-semibold text-slate-600 text-center">
                  Página {meta.current_page} de {meta.last_page}
                </span>

                <button
                  onClick={() => fetchUsuarios(page + 1, tab)}
                  disabled={page === meta.last_page}
                  className="px-4 py-2 border-[1.5px] border-slate-300 rounded-xl bg-white text-sm font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 hover:border-slate-400 active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminUsuarios;
