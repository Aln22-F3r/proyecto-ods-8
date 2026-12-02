import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";
import Navbar from "../../components/Navbar";
import {
  Users,
  Briefcase,
  FileText,
  ShieldCheck,
  ArrowRight,
  BarChart3,
  Layers,
} from "lucide-react";

const AdminDashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({ usuarios: 0, ofertas: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [resUsuarios, resOfertas] = await Promise.all([
          adminService.getUsuarios(1),
          adminService.getOfertas(1),
        ]);

        setStats({
          usuarios: resUsuarios?.total || 0,
          ofertas: resOfertas?.total || 0,
        });
      } catch (error) {
        console.error("Error cargando estadísticas", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Encabezado */}
        <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-200">
          <div className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 shrink-0">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
              Panel de Administración
            </h1>
            <p className="text-slate-500 mt-1 text-base sm:text-lg flex items-center gap-2 flex-wrap">
              <span>Bienvenido, {user?.perfil?.nombre || user?.correo}</span>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 rounded-full">
                Nivel {user?.nivel}
              </span>
            </p>
          </div>
        </div>

        {/* Tarjetas de Estadísticas */}
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          Resumen del Sistema
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] flex items-center justify-between">
            <div>
              <p className="text-slate-500 font-medium text-sm mb-1">
                Usuarios Registrados
              </p>
              <p className="text-4xl font-extrabold text-slate-800 tracking-tight">
                {stats.usuarios}
              </p>
            </div>
            <div className="w-16 h-16 bg-blue-50 border border-blue-100 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
              <Users className="w-8 h-8" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] flex items-center justify-between">
            <div>
              <p className="text-slate-500 font-medium text-sm mb-1">
                Ofertas Publicadas
              </p>
              <p className="text-4xl font-extrabold text-slate-800 tracking-tight">
                {stats.ofertas}
              </p>
            </div>
            <div className="w-16 h-16 bg-green-50 border border-green-100 text-green-600 rounded-2xl flex items-center justify-center shrink-0">
              <Briefcase className="w-8 h-8" />
            </div>
          </div>
        </div>

        {/* Módulos de Gestión */}
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          Módulos de Gestión
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Módulo Usuarios */}
          <Link
            to="/admin/usuarios"
            className="group bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex flex-col h-full"
          >
            <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              Gestión de Usuarios
            </h3>
            <p className="text-sm text-slate-500 mb-6 flex-1 leading-relaxed">
              Administra cuentas, suspende usuarios, restaura cuentas y gestiona
              roles del sistema.
            </p>
            <div className="pt-3 border-t border-slate-100 flex items-center text-indigo-600 font-semibold text-sm mt-auto">
              Administrar usuarios
              <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-150" />
            </div>
          </Link>

          {/* Módulo Ofertas */}
          <Link
            to="/admin/ofertas"
            className="group bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex flex-col h-full"
          >
            <div className="w-12 h-12 bg-green-50 border border-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              Gestión de Ofertas
            </h3>
            <p className="text-sm text-slate-500 mb-6 flex-1 leading-relaxed">
              Revisa el catálogo completo, elimina ofertas inapropiadas o
              restaura ofertas borradas.
            </p>
            <div className="pt-3 border-t border-slate-100 flex items-center text-indigo-600 font-semibold text-sm mt-auto">
              Administrar ofertas
              <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-150" />
            </div>
          </Link>

          {/* Módulo Logs */}
          <Link
            to="/admin/logs"
            className="group bg-white p-6 rounded-2xl border-[1.5px] border-slate-300 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] hover:shadow-md hover:border-indigo-300 active:scale-[0.98] transition-all duration-150 flex flex-col h-full"
          >
            <div className="w-12 h-12 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Logs</h3>
            <p className="text-sm text-slate-500 mb-6 flex-1 leading-relaxed">
              Consulta el historial completo de acciones realizadas por todos
              los usuarios del sistema.
            </p>
            <div className="pt-3 border-t border-slate-100 flex items-center text-indigo-600 font-semibold text-sm mt-auto">
              Ver historial
              <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-150" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
