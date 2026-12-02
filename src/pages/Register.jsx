import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../services/authService";
import ReCAPTCHA from "react-google-recaptcha";
import { Briefcase, Mail, Lock, User, ChevronLeft } from "lucide-react";
import { showError } from "../utils/alerts";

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
        showError("Error", "No se pudieron cargar los roles disponibles.");
      }
    };
    fetchRoles();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Verificar reCAPTCHA //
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
      const payload = { ...formData, "g-recaptcha-response": recaptchaToken };
      const data = await authService.register(payload);

      // Guardamos la sesión automáticamente //
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.usuario));

      // Redirigimos al dashboard //
      window.location.href = "/dashboard";
    } catch (err) {
      showError(
        "Error al registrar",
        err.response?.data?.message || "Verifica los datos e intenta de nuevo.",
      );

      // Si hay error, reseteamos el reCAPTCHA //
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel Izquierdo (Formulario) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-slate-50 p-6 relative">
        {/* Botón de regreso al catálogo (Ahora a la derecha, porque el form está a la izquierda) */}
        <Link
          to="/"
          className="absolute top-8 right-8 flex items-center gap-1 text-slate-500 hover:text-indigo-600 font-medium text-sm transition-colors"
        >
          Explorar vacantes
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>

        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
              Crea tu cuenta gratis
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              El punto de encuentro entre el mejor talento y las empresas
              líderes
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Selector de Rol */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                ¿Cuál es tu perfil?
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Briefcase className="h-5 w-5 text-slate-400" />
                </div>
                <select
                  name="rol_id"
                  value={formData.rol_id}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all bg-white appearance-none"
                  required
                >
                  <option value="" disabled>
                    Selecciona tu tipo de cuenta
                  </option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nombre completo o Empresa
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  placeholder="Ej. Ana García o Tech Solutions S.A."
                  required
                />
              </div>
            </div>

            {/* Correo */}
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
                  name="correo"
                  value={formData.correo}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  placeholder="nombre@dominio.com"
                  required
                />
              </div>
            </div>

            {/* Contraseña */}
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
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  placeholder="Mínimo 8 caracteres"
                  required
                  minLength="8"
                />
              </div>
            </div>

            {/* reCAPTCHA */}
            <div className="flex justify-center pt-2">
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white rounded-lg py-3 font-bold hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 mt-2 cursor-pointer active:scale-95"
            >
              {loading ? "Creando tu cuenta..." : "Comenzar ahora"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center">
            <span className="text-slate-400 text-sm">o continúa con</span>
          </div>

          <a
            href={`${import.meta.env.VITE_API_URL}/api/auth/google/redirect`}
            className="mt-3 w-full bg-white border border-slate-300 text-slate-700 rounded-lg py-2.5 flex items-center justify-center gap-3 hover:bg-slate-50 transition-colors font-medium shadow-sm"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Google
          </a>

          <p className="text-center text-sm text-slate-600 mt-6">
            ¿Ya formas parte de ODS8?{" "}
            <Link
              to="/login"
              className="text-indigo-600 font-bold hover:underline"
            >
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>

      {/* Panel Derecho (Branding) - Oculto en móviles */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-bl from-indigo-800 to-indigo-600 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="flex justify-end relative z-10">
          <Link
            to="/"
            className="flex items-center gap-2 text-white font-extrabold text-2xl hover:opacity-80 transition-opacity"
          >
            ODS8<span className="text-indigo-200 font-semibold">Empleos</span>
            <Briefcase className="w-8 h-8" />
          </Link>
        </div>

        <div className="relative z-10 text-right">
          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
            Conectamos talento con grandes oportunidades.
          </h1>
          <p className="text-indigo-100 text-lg leading-relaxed">
            Ya sea que busques impulsar tu carrera profesional o encontrar al
            candidato ideal para tu equipo, aquí empieza tu próximo éxito.
          </p>
        </div>

        <p className="text-indigo-200 text-sm relative z-10 text-right">
          © 2026 ODS8 Empleos. Trabajo decente y crecimiento económico.
        </p>
      </div>
    </div>
  );
};

export default Register;
