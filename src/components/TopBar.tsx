"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TopBar() {
  const path = usePathname();
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="logo">⛨</span>
          Security Lab Guide
        </Link>
        <nav>
          <Link href="/" className={path === "/" ? "active" : ""}>
            Home
          </Link>
          <Link
            href="/labs/linux-basics"
            className={path.startsWith("/labs") ? "active" : ""}
          >
            Labs
          </Link>
          <Link
            href="/assistant"
            className={path.startsWith("/assistant") ? "active" : ""}
          >
            AI Assistant
          </Link>
        </nav>
      </div>
    </header>
  );
}
