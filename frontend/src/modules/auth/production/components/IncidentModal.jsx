import { useState, useEffect } from 'react';
import { X, Send } from 'lucide-react';

export function IncidentModal({ isOpen, onClose, currentOrden, area, areaOptions = [], onSubmit }) {
  if (!isOpen) return null;

  const [formAreasAsignadas, setFormAreasAsignadas] = useState([]);
  const [formPersonaValida, setFormPersonaValida] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formAcciones, setFormAcciones] = useState('');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormAreasAsignadas([]);
      setFormPersonaValida('');
      setFormDesc('');
      setFormAcciones('');
    }
  }, [isOpen]);

  const toggleFormArea = (nombre) => {
    setFormAreasAsignadas((prev) =>
      prev.includes(nombre) ? prev.filter((a) => a !== nombre) : [...prev, nombre]
    );
  };

  const handleSubmit = () => {
    if (!formAreasAsignadas.length || !formDesc.trim() || !formAcciones.trim() || !formPersonaValida.trim()) {
      return;
    }
    onSubmit({
      areasAsignadas: formAreasAsignadas,
      personaValida: formPersonaValida.trim(),
      desc: formDesc.trim(),
      acciones: formAcciones.trim(),
    });
  };

  const isFormValid = formAreasAsignadas.length > 0 && formDesc.trim() && formAcciones.trim() && formPersonaValida.trim();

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
          <h3 className="text-base font-bold text-foreground">Registrar Incidencia Interna</h3>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-3 overflow-y-auto max-h-[70vh] pr-1">
          {/* Orden (read only) */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Orden <span className="text-[10px] text-primary font-normal">(Solo lectura)</span>
            </label>
            <input
              type="text"
              value={currentOrden ? `${currentOrden.id}${currentOrden.nombre ? ' — ' + currentOrden.nombre : ''}` : '-'}
              readOnly
              className="w-full px-3 py-2 bg-muted text-muted-foreground cursor-not-allowed border border-border rounded-lg text-sm mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Area de origen */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Área de origen</label>
              <input
                type="text"
                value={area}
                readOnly
                className="w-full px-3 py-2 bg-muted text-muted-foreground cursor-not-allowed border border-border rounded-lg text-sm mt-1"
              />
            </div>
            {/* Persona que valida */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Persona que valida <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                placeholder="Ej. Ana Gómez"
                value={formPersonaValida}
                onChange={(e) => setFormPersonaValida(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1"
              />
            </div>
          </div>

          {/* Areas responsables */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Áreas responsables (reposición) <span className="text-destructive">*</span>
            </label>
            <div className="border border-border rounded-lg max-h-36 overflow-y-auto p-2 bg-card space-y-1 mt-1">
              {areaOptions.map((a) => (
                <label key={a.id || a.nombre} className="flex items-center gap-2 p-1.5 hover:bg-accent/40 rounded text-sm text-foreground cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formAreasAsignadas.includes(a.nombre)}
                    onChange={() => toggleFormArea(a.nombre)}
                    className="rounded text-primary border-border focus:ring-ring"
                  />
                  <span>{a.nombre}</span>
                </label>
              ))}
            </div>
            {formAreasAsignadas.length === 0 && (
              <span className="text-[11px] text-destructive mt-1 block">Selecciona al menos un área</span>
            )}
          </div>

          {/* Descripcion */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Descripción explícita de la falla <span className="text-destructive">*</span>
            </label>
            <textarea
              rows={3}
              placeholder="Ingresa detalles precisos..."
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1 resize-none"
            />
          </div>

          {/* Accion inmediata */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Acción inmediata requerida <span className="text-destructive">*</span>
            </label>
            <textarea
              rows={2}
              placeholder="¿Qué se necesita corregir?"
              value={formAcciones}
              onChange={(e) => setFormAcciones(e.target.value)}
              className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:ring-2 focus:ring-ring outline-none text-sm mt-1 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-border">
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
            <Send className="w-4 h-4" />
            Levantar reporte
          </button>
        </div>
      </div>
    </div>
  );
}
