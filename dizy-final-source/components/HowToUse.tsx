// « Comment utiliser Dizy » — diagramme guidé par la mascotte (deux parcours).
import type { ReactNode } from "react";
import { Dizo, DizoMini } from "@/components/Dizo";

function Lu({ children }: { children: ReactNode }) {
  return <svg className="lu" viewBox="0 0 24 24">{children}</svg>;
}

const I = {
  userPlus: (<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" x2="19" y1="8" y2="14" /><line x1="22" x2="16" y1="11" y2="11" /></>),
  search: (<><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></>),
  wallet: (<><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>),
  download: (<><path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /></>),
  store: (<><path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" /></>),
  upload: (<><path d="M12 3v12" /><path d="m17 8-5-5-5 5" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /></>),
  trending: (<><path d="M16 7h6v6" /><path d="m22 7-8.5 8.5-5-5L2 17" /></>),
  coins: (<><path d="M13.744 17.736a6 6 0 1 1-7.48-7.48" /><path d="M15 6h1v4" /><path d="m6.134 14.768.866-.5 2 3.464" /><circle cx="16" cy="8" r="6" /></>),
  grid: (<><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></>),
  sparkles: (<><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /><path d="M20 2v4" /><path d="M22 4h-4" /><circle cx="4" cy="20" r="2" /></>),
  arrowDown: (<><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>),
  arrowUp: (<><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></>),
};

type Step = { t: string; s: string; icon: ReactNode; motion: string; prop: ReactNode; pc: string };

const Arrow = () => (
  <span className="conn"><svg viewBox="0 0 40 24" fill="none"><path d="M36 12 H6 M14 5 L5 12 L14 19" stroke="#241403" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
);

function Flow({ steps }: { steps: Step[] }) {
  return (
    <div className="flow">
      {steps.map((st, i) => (
        <div className="node" key={i} style={{ display: "contents" }}>
          <div className="node-c">
            <div className="mstage">
              <DizoMini motion={st.motion} />
              <span className={"prop " + st.pc}><Lu>{st.prop}</Lu></span>
            </div>
            <b><Lu>{st.icon}</Lu> {st.t}</b>
            <small>{st.s}</small>
          </div>
          {i < steps.length - 1 ? <Arrow /> : null}
        </div>
      ))}
    </div>
  );
}

export function HowToUse({ lang }: { lang: string }) {
  const ar = lang === "ar";
  const buy: Step[] = [
    { t: ar ? "أنشئ حسابك" : "Créez un compte", s: ar ? "مجّانًا وبسرعة" : "Gratuit et rapide", icon: I.userPlus, motion: "m-appear", prop: I.sparkles, pc: "p-pop" },
    { t: ar ? "تصفّح واختر" : "Parcourez", s: ar ? "آلاف المنتجات" : "Des milliers de produits", icon: I.grid, motion: "m-scan", prop: I.search, pc: "p-scan" },
    { t: ar ? "ادفع بأمان" : "Payez en sécurité", s: ar ? "طرق دفع متعدّدة" : "Paiements variés", icon: I.wallet, motion: "m-pay", prop: I.coins, pc: "p-drop" },
    { t: ar ? "حمّل فورًا" : "Téléchargez", s: ar ? "بعد التأكيد" : "Après confirmation", icon: I.download, motion: "m-duck", prop: I.arrowDown, pc: "p-down" },
  ];
  const sell: Step[] = [
    { t: ar ? "افتح متجرك" : "Ouvrez votre boutique", s: ar ? "مجّانًا في دقائق" : "Gratuit, en minutes", icon: I.store, motion: "m-open", prop: I.store, pc: "p-open" },
    { t: ar ? "أضف منتجاتك" : "Ajoutez vos produits", s: ar ? "صور ووصف وسعر" : "Photos, prix, fichier", icon: I.upload, motion: "m-reach", prop: I.arrowUp, pc: "p-up" },
    { t: ar ? "بِع لجمهور أوسع" : "Vendez plus large", s: ar ? "اقترب من عملائك" : "Touchez vos clients", icon: I.trending, motion: "m-grow", prop: I.trending, pc: "p-rise" },
    { t: ar ? "اسحب أرباحك" : "Retirez vos gains", s: ar ? "بسهولة وأمان" : "Simple et sûr", icon: I.coins, motion: "m-cheer", prop: I.coins, pc: "p-coins" },
  ];

  return (
    <section className="usage">
      <div className="sec-h"><h2>{ar ? "كيف تستعمل ديزي؟" : "Comment utiliser Dizy ?"}</h2></div>
      <div className="usage-top">
        <Dizo size={128} />
        <div className="bubble">{ar ? "اتبعني! الأمر أبسط ممّا تظنّ." : "Suis-moi ! C'est plus simple que tu ne crois."}</div>
      </div>
      <div className="flow-wrap">
        <span className="flow-label"><Lu>{I.grid}</Lu> {ar ? "إذا أردت الشراء" : "Pour acheter"}</span>
        <Flow steps={buy} />
      </div>
      <div className="flow-wrap">
        <span className="flow-label"><Lu>{I.store}</Lu> {ar ? "إذا أردت البيع" : "Pour vendre"}</span>
        <Flow steps={sell} />
      </div>
    </section>
  );
}
