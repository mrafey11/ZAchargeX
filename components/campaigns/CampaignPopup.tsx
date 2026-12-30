"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { rememberClosed, useCampaigns, wasClosed, type PublicCampaign } from "@/lib/campaigns";
import { onReady } from "@/lib/motion";

// Only downloaded when there is a popup to show.
const PopupDialog = dynamic(() => import("./PopupDialog"), { ssr: false });

const DELAY = 4000;

/** Shown once per browser session, a few seconds in, and never over a form someone may be filling in. */
export default function CampaignPopup() {
  const pathname = usePathname();
  const campaigns = useCampaigns("popup");
  const [shown, setShown] = useState<{ campaign: PublicCampaign; on: string } | null>(null);
  const allowed = pathname !== "/book" && !pathname.startsWith("/c/");

  useEffect(() => {
    const next = campaigns.find((c) => !wasClosed(c.slug));
    if (!allowed || !next) return;
    let timer: ReturnType<typeof setTimeout>;
    const cancel = onReady(() => {
      timer = setTimeout(() => {
        // Not while the mobile menu or another dialog is open.
        if (document.body.style.overflow === "hidden") return;
        rememberClosed(next.slug);
        setShown({ campaign: next, on: pathname });
      }, DELAY);
    });
    return () => {
      cancel();
      clearTimeout(timer);
    };
  }, [campaigns, allowed, pathname]);

  if (!shown || shown.on !== pathname) return null;
  return <PopupDialog campaign={shown.campaign} onClose={() => setShown(null)} />;
}
