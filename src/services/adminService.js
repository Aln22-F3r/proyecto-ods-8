import apiClient from "../api/client";

export const adminService = {
  // Usuarios (El backend los envuelve en 'data') //
  getUsuarios: async (page = 1) => {
    const response = await apiClient.get(`/admin/usuarios?page=${page}`);
    return response.data.data; // Devuelve el paginador con total, current_page, etc.
  },
  eliminarUsuario: async (id) => {
    const response = await apiClient.delete(`/admin/usuarios/${id}`);
    return response.data;
  },
  restaurarUsuario: async (id) => {
    const response = await apiClient.patch(`/admin/usuarios/${id}/restaurar`);
    return response.data;
  },

  // Borrado físico definitivo (Solo Nivel 3) //
  eliminarUsuarioDefinitivo: async (id) => {
    const response = await apiClient.delete(`/admin/usuarios/${id}/definitivo`);
    return response.data;
  },

  getUsuariosEliminados: async (page = 1) => {
    const response = await apiClient.get(
      `/admin/usuarios/eliminados?page=${page}`,
    );
    return response.data.data;
  },
  restaurarUsuario: async (id) => {
    const response = await apiClient.patch(`/admin/usuarios/${id}/restaurar`);
    return response.data;
  },

  // Ofertas (El backend devuelve el paginador directo) //
  getOfertas: async (page = 1) => {
    const response = await apiClient.get(`/admin/ofertas?page=${page}`);
    return response.data;
  },
  getOfertasEliminadas: async (page = 1) => {
    const response = await apiClient.get(
      `/admin/ofertas/eliminados?page=${page}`,
    );
    return response.data;
  },
  eliminarOferta: async (id) => {
    const response = await apiClient.delete(`/admin/ofertas/${id}`);
    return response.data;
  },
  restaurarOferta: async (id) => {
    const response = await apiClient.patch(`/admin/ofertas/${id}/restaurar`);
    return response.data;
  },
  eliminarOfertaDefinitivo: async (id) => {
    const response = await apiClient.delete(`/admin/ofertas/${id}/definitivo`);
    return response.data;
  },

  // Logs de Auditoría //
  getLogs: async (page = 1) => {
    const response = await apiClient.get(`/admin/logs?page=${page}`);
    return response.data.data; // El backend lo envuelve en 'data' //
  },
};
