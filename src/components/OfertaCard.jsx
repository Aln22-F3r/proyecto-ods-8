import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFavoritos } from "../context/FavoritosContext"; // <-- NUEVO

const OfertaCard = ({ oferta }) => {
  const { user } = useAuth();
  const { toggleFavorito, esFavorito } = useFavoritos();
  const navigate = useNavigate();

  const logoUrl = oferta.logo
    ? oferta.logo.startsWith("http")
      ? oferta.logo
      : `http://localhost:8000${oferta.logo}`
    : "https://via.placeholder.com/100?text=Sin+Logo";

  const esFav = esFavorito(oferta.id);

  const handleFavorito = async (e) => {
    e.preventDefault(); // Evita que el clic navegue al detalle de la oferta
    if (!user) {
      navigate("/login");
      return;
    }
    await toggleFavorito(oferta.id);
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition relative ${oferta.destacada ? "border-2 border-yellow-400" : "border border-gray-200"}`}
    >
      {/* Botón de Favorito (Solo para Candidatos) */}
      {(user?.rol === "Candidato" || !user) && (
        <button
          onClick={handleFavorito}
          className="absolute top-2 right-2 z-10 p-2 bg-white rounded-full shadow hover:bg-gray-50 transition"
          title={esFav ? "Quitar de favoritos" : "Guardar en favoritos"}
        >
          <svg
            className={`w-6 h-6 ${esFav ? "text-red-500 fill-current" : "text-gray-400"}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            ></path>
          </svg>
        </button>
      )}

      {oferta.destacada && (
        <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 text-center">
          ⭐ OFERTA DESTACADA
        </div>
      )}

      {oferta.estado === "Cerrada" && (
        <div className="bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 text-center">
          OFERTA CERRADA
        </div>
      )}

      <div className="p-5">
        {/* ... el resto de la tarjeta se mantiene igual ... */}
        <div className="flex items-center gap-4 mb-4">
          <img
            src={logoUrl}
            alt={oferta.titulo}
            className="w-16 h-16 object-contain bg-gray-50 rounded border"
          />
          <div>
            <h3 className="font-bold text-lg text-gray-800 line-clamp-1">
              {oferta.titulo}
            </h3>
            <p className="text-sm text-gray-500">
              {oferta.usuario?.perfil?.nombre || oferta.empresa || "Empresa"}
            </p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <p className="text-sm text-gray-600 flex items-center gap-2">
            📍 <span>{oferta.ubicacion}</span>
          </p>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            💼 <span>{oferta.tipo_empleo}</span>
          </p>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            🏷️ <span>{oferta.categoria?.nombre || oferta.categoria}</span>
          </p>
        </div>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
          <span className="font-bold text-blue-600">
            ${Number(oferta.salario).toLocaleString("es-MX")} MXN
          </span>
          <Link
            to={`/oferta/${oferta.id}`}
            className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded hover:bg-blue-100 transition"
          >
            Ver Detalle
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OfertaCard;
