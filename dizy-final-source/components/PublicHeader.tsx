"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { Logo } from "@/components/Logo";
import { NotifBell } from "@/components/NotifBell";
import { IC } from "@/lib/icons";

type Me = { fullName: string | null; email: string; role: string };

export function PublicHeader() {
  const { lang, setLang, t } = useLang();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const [hq, setHq] = useState("");

  function headerSearch(e: React.FormEvent) {
    e.preventDefault();
    const s = hq.trim();
    router.push("/catalogue" + (s ? "?q=" + encodeURIComponent(s) : ""));
  }

  useEffect(() => {
    let on = true;
    setOpen(false); setMenu(false); // referme les menus à chaque navigation
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => { if (on) setMe(d?.user ?? null); })
      .catch(() => { if (on) setMe(null); })
      .finally(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, [path]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    router.push("/");
    router.refresh();
  }

  // En-tête épuré : l'essentiel. « À propos » (+ Blog / Aide / Contact) restent dans le pied de page
  // — retiré d'ici car en français son libellé chevauchait la barre de recherche.
  const links: [string, string][] = [
    ["/", t.nav[0]], ["/catalogue", t.nav[1]], ["/how-it-works", lang === "ar" ? "كيف تعمل ديزي" : "Comment ça marche"],
  ];
  const libLabel = lang === "ar" ? "مكتبتي" : "Ma bibliothèque";
  const outLabel = lang === "ar" ? "خروج" : "Déconnexion";
  const sellerSpace = lang === "ar" ? "فضاء البائع" : "Espace vendeur";
  const name = me ? (me.fullName || me.email.split("@")[0]) : "";

  return (
    <header className={"ph" + (open ? " open" : "")}>
      <div className="wrap">
        <Link className="brand" href="/">
          <Logo />
          <span><b>Dizy<em>.</em></b><small>{t.tagline}</small></span>
        </Link>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg className="i" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <nav className="pn">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="tools">
          <form className="hdr-search" role="search" onSubmit={headerSearch}>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
            <input value={hq} onChange={(e) => setHq(e.target.value)} placeholder={lang === "ar" ? "ابحث…" : "Rechercher…"} aria-label={lang === "ar" ? "بحث" : "Rechercher"} />
          </form>
          <div className="seg" role="group" aria-label="Langue / اللغة">
            <button aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>FR</button>
            <button aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>AR</button>
          </div>
          {!ready ? null : me ? (
            <>
              <NotifBell />
              <div className={"acct" + (menu ? " open" : "")}>
                <button className="acct-btn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((o) => !o)}>
                  <span className="av" title={me.email}>{(name || me.email)[0]?.toUpperCase()}</span>
                  <svg className="i chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {menu ? <div className="acct-bk" onClick={() => setMenu(false)} /> : null}
                <div className="acct-menu" role="menu">
                  <div className="acct-head"><b>{name}</b><span className="k" dir="ltr">{me.email}</span></div>
                  <Link role="menuitem" href="/account" onClick={() => setMenu(false)}><svg className="i" viewBox="0 0 24 24"><path d={IC.user} /></svg>{lang === "ar" ? "حسابي" : "Mon compte"}</Link>
                  <Link role="menuitem" href="/library" onClick={() => setMenu(false)}><svg className="i" viewBox="0 0 24 24"><path d={IC.book} /></svg>{libLabel}</Link>
                  {me.role === "SELLER" || me.role === "ADMIN" ? (
                    <Link role="menuitem" href="/dashboard" onClick={() => setMenu(false)}><svg className="i" viewBox="0 0 24 24"><path d={IC.store} /></svg>{sellerSpace}</Link>
                  ) : null}
                  <button role="menuitem" className="danger" onClick={() => { setMenu(false); logout(); }}><svg className="i" viewBox="0 0 24 24"><path d="M16 17l5-5-5-5M21 12H9M13 4H7a2 2 0 00-2 2v12a2 2 0 002 2h6" /></svg>{outLabel}</button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link className="lk" href="/login">{t.login}</Link>
              <Link className="btn" href="/dashboard">{t.sell}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
