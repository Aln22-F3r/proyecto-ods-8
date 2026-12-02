import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import { FavoritosProvider } from "./context/FavoritosContext";
import { NotificacionesProvider } from "./context/NotificacionesContext";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <FavoritosProvider>
        <NotificacionesProvider>
          <App />
        </NotificacionesProvider>
      </FavoritosProvider>
    </AuthProvider>
  </StrictMode>,
);
