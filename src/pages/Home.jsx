import { useState, useEffect } from "react";
import { ofertaService } from "../services/ofertaService";
import OfertaCard from "../components/OfertaCard";
import Spinner from "../components/Spinner";
import { showError } from "../utils/alerts";
import Navbar from "../components/Navbar";
import { Search, Briefcase } from "lucide-react";

const Home = () => {
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados para el buscador //
  const [searchTerm, setSearchTerm] = useState(""); // Lo que el usuario escribe
  const [query, setQuery] = useState(""); // Lo que realmente se busca (al dar Enter)

  useEffect(() => {
    const fetchOfertas = async () => {
      try {
        setLoading(true);
        // Pasamos el query de búsqueda si es que existe //
        const params = query ? { search: query } : {};
        const response = await ofertaService.getOfertas(params);

        const listaOfertas = Array.isArray(response.data) ? response.data : [];
        setOfertas(listaOfertas);
      } catch (err) {
        showError(
          "Error al cargar las ofertas",
          "No se pudo conectar con el servidor. Intenta más tarde.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOfertas();
  }, [query]); // Se vuelve a ejecutar cuando 'query' cambia

  // Función al enviar el formulario de búsqueda //
  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(searchTerm.trim()); // Guardamos el término de búsqueda real
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white pt-20 pb-24 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-300 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
            Encuentra el empleo de tus sueños hoy mismo
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 mb-10 max-w-2xl mx-auto">
            Explora cientos de ofertas laborales en las mejores empresas del
            país. Tu próximo gran paso profesional está a un clic.
          </p>

          {/* Buscador Funcional */}
          <form
            onSubmit={handleSearch}
            className="bg-white p-2 rounded-xl shadow-lg max-w-2xl mx-auto flex items-center gap-2"
          >
            <div className="flex-1 flex items-center gap-2 px-3">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Puesto, palabra clave o empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-3 outline-none text-slate-700 placeholder-slate-400 bg-transparent"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors hidden sm:block"
            >
              Buscar
            </button>
          </form>
        </div>
      </section>

      {/* Contenido principal (Catálogo) */}
      <main className="max-w-6xl mx-auto px-4 py-12 flex-1 w-full -mt-8 relative z-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            {query ? `Resultados para "${query}"` : "Ofertas más recientes"}
          </h2>
          <span className="text-sm font-medium text-slate-500 bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200">
            {ofertas.length} vacantes
          </span>
        </div>

        {loading && (
          <div className="py-20">
            <Spinner />
          </div>
        )}

        {/* Estado vacío (Si no hay ofertas o la búsqueda no arrojó resultados) */}
        {!loading && ofertas.length === 0 && (
          <div className="text-center text-slate-500 py-16 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
            <div className="bg-slate-100 p-4 rounded-full mb-4">
              <Briefcase className="w-10 h-10 text-slate-400" />
            </div>
            <p className="text-lg font-medium text-slate-700">
              {query
                ? "No se encontraron ofertas"
                : "No hay ofertas disponibles"}
            </p>
            <p className="text-sm mt-2">
              {query
                ? `Intenta buscar con otras palabras clave.`
                : "Vuelve a revisar más tarde."}
            </p>
            {query && (
              <button
                onClick={() => {
                  setQuery("");
                  setSearchTerm("");
                }}
                className="mt-4 text-indigo-600 font-medium hover:underline"
              >
                Ver todas las ofertas
              </button>
            )}
          </div>
        )}

        {!loading && ofertas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ofertas.map((oferta) => (
              <OfertaCard key={oferta.id} oferta={oferta} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
