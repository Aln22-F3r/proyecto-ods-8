import apiClient from "../api/client";

export const categoriaService = {
  getCategorias: async () => {
    const response = await apiClient.get("/categorias/listado");
    return response.data.data;
  },
};
