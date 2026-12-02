import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { pagoService } from "../services/pagoService";
import { ofertaService } from "../services/ofertaService";
import StripeCheckoutModal from "../components/StripeCheckoutModal";
import { showSuccess, showError, showConfirm } from "../utils/alerts";
import Spinner from "../components/Spinner";

const MisOfertas = () => {
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutData, setCheckoutData] = useState(null);

  const [eliminando, setEliminando] = useState(null);
  const [destacando, setDestacando] = useState(null);

  // Obtener ofertas //
  const fetchOfertas = async () => {
    try {
      const response = await ofertaService.getMisOfertas();
      setOfertas(response.data || response);
    } catch (error) {
      console.error("Error al obtener ofertas:", error);
      setOfertas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfertas();
  }, []);

  // Eliminar oferta //
  const handleEliminar = async (id) => {
    if (eliminando || destacando) return;

    // Usamos showConfirm en lugar de window.confirm //
    const confirmado = await showConfirm(
      "¿Eliminar oferta?",
      "La oferta se moverá a la papelera. Podrás restaurarla después.",
      "Sí, eliminar",
    );

    if (!confirmado) return;

    try {
      setEliminando(id);
      await ofertaService.eliminarOferta(id);
      await fetchOfertas();
      showSuccess("Oferta eliminada", "La oferta se ha movido a la papelera.");
    } catch (error) {
      showError(
        "Error",
        error.response?.data?.message || "No se pudo eliminar la oferta.",
      );
    } finally {
      setEliminando(null);
    }
  };

  // Iniciar pago para destacar oferta //
  const handleDestacar = async (id) => {
    if (eliminando || destacando) return;

    try {
      setDestacando(id);

      const data = await pagoService.iniciarPagoDestacado(id);
      setCheckoutData(data);
    } catch (error) {
      showError("Error al iniciar pago", error.response?.data?.message);
    } finally {
      setDestacando(null);
    }
  };

  // Pago completado //
  const handlePagoExitoso = async () => {
    setCheckoutData(null);
    showSuccess(
      "¡Pago exitoso!",
      "Tu oferta ahora está destacada en el catálogo.",
    );
    await fetchOfertas();
  };

  // Verificar si una oferta está destacada y vigente //
  const estaDestacada = (oferta) => {
    return (
      oferta.destacada &&
      oferta.destacada_hasta &&
      new Date(oferta.destacada_hasta) > new Date()
    );
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Spinner />
      </div>
    );
  }

  const handleCambiarEstado = async (id, estadoActual) => {
    if (eliminando || destacando) return;

    const nuevoEstado = estadoActual === "Abierta" ? "Cerrada" : "Abierta";

    const confirmado = await showConfirm(
      `¿${nuevoEstado === "Cerrada" ? "Cerrar" : "Reabrir"} oferta?`,
      `¿Estás seguro de que deseas ${nuevoEstado === "Cerrada" ? "cerrar" : "reabrir"} esta oferta?`,
      nuevoEstado === "Cerrada" ? "Sí, cerrar" : "Sí, reabrir",
    );

    if (!confirmado) return;

    try {
      // Usamos un estado local de carga rápido (puedes usar el de eliminando o crear uno nuevo) //
      setEliminando(id);
      await ofertaService.cambiarEstado(id, nuevoEstado);
      await fetchOfertas();

      showSuccess(
        nuevoEstado === "Cerrada" ? "Oferta cerrada" : "Oferta reabierta",
        nuevoEstado === "Cerrada"
          ? "La oferta se ha cerrado correctamente."
          : "La oferta se ha reabierto correctamente.",
      );
    } catch (error) {
      showError(
        "Error al cambiar el estado",
        error.response?.data?.message ||
          "No se pudo cambiar el estado de la oferta.",
      );
    } finally {
      setEliminando(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Mis Ofertas de Empleo
          </h1>

          <div className="flex flex-wrap gap-4 items-center">
            <Link
              to="/dashboard"
              className="text-blue-600 hover:underline py-2"
            >
              ← Volver al panel
            </Link>

            <Link
              to="/crear-oferta"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-bold transition"
            >
              + Nueva Oferta
            </Link>
          </div>
        </div>

        {/* Contenido */}
        {ofertas.length === 0 ? (
          <div className="bg-white p-8 text-center rounded-lg shadow text-gray-500">
            <p className="text-lg font-medium mb-2">
              No has publicado ofertas aún.
            </p>

            <p className="text-sm mb-5">
              Cuando publiques una oferta, aparecerá en esta sección.
            </p>

            <Link
              to="/crear-oferta"
              className="inline-block bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition font-medium"
            >
              Crear mi primera oferta
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-4 text-gray-600 font-semibold">Título</th>

                    <th className="p-4 text-gray-600 font-semibold">Estado</th>

                    <th className="p-4 text-gray-600 font-semibold">
                      Postulaciones
                    </th>

                    <th className="p-4 text-gray-600 font-semibold">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {ofertas.map((oferta) => (
                    <tr
                      key={oferta.id}
                      className="border-t hover:bg-gray-50 transition"
                    >
                      {/* Título */}
                      <td className="p-4 font-bold text-gray-800">
                        {oferta.titulo}
                      </td>

                      {/* Estado */}
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${
                            oferta.estado === "Abierta"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {oferta.estado}
                        </span>
                      </td>

                      {/* Postulaciones */}
                      <td className="p-4 text-gray-700 font-medium">
                        {oferta.postulaciones_count ??
                          oferta.postulaciones?.length ??
                          0}
                      </td>

                      {/* Acciones */}
                      <td className="p-4">
                        <div className="flex flex-wrap gap-3 items-center">
                          <Link
                            to={`/oferta/${oferta.id}`}
                            className="text-blue-600 hover:underline text-sm font-medium"
                          >
                            Ver
                          </Link>

                          <Link
                            to={`/editar-oferta/${oferta.id}`}
                            className="text-amber-600 hover:underline text-sm font-medium"
                          >
                            Editar
                          </Link>

                          <button
                            onClick={() => handleEliminar(oferta.id)}
                            disabled={
                              eliminando !== null || destacando !== null
                            }
                            className="text-red-500 hover:underline text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {eliminando === oferta.id
                              ? "Eliminando..."
                              : "Eliminar"}
                          </button>

                          <button
                            onClick={() =>
                              handleCambiarEstado(oferta.id, oferta.estado)
                            }
                            disabled={
                              eliminando !== null || destacando !== null
                            }
                            className={`text-sm font-medium hover:underline disabled:opacity-50 ${
                              oferta.estado === "Abierta"
                                ? "text-orange-500"
                                : "text-green-600"
                            }`}
                          >
                            {eliminando === oferta.id
                              ? "Procesando..."
                              : oferta.estado === "Abierta"
                                ? "Cerrar"
                                : "Reabrir"}
                          </button>

                          {/* Destacar oferta */}
                          {estaDestacada(oferta) ? (
                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded border border-yellow-300 text-xs font-bold">
                              ⭐ Destacada
                            </span>
                          ) : (
                            <button
                              onClick={() => handleDestacar(oferta.id)}
                              disabled={
                                destacando !== null || eliminando !== null
                              }
                              className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded text-sm font-bold hover:bg-yellow-500 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {destacando === oferta.id
                                ? "Procesando..."
                                : "Destacar"}
                            </button>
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

      {/* Modal de Stripe */}
      <StripeCheckoutModal
        pagoData={checkoutData}
        onClose={() => setCheckoutData(null)}
        onSuccess={handlePagoExitoso}
      />
    </div>
  );
};

export default MisOfertas;
