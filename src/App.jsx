import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Register from "./pages/Register";
import OfertaDetail from "./pages/OfertaDetail";
import MisPostulaciones from "./pages/MisPostulaciones";
import PostulacionesRecibidas from "./pages/PostulacionesRecibidas";
import MiPerfil from "./pages/MiPerfil";
import MisOfertas from "./pages/MisOfertas";
import CrearOferta from "./pages/CrearOferta";
import { useAuth } from "./context/AuthContext";
import AuthCallback from "./pages/AuthCallback";
import MisFavoritos from "./pages/MisFavoritos";
import AdminRoute from "./guards/AdminRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminOfertas from "./pages/admin/AdminOfertas";
import AdminLogs from "./pages/admin/AdminLogs";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/oferta/:id" element={<OfertaDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        {/* Ruta Protegida */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-postulaciones"
          element={
            <ProtectedRoute>
              <MisPostulaciones />
            </ProtectedRoute>
          }
        />
        <Route
          path="/postulaciones-recibidas"
          element={
            <ProtectedRoute>
              <PostulacionesRecibidas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mi-perfil"
          element={
            <ProtectedRoute>
              <MiPerfil />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-ofertas"
          element={
            <ProtectedRoute>
              <MisOfertas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/crear-oferta"
          element={
            <ProtectedRoute>
              <CrearOferta />
            </ProtectedRoute>
          }
        />
        <Route
          path="/editar-oferta/:id"
          element={
            <ProtectedRoute>
              <CrearOferta />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-favoritos"
          element={
            <ProtectedRoute>
              <MisFavoritos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/usuarios"
          element={
            <AdminRoute>
              <AdminUsuarios />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/ofertas"
          element={
            <AdminRoute>
              <AdminOfertas />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/logs"
          element={
            <AdminRoute>
              <AdminLogs />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
