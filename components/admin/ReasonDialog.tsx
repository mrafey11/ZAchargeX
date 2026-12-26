"use client";

import { api } from "@/lib/admin/api";
import { useAction } from "@/lib/admin/hooks";
import { Dialog } from "./feedback";
import { FormError, Textarea } from "./form";
import { Button } from "./ui";

/** For cancelling or voiding a financial record: the reason is kept with it. */
export default function ReasonDialog({ title, text, action, path, success, onClose }: { title: string; text: string; action: string; path: string; success: string; onClose: () => void }) {
  const run = useAction((reason: string) => api.post(path, { reason }), { success, onDone: onClose });
  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run.run(String(new FormData(e.currentTarget).get("reason")));
        }}
      >
        <p className="text-muted">{text}</p>
        <Textarea label="Reason" name="reason" required minLength={3} maxLength={500} errors={run.errors} />
        {!run.errors.reason && <FormError>{run.formError}</FormError>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Go back
          </Button>
          <Button type="submit" variant="danger" busy={run.busy}>
            {action}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
