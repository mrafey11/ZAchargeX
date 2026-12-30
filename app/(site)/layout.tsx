import { Suspense } from "react";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/motion/Preloader";
import CampaignBanner from "@/components/campaigns/CampaignBanner";
import CampaignPopup from "@/components/campaigns/CampaignPopup";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** Frame for the public website. The CRM under /admin never loads any of this. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <noscript>
        <style>{`.zx-preloader{display:none!important}.reveal-pending,.hero-hide{visibility:visible!important}.on-ready{animation-play-state:running!important}`}</style>
      </noscript>
      <SmoothScroll />
      <Preloader />
      {/* These read the address. Only on /c/[slug] is it unknown at build time, so only there they stream in. */}
      <Suspense fallback={null}>
        <CampaignBanner />
        <Navbar />
      </Suspense>
      {children}
      <Footer />
      <Suspense fallback={null}>
        <CampaignPopup />
      </Suspense>
    </>
  );
}
