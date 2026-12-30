import type { Metadata } from "next";
import { Suspense } from "react";
import { AcceptInviteForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = { title: "Choose your password" };

export default function Page() {
  return (
    <Suspense>
      <AcceptInviteForm />
    </Suspense>
  );
}
