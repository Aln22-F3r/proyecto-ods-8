import apiClient from "../api/client";

export const ofertaService = {
  // ==================== OFERTAS PÚBLICAS ==================== //

  // Obtiene la lista de ofertas para la página principal //
  getOfertas: async (params = {}) => {
    // params puede incluir { search: "Laravel", categoria_id: 1 } //
    const response = await apiClient.get("/ofertas-publicas", { params });
    return response.data;
  },

  // ==================== DETALLE DE OFERTA ==================== //

  // Obtiene el detalle de una oferta específica (PÚBLICO) //
  getOfertaById: async (id) => {
    const response = await apiClient.get(`/ofertas-publicas/${id}`);
    return response.data.data;
  },

  // ==================== OFERTAS DE LA EMPRESA ==================== //

  getMisOfertas: async () => {
    const response = await apiClient.get("/empresa/ofertas");

    return response.data;
  },

  // ==================== CREAR OFERTA ==================== //

  crearOferta: async (formData) => {
    const response = await apiClient.post("/empresa/ofertas", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  // ==================== ACTUALIZAR OFERTA ==================== //

  actualizarOferta: async (id, formData) => {
    formData.append("_method", "PUT");

    const response = await apiClient.post(`/empresa/ofertas/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  // ==================== ELIMINAR OFERTA ==================== //

  eliminarOferta: async (id) => {
    const response = await apiClient.delete(`/empresa/ofertas/${id}`);

    return response.data;
  },

  cambiarEstado: async (id, nuevoEstado) => {
    const response = await apiClient.patch(`/empresa/ofertas/${id}/estado`, {
      estado: nuevoEstado,
    });
    return response.data;
  },
};
