"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "./store-provider";
import { whatsapp } from "@/lib/commerce";
export function Shell({ children }: { children: React.ReactNode }) {
  const s = useStore();
  const { t } = s;
  const [menu, setMenu] = useState(false);
  return (
    <>
      <a className="skip" href="#main">
        {t.shop}
      </a>
      <div className="announcement">{s.demo ? t.demo : t.footer}</div>
      <header>
        <div className="topline">
          <Link href="/" className="wordmark">
            MOISAICE <span>JM</span>
            <small>URBAN LUXURY JEWELRY</small>
          </Link>
          <div className="preferences">
            <label>
              <span className="sr-only">{t.theme}</span>
              <select
                aria-label={t.theme}
                value={s.theme}
                onChange={(e) =>
                  s.set({ theme: e.target.value as "light" | "dark" })
                }
              >
                <option value="light">White</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <select
              aria-label={t.language}
              value={s.lang}
              onChange={(e) => s.set({ lang: e.target.value as "es" | "en" })}
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
            <select
              aria-label={t.currency}
              value={s.currency}
              onChange={(e) =>
                s.set({ currency: e.target.value as "COP" | "USD" })
              }
            >
              <option>COP</option>
              <option>USD</option>
            </select>
          </div>
        </div>
        <div className="navline">
          <button
            className="mobile-toggle"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {t.menu}
          </button>
          <nav
            className={menu ? "open" : ""}
            aria-label={t.menu}
            onClick={() => setMenu(false)}
          >
            <Link href="/#collections">{t.collections}</Link>
            <Link href="/collections/all">{t.shop}</Link>
            <Link href="/look">{t.look}</Link>
            <Link href="/atelier">{t.atelier}</Link>
            <Link href="/guide">{t.guide}</Link>
          </nav>
          <div className="nav-actions">
            <Link href="/collections/all" aria-label={t.search}>
              ⌕
            </Link>
            <Link href="/wishlist">
              ♡ <span>{t.wishlist}</span> ({s.wishlist.length})
            </Link>
            <Link href="/bag">
              {t.bag} ({s.bag.reduce((a, b) => a + b.quantity, 0)})
            </Link>
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer>
        <div>
          <Link className="wordmark" href="/">
            MOISAICE <span>JM</span>
          </Link>
          <p>{t.tagline}</p>
          <small>{t.footer}</small>
        </div>
        <div>
          <Link href="/collections/all">{t.collections}</Link>
          <Link href="/atelier">{t.atelier}</Link>
          <Link href="/guide">{t.guide}</Link>
          <a
            href={s.settings.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            @moissaice.jm
          </a>
          <Link className="owner-access" href="/admin/login" prefetch={false}>{t.ownerAccess}</Link>
          <small>{t.ownerHint}</small>
        </div>
        <div>
          <p>{s.settings.policies[s.lang]}</p>
          <small>
            {s.settings.rateKind === "illustrative" ? t.rate : t.manualRate}: 1
            USD = {s.settings.usdRate} COP. {s.settings.rateSource}{" "}
            {s.settings.rateDate}
          </small>
        </div>
      </footer>
      <a
        className="advisor"
        href={whatsapp(s.settings, t.advisor + " · MOISAICE JM")}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.advisor} ↗
      </a>
    </>
  );
}
