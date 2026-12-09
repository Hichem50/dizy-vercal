"use client";

// Paramètres du compte : taille du texte (tous), + acheteur (notif opt-in, nom privé, biblio) / vendeur (boutique).
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { IC } from "@/lib/icons";

const FS_KEY = "dizy_fs";
const N_KEY = "dizy_notif_sellerReply";
const P_KEY = "dizy_privacy_hideName";

const ICON_SLIDERS = "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6";
const ICON_BELL = "M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={"switch" + (on ? " on" : "")} onClick={() => onChange(!on)}>
      <span className="knob" />
    </button>
  );
}

export function AccountSettings({ role }: { role: string }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const seller = role === "SELLER" || role === "ADMIN";

  const [fs, setFs] = useState("normal");
  const [notif, setNotif] = useState(false);
  const [hideName, setHideName] = useState(false);

  useEffect(() => {
    try {
      setFs(localStorage.getItem(FS_KEY) || "normal");
      setNotif(localStorage.getItem(N_KEY) === "1");
      setHideName(localStorage.getItem(P_KEY) === "1");
    } catch { /* ignore */ }
  }, []);

  function applyFs(v: string) {
    setFs(v);
    try { localStorage.setItem(FS_KEY, v); } catch { /* ignore */ }
    document.documentElement.dataset.fs = v;
  }
  function toggle(key: string, v: boolean, set: (b: boolean) => void) {
    set(v);
    try { localStorage.setItem(key, v ? "1" : "0"); } catch { /* ignore */ }
  }

  const sizes: [string, string][] = [
    ["small", ar ? "صغير" : "Petit"],
    ["normal", ar ? "عادي" : "Normal"],
    ["large", ar ? "كبير" : "Grand"],
  ];

  return (
    <div className="two" style={{ marginTop: 22 }}>
      {/* Préférences d'affichage — pour tous */}
      <div className="card col">
        <h2 className="acct-sech"><svg className="i" viewBox="0 0 24 24"><path d={ICON_SLIDERS} /></svg>{ar ? "إعدادات التجربة" : "Préférences d'affichage"}</h2>
        <div className="set-row">
          <span><b>{ar ? "حجم الخطّ" : "Taille du texte"}</b><small className="k">{ar ? "يُطبَّق على كامل الموقع." : "Appliqué à tout le site."}</small></span>
          <div className="segfs">
            {sizes.map(([v, l]) => (
              <button key={v} type="button" className={fs === v ? "on" : ""} onClick={() => applyFs(v)}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      {seller ? (
        <div className="card col">
          <h2 className="acct-sech"><svg className="i" viewBox="0 0 24 24"><path d={IC.store} /></svg>{ar ? "تفضيلات المتجر" : "Préférences boutique"}</h2>
          <p className="k" style={{ margin: 0 }}>{ar ? "تُدار تفاصيل متجرك (الاسم، الوصف، المنتجات، الأرباح) من فضاء البائع." : "Gérez votre boutique (nom, description, produits, gains) depuis l'espace vendeur."}</p>
          <Link className="btn o" href="/dashboard" style={{ justifySelf: "start" }}>{ar ? "فضاء البائع" : "Espace vendeur"}</Link>
        </div>
      ) : (
        <div className="card col">
          <h2 className="acct-sech"><svg className="i" viewBox="0 0 24 24"><path d={ICON_BELL} /></svg>{ar ? "الإشعارات والخصوصية" : "Notifications & confidentialité"}</h2>
          <div className="set-row">
            <span><b>{ar ? "إشعار ردّ البائع على سؤالك" : "Réponse du vendeur à vos questions"}</b><small className="k">{ar ? "مُطفأ افتراضيًّا — فعّله لتصلك الإشعارات." : "Désactivé par défaut — activez pour être notifié."}</small></span>
            <Switch on={notif} onChange={(v) => toggle(N_KEY, v, setNotif)} label={ar ? "إشعار ردّ البائع" : "Notification réponse vendeur"} />
          </div>
          <div className="set-row">
            <span><b>{ar ? "إخفاء اسمي عن البائعين" : "Masquer mon nom aux vendeurs"}</b><small className="k">{ar ? "عند التفعيل، لا يظهر اسمك للبائع عند الشراء." : "Si activé, votre nom n'est pas montré au vendeur."}</small></span>
            <Switch on={hideName} onChange={(v) => toggle(P_KEY, v, setHideName)} label={ar ? "إخفاء الاسم" : "Masquer le nom"} />
          </div>
          <Link className="btn o" href="/library" style={{ justifySelf: "start" }}>{ar ? "مكتبة مشترياتي" : "Ma bibliothèque"}</Link>
        </div>
      )}
    </div>
  );
}
