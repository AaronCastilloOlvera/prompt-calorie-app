import type { Confidence, FoodItemIn, ParsedMealItem } from "./api/types";
import { toNumber } from "./lib";

/** Filas editables de alimentos, compartidas por el editor de una comida nueva y la hoja de edición. */

export const NUM_FIELDS = [
  { key: "grams", label: "Gramos" },
  { key: "kcal", label: "kcal" },
  { key: "protein_g", label: "Prot g" },
  { key: "carbs_g", label: "Carb g" },
  { key: "fat_g", label: "Grasa g" },
] as const;

export type NumKey = (typeof NUM_FIELDS)[number]["key"];

// Los números se editan como string para poder escribir "1." o dejar el campo vacío.
export type FoodRow = { id: number; name: string; portion: string; confidence: Confidence | null } & Record<
  NumKey,
  string
>;

let nextId = 0;

export function toRow(i: FoodItemIn | ParsedMealItem): FoodRow {
  return {
    id: nextId++,
    name: i.name,
    portion: i.portion_description ?? "",
    confidence: "confidence" in i ? i.confidence : null,
    grams: String(i.grams),
    kcal: String(i.kcal),
    protein_g: String(i.protein_g),
    carbs_g: String(i.carbs_g),
    fat_g: String(i.fat_g),
  };
}

export const emptyRow = (): FoodRow => ({
  id: nextId++,
  name: "",
  portion: "",
  confidence: null,
  grams: "",
  kcal: "",
  protein_g: "",
  carbs_g: "",
  fat_g: "",
});

const num = (s: string) => toNumber(s) || 0;

export function toItem(r: FoodRow): FoodItemIn {
  return {
    name: r.name.trim(),
    portion_description: r.portion.trim() || null,
    grams: num(r.grams),
    kcal: num(r.kcal),
    protein_g: num(r.protein_g),
    carbs_g: num(r.carbs_g),
    fat_g: num(r.fat_g),
  };
}

export const rowsTotal = (rows: FoodRow[], key: NumKey) => rows.reduce((acc, r) => acc + num(r[key]), 0);

export const rowsValid = (rows: FoodRow[]) => rows.length > 0 && rows.every((r) => r.name.trim());
