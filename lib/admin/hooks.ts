"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/admin/feedback";
import { api, ApiError, type FieldErrors } from "./api";
import type { Options } from "@/lib/booking";
import type { Packages, Settings, User } from "./types";

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api.get<{ user: User }>("/auth/me").then((r) => r.user), staleTime: 60_000 });

/** Staff a lead can be given to. */
export const useAssignable = () =>
  useQuery({ queryKey: ["/users/assignable"], queryFn: ({ signal }) => api.get<{ id: string; fullName: string }[]>("/users/assignable", signal), staleTime: 60_000 });

/** One record, by its API path. */
export const useRecord = <T,>(path: string) => useQuery({ queryKey: [path], queryFn: ({ signal }) => api.get<T>(path, signal) });

/**
 * Next.js keeps pages you leave in memory, including what was typed in their forms.
 * Put this key on a form that should start clean each time it is opened.
 */
export function useFreshKey() {
  const [key, setKey] = useState(0);
  useEffect(() => () => setKey((k) => k + 1), []);
  return key;
}

export const useSettings = () => useQuery({ queryKey: ["/settings"], queryFn: ({ signal }) => api.get<Settings>("/settings", signal) });

/** Packages with every charger version, and why any of them can't be chosen now. */
export const usePackages = () => useQuery({ queryKey: ["/packages"], queryFn: ({ signal }) => api.get<Packages>("/packages", signal), staleTime: 60_000 });

/** True while the electrician still has to confirm sizes of this document's package, so it can't be sent. */
export function useDraftOnly(d: { status: string; packageKey: string | null; chargerKw: number | null }) {
  const { data } = usePackages();
  return d.status === "draft" && !!data?.versions.find((v) => v.packageKey === d.packageKey && v.chargerKw === d.chargerKw)?.blanks.length;
}

/** The one list of cars, shared with the website. */
export const useCars = () =>
  useQuery({ queryKey: ["/public/options"], queryFn: ({ signal }) => api.get<Options>("/public/options", signal), staleTime: 600_000, select: (o) => o.cars });

/**
 * Saves something, then refreshes what is on screen.
 * Field errors come back in `errors` for the form. Anything else is shown in `formError`,
 * or as a toast when there is no form to put it in (`toastErrors`).
 */
export function useAction<TInput, TResult>(
  run: (input: TInput) => Promise<TResult>,
  options: { success?: string | ((result: TResult) => string | undefined); onDone?: (result: TResult) => void; toastErrors?: boolean } = {}
) {
  const client = useQueryClient();
  const toast = useToast();
  const inFlight = useRef(false);
  const mutation = useMutation({
    mutationFn: run,
    onSettled: () => {
      inFlight.current = false;
    },
    onSuccess: async (result) => {
      await client.invalidateQueries();
      const text = typeof options.success === "function" ? options.success(result) : options.success;
      if (text) toast(text);
      options.onDone?.(result);
    },
    onError: (error) => {
      if (options.toastErrors) toast(error.message, "bad");
    },
  });
  const error = mutation.error;
  const errors: FieldErrors = error instanceof ApiError ? error.errors : {};
  return {
    /** A second click while the first is still running does nothing. */
    run: (input: TInput) => {
      if (inFlight.current) return;
      inFlight.current = true;
      mutation.mutate(input);
    },
    busy: mutation.isPending,
    errors,
    formError: error ? error.message : undefined,
    reset: mutation.reset,
  };
}
