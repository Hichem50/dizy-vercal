import { LangProvider } from "@/components/LangProvider";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <PublicHeader />
      <main className="wrap pm">{children}</main>
      <PublicFooter />
    </LangProvider>
  );
}
