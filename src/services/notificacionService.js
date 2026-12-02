import apiClient from "../api/client";

export const notificacionService = {
  // Obtener bandeja //
  getNotificaciones: async () => {
    const response = await apiClient.get("/notificaciones");
    return response.data; // Devuelve { no_leidas: X, data: { data: [...] } }
  },
  // Marcar una como leída //
  marcarLeida: async (id) => {
    const response = await apiClient.patch(`/notificaciones/${id}/leer`);
    return response.data;
  },
  // Marcar todas como leídas //
  marcarTodasLeidas: async () => {
    const response = await apiClient.patch("/notificaciones/leer-todas");
    return response.data;
  },
};
