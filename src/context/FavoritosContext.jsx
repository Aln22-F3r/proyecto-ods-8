import { createContext, useState, useContext, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { listaDeseoService } from "../services/listaDeseoService";
import { showError } from "../utils/alerts";

const FavoritosContext = createContext();

export const FavoritosProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [favoritos, setFavoritos] = useState([]); // Guarda los objetos { id, oferta_empleo_id }

  // Cargar favoritos cuando el usuario inicia sesión //
  const cargarFavoritos = async () => {
    if (isAuthenticated && user?.rol === "Candidato") {
      try {
        const data = await listaDeseoService.getMisFavoritos();
        setFavoritos(data);
      } catch (error) {
        console.error("Error al cargar favoritos", error);
      }
    } else {
      setFavoritos([]); // Limpiar si no es candidato o no está logueado
    }
  };

  useEffect(() => {
    cargarFavoritos();
  }, [user, isAuthenticated]);

  // Función para dar o quitar "Me gusta" //
  const toggleFavorito = async (ofertaId) => {
    if (!isAuthenticated)
      return {
        success: false,
        message: "Inicia sesión para guardar favoritos.",
      };
    if (user?.rol !== "Candidato")
      return {
        success: false,
        message: "Solo los candidatos pueden guardar favoritos.",
      };

    const favoritoExistente = favoritos.find(
      (f) => f.oferta_empleo_id === ofertaId,
    );

    try {
      if (favoritoExistente) {
        // Si ya existe, lo eliminamos usando el ID de la tabla lista_deseos //
        await listaDeseoService.eliminarFavorito(favoritoExistente.id);
        setFavoritos(favoritos.filter((f) => f.id !== favoritoExistente.id));
      } else {
        // Si no existe, lo agregamos //
        await listaDeseoService.agregarFavorito(ofertaId);
        // Recargamos para obtener el objeto completo con su ID //
        await cargarFavoritos();
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al procesar el favorito.",
      };
    }
  };

  // Verificar si una oferta está en favoritos //
  const esFavorito = (ofertaId) => {
    return favoritos.some((f) => f.oferta_empleo_id === ofertaId);
  };

  return (
    <FavoritosContext.Provider
      value={{ favoritos, toggleFavorito, esFavorito }}
    >
      {children}
    </FavoritosContext.Provider>
  );
};

// Devuelve un valor seguro si se llama fuera del Provider //
export const useFavoritos = () =>
  useContext(FavoritosContext) || {
    favoritos: [],
    esFavorito: () => false,
    toggleFavorito: () => {},
  };
