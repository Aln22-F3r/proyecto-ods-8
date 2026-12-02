import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Briefcase, Tag, Heart, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useFavoritos } from "../context/FavoritosContext";

const OfertaCard = ({ oferta }) => {
  const { user } = useAuth();
  const { toggleFavorito, esFavorito } = useFavoritos();
  const navigate = useNavigate();
  const [animating, setAnimating] = useState(false);

  const logoUrl = oferta.logo
    ? oferta.logo.startsWith("http")
      ? oferta.logo
      : `${import.meta.env.VITE_API_URL}${oferta.logo}`
    : "https://via.placeholder.com/100?text=Sin+Logo";

  const esFav = esFavorito(oferta.id);

  const handleFavorito = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }

    // Dispara la animación de latido solo al agregar a favoritos
    if (!esFav) {
      setAnimating(true);
      setTimeout(() => setAnimating(false), 350);
    }

    await toggleFavorito(oferta.id);
  };

  // Lógica de estilos para el contorno de la tarjeta //
  const cardStyle = oferta.destacada
    ? "border-2 border-amber-400 shadow-[0_4px_20px_-4px_rgba(251,191,36,0.3)] bg-white rounded-xl overflow-hidden relative transition-all duration-300 hover:-translate-y-1"
    : "m-[1px] border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] bg-white rounded-xl overflow-hidden relative transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md";
  return (
    <div className={cardStyle}>
      {/* Botón de Favorito */}
      {(user?.rol === "Candidato" || !user) && (
        <button
          onClick={handleFavorito}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full shadow-sm transition-all duration-200 cursor-pointer active:scale-75 ${
            esFav
              ? "bg-red-50/95 hover:bg-red-100"
              : "bg-white/90 hover:bg-white"
          } backdrop-blur-sm`}
          title={esFav ? "Quitar de favoritos" : "Guardar en favoritos"}
        >
          {/* Onda expansiva al agregar */}
          {animating && (
            <span className="absolute inset-0 rounded-full bg-red-400/40 animate-ping pointer-events-none" />
          )}

          <Heart
            className={`w-5 h-5 transition-all duration-300 ${
              animating ? "scale-135 -rotate-12" : "scale-100 rotate-0"
            } ${
              esFav
                ? "text-red-500 fill-red-500"
                : "text-slate-400 hover:text-red-400"
            }`}
          />
        </button>
      )}

      {/* Etiqueta de Destacada */}
      {oferta.destacada && (
        <div className="bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 flex items-center gap-1 justify-center">
          <Star className="w-3 h-3 fill-amber-900" />
          OFERTA DESTACADA
        </div>
      )}

      {/* Etiqueta de Cerrada */}
      {oferta.estado === "Cerrada" && (
        <div className="bg-slate-600 text-white text-xs font-bold px-3 py-1 text-center">
          OFERTA CERRADA
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start gap-4 mb-4 mt-1">
          <img
            src={logoUrl}
            alt={oferta.titulo}
            className="w-14 h-14 object-contain bg-slate-50 rounded-lg border border-slate-100 p-1"
          />
          <div className="pr-8">
            <h3 className="font-bold text-lg text-slate-800 line-clamp-2 leading-tight">
              {oferta.titulo}
            </h3>
            <p className="text-sm text-slate-500 font-medium mt-1">
              {oferta.usuario?.perfil?.nombre || oferta.empresa || "Empresa"}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 mb-5">
          <p className="text-sm text-slate-600 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span className="truncate">{oferta.ubicacion}</span>
          </p>
          <p className="text-sm text-slate-600 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-slate-400" />
            <span>{oferta.tipo_empleo}</span>
          </p>
          <p className="text-sm text-slate-600 flex items-center gap-2">
            <Tag className="w-4 h-4 text-slate-400" />
            <span>{oferta.categoria?.nombre || oferta.categoria}</span>
          </p>
        </div>

        <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-100">
          <span className="font-extrabold text-indigo-600 text-lg">
            ${Number(oferta.salario).toLocaleString("es-MX")}{" "}
            <span className="text-xs text-slate-400 font-medium">MXN</span>
          </span>
          <Link
            to={`/oferta/${oferta.id}`}
            className="text-sm font-bold bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-100 active:scale-95 transition-all duration-150"
          >
            Ver Detalle
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OfertaCard;
