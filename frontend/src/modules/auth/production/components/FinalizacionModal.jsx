import { useState, useEffect } from 'react';
import { X, CheckCircle2 } from 'lucide-react';

export function FinalizacionModal({ isOpen, onClose, onSubmit }) {
  if (!isOpen) return null;

  const [formFinalizador, setFormFinalizador] = useState('');
  const [formFinalizacionObs, setFormFinalizacionObs] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormFinalizador('');
      setFormFinalizacionObs('');
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (!formFinalizador.trim()) {
      return;
    }
    onSubmit({
      responsable: formFinalizador.trim(),
      observaciones: formFinalizacionObs.trim(),
    });
  };

  const isFormValid = formFinalizador.trim();

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl p-5 flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex justify-between items-center pb-3 border-b border-border mb-4">
          <h3 className="text-base font-bold text-foreground">Notificar Finalización de Producción</h3>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-4">
          {/* Nombre de quien notifica */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Nombre de quien notifica <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="Tu nombre completo"
              value={formFinalizador}
              onChange={(e) => setFormFinalizador(e.target.value)}
              className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1"
            />
          </div>

          {/* Observaciones adicionales */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Observaciones adicionales</label>
            <textarea
              rows={3}
              placeholder="Detalles sobre el lote, observaciones, etc."
              value={formFinalizacionObs}
              onChange={(e) => setFormFinalizacionObs(e.target.value)}
              className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 mt-5 pt-3 border-t border-border">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-sm font-medium rounded-lg bg-card border border-border hover:bg-accent transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isFormValid}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-lg text-white transition-colors cursor-pointer ${
              isFormValid ? 'bg-green-600 hover:opacity-90' : 'bg-green-600/50 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Notificar Fin
          </button>
        </div>
      </div>
    </div>
  );
}
