import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotificaciones } from "../context/NotificacionesContext";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { notificaciones, noLeidas, marcarLeida, marcarTodasLeidas } =
    useNotificaciones();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-sm py-3 px-6 flex justify-between items-center sticky top-0 z-40">
      {/* Logo / Inicio */}
      <Link
        to="/"
        className="text-2xl font-bold text-blue-600 flex items-center gap-2"
      >
        Bolsa de Trabajo
      </Link>

      <div className="flex items-center gap-6">
        {/* Catálogo siempre visible */}
        <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium">
          Catálogo
        </Link>

        {isAuthenticated ? (
          <>
            <Link
              to={user?.rol === "Administrador" ? "/admin" : "/dashboard"}
              className="text-gray-600 hover:text-blue-600 font-medium"
            >
              Mi Panel
            </Link>

            {/* Campanita de Notificaciones */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition"
              >
                <span className="text-2xl">🔔</span>
                {noLeidas > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                    {noLeidas}
                  </span>
                )}
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50">
                  <div className="flex justify-between items-center p-3 border-b bg-gray-50">
                    <span className="font-bold text-gray-700">
                      Notificaciones
                    </span>
                    {noLeidas > 0 && (
                      <button
                        onClick={marcarTodasLeidas}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Marcar todas
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notificaciones.length === 0 ? (
                      <div className="p-6 text-center text-gray-500 text-sm">
                        No tienes notificaciones.
                      </div>
                    ) : (
                      notificaciones.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            if (!n.leida) marcarLeida(n.id);
                          }}
                          className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition ${!n.leida ? "bg-blue-50/50" : ""}`}
                        >
                          <p className="font-semibold text-sm text-gray-800">
                            {n.titulo}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">
                            {n.mensaje}
                          </p>
                          <span className="text-[10px] text-gray-400 mt-2 block">
                            {n.fecha}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="text-sm bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-200 transition"
            >
              Salir
            </button>
          </>
        ) : (
          <div className="flex gap-3">
            <Link
              to="/login"
              className="text-gray-600 font-medium py-2 hover:text-blue-600"
            >
              Entrar
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              Registrarse
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
