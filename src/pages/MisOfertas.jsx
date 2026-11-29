import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ofertaService } from "../services/ofertaService";
import Spinner from "../components/Spinner";

const MisOfertas = () => {
  const [ofertas, setOfertas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOfertas = async () => {
    try {
      const response = await ofertaService.getMisOfertas();
      setOfertas(response.data || response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfertas();
  }, []);

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta oferta?")) return;
    try {
      await ofertaService.eliminarOferta(id);
      fetchOfertas(); // Recargar
    } catch (error) {
      alert("Error al eliminar");
    }
  };

  if (loading)
    return (
      <div className="p-12 flex justify-center">
        <Spinner />
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Mis Ofertas de Empleo
          </h1>
          <div className="flex gap-4">
            <Link
              to="/dashboard"
              className="text-blue-600 hover:underline py-2"
            >
              ← Volver al panel
            </Link>
            <Link
              to="/crear-oferta"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-bold"
            >
              + Nueva Oferta
            </Link>
          </div>
        </div>

        {ofertas.length === 0 ? (
          <div className="bg-white p-8 text-center rounded shadow text-gray-500">
            No has publicado ofertas aún.
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4 text-gray-600">Título</th>
                  <th className="p-4 text-gray-600">Estado</th>
                  <th className="p-4 text-gray-600">Postulaciones</th>
                  <th className="p-4 text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {ofertas.map((oferta) => (
                  <tr key={oferta.id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-bold text-gray-800">
                      {oferta.titulo}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                        {oferta.estado}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/oferta/${oferta.id}`}
                          className="text-blue-600 hover:underline text-sm font-medium"
                        >
                          Ver
                        </Link>

                        <Link
                          to={`/editar-oferta/${oferta.id}`}
                          className="text-amber-600 hover:underline text-sm font-medium"
                        >
                          Editar
                        </Link>

                        <button
                          onClick={() => handleEliminar(oferta.id)}
                          className="text-red-500 hover:underline text-sm font-medium"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MisOfertas;
