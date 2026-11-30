import { Link } from "react-router-dom";
import { useFavoritos } from "../context/FavoritosContext";
import OfertaCard from "../components/OfertaCard";

const MisFavoritos = () => {
  const { favoritos } = useFavoritos();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            Mis Ofertas Favoritas
          </h1>
          <Link to="/dashboard" className="text-blue-600 hover:underline">
            ← Volver al panel
          </Link>
        </div>

        {favoritos.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-lg shadow text-gray-500">
            <p className="text-lg font-medium mb-4">
              Aún no has guardado ninguna oferta.
            </p>
            <Link
              to="/"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Explorar Catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritos.map((fav) => {
              // El backend nos devuelve la relación ofertaEmpleo dentro del objeto favorito //
              const oferta = fav.ofertaEmpleo || fav.oferta_empleo;
              return oferta ? (
                <OfertaCard key={fav.id} oferta={oferta} />
              ) : null;
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MisFavoritos;
