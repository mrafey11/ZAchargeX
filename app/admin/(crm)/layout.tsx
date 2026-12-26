import Providers from "@/components/admin/Providers";
import Shell from "@/components/admin/Shell";

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <Shell>{children}</Shell>
    </Providers>
  );
}
