import { useState } from 'react';
import { PlusCircle, Plus, Minus, AlertCircle, X } from 'lucide-react';
import { prendasCatalogo, tallasConfig } from '../../data/catalogos';

const genLabel = { hombre: 'Hombre', mujer: 'Mujer', niño: 'Niño' };

/** El catálogo de respaldo local (prendasCatalogo) usa iconos emoji; el
 *  catálogo real del backend (TipoPrenda.icono) usa las categorías
 *  superiores/inferiores/accesorios/otros — sin este doble chequeo, una
 *  prenda real como "Mochila" o "Gorra" nunca coincidía y siempre pedía
 *  talla, aunque no aplique. */
function esPrendaSinTalla(prenda) {
  if (!prenda) return false;
  const icono = prenda.icono || prenda.icon;
  return ['🎒', '📦', '🧢', '🧦'].includes(icono) || ['accesorios', 'otros'].includes(icono);
}

function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-600">
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      {msg}
    </div>
  );
}

export default function PrendasEditor({ clothesData, onChange, tiposDisponibles, livePrendas = [], readonly, minItems = 0 }) {
  const [clothTipo, setClothTipo] = useState('');
  const [generoSeleccionado, setGeneroSeleccionado] = useState('');
  const [clothTalla, setClothTalla] = useState('');
  const [clothQty, setClothQty] = useState('');
  const [qtyError, setQtyError] = useState('');
  const [camposError, setCamposError] = useState('');
  const [pendingRemoveClothId, setPendingRemoveClothId] = useState(null);

  const tallaOptions = tallasConfig[generoSeleccionado] || [];

  function handleQtyInput(val) {
    setQtyError('');
    if (val !== '' && !/^\d*$/.test(val)) {
      setQtyError('Solo se permiten números enteros');
      return;
    }
    if (val !== '' && parseInt(val, 10) > 999) {
      setQtyError('La cantidad no puede exceder 999');
      setClothQty('999');
      return;
    }
    setClothQty(val);
  }

  function agregarCloth() {
    setQtyError('');
    setCamposError('');
    const faltantes = [];
    if (!clothTipo) faltantes.push('Tipo de prenda');
    if (!generoSeleccionado) faltantes.push('Género');

    const prendaActiva = (livePrendas || []).find((p) => p.nombre === clothTipo) || prendasCatalogo.find((p) => p.nombre === clothTipo);
    const esSinTalla = esPrendaSinTalla(prendaActiva);
    const tallaFinal = esSinTalla ? 'Única' : clothTalla;
    if (!esSinTalla && !clothTalla) faltantes.push('Talla');

    const rawQty = clothQty.trim();
    if (!rawQty) {
      faltantes.push('Cantidad');
    } else if (!/^\d+$/.test(rawQty)) {
      setQtyError('La cantidad debe ser un número entero positivo (sin decimales)');
      if (faltantes.length) setCamposError(`Por favor completa: ${faltantes.join(', ')}.`);
      return;
    }

    if (faltantes.length) {
      setCamposError(`Por favor completa: ${faltantes.join(', ')}.`);
      return;
    }

    const qty = parseInt(rawQty, 10);
    if (qty <= 0) {
      setQtyError('La cantidad debe ser mayor a 0');
      return;
    }
    if (qty > 999) {
      setQtyError('La cantidad no puede exceder 999');
      return;
    }

    const existente = clothesData.find((c) => c.name === clothTipo && c.conf?.type === generoSeleccionado && c.conf?.size === tallaFinal);
    if (existente) {
      onChange(clothesData.map((c) =>
        c.name === clothTipo && c.conf?.type === generoSeleccionado && c.conf?.size === tallaFinal
          ? { ...c, conf: { ...c.conf, tot: c.conf.tot + qty } }
          : c
      ));
    } else {
      onChange([...clothesData, { id: 'c' + Date.now(), name: clothTipo, conf: { type: generoSeleccionado, size: tallaFinal, tot: qty } }]);
    }
    setClothTipo(''); setClothTalla(''); setClothQty('');
    setGeneroSeleccionado('');
  }

  function handleQuitarCloth(id) {
    if (clothesData.length <= minItems) return;
    if (pendingRemoveClothId === id) {
      onChange(clothesData.filter((c) => c.id !== id));
      setPendingRemoveClothId(null);
    } else {
      setPendingRemoveClothId(id);
    }
  }

  function handleAjustarCantidad(id, delta) {
    onChange(clothesData.map((c) => {
      if (c.id !== id) return c;
      const nuevo = Math.min(999, Math.max(1, (c.conf?.tot || 1) + delta));
      return { ...c, conf: { ...c.conf, tot: nuevo } };
    }));
  }

  const catalogoOpciones = tiposDisponibles && tiposDisponibles.length > 0
    ? tiposDisponibles.map(name => {
        const found = (livePrendas || []).find(p => p.nombre === name) || prendasCatalogo.find(p => p.nombre === name);
        return found || { nombre: name, icono: '👕' };
      })
    : (livePrendas && livePrendas.length > 0)
      ? livePrendas
      : prendasCatalogo;

  const cardsGrid = clothesData.length === 0 ? (
    <div className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center text-xs text-gray-400 flex flex-col items-center justify-center min-h-[240px]">
      Sin prendas agregadas todavía.<br />Usa el formulario para agregar.
    </div>
  ) : (
    <div className="flex flex-wrap gap-4 items-start">
      {clothesData.map((c) => (
        <div
          key={c.id}
          className="relative bg-white border border-gray-200 rounded-2xl p-4 min-w-[150px] shadow-sm flex flex-col items-center justify-between min-h-[140px] hover:shadow-md transition-all"
        >
          {!readonly && pendingRemoveClothId === c.id ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/95 backdrop-blur-[2px] rounded-2xl border border-red-200 shadow-sm z-20 p-2 text-center">
              <span className="text-xs text-gray-700 font-semibold">¿Quitar prenda?</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleQuitarCloth(c.id)}
                  className="text-xs font-bold text-white bg-red-500 px-3 py-1 rounded-lg hover:bg-red-600 active:scale-95 transition-all shadow-sm"
                >
                  Sí
                </button>
                <button
                  type="button"
                  onClick={() => setPendingRemoveClothId(null)}
                  className="text-xs font-bold text-gray-700 bg-gray-100 border border-gray-200 px-3 py-1 rounded-lg hover:bg-gray-200 active:scale-95 transition-all shadow-sm"
                >
                  No
                </button>
              </div>
            </div>
          ) : null}

          {!readonly && (
            clothesData.length <= minItems ? (
              <button
                type="button"
                className="absolute top-2 right-2 text-gray-200 p-1 rounded text-xs cursor-not-allowed"
                disabled
                title={`La orden debe tener al menos ${minItems} prenda${minItems === 1 ? '' : 's'}`}
              >
                <X className="w-3.5 h-3.5 opacity-40" />
              </button>
            ) : (
              <button
                type="button"
                className="absolute top-2 right-2 text-gray-300 hover:text-red-500 hover:bg-red-50 p-1 rounded-full text-xs transition-colors"
                onClick={() => setPendingRemoveClothId(c.id)}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )
          )}

          {readonly ? (
            <div className="text-xl font-black text-gray-900 my-2">{c.conf?.tot}</div>
          ) : (
            <div className="flex items-center gap-3 my-2">
              <button
                type="button"
                onClick={() => handleAjustarCantidad(c.id, -1)}
                disabled={(c.conf?.tot || 1) <= 1}
                className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <Minus className="w-3.5 h-3.5 stroke-[3]" />
              </button>

              <span className="text-lg font-black text-gray-900 min-w-[28px] text-center">
                {c.conf?.tot}
              </span>

              <button
                type="button"
                onClick={() => handleAjustarCantidad(c.id, 1)}
                disabled={(c.conf?.tot || 1) >= 999}
                className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            </div>
          )}

          <div className="text-xs font-extrabold text-gray-800 mb-3 text-center">
            {c.name}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/50">
              {genLabel[c.conf?.type] || c.conf?.type}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/50">
              {c.conf?.size || 'Única'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  if (readonly) return cardsGrid;

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      <div className="w-full md:w-72 lg:w-80 flex-shrink-0 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
        <div className="text-xs font-bold text-gray-700 mb-4 flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-gray-400" /> Agregar prenda
        </div>

        <div className="mb-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
            Tipo de prenda
          </label>
          <select
            value={clothTipo}
            onChange={e => setClothTipo(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white outline-none focus:border-gray-400"
          >
            <option value="">Seleccionar…</option>
            {catalogoOpciones.map((p) => {
              const val = typeof p === 'string' ? p : p.nombre;
              return <option key={val} value={val}>{val}</option>;
            })}
          </select>
        </div>

        <div className="mb-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
            Género
          </label>
          <div className="grid grid-cols-3 gap-1 bg-gray-50 p-1 rounded-xl border border-gray-200">
            {['hombre', 'mujer', 'niño'].map((gen) => {
              const isSel = generoSeleccionado === gen;
              return (
                <button
                  key={gen}
                  type="button"
                  onClick={() => { setGeneroSeleccionado(gen); setClothTalla(''); }}
                  className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    isSel ? 'bg-white text-gray-900 shadow-sm border border-gray-200 font-bold' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {gen.charAt(0).toUpperCase() + gen.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        {(() => {
          const prendaObj = (livePrendas || []).find((p) => p.nombre === clothTipo) || prendasCatalogo.find((p) => p.nombre === clothTipo);
          if (esPrendaSinTalla(prendaObj)) return null;
          return (
            <div className="mb-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Talla
              </label>
              <select
                value={clothTalla}
                onChange={e => setClothTalla(e.target.value)}
                disabled={!generoSeleccionado}
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white outline-none focus:border-gray-400 disabled:opacity-50 disabled:bg-gray-50"
              >
                <option value="">Seleccionar…</option>
                {tallaOptions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          );
        })()}

        <div className="mb-4">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
            Cantidad <span className="text-[10px] text-gray-400 font-normal lowercase">(entero, 1–999)</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={clothQty}
            onChange={e => handleQtyInput(e.target.value)}
            placeholder="0"
            className={`w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white outline-none focus:border-gray-400 ${qtyError ? 'border-red-400 bg-red-50' : ''}`}
          />
          <FieldError msg={qtyError} />
        </div>

        <button
          type="button"
          onClick={agregarCloth}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#050314] text-white rounded-xl hover:bg-gray-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Agregar
        </button>
        <FieldError msg={camposError} />
      </div>

      <div className="flex-1 min-w-0 w-full">{cardsGrid}</div>
    </div>
  );
}
