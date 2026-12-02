import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotificaciones } from "../context/NotificacionesContext";
import {
  Briefcase,
  Bell,
  LogOut,
  LayoutDashboard,
  UserCircle,
  CheckCheck,
} from "lucide-react";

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
    <nav className="bg-white border-b border-slate-300 shadow-[0_1px_3px_0_rgba(15,23,42,0.08)] py-3 px-6 flex justify-between items-center sticky top-0 z-40">
      {/* Logo / Inicio */}
      <Link
        to="/"
        className="text-2xl font-extrabold text-indigo-600 flex items-center gap-2 tracking-tight active:scale-95 transition-transform duration-150"
      >
        <Briefcase className="w-7 h-7" />
        ODS8<span className="text-slate-800 font-semibold">Empleos</span>
      </Link>

      <div className="flex items-center gap-6">
        {/* Catálogo siempre visible */}
        <Link
          to="/"
          className="text-slate-600 hover:text-indigo-600 active:scale-95 font-medium transition-all duration-150 hidden md:block"
        >
          Catálogo de Empleos
        </Link>

        {isAuthenticated ? (
          <>
            <Link
              to={user?.rol === "Administrador" ? "/admin" : "/dashboard"}
              className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 active:scale-95 font-medium transition-all duration-150"
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="hidden sm:inline">Mi Panel</span>
            </Link>

            {/* Campanita de Notificaciones */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className={`relative p-2 rounded-full transition-all duration-150 cursor-pointer active:scale-90 ${
                  showDropdown
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:text-indigo-600 hover:bg-slate-100 active:bg-slate-200"
                }`}
              >
                <Bell className="w-6 h-6" />
                {noLeidas > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-tr from-red-600 to-rose-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center border-2 border-white shadow-sm">
                    {noLeidas > 99 ? "99+" : noLeidas}
                  </span>
                )}
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/90 overflow-hidden z-50 transition-all duration-150 origin-top-right">
                  {/* Encabezado */}
                  <div className="flex justify-between items-center px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/40">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">
                        Notificaciones
                      </span>
                      {noLeidas > 0 && (
                        <span className="text-[11px] font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                          {noLeidas} {noLeidas === 1 ? "nueva" : "nuevas"}
                        </span>
                      )}
                    </div>
                    {noLeidas > 0 && (
                      <button
                        onClick={marcarTodasLeidas}
                        className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-2 py-1 rounded-md font-semibold cursor-pointer active:scale-95 transition-all"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Marcar todas
                      </button>
                    )}
                  </div>

                  {/* Lista */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notificaciones.length === 0 ? (
                      <div className="p-8 text-center flex flex-col items-center">
                        <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center mb-2.5">
                          <Bell className="w-5 h-5 text-slate-400" />
                        </div>
                        <p className="text-slate-700 font-medium text-sm">
                          Todo al día por aquí
                        </p>
                        <p className="text-slate-400 text-xs mt-1">
                          No tienes notificaciones por ahora.
                        </p>
                      </div>
                    ) : (
                      notificaciones.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            if (!n.leida) marcarLeida(n.id);
                          }}
                          className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                            !n.leida
                              ? "bg-indigo-50/50 hover:bg-indigo-50/80 border-l-[3px] border-l-indigo-600"
                              : "bg-white hover:bg-slate-50/90"
                          }`}
                        >
                          {/* Ícono lateral */}
                          <div
                            className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              !n.leida
                                ? "bg-indigo-100 text-indigo-600"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            <Bell className="w-4 h-4" />
                          </div>

                          {/* Contenido */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-sm leading-snug ${
                                  !n.leida
                                    ? "font-bold text-slate-900"
                                    : "font-semibold text-slate-700"
                                }`}
                              >
                                {n.titulo}
                              </p>
                              {!n.leida && (
                                <span className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              {n.mensaje}
                            </p>
                            <span className="text-[11px] text-slate-400 mt-1.5 block font-medium">
                              {n.fecha}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Botón Salir */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-red-50 hover:text-red-600 active:bg-red-100 active:scale-95 transition-all duration-150 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-slate-600 font-medium hover:text-indigo-600 active:scale-95 transition-all duration-150"
            >
              Entrar
            </Link>
            <Link
              to="/register"
              className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-indigo-700 active:scale-95 shadow-sm transition-all duration-150"
            >
              <UserCircle className="w-5 h-5" />
              Registrarse
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
