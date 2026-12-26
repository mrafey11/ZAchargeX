import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/motion/Preloader";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** Frame for the public website. The CRM under /admin never loads any of this. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <noscript>
        <style>{`.reveal-pending,.hero-hide{visibility:visible!important}`}</style>
      </noscript>
      <SmoothScroll>
        <Preloader />
        <Navbar />
        {children}
        <Footer />
      </SmoothScroll>
    </>
  );
}
