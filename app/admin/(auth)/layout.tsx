import Image from "next/image";
import logo from "@/public/logo.jpeg";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-mint px-4 py-10 text-ink">
      <div aria-hidden className="dot-grid absolute inset-0 opacity-60" />
      <div className="relative w-full max-w-md rounded-[2rem] bg-white p-7 shadow-[0_40px_100px_-50px_rgba(11,26,13,0.4)] md:p-10">
        <Image src={logo} alt="ZA ChargeX" priority sizes="160px" className="h-9 w-auto" />
        {children}
      </div>
    </main>
  );
}
