const Spinner = ({ texto = "Cargando..." }) => (
  <div className="flex flex-col items-center justify-center p-8">
    <div className="relative w-12 h-12">
      {/* Anillo de fondo gris */}
      <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-200 rounded-full"></div>
      {/* Anillo giratorio índigo */}
      <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
    </div>
    {texto && (
      <p className="mt-4 text-sm font-medium text-slate-500">{texto}</p>
    )}
  </div>
);

export default Spinner;
