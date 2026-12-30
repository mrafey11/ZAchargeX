"use client";

import { useEffect, useId, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { trackCampaign, type PublicCampaign } from "@/lib/campaigns";
import { getLenis } from "@/lib/motion";
import Button from "@/components/ui/Button";
import CampaignImage from "./CampaignImage";

export default function PopupDialog({ campaign: c, onClose }: { campaign: PublicCampaign; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    getLenis()?.stop();
    document.body.style.overflow = "hidden";
    trackCampaign(c.slug, "view");
    return () => {
      document.body.style.overflow = "";
      getLenis()?.start();
      dialog?.close();
    };
  }, [c.slug]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="campaign-popup m-auto w-[calc(100%-2rem)] max-w-lg rounded-[2rem] bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50"
    >
      <div data-lenis-prevent className="max-h-[88dvh] overflow-y-auto">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md hover:bg-mint">
          <X className="h-5 w-5" />
        </button>
        {c.imageUrl && (
          <div className="aspect-[16/9] bg-pale">
            <CampaignImage src={c.imageUrl} />
          </div>
        )}
        <div className="p-7 md:p-9">
          <h2 id={titleId} className={`display text-balance break-words text-3xl leading-[1.05] md:text-4xl ${c.imageUrl ? "" : "pr-10"}`}>
            {c.title}
          </h2>
          {c.body && <p className="mt-4 line-clamp-6 whitespace-pre-line break-words text-ink/70">{c.body}</p>}
          <div className="mt-7" onClickCapture={() => trackCampaign(c.slug, "click")}>
            <Button href={`/c/${c.slug}`} size="lg" block icon={<ArrowUpRight className="h-5 w-5" />}>
              {c.buttonText}
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
