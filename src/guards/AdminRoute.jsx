import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <div className="p-8 text-center">Cargando...</div>;

  // Si no está autenticado o no es administrador, lo mandamos a su dashboard normal //
  if (!isAuthenticated || user?.rol !== "Administrador") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default AdminRoute;
