import Swal from "sweetalert2";

// Configuración base para un look and feel consistente //
const baseConfig = {
  confirmButtonColor: "#2563eb", // Azul (Tailwind blue-600) //
  cancelButtonColor: "#ef4444", // Rojo (Tailwind red-500) //
  customClass: {
    popup: "rounded-xl shadow-2xl",
    title: "text-2xl font-bold text-gray-800",
    htmlContainer: "text-gray-600",
    confirmButton: "px-4 py-2 font-bold rounded-lg",
    cancelButton: "px-4 py-2 font-bold rounded-lg",
  },
};

export const showSuccess = (title, text = "") => {
  return Swal.fire({
    ...baseConfig,
    icon: "success",
    title,
    text,
    timer: 3000,
    showConfirmButton: false,
  });
};

export const showError = (title, text = "") => {
  return Swal.fire({
    ...baseConfig,
    icon: "error",
    title,
    text,
  });
};

export const showConfirm = async (
  title,
  text = "",
  confirmText = "Sí, continuar",
) => {
  const result = await Swal.fire({
    ...baseConfig,
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancelar",
  });
  return result.isConfirmed;
};

export const showInfo = (title, text = "") => {
  return Swal.fire({
    ...baseConfig,
    icon: "info",
    title,
    text,
    confirmButtonText: "Entendido",
  });
};
