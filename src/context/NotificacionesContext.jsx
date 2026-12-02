import { createContext, useState, useContext, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { notificacionService } from "../services/notificacionService";

const NotificacionesContext = createContext();

export const NotificacionesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [notificaciones, setNotificaciones] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);

  const cargarNotificaciones = async () => {
    if (isAuthenticated) {
      try {
        const res = await notificacionService.getNotificaciones();
        setNotificaciones(res.data.data); // Paginador
        setNoLeidas(res.no_leidas);
      } catch (error) {
        console.error("Error cargando notificaciones", error);
      }
    }
  };

  useEffect(() => {
    cargarNotificaciones();
    // Opcional: Actualizar cada 60 segundos automáticamente //
    const interval = setInterval(cargarNotificaciones, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const marcarLeida = async (id) => {
    try {
      await notificacionService.marcarLeida(id);
      await cargarNotificaciones(); // Recargar para actualizar el badge
    } catch (error) {
      console.error(error);
    }
  };

  const marcarTodasLeidas = async () => {
    try {
      await notificacionService.marcarTodasLeidas();
      await cargarNotificaciones();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <NotificacionesContext.Provider
      value={{ notificaciones, noLeidas, marcarLeida, marcarTodasLeidas }}
    >
      {children}
    </NotificacionesContext.Provider>
  );
};

// Devuelve un valor seguro si se llama fuera del Provider //
export const useNotificaciones = () =>
  useContext(NotificacionesContext) || {
    notificaciones: [],
    noLeidas: 0,
    marcarLeida: () => {},
    marcarTodasLeidas: () => {},
  };
