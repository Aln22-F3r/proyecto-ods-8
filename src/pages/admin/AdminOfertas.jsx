import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";
import Navbar from "../../components/Navbar";
import { showSuccess, showError, showConfirm } from "../../utils/alerts";
import {
  ChevronLeft,
  Briefcase,
  Trash2,
  RotateCcw,
  Eye,
  Star,
  Users,
} from "lucide-react";

const AdminOfertas = () => {
  const { user } = useAuth();
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [procesando, setProcesando] = useState(false);

  // Estado para las pestañas: 'activas' o 'eliminadas' //
  const [tab, setTab] = useState("activas");

  const fetchOfertas = async (pageNumber = 1, currentTab = tab) => {
    try {
      setLoading(true);
      let response;

      if (currentTab === "activas") {
        response = await adminService.getOfertas(pageNumber);
      } else {
        response = await adminService.getOfertasEliminadas(pageNumber);
      }

      setOfertas(response.data || []);
      setMeta({
        total: response.total,
        current_page: response.current_page,
        last_page: response.last_page,
      });
      setPage(pageNumber);
    } catch (error) {
      console.error("Error al cargar ofertas", error);
      showError(
        "Error al cargar las ofertas",
        error.response?.data?.message || "No se pudieron cargar las ofertas.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfertas(1, tab);
  }, [tab]);

  // Acción: Eliminar (Soft Delete) //
  const handleEliminar = async (id) => {
    const confirmado = await showConfirm(
      "¿Enviar oferta a la papelera?",
      "La oferta dejará de estar disponible, pero podrás restaurarla después.",
      "Sí, eliminar",
    );

    if (!confirmado) return;

    try {
      setProcesando(true);
      await adminService.eliminarOferta(id);
      await showSuccess(
        "Oferta eliminada",
        "La oferta se envió a la papelera.",
      );
      await fetchOfertas(page, tab);
    } catch (error) {
      showError(
        "Error al eliminar",
        error.response?.data?.message || "No se pudo eliminar la oferta.",
      );
    } finally {
      setProcesando(false);
    }
  };

  // Acción: Restaurar //
  const handleRestaurar = async (id) => {
    const confirmado = await showConfirm(
      "¿Restaurar oferta?",
      "La oferta volverá a estar disponible en la sección de ofertas activas.",
      "Sí, restaurar",
    );

    if (!confirmado) return;

    try {
      setProcesando(true);
      await adminService.restaurarOferta(id);
      await showSuccess(
        "Oferta restaurada",
        "La oferta se restauró correctamente.",
      );
      await fetchOfertas(page, tab);
    } catch (error) {
      showError(
        "Error al restaurar",
        error.response?.data?.message || "No se pudo restaurar la oferta.",
      );
    } finally {
      setProcesando(false);
    }
  };

  // Acción: Borrado Físico //
  const handleEliminarDefinitivo = async (id) => {
    const confirmado = await showConfirm(
      "¿Eliminar definitivamente?",
      "Esta acción no se puede deshacer. La oferta se eliminará permanentemente.",
      "Sí, eliminar definitivamente",
    );

    if (!confirmado) return;

    try {
      setProcesando(true);
      await adminService.eliminarOfertaDefinitivo(id);
      await showSuccess(
        "Oferta eliminada definitivamente",
        "La oferta se eliminó permanentemente.",
      );
      await fetchOfertas(page, tab);
    } catch (error) {
      // El backend bloquea el borrado si hay postulaciones //
      showError(
        "Error al eliminar definitivamente",
        error.response?.data?.message ||
          "No se pudo eliminar definitivamente la oferta.",
      );
    } finally {
      setProcesando(false);
    }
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
              <Briefcase className="w-6 h-6 text-indigo-600" />
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                  Gestión de Ofertas
                </h1>

                {!loading && meta && (
                  <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-sm">
                    {meta.total} ofertas
                  </span>
                )}
              </div>

              <p className="text-slate-500 text-sm mt-0.5">
                Administra las ofertas laborales y su disponibilidad.
              </p>
            </div>
          </div>
        </div>

        {/* Pestañas */}
        <div className="flex gap-2 sm:gap-6 mb-6 border-b border-slate-200 overflow-x-auto">
          <button
            onClick={() => setTab("activas")}
            className={`flex items-center gap-2 pb-3 px-3 font-bold text-sm sm:text-base whitespace-nowrap transition-all duration-150 border-b-[3px] cursor-pointer ${
              tab === "activas"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
          >
            <Briefcase className="w-5 h-5" />
            Ofertas Activas
          </button>

          <button
            onClick={() => setTab("eliminadas")}
            className={`flex items-center gap-2 pb-3 px-3 font-bold text-sm sm:text-base whitespace-nowrap transition-all duration-150 border-b-[3px] cursor-pointer ${
              tab === "eliminadas"
                ? "border-red-500 text-red-600"
                : "border-transparent text-slate-500 hover:text-red-500 hover:border-slate-300"
            }`}
          >
            <Trash2 className="w-5 h-5" />
            Papelera (Eliminadas)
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
                      Título / Empresa
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Categoría
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Estado
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600 text-center">
                      Postulaciones
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-600 text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {ofertas.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-12 text-center">
                        <div className="flex flex-col items-center">
                          <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mb-3">
                            {tab === "activas" ? (
                              <Briefcase className="w-7 h-7 text-slate-400" />
                            ) : (
                              <Trash2 className="w-7 h-7 text-slate-400" />
                            )}
                          </div>

                          <p className="font-bold text-slate-700">
                            No hay ofertas en esta sección.
                          </p>

                          <p className="text-sm text-slate-500 mt-1">
                            Las ofertas aparecerán aquí cuando estén
                            disponibles.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    ofertas.map((oferta) => (
                      <tr
                        key={oferta.id}
                        className="hover:bg-slate-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-800 text-base">
                            {oferta.titulo}
                          </div>

                          <div className="text-xs text-slate-500 mt-1">
                            {oferta.usuario?.perfil?.nombre ||
                              oferta.empresa ||
                              "Empresa"}
                          </div>

                          <div className="text-xs text-slate-400 mt-1">
                            ID: {oferta.id}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                            {oferta.categoria?.nombre ||
                              oferta.categoria ||
                              "N/A"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-col items-start gap-2">
                            <span
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${
                                oferta.estado === "Abierta"
                                  ? "bg-green-100 text-green-800 border-green-300"
                                  : "bg-slate-100 text-slate-700 border-slate-300"
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
                              {oferta.estado}
                            </span>

                            {oferta.destacada && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-800 rounded-full text-xs font-bold border border-amber-300">
                                <Star className="w-3.5 h-3.5 fill-current" />
                                Destacada
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center justify-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold">
                            <Users className="w-3.5 h-3.5" />
                            {oferta.postulaciones_count || 0}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <Link
                              to={`/oferta/${oferta.id}`}
                              className="p-2.5 text-indigo-600 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300 rounded-xl transition-all duration-150 active:scale-95"
                              title="Ver oferta"
                            >
                              <Eye className="w-5 h-5" />
                            </Link>

                            {tab === "activas" && user?.nivel >= 2 && (
                              <button
                                onClick={() => handleEliminar(oferta.id)}
                                disabled={procesando}
                                className="p-2.5 text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 hover:border-red-300 rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                title="Eliminar oferta"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            )}

                            {tab === "eliminadas" && user?.nivel === 3 && (
                              <>
                                <button
                                  onClick={() => handleRestaurar(oferta.id)}
                                  disabled={procesando}
                                  className="p-2.5 text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                  title="Restaurar oferta"
                                >
                                  <RotateCcw className="w-5 h-5" />
                                </button>

                                <button
                                  onClick={() =>
                                    handleEliminarDefinitivo(oferta.id)
                                  }
                                  disabled={procesando}
                                  className="p-2.5 text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 hover:border-red-300 rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                  title="Borrar definitivamente"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </>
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
                  onClick={() => fetchOfertas(page - 1, tab)}
                  disabled={page === 1}
                  className="px-4 py-2 border-[1.5px] border-slate-300 rounded-xl bg-white text-sm font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 hover:border-slate-400 active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  Anterior
                </button>

                <span className="text-xs sm:text-sm font-semibold text-slate-600 text-center">
                  Página {meta.current_page} de {meta.last_page}
                </span>

                <button
                  onClick={() => fetchOfertas(page + 1, tab)}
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

export default AdminOfertas;
