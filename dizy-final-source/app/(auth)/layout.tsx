import { LangProvider } from "@/components/LangProvider";
import { AuthBar } from "@/components/AuthBar";
import { AuthAside } from "@/components/AuthAside";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <AuthBar />
      <main className="auth-shell">
        <div className="auth-box">
          <AuthAside />
          <section className="auth-main">
            <div className="auth-card">{children}</div>
          </section>
        </div>
      </main>
    </LangProvider>
  );
}
