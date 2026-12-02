import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { pagoService } from "../services/pagoService";
import { ofertaService } from "../services/ofertaService";
import StripeCheckoutModal from "../components/StripeCheckoutModal";
import { showSuccess, showError, showConfirm } from "../utils/alerts";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import {
  Plus,
  ChevronLeft,
  Briefcase,
  Eye,
  Pencil,
  Lock,
  Unlock,
  Star,
  Trash2,
  Users,
  CalendarDays,
} from "lucide-react";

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

  // Cambiar Estado (Cerrar/Reabrir) //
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
      setEliminando(id); // Reutilizamos el estado de carga
      await ofertaService.cambiarEstado(id, nuevoEstado);
      await fetchOfertas();
      showSuccess(
        nuevoEstado === "Cerrada" ? "Oferta cerrada" : "Oferta reabierta",
        `La oferta se ha ${nuevoEstado === "Cerrada" ? "cerrado" : "reabierto"} correctamente.`,
      );
    } catch (error) {
      showError(
        "Error al cambiar el estado",
        error.response?.data?.message || "No se pudo cambiar el estado.",
      );
    } finally {
      setEliminando(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              title="Volver a mi panel"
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
                    Mis Ofertas
                  </h1>
                  {!loading && (
                    <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-xs">
                      {ofertas.length}{" "}
                      {ofertas.length === 1 ? "publicada" : "publicadas"}
                    </span>
                  )}
                </div>
                <p className="text-slate-500 text-sm mt-0.5">
                  Gestiona, destaca y administra el estado de tus vacantes.
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/crear-oferta"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-lg shadow-indigo-200 cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-5 h-5" />
            Nueva Oferta
          </Link>
        </div>

        {/* Contenido */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner />
          </div>
        ) : ofertas.length === 0 ? (
          /* Estado Vacío */
          <div className="bg-white p-12 lg:p-20 text-center rounded-3xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] flex flex-col items-center justify-center mt-6">
            <div className="w-20 h-20 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center mb-6">
              <Briefcase className="w-10 h-10 text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2.5">
              No has publicado ofertas
            </h2>
            <p className="text-slate-500 max-w-md mx-auto mb-8 text-base leading-relaxed">
              Publica tu primera oferta de empleo para empezar a recibir
              postulaciones de los mejores candidatos.
            </p>
            <Link
              to="/crear-oferta"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-7 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-md shadow-indigo-200 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              Crear mi primera oferta
            </Link>
          </div>
        ) : (
          /* Tabla de Ofertas */
          <div className="bg-white rounded-2xl shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] border-[1.5px] border-slate-300 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left border-collapse">
                <thead className="bg-slate-50/90 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Oferta
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Estado
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 text-center">
                      Postulaciones
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {ofertas.map((oferta) => (
                    <tr
                      key={oferta.id}
                      className={`transition-colors ${
                        estaDestacada(oferta)
                          ? "bg-amber-50/25 hover:bg-amber-50/45"
                          : "hover:bg-slate-50/90"
                      }`}
                    >
                      {/* Título y Fecha */}
                      <td className="px-6 py-5">
                        <div className="font-bold text-slate-800 text-lg leading-snug">
                          {oferta.titulo}
                        </div>
                        <div className="text-xs font-medium text-slate-500 mt-1.5 inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
                          <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                          Publicada:{" "}
                          {new Date(oferta.created_at).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Estado y Destacada */}
                      <td className="px-6 py-5">
                        <div className="flex flex-col items-start gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                              oferta.estado === "Abierta"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                : "bg-slate-100 text-slate-700 border-slate-300"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                            {oferta.estado}
                          </span>
                          {estaDestacada(oferta) && (
                            <span className="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 text-[10px] font-extrabold inline-flex items-center gap-1 uppercase tracking-wider">
                              <Star className="w-3 h-3 fill-amber-900" />{" "}
                              Destacada
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Postulaciones */}
                      <td className="px-6 py-5 text-center">
                        <div className="inline-flex items-center justify-center gap-2 bg-slate-100 border border-slate-200/90 px-3.5 py-1.5 rounded-xl text-slate-800 font-bold text-sm">
                          <Users className="w-4 h-4 text-slate-500" />
                          {oferta.postulaciones_count ??
                            oferta.postulaciones?.length ??
                            0}
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="inline-flex items-center gap-1 bg-slate-50/90 p-1 rounded-xl border border-slate-200/80">
                            {/* Ver */}
                            <Link
                              to={`/oferta/${oferta.id}`}
                              className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-white active:scale-90 rounded-lg transition-all duration-150"
                              title="Ver oferta"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {/* Editar */}
                            <Link
                              to={`/editar-oferta/${oferta.id}`}
                              className="p-2 text-slate-600 hover:text-amber-600 hover:bg-white active:scale-90 rounded-lg transition-all duration-150"
                              title="Editar oferta"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>

                            {/* Cerrar / Reabrir */}
                            <button
                              onClick={() =>
                                handleCambiarEstado(oferta.id, oferta.estado)
                              }
                              disabled={
                                eliminando !== null || destacando !== null
                              }
                              className={`p-2 rounded-lg active:scale-90 transition-all duration-150 cursor-pointer disabled:opacity-50 ${
                                oferta.estado === "Abierta"
                                  ? "text-slate-600 hover:text-orange-600 hover:bg-white"
                                  : "text-slate-600 hover:text-emerald-600 hover:bg-white"
                              }`}
                              title={
                                oferta.estado === "Abierta"
                                  ? "Cerrar oferta"
                                  : "Reabrir oferta"
                              }
                            >
                              {oferta.estado === "Abierta" ? (
                                <Lock className="w-4 h-4" />
                              ) : (
                                <Unlock className="w-4 h-4" />
                              )}
                            </button>

                            {/* Destacar */}
                            {!estaDestacada(oferta) && (
                              <button
                                onClick={() => handleDestacar(oferta.id)}
                                disabled={
                                  destacando !== null || eliminando !== null
                                }
                                className="p-2 text-slate-600 hover:text-amber-600 hover:bg-amber-50 active:scale-90 rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50"
                                title="Destacar oferta"
                              >
                                <Star className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          {/* Eliminar */}
                          <button
                            onClick={() => handleEliminar(oferta.id)}
                            disabled={
                              eliminando !== null || destacando !== null
                            }
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 active:scale-90 rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50 ml-1"
                            title="Eliminar oferta"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
