import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export function Lightbox({ images = [], index = null, onClose, onChangeIndex }) {
  if (index === null || images.length === 0 || index >= images.length) return null;

  const currentImage = images[index];

  return (
    <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-[1000] p-4">
      {/* Botón Cerrar */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer"
        title="Cerrar"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Visor de Imagen */}
      <div className="flex items-center justify-center w-full h-[80%] relative">
        {images.length > 1 && (
          <button
            onClick={() => onChangeIndex((index - 1 + images.length) % images.length)}
            className="absolute left-5 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer z-10"
            title="Anterior"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={currentImage.dataUrl}
          alt={currentImage.nombre}
          className="max-w-[90%] max-h-full object-contain rounded shadow-2xl mx-auto"
        />

        {images.length > 1 && (
          <button
            onClick={() => onChangeIndex((index + 1) % images.length)}
            className="absolute right-5 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer z-10"
            title="Siguiente"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Leyenda */}
      <div className="text-white mt-4 text-xs tracking-wide bg-black/50 px-4 py-2 rounded-full">
        {currentImage.nombre} ({index + 1} de {images.length})
      </div>
    </div>
  );
}
