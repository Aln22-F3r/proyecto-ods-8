import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  FileText,
  Heart,
  User,
  Briefcase,
  Users,
  Clock,
  ArrowRight,
  LayoutGrid,
} from "lucide-react";
import { ofertaService } from "../services/ofertaService";
import { postulacionService } from "../services/postulacionService";

const Dashboard = () => {
  const { user } = useAuth();

  // Estados para la actividad reciente de la empresa //
  const [ultimaOferta, setUltimaOferta] = useState(null);
  const [ultimaPostulacion, setUltimaPostulacion] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (user?.rol === "Empresa") {
      const fetchEmpresaData = async () => {
        try {
          const [ofertasRes, postulacionesRes] = await Promise.all([
            ofertaService.getMisOfertas(),
            postulacionService.getPostulacionesRecibidas(),
          ]);

          // Validación defensiva: extraer el primer elemento si existe //
          if (ofertasRes.data?.length > 0) setUltimaOferta(ofertasRes.data[0]);
          if (postulacionesRes.data?.length > 0)
            setUltimaPostulacion(postulacionesRes.data[0]);
        } catch (error) {
          console.error("Error cargando actividad de empresa", error);
        } finally {
          setLoadingData(false);
        }
      };
      fetchEmpresaData();
    } else {
      setLoadingData(false);
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado de Bienvenida */}
        <div className="mb-10 pb-6 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            ¡Hola, {user?.perfil?.nombre || user?.correo}!
          </h1>
          <p className="text-slate-500 mt-2 text-base sm:text-lg flex items-center gap-2 flex-wrap">
            <span>Este es tu panel de control como</span>
            <span className="font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-3 py-0.5 rounded-full text-sm">
              {user?.rol}
            </span>
          </p>
        </div>

        {/* ==================== VISTA CANDIDATO ==================== */}
        {user?.rol === "Candidato" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tarjeta Mis Postulaciones */}
            <Link
              to="/mis-postulaciones"
              className="group bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex flex-col"
            >
              <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">
                Mis Postulaciones
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed flex-1">
                Revisa el estado de tus aplicaciones y da seguimiento a tu
                proceso.
              </p>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center text-blue-600 font-semibold text-sm">
                Ver postulaciones
                <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-150" />
              </div>
            </Link>

            {/* Tarjeta Mis Favoritos */}
            <Link
              to="/mis-favoritos"
              className="group bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex flex-col"
            >
              <div className="w-12 h-12 bg-red-50 border border-red-100 text-red-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">
                Mis Favoritos
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed flex-1">
                Las ofertas que has guardado para revisar más tarde.
              </p>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center text-red-500 font-semibold text-sm">
                Ver favoritos
                <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-150" />
              </div>
            </Link>

            {/* Tarjeta Mi Perfil */}
            <Link
              to="/mi-perfil"
              className="group bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex flex-col"
            >
              <div className="w-12 h-12 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">
                Mi Perfil
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed flex-1">
                Mantén tu currículum y datos de contacto actualizados.
              </p>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center text-slate-700 font-semibold text-sm">
                Editar perfil
                <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-150" />
              </div>
            </Link>
          </div>
        )}

        {/* ==================== VISTA EMPRESA ==================== */}
        {user?.rol === "Empresa" && (
          <div className="space-y-8">
            {/* Sección: Actividad Reciente */}
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                Actividad Reciente
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Última Oferta */}
                <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Última Oferta Publicada
                    </h3>
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-indigo-600" />
                    </div>
                  </div>
                  {loadingData ? (
                    <div className="animate-pulse h-12 bg-slate-100 rounded-lg"></div>
                  ) : ultimaOferta ? (
                    <div>
                      <p className="font-bold text-lg text-slate-800 line-clamp-1">
                        {ultimaOferta.titulo}
                      </p>
                      <p className="text-sm text-slate-500 mt-1 mb-3">
                        Estado:{" "}
                        <span className="font-semibold text-green-600">
                          {ultimaOferta.estado}
                        </span>
                      </p>
                      <Link
                        to="/mis-ofertas"
                        className="text-indigo-600 text-sm font-semibold hover:underline active:scale-95 inline-flex items-center gap-1 transition-transform duration-150"
                      >
                        Gestionar ofertas <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm italic">
                      No has publicado ofertas aún.
                    </p>
                  )}
                </div>

                {/* Última Postulación */}
                <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Última Postulación
                    </h3>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                      <Users className="w-4 h-4 text-blue-600" />
                    </div>
                  </div>
                  {loadingData ? (
                    <div className="animate-pulse h-12 bg-slate-100 rounded-lg"></div>
                  ) : ultimaPostulacion ? (
                    <div>
                      <p className="font-bold text-lg text-slate-800 line-clamp-1">
                        {ultimaPostulacion.usuario}
                      </p>
                      <p className="text-sm text-slate-500 mt-1 mb-3">
                        Para: {ultimaPostulacion.oferta}
                      </p>
                      <Link
                        to="/postulaciones-recibidas"
                        className="text-indigo-600 text-sm font-semibold hover:underline active:scale-95 inline-flex items-center gap-1 transition-transform duration-150"
                      >
                        Ver todas las postulaciones{" "}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm italic">
                      Aún no has recibido postulaciones.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Sección: Gestión Principal */}
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-indigo-600" />
                Gestión Principal
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link
                  to="/mis-ofertas"
                  className="group bg-indigo-600 p-8 rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all duration-150 flex items-center gap-6"
                >
                  <div className="bg-white/20 p-4 rounded-xl group-hover:scale-105 transition-transform duration-200">
                    <Briefcase className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">
                      Mis Ofertas
                    </h3>
                    <p className="text-indigo-100 text-sm">
                      Crea, edita o destaca tus ofertas de empleo.
                    </p>
                  </div>
                </Link>

                <Link
                  to="/postulaciones-recibidas"
                  className="group bg-white p-8 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex items-center gap-6"
                >
                  <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-600 group-hover:scale-105 transition-transform duration-200">
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 mb-1">
                      Postulaciones Recibidas
                    </h3>
                    <p className="text-slate-500 text-sm">
                      Revisa los CVs y contacta a los candidatos.
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
