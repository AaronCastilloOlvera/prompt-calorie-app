import { useState } from "react";

import { useDeleteFoodEntry, useReplaceFoodEntry } from "../api/hooks";
import type { FoodEntry, MealType } from "../api/types";
import { type FoodRow, rowsValid, toItem, toRow } from "../foodRows";
import { MEAL_LABELS, MEAL_TYPES } from "../lib";
import FoodRowsEditor from "./FoodRowsEditor";
import RefineBox from "./RefineBox";
import Sheet from "./Sheet";

/** Editar un alimento ya guardado: a mano, moverlo de comida o corregirlo con IA. */
export default function FoodEntrySheet({ entry, onClose }: { entry: FoodEntry; onClose: () => void }) {
  const [mealType, setMealType] = useState<MealType>(entry.meal_type);
  const [rows, setRows] = useState<FoodRow[]>(() => [toRow(entry)]);
  const save = useReplaceFoodEntry();
  const del = useDeleteFoodEntry();

  const handleSave = () =>
    save.mutate({ id: entry.id, body: { meal_type: mealType, items: rows.map(toItem) } }, { onSuccess: onClose });

  const handleDelete = () => {
    if (confirm(`¿Borrar "${entry.name}"?`)) del.mutate(entry.id, { onSuccess: onClose });
  };

  return (
    <Sheet title="Editar alimento" onClose={onClose}>
      <label className="flex items-center justify-between gap-2 text-sm">
        <span className="text-gray-600">Comida</span>
        <select
          value={mealType}
          onChange={(e) => setMealType(e.target.value as MealType)}
          className="rounded-lg border border-gray-300 px-2 py-1.5"
        >
          {MEAL_TYPES.map((m) => (
            <option key={m} value={m}>
              {MEAL_LABELS[m]}
            </option>
          ))}
        </select>
      </label>

      {entry.raw_input && (
        <p className="rounded-lg bg-gray-50 p-2 text-xs text-gray-600">
          <span className="font-semibold">Lo que escribiste: </span>
          {entry.raw_input}
        </p>
      )}

      <FoodRowsEditor rows={rows} setRows={setRows} />

      <RefineBox
        rows={rows}
        setRows={setRows}
        mealType={mealType}
        setMealType={setMealType}
        rawInput={entry.raw_input}
      />

      {(save.error || del.error) && (
        <p className="text-sm text-red-600">{(save.error ?? del.error)!.message}</p>
      )}

      <div className="flex gap-2 pt-1">
        <button
          onClick={handleDelete}
          disabled={del.isPending}
          className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
        >
          Borrar
        </button>
        <button onClick={onClose} className="flex-1 rounded-lg border border-gray-300 py-2 text-sm">
          Cancelar
        </button>
        <button
          onClick={handleSave}
          disabled={!rowsValid(rows) || save.isPending}
          className="flex-1 rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {save.isPending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </Sheet>
  );
}
