import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { ofertaService } from "../services/ofertaService";
import { postulacionService } from "../services/postulacionService";

const Dashboard = () => {
  const { user } = useAuth();
  const [ultimaOferta, setUltimaOferta] = useState(null);
  const [ultimaPostulacion, setUltimaPostulacion] = useState(null);

  useEffect(() => {
    if (user?.rol === "Empresa") {
      const fetchEmpresaData = async () => {
        try {
          const ofertasRes = await ofertaService.getMisOfertas();
          const postulacionesRes =
            await postulacionService.getPostulacionesRecibidas();

          // Obtenemos los primeros elementos de las respuestas paginadas //
          if (ofertasRes.data?.length > 0) {
            setUltimaOferta(ofertasRes.data[0]);
          }

          if (postulacionesRes.data?.length > 0) {
            setUltimaPostulacion(postulacionesRes.data[0]);
          }
        } catch (error) {
          console.error("Error cargando datos de empresa", error);
        }
      };

      fetchEmpresaData();
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="p-8 max-w-4xl mx-auto">
        {/* Contenido principal */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">
            ¡Bienvenido, {user?.perfil?.nombre || user?.correo}!
          </h2>

          {/* VISTA PARA CANDIDATO */}
          {user?.rol === "Candidato" && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Aquí puedes gestionar tus postulaciones y tu perfil profesional.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <Link
                  to="/mis-postulaciones"
                  className="bg-blue-50 text-blue-700 p-4 rounded border border-blue-200 text-left hover:bg-blue-100 transition block"
                >
                  <span className="block font-bold text-lg mb-1">
                    Mis Postulaciones
                  </span>
                  <span className="text-sm">
                    Revisa el estado de tus aplicaciones.
                  </span>
                </Link>

                <Link
                  to="/mis-favoritos"
                  className="bg-red-50 text-red-700 p-4 rounded border border-red-200 text-left hover:bg-red-100 transition block"
                >
                  <span className="block font-bold text-lg mb-1">
                    Mis Favoritos
                  </span>
                  <span className="text-sm">
                    Ofertas que has guardado para después.
                  </span>
                </Link>

                <Link
                  to="/mi-perfil"
                  className="bg-gray-50 text-gray-700 p-4 rounded border border-gray-200 text-left hover:bg-gray-100 transition block"
                >
                  <span className="block font-bold text-lg mb-1">
                    Mi Perfil
                  </span>
                  <span className="text-sm">
                    Actualiza tu CV y datos de contacto.
                  </span>
                </Link>
              </div>
            </div>
          )}

          {/* VISTA PARA EMPRESA */}
          {user?.rol === "Empresa" && (
            <div className="space-y-4">
              <p className="text-gray-600 mb-4">
                Resumen de tu actividad reciente.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Última Oferta */}
                <div className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                    Última Oferta Publicada
                  </h3>

                  {ultimaOferta ? (
                    <div>
                      <p className="font-bold text-lg text-gray-800">
                        {ultimaOferta.titulo}
                      </p>
                      <p className="text-sm text-gray-500 mb-2">
                        {ultimaOferta.estado}
                      </p>
                      <Link
                        to="/mis-ofertas"
                        className="text-blue-600 text-sm hover:underline"
                      >
                        Ver mis ofertas →
                      </Link>
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm">
                      No has publicado ofertas.
                    </p>
                  )}
                </div>

                {/* Última Postulación */}
                <div className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                    Última Postulación Recibida
                  </h3>

                  {ultimaPostulacion ? (
                    <div>
                      <p className="font-bold text-lg text-gray-800">
                        {ultimaPostulacion.usuario}
                      </p>
                      <p className="text-sm text-gray-500 mb-2">
                        Para: {ultimaPostulacion.oferta}
                      </p>
                      <Link
                        to="/postulaciones-recibidas"
                        className="text-blue-600 text-sm hover:underline"
                      >
                        Ver postulaciones →
                      </Link>
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm">
                      Aún no has recibido postulaciones.
                    </p>
                  )}
                </div>
              </div>

              {/* Botones principales */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <Link
                  to="/mis-ofertas"
                  className="bg-green-50 text-green-700 p-4 rounded border border-green-200 hover:bg-green-100 transition block"
                >
                  <span className="block font-bold text-lg mb-1">
                    Gestionar Ofertas
                  </span>
                  <span className="text-sm">
                    Crear, editar o destacar ofertas.
                  </span>
                </Link>

                <Link
                  to="/postulaciones-recibidas"
                  className="bg-blue-50 text-blue-700 p-4 rounded border border-blue-200 hover:bg-blue-100 transition block"
                >
                  <span className="block font-bold text-lg mb-1">
                    Gestionar Postulaciones
                  </span>
                  <span className="text-sm">
                    Revisar CVs y estados de candidatos.
                  </span>
                </Link>
              </div>
            </div>
          )}

          {/* VISTA PARA ADMINISTRADOR */}
          {user?.rol === "Administrador" && (
            <div className="space-y-4">
              <p className="text-gray-600 mb-4">
                Tienes acceso total al sistema. Desde aquí puedes gestionar
                usuarios, ofertas, revisar la auditoría y los pagos.
              </p>

              {/* Botón directo al Panel de Administración */}
              <Link
                to="/admin"
                className="bg-slate-800 text-white px-8 py-4 rounded-lg font-bold inline-flex items-center justify-center w-full md:w-auto hover:bg-slate-700 transition shadow-lg text-lg gap-2"
              >
                Ir al Panel de Administración
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
