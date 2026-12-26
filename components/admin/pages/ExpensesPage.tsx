"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileDown, Paperclip, Plus, Wallet } from "lucide-react";
import { api, download } from "@/lib/admin/api";
import { day, money, today } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";
import type { Category, Expense } from "@/lib/admin/types";
import { uuid } from "@/lib/uuid";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Dialog, useToast } from "../feedback";
import { FormError, Input, Select, Textarea } from "../form";
import ReasonDialog from "../ReasonDialog";
import { Badge, Button, Details, PageHeader } from "../ui";

const useCategories = () => useQuery({ queryKey: ["/expense-categories"], queryFn: ({ signal }) => api.get<Category[]>("/expense-categories", signal) });

export default function ExpensesPage() {
  const { all } = useFilters();
  const result = usePage<Expense>("/expenses", all);
  const categories = useCategories();
  const [open, setOpen] = useState<Expense | "new" | null>(null);
  const [voiding, setVoiding] = useState<Expense | null>(null);
  const add = (
    <Button icon={Plus} onClick={() => setOpen("new")}>
      Add expense
    </Button>
  );
  return (
    <>
      <PageHeader title="Expenses">{add}</PageHeader>
      <Filters placeholder="Note or category">
        <FilterSelect name="categoryId" label="Any category" options={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))} />
        <FilterSelect name="state" label="Valid and voided" options={[{ value: "valid", label: "Valid only" }, { value: "voided", label: "Voided only" }]} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </Filters>
      <DataList
        result={result}
        onOpen={setOpen}
        columns={[
          { label: "Category", cell: (e) => e.category },
          { label: "Date", cell: (e) => <span className="whitespace-nowrap">{day(e.spentOn)}</span> },
          { label: "Note", cell: (e) => <span className="line-clamp-2 break-words">{e.note || "–"}</span> },
          { label: "Receipt", cell: (e) => (e.receiptName ? <Paperclip aria-label="Has a receipt" className="inline h-4 w-4 text-leaf" /> : "–") },
          { label: "Status", cell: (e) => <Badge value={e.voidedAt ? "voided" : "active"} label={e.voidedAt ? "Voided" : "Recorded"} /> },
          { label: "Amount", align: "right", cell: (e) => <span className={`whitespace-nowrap font-semibold ${e.voidedAt ? "text-muted line-through" : ""}`}>{money(e.amount)}</span> },
        ]}
        empty={{ icon: Wallet, title: "No expenses yet", text: "Record materials, fuel, salaries and other costs here.", action: add }}
      />
      {open &&
        (open !== "new" && open.voidedAt ? (
          <VoidedExpense expense={open} onClose={() => setOpen(null)} />
        ) : (
          <ExpenseDialog
            expense={open === "new" ? null : open}
            categories={categories.data ?? []}
            onVoid={(e) => {
              setOpen(null);
              setVoiding(e);
            }}
            onClose={() => setOpen(null)}
          />
        ))}
      {voiding && (
        <ReasonDialog
          title={`Void this expense of ${money(voiding.amount)}?`}
          text="It stays on file with your reason, and no longer counts in the cash flow."
          action="Void expense"
          path={`/expenses/${voiding.id}/void`}
          success="Expense voided"
          onClose={() => setVoiding(null)}
        />
      )}
    </>
  );
}

function ReceiptButton({ expense }: { expense: Expense }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  if (!expense.receiptName) return null;
  return (
    <Button
      small
      variant="outline"
      icon={FileDown}
      busy={busy}
      onClick={async () => {
        setBusy(true);
        await download(`/expenses/${expense.id}/receipt`).catch((e: Error) => toast(e.message, "bad"));
        setBusy(false);
      }}
    >
      Download receipt
    </Button>
  );
}

const VoidedExpense = ({ expense: e, onClose }: { expense: Expense; onClose: () => void }) => (
  <Dialog title="Voided expense" onClose={onClose}>
    <Details
      items={[
        ["Category", e.category],
        ["Amount", money(e.amount)],
        ["Date", day(e.spentOn)],
        ["Recorded by", e.recordedBy],
        ["Note", e.note],
        ["Why it was voided", e.voidReason],
      ]}
    />
    <div className="mt-6">
      <ReceiptButton expense={e} />
    </div>
  </Dialog>
);

const NEW_CATEGORY = "new";

function ExpenseDialog({ expense, categories, onVoid, onClose }: { expense: Expense | null; categories: Category[]; onVoid: (e: Expense) => void; onClose: () => void }) {
  const [submissionId] = useState(uuid);
  const [category, setCategory] = useState(expense?.categoryId ?? "");
  const [added, setAdded] = useState<Category | null>(null);
  const choices = added && !categories.some((c) => c.id === added.id) ? [...categories, added] : categories;
  const save = useAction(
    async (form: FormData) => {
      if (category === NEW_CATEGORY) {
        const created = await api.post<Category>("/expense-categories", { name: form.get("name") });
        setAdded(created); // keep it selected, so trying again doesn't add it twice
        setCategory(created.id);
        form.set("categoryId", created.id);
      }
      form.delete("name");
      if (expense) return api.patch(`/expenses/${expense.id}`, Object.fromEntries(form));
      const receipt = form.get("receipt");
      if (receipt instanceof File && !receipt.size) form.delete("receipt");
      form.set("submissionId", submissionId);
      return api.post("/expenses", form);
    },
    { success: expense ? "Expense updated" : "Expense added", onDone: onClose }
  );
  return (
    <Dialog title={expense ? "Edit expense" : "Add an expense"} onClose={onClose}>
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          save.run(new FormData(e.currentTarget));
        }}
      >
        <Select
          label="Category"
          name="categoryId"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={[{ value: "", label: "Choose one" }, ...choices.map((c) => ({ value: c.id, label: c.name })), { value: NEW_CATEGORY, label: "Add a new category…" }]}
          errors={save.errors}
          className="sm:col-span-2"
        />
        {category === NEW_CATEGORY && <Input label="New category" name="name" required minLength={2} maxLength={60} autoFocus errors={save.errors} className="sm:col-span-2" />}
        <Input label="Amount (Rs.)" name="amount" inputMode="decimal" required defaultValue={expense?.amount.replace(/\.00$/, "")} errors={save.errors} />
        <Input label="Date" name="spentOn" type="date" required max={today()} defaultValue={expense?.spentOn ?? today()} errors={save.errors} />
        <Textarea label="Note" name="note" optional maxLength={1000} defaultValue={expense?.note} errors={save.errors} className="sm:col-span-2" />
        {expense ? (
          expense.receiptName && (
            <div className="sm:col-span-2">
              <ReceiptButton expense={expense} />
            </div>
          )
        ) : (
          <Input
            label="Receipt"
            name="receipt"
            type="file"
            optional
            accept="image/jpeg,image/png,image/webp,application/pdf"
            errors={save.errors}
            hint="A photo or PDF, up to 4 MB."
            className="sm:col-span-2 [&_input]:py-1.5 [&_input]:file:mr-3 [&_input]:file:h-8 [&_input]:file:rounded-full [&_input]:file:border-0 [&_input]:file:bg-pale [&_input]:file:px-4 [&_input]:file:text-sm [&_input]:file:font-semibold"
          />
        )}
        <div className="space-y-5 sm:col-span-2">
          <FormError>{save.formError}</FormError>
          <div className="flex flex-wrap justify-end gap-2">
            {expense && (
              <Button variant="danger" className="mr-auto" onClick={() => onVoid(expense)}>
                Void
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={save.busy}>
              {expense ? "Save changes" : "Add expense"}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
