"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { Button } from "./ui";

/* ---------- Toasts ---------- */

type Toast = { id: number; text: string; tone: "good" | "bad" };
const ToastContext = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback(
    (text: string, tone: Toast["tone"] = "good") => {
      const id = ++nextId.current;
      setToasts((t) => [...t.slice(-2), { id, text, tone }]);
      setTimeout(() => dismiss(id), tone === "bad" ? 8000 : 4500);
    },
    [dismiss]
  );
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-center gap-2 sm:items-end">
        {toasts.map((t) => {
          const Icon = t.tone === "good" ? CircleCheck : CircleAlert;
          return (
            <div key={t.id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-ink px-4 py-3.5 text-sm font-medium text-white shadow-xl">
              <Icon className={`mt-px h-5 w-5 shrink-0 ${t.tone === "good" ? "text-lime" : "text-red-400"}`} />
              <span className="flex-1">{t.text}</span>
              <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-white/60 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/* ---------- Dialog ---------- */

/** Uses the browser's own <dialog>, so focus trapping, Escape and the backdrop come built in. */
export function Dialog({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-2rem)] overflow-visible rounded-3xl bg-transparent p-0 text-ink backdrop:bg-ink/45 ${wide ? "max-w-3xl" : "max-w-lg"}`}
    >
      <div className="max-h-[92dvh] overflow-y-auto rounded-3xl bg-white p-6 md:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-mint hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Asks before an action that can't simply be undone. */
export function ConfirmDialog({
  title,
  text,
  action,
  danger = false,
  busy,
  onConfirm,
  onClose,
  children,
  back = "Go back",
}: {
  title: string;
  text: string;
  action: string;
  danger?: boolean;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
  back?: string;
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm();
        }}
        className="space-y-5"
      >
        <p className="text-muted">{text}</p>
        {children}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {back}
          </Button>
          <Button type="submit" variant={danger ? "danger" : "primary"} busy={busy}>
            {action}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
