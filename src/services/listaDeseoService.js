import apiClient from "../api/client";

export const listaDeseoService = {
  getMisFavoritos: async () => {
    const response = await apiClient.get("/candidato/lista-deseos");
    return response.data.data; // Retorna el array de favoritos
  },
  agregarFavorito: async (ofertaId) => {
    const response = await apiClient.post("/candidato/lista-deseos", {
      oferta_empleo_id: ofertaId,
    });
    return response.data;
  },
  eliminarFavorito: async (favoritoId) => {
    // Nota: el backend espera el ID del registro de lista_deseos, no el de la oferta
    const response = await apiClient.delete(
      `/candidato/lista-deseos/${favoritoId}`,
    );
    return response.data;
  },
};
