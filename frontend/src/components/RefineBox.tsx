import { type Dispatch, type SetStateAction, useState } from "react";

import { useRefineMeal } from "../api/hooks";
import type { MealType } from "../api/types";
import { type FoodRow, toItem, toRow } from "../foodRows";
import { MEAL_LABELS } from "../lib";

type Props = {
  rows: FoodRow[];
  setRows: Dispatch<SetStateAction<FoodRow[]>>;
  mealType: MealType;
  setMealType: (m: MealType) => void;
  rawInput: string | null;
};

/**
 * "Corregir con IA": manda las filas actuales + lo que escribas a Claude y reemplaza las filas con
 * la nueva estimación. No guarda nada; se puede deshacer y se sigue revisando antes de guardar.
 */
export default function RefineBox({ rows, setRows, mealType, setMealType, rawInput }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [undo, setUndo] = useState<{ rows: FoodRow[]; mealType: MealType } | null>(null);
  const [notes, setNotes] = useState<string | null>(null);
  const refine = useRefineMeal();

  const items = rows.filter((r) => r.name.trim()).map(toItem);
  const canSend = text.trim() !== "" && items.length > 0 && !refine.isPending;

  const send = () =>
    refine.mutate(
      { instruction: text.trim(), items, meal_type: mealType, raw_input: rawInput },
      {
        onSuccess: (p) => {
          setUndo({ rows, mealType });
          setRows(p.items.map(toRow));
          if (p.meal_type) setMealType(p.meal_type);
          setNotes(
            p.meal_type && p.meal_type !== mealType
              ? `${p.notes} (Movido a ${MEAL_LABELS[p.meal_type]}.)`
              : p.notes,
          );
          setText("");
          setOpen(false);
        },
      },
    );

  const doUndo = () => {
    if (!undo) return;
    setRows(undo.rows);
    setMealType(undo.mealType);
    setUndo(null);
    setNotes(null);
  };

  return (
    <div className="space-y-2">
      {notes && (
        <div className="flex items-start gap-2 rounded-lg bg-violet-50 p-2 text-xs text-violet-900">
          <p className="flex-1">
            <span className="font-semibold">Corrección aplicada: </span>
            {notes}
          </p>
          {undo && (
            <button onClick={doUndo} className="shrink-0 font-semibold underline">
              Deshacer
            </button>
          )}
        </div>
      )}

      {open ? (
        <div className="space-y-2 rounded-lg border border-violet-200 bg-violet-50/50 p-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
            rows={3}
            placeholder="¿Qué está mal? Ej. eran tortillas de harina, no de maíz · fueron 2 tacos, no 4 · sin crema · era la comida, no el desayuno"
            className="w-full rounded-lg border border-gray-300 p-2 text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && canSend) send();
            }}
          />
          {refine.error && <p className="text-sm text-red-600">{refine.error.message}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setOpen(false);
                refine.reset();
              }}
              className="flex-1 rounded-lg border border-gray-300 bg-white py-2 text-sm"
            >
              Cancelar
            </button>
            <button
              onClick={send}
              disabled={!canSend}
              className="flex-1 rounded-lg bg-violet-600 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {refine.isPending ? "Recalculando…" : "Recalcular"}
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          disabled={items.length === 0}
          className="w-full rounded-lg border border-violet-300 py-2 text-sm font-medium text-violet-700 disabled:opacity-50"
        >
          ✨ Corregir con IA
        </button>
      )}
    </div>
  );
}
