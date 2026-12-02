import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";
import { showSuccess, showError, showConfirm } from "../../utils/alerts";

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
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestión de Ofertas
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Total: {meta?.total || 0} ofertas en esta vista
            </p>
          </div>
          <Link to="/admin" className="text-blue-600 hover:underline">
            ← Volver al Panel
          </Link>
        </div>

        {/* Pestañas (Tabs) */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setTab("activas")}
            className={`pb-2 px-4 font-semibold text-lg transition-colors ${
              tab === "activas"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Ofertas Activas
          </button>
          <button
            onClick={() => setTab("eliminadas")}
            className={`pb-2 px-4 font-semibold text-lg transition-colors ${
              tab === "eliminadas"
                ? "border-b-2 border-red-600 text-red-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Papelera (Eliminadas)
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
                      Título / Empresa
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Categoría
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Estado
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Postulaciones
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ofertas.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500">
                        No hay ofertas en esta sección.
                      </td>
                    </tr>
                  ) : (
                    ofertas.map((oferta) => (
                      <tr key={oferta.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="font-bold text-gray-800">
                            {oferta.titulo}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {oferta.usuario?.perfil?.nombre ||
                              oferta.empresa ||
                              "Empresa"}
                          </div>
                        </td>
                        <td className="p-4 text-gray-600 text-sm">
                          {oferta.categoria?.nombre ||
                            oferta.categoria ||
                            "N/A"}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-bold ${
                              oferta.estado === "Abierta"
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {oferta.estado}
                          </span>
                          {oferta.destacada && (
                            <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold border border-yellow-300">
                              ⭐ Destacada
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-gray-700 font-medium">
                          {oferta.postulaciones_count || 0}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-3">
                            <Link
                              to={`/oferta/${oferta.id}`}
                              className="text-blue-600 hover:underline text-sm font-medium"
                            >
                              Ver
                            </Link>

                            {tab === "activas" && user?.nivel >= 2 && (
                              <button
                                onClick={() => handleEliminar(oferta.id)}
                                disabled={procesando}
                                className="text-red-500 hover:underline text-sm font-medium"
                              >
                                Eliminar
                              </button>
                            )}

                            {tab === "eliminadas" && user?.nivel === 3 && (
                              <>
                                <button
                                  onClick={() => handleRestaurar(oferta.id)}
                                  disabled={procesando}
                                  className="text-green-600 hover:underline text-sm font-medium"
                                >
                                  Restaurar
                                </button>
                                <button
                                  onClick={() =>
                                    handleEliminarDefinitivo(oferta.id)
                                  }
                                  disabled={procesando}
                                  className="text-red-700 hover:underline text-sm font-medium font-bold"
                                >
                                  Borrar Def.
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
              <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                <button
                  onClick={() => fetchOfertas(page - 1, tab)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-600">
                  Página {meta.current_page} de {meta.last_page}
                </span>
                <button
                  onClick={() => fetchOfertas(page + 1, tab)}
                  disabled={page === meta.last_page}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50"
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

export default AdminOfertas;
