"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/LangProvider";

// Cloche de notifications : badge du nombre non lu, lien vers /notifications.
export function NotifBell() {
  const { lang } = useLang();
  const [unread, setUnread] = useState(0);
  const path = usePathname();

  useEffect(() => {
    let on = true;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (on && d && typeof d.unread === "number") setUnread(d.unread); })
      .catch(() => {});
    return () => { on = false; };
  }, [path]);

  return (
    <Link href="/notifications" aria-label={lang === "ar" ? "الإشعارات" : "Notifications"} style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {unread > 0 ? (
        <span style={{ position: "absolute", top: -6, insetInlineEnd: -6, background: "var(--pk, #fb5e12)", color: "#fff", fontSize: 10, fontWeight: 700, minWidth: 16, height: 16, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}
