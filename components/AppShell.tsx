"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AddAssetButton } from "@/components/AddAssetButton";

const items = [
  { href: "/", label: "Dashboard" },
  { href: "/portfolio", label: "Portefeuille" },
  { href: "/radar", label: "Radar" },
  { href: "/assistant", label: "Assistant IA" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="container">
      <div className="shell">
        <aside className="sidebar">
          <div>
            <div className="small muted">AlphaBoard</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>Starter</div>
            <div className="small muted" style={{ marginTop: 8 }}>Version simple pour premier deploiement Netlify</div>
          </div>
          <nav className="nav">
            {items.map((item) => (
              <Link key={item.href} href={item.href} className={pathname === item.href ? "active" : ""}>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main style={{ minWidth: 0 }}>
          <div className="topbar">
            <div>
              <div className="small muted">Sans base complexe | sans taches automatiques | pret a pousser sur Git</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>Version deployable simple</div>
            </div>
            <AddAssetButton />
          </div>
          <div style={{ marginTop: 16 }}>{children}</div>
        </main>
      </div>
    </div>
  );
}
