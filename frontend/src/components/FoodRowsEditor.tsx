import type { Dispatch, SetStateAction } from "react";

import { type FoodRow, NUM_FIELDS, emptyRow, rowsTotal } from "../foodRows";
import { fmt } from "../lib";

type Props = {
  rows: FoodRow[];
  setRows: Dispatch<SetStateAction<FoodRow[]>>;
};

/** Lista editable de alimentos: nombre, porción (con el desglose completo, sin cortar) y macros. */
export default function FoodRowsEditor({ rows, setRows }: Props) {
  const update = (id: number, patch: Partial<FoodRow>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {rows.map((r) => (
          <li
            key={r.id}
            className={`space-y-2 rounded-lg border p-2 ${
              r.confidence === "low" ? "border-amber-300 bg-amber-50" : "border-gray-200"
            }`}
          >
            <div className="flex gap-2">
              <textarea
                value={r.name}
                onChange={(e) => update(r.id, { name: e.target.value.replace(/\n/g, " ") })}
                placeholder="Alimento"
                rows={1}
                className="min-w-0 flex-1 resize-none rounded border border-gray-300 px-2 py-1.5 text-sm font-medium [field-sizing:content]"
              />
              <button
                onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
                className="px-2 text-gray-400 hover:text-red-600"
                aria-label="Quitar alimento"
              >
                ✕
              </button>
            </div>
            {/* field-sizing: content hace que crezca con el texto; rows=2 es el respaldo. */}
            <textarea
              value={r.portion}
              onChange={(e) => update(r.id, { portion: e.target.value })}
              placeholder="Porción (ej. 3 piezas)"
              rows={2}
              className="w-full resize-y rounded border border-gray-300 px-2 py-1 text-xs leading-relaxed text-gray-700 [field-sizing:content]"
            />
            <div className="grid grid-cols-5 gap-1">
              {NUM_FIELDS.map((f) => (
                <label key={f.key} className="text-[11px] text-gray-500">
                  {f.label}
                  <input
                    type="text"
                    inputMode="decimal"
                    value={r[f.key]}
                    onChange={(e) => update(r.id, { [f.key]: e.target.value })}
                    className="w-full rounded border border-gray-300 px-1 py-1 text-sm text-gray-900"
                  />
                </label>
              ))}
            </div>
            {r.confidence === "low" && (
              <p className="text-[11px] text-amber-700">Confianza baja: revisa estos valores.</p>
            )}
          </li>
        ))}
      </ul>

      <button
        onClick={() => setRows((rs) => [...rs, emptyRow()])}
        className="w-full rounded-lg border border-dashed border-gray-300 py-2 text-sm text-gray-600"
      >
        + Agregar alimento
      </button>

      <p className="text-sm text-gray-700">
        Total: <b>{fmt(rowsTotal(rows, "kcal"))} kcal</b> · P {fmt(rowsTotal(rows, "protein_g"))} g · C{" "}
        {fmt(rowsTotal(rows, "carbs_g"))} g · G {fmt(rowsTotal(rows, "fat_g"))} g
      </p>
    </div>
  );
}
