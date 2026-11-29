import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { pagoService } from "../services/pagoService";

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
        setError(
          "El pago todavía no ha sido completado. Verifica su estado antes de continuar.",
        );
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />

      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={!stripe || loading}
          className="bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading
            ? "Procesando..."
            : `Pagar $${monto} ${moneda?.toUpperCase() || "MXN"}`}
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
    },
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl shadow-2xl max-w-md w-full">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-xl font-bold text-gray-800">Destacar Oferta</h2>

          <span className="text-blue-600 font-bold">
            ${pagoData.monto} {pagoData.moneda?.toUpperCase() || "MXN"}
          </span>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Al pagar, la oferta «{pagoData.oferta?.titulo}» aparecerá primero en
          el catálogo por 30 días.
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
      </div>
    </div>
  );
};

export default StripeCheckoutModal;
