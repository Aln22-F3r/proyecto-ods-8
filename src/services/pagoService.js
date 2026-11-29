import apiClient from "../api/client";

export const pagoService = {
  // Pide al backend crear el PaymentIntent en Stripe //
  iniciarPagoDestacado: async (ofertaId) => {
    const response = await apiClient.post(
      `/empresa/ofertas/${ofertaId}/destacar`,
    );
    return response.data.data;
  },

  // Confirma al backend que Stripe ya cobró exitosamente //
  confirmarPago: async (pagoId, paymentIntentId) => {
    const response = await apiClient.post(
      `/empresa/pagos/${pagoId}/confirmar`,
      {
        payment_intent: paymentIntentId,
      },
    );
    return response.data;
  },
};
