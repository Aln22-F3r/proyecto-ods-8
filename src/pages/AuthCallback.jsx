import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    const userJson = searchParams.get("user");

    if (token && userJson) {
      // Guardamos la sesión //
      localStorage.setItem("token", token);
      localStorage.setItem("user", userJson);

      // Forzamos recarga para que el AuthContext se actualice //
      window.location.href = "/dashboard";
    } else {
      // Si hubo un error (canceló el login, etc) //
      navigate("/login?error=google_failed");
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Autenticando con Google...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
