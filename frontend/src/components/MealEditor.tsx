import { useState } from "react";

import { useCreateFoodEntries } from "../api/hooks";
import type { MealType, ParsedMeal } from "../api/types";
import { type FoodRow, rowsValid, toItem, toRow } from "../foodRows";
import { MEAL_LABELS, MEAL_TYPES, suggestMealType } from "../lib";
import FoodRowsEditor from "./FoodRowsEditor";
import RefineBox from "./RefineBox";

type Props = {
  parsed: ParsedMeal;
  rawInput: string | null;
  date: string;
  onDone: () => void;
};

export default function MealEditor({ parsed, rawInput, date, onDone }: Props) {
  const [mealType, setMealType] = useState<MealType>(parsed.meal_type ?? suggestMealType());
  const [rows, setRows] = useState<FoodRow[]>(() => parsed.items.map(toRow));
  const save = useCreateFoodEntries();

  const handleSave = () =>
    save.mutate(
      { local_date: date, meal_type: mealType, raw_input: rawInput, items: rows.map(toItem) },
      { onSuccess: onDone },
    );

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Revisa y guarda</h2>
        <select
          value={mealType}
          onChange={(e) => setMealType(e.target.value as MealType)}
          className="rounded-lg border border-gray-300 px-2 py-1 text-sm"
        >
          {MEAL_TYPES.map((m) => (
            <option key={m} value={m}>
              {MEAL_LABELS[m]}
            </option>
          ))}
        </select>
      </div>

      {parsed.notes && (
        <p className="rounded-lg bg-sky-50 p-2 text-xs text-sky-900">
          <span className="font-semibold">Supuestos: </span>
          {parsed.notes}
        </p>
      )}

      <FoodRowsEditor rows={rows} setRows={setRows} />

      <RefineBox rows={rows} setRows={setRows} mealType={mealType} setMealType={setMealType} rawInput={rawInput} />

      {save.error && <p className="text-sm text-red-600">{save.error.message}</p>}

      <div className="flex gap-2">
        <button onClick={onDone} className="flex-1 rounded-lg border border-gray-300 py-2 text-sm">
          Descartar
        </button>
        <button
          onClick={handleSave}
          disabled={!rowsValid(rows) || save.isPending}
          className="flex-1 rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {save.isPending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </div>
  );
}
