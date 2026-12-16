export default function LoadingState({
  message = "Chargement...",
  className = "",
  size = "md",
}) {
  const dimension = { sm: 24, md: 40, lg: 56 }[size] || 40;

  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-3 py-10 text-gray-300 ${className}`}>
      <div className="relative grid place-items-center" style={{ width: dimension, height: dimension }} aria-hidden="true">
        <img src="/brand/renblood.svg" alt="" className="h-full w-full object-contain p-1.5" />
        <span className="absolute inset-0 animate-spin rounded-full border border-amber-200/20 border-t-amber-300" />
      </div>
      <span className="text-sm font-medium tracking-wide">{message}</span>
    </div>
  );
}
