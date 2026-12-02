import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { showError } from "../utils/alerts";

const Login = () => {
  const [correo, setCorreo] = useState("empresa@ejemplo.com"); // Pre-llenado para pruebas //
  const [password, setPassword] = useState("password123");

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const expired = new URLSearchParams(location.search).get("expired");

  useEffect(() => {
    if (expired) {
      showError("Sesión expirada", "Tu sesión expiró. Vuelve a ingresar.");
    }
  }, [expired]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await login(correo, password);

    if (result.success) {
      // Leemos el usuario para saber a dónde enviarlo //
      const loggedUser = JSON.parse(localStorage.getItem("user"));

      if (loggedUser?.rol === "Administrador") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Iniciar Sesión
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Correo
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white rounded-md py-2 hover:bg-blue-700 transition"
          >
            Entrar
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="text-gray-400 text-sm">o</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        <a
          href="http://localhost:8000/api/auth/google/redirect"
          className="w-full bg-white border border-gray-300 text-gray-700 rounded-md py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition font-medium"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="Google"
            className="w-5 h-5"
          />
          Continuar con Google
        </a>
      </div>
    </div>
  );
};

export default Login;
