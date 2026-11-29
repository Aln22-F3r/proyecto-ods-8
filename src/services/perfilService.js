import apiClient from "../api/client";

export const perfilService = {
  getMiPerfil: async () => {
    const response = await apiClient.get("/perfil");
    return response.data.data;
  },
  // Nota: Para FormData, usamos POST y enviamos _method=PUT en el form data //
  actualizarPerfil: async (formData) => {
    const response = await apiClient.post("/perfil", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};
