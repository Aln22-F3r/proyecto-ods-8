import { useState, useEffect } from "react";
import { ofertaService } from "../services/ofertaService";
import OfertaCard from "../components/OfertaCard";
import Spinner from "../components/Spinner";
import Navbar from "../components/Navbar";
import { showError } from "../utils/alerts";

const Home = () => {
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOfertas = async () => {
      try {
        setLoading(true);
        const response = await ofertaService.getOfertas();

        // Validación defensiva: si response.data es un arreglo, lo usamos. Si no, dejamos un arreglo vacío //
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
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Contenido principal */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Encuentra tu próximo empleo
          </h2>
          <p className="text-gray-600">
            Explora las mejores ofertas laborales del mercado.
          </p>
        </div>

        {loading && <Spinner />}

        {/* Eliminamos la referencia a !error que causaba el colapso */}
        {!loading && ofertas.length === 0 && (
          <div className="text-center text-gray-500 py-12 bg-white rounded-lg shadow-sm">
            No hay ofertas disponibles en este momento.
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
