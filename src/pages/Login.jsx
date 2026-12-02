import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Briefcase, Mail, Lock, ChevronLeft } from "lucide-react";
import { showError } from "../utils/alerts";

const Login = () => {
  // Datos para pruebas (puedes quitarlos después)
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const expired = new URLSearchParams(location.search).get("expired");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(correo, password);

    if (result.success) {
      const loggedUser = JSON.parse(localStorage.getItem("user"));

      if (loggedUser?.rol === "Administrador") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } else {
      showError("Error de autenticación", result.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel Izquierdo (Branding) - Oculto en móviles */}
      <div className="hidden lg:flex w-1/2 bg-indigo-600 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 text-white font-extrabold text-2xl relative z-10 hover:opacity-80 transition-opacity"
        >
          <Briefcase className="w-8 h-8" />
          ODS8<span className="text-indigo-200 font-semibold">Empleos</span>
        </Link>

        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
            Tu espacio profesional te espera de vuelta.
          </h1>
          <p className="text-indigo-100 text-lg leading-relaxed">
            Accede a tu panel para seguir tus postulaciones, descubrir nuevas
            vacantes o gestionar el talento de tu empresa.
          </p>
        </div>

        <p className="text-indigo-200 text-sm relative z-10">
          © 2026 ODS8 Empleos. Trabajo decente y crecimiento económico.
        </p>
      </div>

      {/* Panel Derecho (Formulario) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-slate-50 p-6 relative">
        {/* Botón de regreso al catálogo */}
        <Link
          to="/"
          className="absolute top-8 left-8 flex items-center gap-1 text-slate-500 hover:text-indigo-600 font-medium text-sm transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Explorar vacantes
        </Link>

        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800">
              ¡Hola de nuevo!
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              Accede a tu cuenta de candidato o empresa
            </p>
          </div>

          {expired && (
            <div className="bg-amber-50 text-amber-700 p-3 rounded-lg mb-6 text-sm border border-amber-200">
              Tu sesión expiró por seguridad. Por favor, vuelve a ingresar.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  placeholder="nombre@dominio.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white rounded-lg py-3 font-bold hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 cursor-pointer active:scale-95"
            >
              {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center">
            <span className="text-slate-400 text-sm">o continúa con</span>
          </div>

          <a
            href={`${import.meta.env.VITE_API_URL}/api/auth/google/redirect`}
            className="mt-4 w-full bg-white border border-slate-300 text-slate-700 rounded-lg py-2.5 flex items-center justify-center gap-3 hover:bg-slate-50 transition-colors font-medium shadow-sm"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Google
          </a>

          <p className="text-center text-sm text-slate-600 mt-8">
            ¿Aún no tienes cuenta?{" "}
            <Link
              to="/register"
              className="text-indigo-600 font-bold hover:underline"
            >
              Regístrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
