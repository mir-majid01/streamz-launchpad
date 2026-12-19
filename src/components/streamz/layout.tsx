import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { DownloadButton } from "./download-button";
import { useLatestRelease } from "@/lib/release";

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect
        className="aperture"
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="7.5"
        stroke="currentColor"
        strokeOpacity="0.3"
      />
      <path
        d="M8 9.5h12L8 18.5h12"
        stroke="var(--primary)"
        strokeWidth="2.1"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function Wordmark({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      to="/"
      className={`wordmark ${footer ? "footer-wordmark" : ""}`}
      aria-label={`${site.name} home`}
    >
      Stream<span>Z</span>
    </Link>
  );
}

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label={`${site.name} home`}>
      <BrandMark />
      <span className="brand-word">
        Stream<span>Z</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const release = useLatestRelease();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 24);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstLink = navRef.current?.querySelector<HTMLElement>("a, button");
    firstLink?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !navRef.current) return;
      const focusable = Array.from(
        navRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      if (toggleRef.current) focusable.unshift(toggleRef.current);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
        <div className="header-inner wrap">
          <Brand />
          <nav aria-label="Main navigation" className="desktop-nav">
            {site.nav.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link ${pathname === link.to ? "active" : ""}`}
                aria-current={pathname === link.to ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <div className="header-download">
              <DownloadButton compact label="Get the app" />
            </div>
            <Button
              ref={toggleRef}
              type="button"
              variant="ghost"
              size="icon"
              className="menu-toggle"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
      {!open && pathname !== "/download" && (
        <div className="mobile-download-bar">
          <div>
            <strong>StreamZ for Android</strong>
            <span>
              v{release.version} · {release.size} · Signed APK
            </span>
          </div>
          <DownloadButton compact label="Download" />
        </div>
      )}
      {open && (
        <>
          <button
            type="button"
            className="mobile-nav-backdrop"
            aria-label="Close navigation"
            tabIndex={-1}
            onClick={() => {
              setOpen(false);
              toggleRef.current?.focus();
            }}
          />
          <nav
            ref={navRef}
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {site.nav.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`nav-link ${pathname === link.to ? "active" : ""}`}
                aria-current={pathname === link.to ? "page" : undefined}
              >
                {link.label}
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ))}
            <DownloadButton compact />
          </nav>
        </>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div>
          <Wordmark footer />
          <p>
            Films, series and live TV
            <br />
            for Android phones and TV.
          </p>
          <span className="footer-prototype">ANDROID ENTERTAINMENT APP</span>
        </div>
        <div className="footer-column">
          <h3>EXPLORE</h3>
          <Link to="/features">Features</Link>
          <Link to="/download">Download</Link>
          <Link to="/about">About StreamZ</Link>
        </div>
        <div className="footer-column">
          <h3>THE DETAILS</h3>
          <Link to="/support">Help & support</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
        <div className="footer-column footer-contact">
          <h3>LET’S CONNECT</h3>
          <a href={`mailto:${site.supportEmail}`}>
            {site.supportEmail}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <span>Support via email and Telegram.</span>
          {site.socials.map((social) => (
            <a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer">
              {social.label} {social.handle}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </span>
        <span>
          <span className="tiny-signal" aria-hidden="true" /> SIGNED APK · DIRECT FROM GITHUB
          RELEASES
        </span>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}
