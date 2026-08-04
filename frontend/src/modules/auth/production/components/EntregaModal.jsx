import { useState, useEffect } from 'react';
import { X, Package } from 'lucide-react';

export function EntregaModal({ isOpen, onClose, area, entregaAreaOptions = [], onSubmit }) {
  if (!isOpen) return null;

  const [formSolicitante, setFormSolicitante] = useState('');
  const [formValidador, setFormValidador] = useState('');
  const [formAreaDestino, setFormAreaDestino] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormSolicitante('');
      setFormValidador('');
      setFormAreaDestino(entregaAreaOptions[0] || '');
    }
  }, [isOpen, entregaAreaOptions]);

  const handleSubmit = () => {
    if (!formSolicitante.trim() || !formValidador.trim() || !formAreaDestino) {
      return;
    }
    onSubmit({
      solicitante: formSolicitante.trim(),
      validador: formValidador.trim(),
      areaDestino: formAreaDestino,
    });
  };

  const isFormValid = formSolicitante.trim() && formValidador.trim() && formAreaDestino;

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
          <h3 className="text-base font-bold text-foreground">Confirmar Entrega de Material</h3>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {/* Nombre del solicitante */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Nombre del solicitante <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                placeholder="Ej. Juan Pérez"
                value={formSolicitante}
                onChange={(e) => setFormSolicitante(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1"
              />
            </div>
            {/* Area solicitante */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Área solicitante (tú)</label>
              <input
                type="text"
                value={area}
                readOnly
                className="w-full px-3 py-2 bg-muted text-muted-foreground cursor-not-allowed border border-border rounded-lg text-sm mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Nombre de quien valida */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Nombre de quien valida <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                placeholder="Ej. Ana Gómez"
                value={formValidador}
                onChange={(e) => setFormValidador(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1"
              />
            </div>
            {/* Area de quien valida */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Área de quien valida <span className="text-destructive">*</span>
              </label>
              <select
                value={formAreaDestino}
                onChange={(e) => setFormAreaDestino(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1"
              >
                <option value="">Seleccionar área</option>
                {entregaAreaOptions.map((nombreArea) => (
                  <option key={nombreArea} value={nombreArea}>
                    {nombreArea}
                  </option>
                ))}
              </select>
            </div>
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
              isFormValid ? 'bg-primary hover:opacity-90' : 'bg-primary/50 cursor-not-allowed'
            }`}
          >
            <Package className="w-4 h-4" />
            Registrar Entrega
          </button>
        </div>
      </div>
    </div>
  );
}
