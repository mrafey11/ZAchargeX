"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/admin/feedback";
import { api, ApiError, type FieldErrors } from "./api";
import type { Settings, User } from "./types";

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api.get<{ user: User }>("/auth/me").then((r) => r.user), staleTime: 60_000 });

/** One record, by its API path. */
export const useRecord = <T,>(path: string) => useQuery({ queryKey: [path], queryFn: ({ signal }) => api.get<T>(path, signal) });

export const useSettings = () => useQuery({ queryKey: ["/settings"], queryFn: ({ signal }) => api.get<Settings>("/settings", signal) });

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
  const mutation = useMutation({
    mutationFn: run,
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
    run: mutation.mutate,
    busy: mutation.isPending,
    errors,
    formError: error ? error.message : undefined,
    reset: mutation.reset,
  };
}
