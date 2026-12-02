import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import ReCAPTCHA from "react-google-recaptcha";
import { showSuccess, showError } from "../utils/alerts";

const Register = () => {
  const [roles, setRoles] = useState([]);
  const [formData, setFormData] = useState({
    rol_id: "",
    nombre: "",
    correo: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  // Referencia para manipular el widget de reCAPTCHA (obtener token y resetear) //
  const recaptchaRef = useRef(null);

  // Cargar los roles al montar el componente //
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await authService.getRolesRegistro();
        setRoles(data);
        if (data.length > 0)
          setFormData((prev) => ({ ...prev, rol_id: data[0].id }));
      } catch (err) {
        showError("Error al cargar los roles disponibles.");
      }
    };
    fetchRoles();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Verificar que el usuario haya completado el reCAPTCHA //
    const recaptchaToken = recaptchaRef.current.getValue();
    if (!recaptchaToken) {
      showError(
        "Verificación requerida",
        "Por favor, marca la casilla de verificación para continuar.",
      );
      return;
    }

    setLoading(true);

    try {
      // 2. Incluir el token en los datos a enviar al backend //
      const payload = { ...formData, "g-recaptcha-response": recaptchaToken };

      const data = await authService.register(payload);

      // Guardamos la sesión automáticamente //
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.usuario));

      await showSuccess(
        "¡Registro exitoso!",
        "Tu cuenta ha sido creada correctamente.",
      );

      // Redirigimos al dashboard //
      window.location.href = "/dashboard";
    } catch (err) {
      showError(
        "Error al registrar",
        err.response?.data?.message ||
          "Error al registrar usuario. Verifica los datos.",
      );

      // 3. Si hay un error (ej. correo repetido), reseteamos el reCAPTCHA //
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Crear Cuenta
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Me registro como:
            </label>
            <select
              name="rol_id"
              value={formData.rol_id}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2 bg-white"
              required
            >
              <option value="" disabled>
                Selecciona un rol
              </option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nombre / Razón Social
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Correo Electrónico
            </label>
            <input
              type="email"
              name="correo"
              value={formData.correo}
              onChange={handleChange}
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
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              required
              minLength="8"
            />
          </div>

          {/* Componente de reCAPTCHA de Google */}
          <div className="flex justify-center pt-2">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white rounded-md py-2 hover:bg-green-700 transition disabled:bg-gray-400 mt-4"
          >
            {loading ? "Registrando..." : "Registrarse"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
