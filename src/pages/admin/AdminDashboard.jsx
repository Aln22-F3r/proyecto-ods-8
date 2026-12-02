import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";
import { showError } from "../../utils/alerts";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ usuarios: 0, ofertas: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Hacemos las peticiones en paralelo para que cargue más rápido //
        const [resUsuarios, resOfertas] = await Promise.all([
          adminService.getUsuarios(1),
          adminService.getOfertas(1),
        ]);

        // El paginador de Laravel tiene el total en la propiedad 'total' //
        setStats({
          usuarios: resUsuarios?.total || 0,
          ofertas: resOfertas?.total || 0,
        });
      } catch (error) {
        console.error("Error cargando estadísticas", error);
        showError(
          "Error al cargar las estadísticas",
          error.response?.data?.message ||
            "No se pudieron obtener los datos del sistema.",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      showError(
        "Error al cerrar sesión",
        error.response?.data?.message || "No se pudo cerrar la sesión.",
      );
    }
  };

  if (loading)
    return (
      <div className="p-12 flex justify-center">
        <Spinner />
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Barra superior del Admin */}
      <nav className="bg-slate-800 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🛡️</span>
            <h1 className="text-xl font-bold">Panel de Control</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">
              Admin: {user?.correo} (Nivel {user?.nivel})
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm font-bold transition"
            >
              Salir
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Resumen del Sistema
        </h2>

        {/* Tarjetas de estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500 flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm font-medium">
                Usuarios Registrados
              </p>
              <p className="text-4xl font-bold text-gray-800 mt-2">
                {stats.usuarios}
              </p>
            </div>
            <div className="text-5xl text-blue-100">👥</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500 flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm font-medium">
                Ofertas Publicadas
              </p>
              <p className="text-4xl font-bold text-gray-800 mt-2">
                {stats.ofertas}
              </p>
            </div>
            <div className="text-5xl text-green-100">💼</div>
          </div>
        </div>

        {/* Módulos de gestión */}
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Módulos de Gestión
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            to="/admin/usuarios"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 flex flex-col items-center text-center group"
          >
            <span className="text-4xl mb-4 group-hover:scale-110 transition-transform">
              👥
            </span>
            <h3 className="text-lg font-bold text-gray-800">
              Gestión de Usuarios
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Administra cuentas, roles, suspensiones y restauraciones.
            </p>
          </Link>

          <Link
            to="/admin/ofertas"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 flex flex-col items-center text-center group"
          >
            <span className="text-4xl mb-4 group-hover:scale-110 transition-transform">
              💼
            </span>
            <h3 className="text-lg font-bold text-gray-800">
              Gestión de Ofertas
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Revisa, elimina o restaura ofertas de empleo del sistema.
            </p>
          </Link>

          <Link
            to="/admin/logs"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 flex flex-col items-center text-center group"
          >
            <span className="text-4xl mb-4 group-hover:scale-110 transition-transform">
              📋
            </span>
            <h3 className="text-lg font-bold text-gray-800">
              Auditoría (Logs)
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Historial de acciones realizadas por todos los usuarios.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
