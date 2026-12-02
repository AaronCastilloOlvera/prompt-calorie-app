import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch, postJson } from "./client";
import type {
  BodyWeight,
  Day,
  Exercise,
  ExerciseProgress,
  ExerciseSet,
  ExerciseSetsCreate,
  FoodEntriesCreate,
  FoodEntry,
  FoodEntryReplace,
  MealType,
  ParsedMeal,
  ParsedWorkout,
  RefineMealIn,
  WeekDay,
} from "./types";

export function useDay(date: string) {
  return useQuery({ queryKey: ["day", date], queryFn: () => apiFetch<Day>(`/days/${date}`) });
}

export function useParseMeal() {
  return useMutation({
    mutationFn: ({ text, image }: { text: string; image: Blob | null }) => {
      const form = new FormData();
      if (text.trim()) form.append("text", text.trim());
      if (image) form.append("image", image, "meal.jpg");
      return apiFetch<ParsedMeal>("/parse/meal", { method: "POST", body: form });
    },
  });
}

export function useCreateFoodEntries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FoodEntriesCreate) => postJson<FoodEntry[]>("/food-entries", body),
    onSuccess: (_, body) => qc.invalidateQueries({ queryKey: ["day", body.local_date] }),
  });
}

export function useRefineMeal() {
  return useMutation({
    mutationFn: (body: RefineMealIn) => postJson<ParsedMeal>("/parse/meal/refine", body),
  });
}

/** Sustituye un alimento guardado por uno o varios (edición manual o corrección con IA). */
export function useReplaceFoodEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: FoodEntryReplace }) =>
      postJson<FoodEntry[]>(`/food-entries/${id}/replace`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["day"] }),
  });
}

/** Mueve todos los alimentos de una comida a otro tipo (ej. de Desayuno a Comida). */
export function useMoveMeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, meal_type }: { ids: number[]; meal_type: MealType }) =>
      Promise.all(ids.map((id) => postJson<FoodEntry>(`/food-entries/${id}`, { meal_type }, "PATCH"))),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["day"] }),
  });
}

export function useDeleteFoodEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch<void>(`/food-entries/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["day"] }),
  });
}

export function useParseWorkout() {
  return useMutation({
    mutationFn: (text: string) => postJson<ParsedWorkout>("/parse/workout", { text: text.trim() }),
  });
}

export function useCreateExerciseSets() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ExerciseSetsCreate) => postJson<ExerciseSet[]>("/exercise-sets", body),
    onSuccess: (_, body) => qc.invalidateQueries({ queryKey: ["day", body.local_date] }),
  });
}

export function useDeleteExerciseSet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch<void>(`/exercise-sets/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["day"] }),
  });
}

export function useBodyWeights(from: string, to: string) {
  return useQuery({
    queryKey: ["body-weight", from, to],
    queryFn: () => apiFetch<BodyWeight[]>(`/body-weight?from=${from}&to=${to}`),
  });
}

export function useSaveWeight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: BodyWeight) => postJson<BodyWeight>("/body-weight", body),
    onSuccess: (_, body) => {
      qc.invalidateQueries({ queryKey: ["day", body.local_date] });
      qc.invalidateQueries({ queryKey: ["body-weight"] });
    },
  });
}

export function useWeekSummary(start: string) {
  return useQuery({
    queryKey: ["week", start],
    queryFn: () => apiFetch<WeekDay[]>(`/summary/week?start=${start}`),
  });
}

export function useExercises() {
  return useQuery({ queryKey: ["exercises"], queryFn: () => apiFetch<Exercise[]>("/exercises") });
}

export function useExerciseProgress(name: string) {
  return useQuery({
    queryKey: ["exercise-progress", name],
    queryFn: () => apiFetch<ExerciseProgress>(`/exercises/progress?name=${encodeURIComponent(name)}`),
  });
}
