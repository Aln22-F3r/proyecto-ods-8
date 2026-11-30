import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";

const AdminUsuarios = () => {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const fetchUsuarios = async (pageNumber = 1) => {
    try {
      setLoading(true);
      const response = await adminService.getUsuarios(pageNumber);

      // Ahora response es el paginador, response.data es el arreglo de usuarios //
      setUsuarios(response.data || []);

      setMeta({
        total: response.total,
        current_page: response.current_page,
        last_page: response.last_page,
      });

      setPage(pageNumber);
    } catch (error) {
      console.error("Error al cargar usuarios", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleEliminar = async (id) => {
    if (
      !window.confirm(
        "¿Seguro que deseas eliminar (deshabilitar) este usuario?",
      )
    )
      return;
    try {
      setProcesando(true);
      await adminService.eliminarUsuario(id);
      await fetchUsuarios(page);
    } catch (error) {
      alert(error.response?.data?.message || "Error al eliminar");
    } finally {
      setProcesando(false);
    }
  };

  // Función para las etiquetas de los roles //
  const getRolBadge = (rol) => {
    const estilos = {
      Administrador: "bg-purple-100 text-purple-700",
      Empresa: "bg-blue-100 text-blue-700",
      Candidato: "bg-green-100 text-green-700",
    };
    return estilos[rol] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestión de Usuarios
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Total: {meta?.total || 0} usuarios registrados
            </p>
          </div>
          <Link to="/admin" className="text-blue-600 hover:underline">
            ← Volver al Panel
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Spinner />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Nombre / Perfil
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Correo
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">Rol</th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Nivel
                    </th>
                    <th className="p-4 text-sm font-bold text-gray-600">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {usuarios.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <div className="font-bold text-gray-800">
                          {u.perfil?.nombre || "Sin nombre"}{" "}
                          {u.perfil?.apellido}
                        </div>
                        <div className="text-xs text-gray-400">ID: {u.id}</div>
                      </td>
                      <td className="p-4 text-gray-600">{u.correo}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${getRolBadge(u.rol?.nombre)}`}
                        >
                          {u.rol?.nombre}
                        </span>
                      </td>
                      <td className="p-4 text-gray-600 text-sm font-medium">
                        {u.nivel || "-"}
                      </td>
                      <td className="p-4">
                        {/* Solo Nivel 3 puede eliminar y no puede eliminarse a sí mismo */}
                        {user?.nivel === 3 && user?.id !== u.id && (
                          <button
                            onClick={() => handleEliminar(u.id)}
                            disabled={procesando}
                            className="text-red-500 hover:underline text-sm font-medium"
                          >
                            Suspender
                          </button>
                        )}
                        {/* (Aquí podrías agregar botones para Editar o ver detalles) */}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {meta && meta.last_page > 1 && (
              <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                <button
                  onClick={() => fetchUsuarios(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-600">
                  Página {meta.current_page} de {meta.last_page}
                </span>
                <button
                  onClick={() => fetchUsuarios(page + 1)}
                  disabled={page === meta.last_page}
                  className="px-4 py-2 border rounded bg-white disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsuarios;
