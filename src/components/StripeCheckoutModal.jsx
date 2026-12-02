import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { pagoService } from "../services/pagoService";
import { X, Lock, ShieldCheck, CreditCard } from "lucide-react";

// Inicializa Stripe con la llave pública del .env //
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

// Subcomponente interno para manejar el formulario de Stripe //
const CheckoutForm = ({ pagoId, monto, moneda, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || loading) return;

    setLoading(true);
    setError(null);

    try {
      // 1. Stripe procesa el pago //
      const { error: submitError, paymentIntent } = await stripe.confirmPayment(
        {
          elements,
          redirect: "if_required",
        },
      );

      if (submitError) {
        setError(submitError.message);
        return;
      }

      // 2. Verificar que Stripe haya completado el pago //
      if (paymentIntent?.status !== "succeeded") {
        setError("El pago todavía no ha sido completado. Verifica su estado.");
        return;
      }

      // 3. Confirmar el pago en Laravel //
      await pagoService.confirmarPago(pagoId, paymentIntent.id);
      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Error al confirmar el pago en el servidor.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 mt-6">
      {/* Contenedor del formulario de Stripe */}
      <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
        <PaymentElement />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
          <X className="w-4 h-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={!stripe || loading}
          className="w-full sm:w-auto bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all disabled:bg-indigo-400 disabled:transform-none flex items-center justify-center gap-2"
        >
          {loading ? (
            "Procesando..."
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Pagar ${monto} {moneda?.toUpperCase() || "MXN"}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

// Componente Modal que envuelve todo //
const StripeCheckoutModal = ({ pagoData, onClose, onSuccess }) => {
  if (!pagoData) return null;

  const options = {
    clientSecret: pagoData.client_secret,
    appearance: {
      theme: "stripe",
      variables: {
        colorPrimary: "#4f46e5", // indigo-600
        colorBackground: "#ffffff",
        colorText: "#1e293b", // slate-800
      },
    },
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Cabecera del Modal */}
        <div className="bg-indigo-600 p-6 flex justify-between items-center text-white relative">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CreditCard className="w-6 h-6" />
              Destacar Oferta
            </h2>
            <p className="text-indigo-100 text-sm mt-1">
              Destaca tu oferta por 30 días
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors absolute top-4 right-4"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">
                Total a pagar
              </p>
              <p className="text-3xl font-extrabold text-slate-800">
                ${pagoData.monto}{" "}
                <span className="text-lg text-slate-400 font-medium">
                  {pagoData.moneda?.toUpperCase() || "MXN"}
                </span>
              </p>
            </div>
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-indigo-600" />
            </div>
          </div>

          <p className="text-sm text-slate-500 mb-6">
            Al completar el pago, la oferta{" "}
            <strong className="text-slate-700">
              «{pagoData.oferta?.titulo}»
            </strong>{" "}
            aparecerá primero en el catálogo.
          </p>

          <Elements stripe={stripePromise} options={options}>
            <CheckoutForm
              pagoId={pagoData.pago_id}
              monto={pagoData.monto}
              moneda={pagoData.moneda}
              onSuccess={onSuccess}
              onCancel={onClose}
            />
          </Elements>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Lock className="w-3 h-3" />
            Pagos seguros procesados por Stripe
          </div>
        </div>
      </div>
    </div>
  );
};

export default StripeCheckoutModal;
