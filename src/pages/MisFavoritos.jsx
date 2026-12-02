import { Link } from "react-router-dom";
import { useFavoritos } from "../context/FavoritosContext";
import OfertaCard from "../components/OfertaCard";
import Navbar from "../components/Navbar";
import { Heart, ChevronLeft, Search } from "lucide-react";

const MisFavoritos = () => {
  const { favoritos } = useFavoritos();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              title="Volver a mi panel"
              className="p-2.5 bg-white rounded-full border border-slate-300 shadow-sm hover:bg-slate-100 hover:border-slate-400 active:scale-90 transition-all duration-150"
            >
              <ChevronLeft className="w-5 h-5 text-slate-700" />
            </Link>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                <Heart className="w-6 h-6 text-red-500 fill-red-500" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                    Mis Favoritos
                  </h1>
                  <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-xs">
                    {favoritos.length}{" "}
                    {favoritos.length === 1 ? "guardada" : "guardadas"}
                  </span>
                </div>
                <p className="text-slate-500 text-sm mt-0.5">
                  Las vacantes que te interesan, listas para cuando decidas
                  postularte.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Estado Vacío (Si no hay favoritos) */}
        {favoritos.length === 0 ? (
          <div className="bg-white p-12 lg:p-20 text-center rounded-3xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] flex flex-col items-center justify-center mt-6">
            <div className="w-20 h-20 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2.5">
              Aún no tienes vacantes guardadas
            </h2>
            <p className="text-slate-500 max-w-md mx-auto mb-8 text-base leading-relaxed">
              Cuando encuentres una oferta que llame tu atención, toca el ícono
              del corazón para guardarla aquí y revisarla con calma más tarde.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-7 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-md shadow-indigo-200"
            >
              <Search className="w-5 h-5" />
              Explorar Catálogo de Empleos
            </Link>
          </div>
        ) : (
          /* Cuadrícula de Tarjetas */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritos.map((fav) => {
              // Validación defensiva: el backend puede devolver 'ofertaEmpleo' u 'oferta_empleo' //
              const oferta = fav.ofertaEmpleo || fav.oferta_empleo;
              return oferta ? (
                <OfertaCard key={fav.id} oferta={oferta} />
              ) : null;
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MisFavoritos;
