import { useState } from "react";

import { useDay, useDeleteExerciseSet, useMoveMeal } from "../api/hooks";
import type { FoodEntry, MealType } from "../api/types";
import { CATEGORY_LABELS, MEAL_LABELS, MEAL_TYPES, describeSet, fmt } from "../lib";
import FoodEntrySheet from "./FoodEntrySheet";

function Bar({ label, value, target, unit }: { label: string; value: number; target: number; unit: string }) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  const over = value > target;
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-600">
        <span>{label}</span>
        <span>
          {fmt(value)} / {fmt(target)} {unit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-200">
        <div className={`h-full ${over ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function DaySummary({ date }: { date: string }) {
  const { data, error, isLoading } = useDay(date);
  const move = useMoveMeal();
  const [editing, setEditing] = useState<FoodEntry | null>(null);
  const delSet = useDeleteExerciseSet();

  if (isLoading) return <p className="text-sm text-gray-500">Cargando…</p>;
  if (error || !data) return <p className="text-sm text-red-600">No se pudo cargar el día: {error?.message}</p>;

  const { totals, goals } = data;
  return (
    <section className="space-y-4">
      <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-3">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-bold">{fmt(totals.kcal)}</span>
          <span className="text-sm text-gray-500">de {fmt(goals.kcal)} kcal</span>
        </div>
        <Bar label="Calorías" value={totals.kcal} target={goals.kcal} unit="kcal" />
        <Bar label="Proteína" value={totals.protein_g} target={goals.protein_g} unit="g" />
        <Bar label="Carbohidratos" value={totals.carbs_g} target={goals.carbs_g} unit="g" />
        <Bar label="Grasa" value={totals.fat_g} target={goals.fat_g} unit="g" />
      </div>

      {data.meals.length === 0 && <p className="text-center text-sm text-gray-500">No hay comida registrada este día.</p>}

      {move.error && <p className="text-sm text-red-600">No se pudo mover: {move.error.message}</p>}

      {data.meals.map((meal) => (
        <div key={meal.meal_type} className="rounded-xl border border-gray-200 bg-white p-3">
          <div className="mb-1 flex items-center justify-between gap-2">
            {/* El título es un selector: cambiarlo mueve toda la comida (ej. Desayuno → Comida). */}
            <label className="relative">
              <span className="sr-only">Mover esta comida a</span>
              <select
                value={meal.meal_type}
                disabled={move.isPending}
                onChange={(e) =>
                  move.mutate({ ids: meal.items.map((i) => i.id), meal_type: e.target.value as MealType })
                }
                className="appearance-none rounded-md bg-transparent py-0.5 pr-5 font-semibold hover:bg-gray-100"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {MEAL_LABELS[m]}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-xs text-gray-400">▾</span>
            </label>
            <span className="text-right text-xs text-gray-500">
              <b className="text-sm text-gray-800">{fmt(meal.totals.kcal)} kcal</b>
              <br />P {fmt(meal.totals.protein_g)} · C {fmt(meal.totals.carbs_g)} · G {fmt(meal.totals.fat_g)}
            </span>
          </div>
          <ul className="divide-y divide-gray-100">
            {meal.items.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setEditing(item)}
                  className="-mx-1 flex w-[calc(100%+0.5rem)] items-start gap-3 rounded-lg px-1 py-2 text-left hover:bg-gray-50 active:bg-gray-100"
                  aria-label={`Editar ${item.name}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug">{item.name}</p>
                    {item.portion_description && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">{item.portion_description}</p>
                    )}
                    <p className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-gray-600">
                      <span>{fmt(item.grams)} g</span>
                      <span>P {fmt(item.protein_g)}</span>
                      <span>C {fmt(item.carbs_g)}</span>
                      <span>G {fmt(item.fat_g)}</span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold">{fmt(item.kcal)}</p>
                    <p className="text-[10px] text-gray-400">kcal</p>
                  </div>
                  <span className="self-center text-gray-300" aria-hidden>
                    ›
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {editing && <FoodEntrySheet key={editing.id} entry={editing} onClose={() => setEditing(null)} />}

      {data.exercises.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <h3 className="mb-1 font-semibold">Ejercicio</h3>
          <div className="divide-y divide-gray-100">
            {data.exercises.map((ex) => (
              <div key={ex.exercise_name} className="py-1.5">
                <p className="text-sm font-medium">
                  {ex.exercise_name} <span className="text-xs font-normal text-gray-400">{CATEGORY_LABELS[ex.category]}</span>
                </p>
                <ul>
                  {ex.sets.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="w-5 text-xs text-gray-400">{s.set_number}</span>
                      <span className="flex-1">{describeSet(s)}</span>
                      <button
                        onClick={() => confirm(`¿Borrar la serie ${s.set_number} de ${ex.exercise_name}?`) && delSet.mutate(s.id)}
                        disabled={delSet.isPending}
                        className="px-1 text-gray-400 hover:text-red-600"
                        aria-label={`Borrar serie ${s.set_number}`}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
