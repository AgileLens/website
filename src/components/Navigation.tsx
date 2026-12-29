'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

// Search carries the whole project catalog, so it loads when first wanted.
const loadSearch = () => import('./SearchBar');
const SearchBar = dynamic(loadSearch, { ssr: false });

const navLinks = [
  { href: '#products', label: 'Products' },
  { href: '#testimonials', label: 'Testimonials' },
  { href: '#about', label: 'About' },
];

const pageLinks = [
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/unrealnyc', label: 'Unreal NYC' },
  { href: '/team', label: 'Team' },
];

export default function Navigation() {
  const pathname = usePathname();
  return <NavigationMenu key={pathname} pathname={pathname} />;
}

function NavigationMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const isHome = pathname === '/';

  const openSearch = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setOpen(false);
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    // Wait for the modal to go; the page behind it cannot take focus until then.
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // "/" and Ctrl/⌘+K open search; Escape closes the mobile menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      const target = e.target as HTMLElement | null;
      const inField = target && (/^(input|textarea|select)$/i.test(target.tagName) || target.isContentEditable);
      const slash = e.key === '/' && !inField && !e.metaKey && !e.ctrlKey && !e.altKey;
      const commandK = e.key?.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey);
      if ((slash || commandK) && !searchOpen && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, openSearch]);

  const allLinks = isHome
    ? [...navLinks, ...pageLinks]
    : [{ href: '/', label: 'Home' }, ...pageLinks];

  return (
    <nav
      aria-label="Main"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled || open ? 'bg-bg/90 backdrop-blur-md' : 'bg-gradient-to-b from-bg to-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 h-20 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={openSearch}
          onPointerEnter={loadSearch}
          onFocus={loadSearch}
          aria-label="Search our work"
          aria-haspopup="dialog"
          aria-keyshortcuts="/ Control+K Meta+K"
          title="Search (press /)"
          className="flex items-center gap-3 group"
        >
          <img
            src="/logos/Icon.svg"
            alt=""
            width="36"
            height="36"
            className="h-9 w-9 transition-transform group-hover:scale-110"
          />
          <span className="flex items-center gap-2 h-10 px-3 xl:w-52 rounded-full border border-border bg-surface/70 text-sm text-muted group-hover:text-text group-hover:border-pink/60 transition-colors">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="w-4 h-4 shrink-0">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="lg:hidden xl:inline whitespace-nowrap">Search our work</span>
            <kbd aria-hidden="true" className="hidden xl:inline ml-auto text-xs border border-border rounded px-1.5">/</kbd>
          </span>
        </button>
        {searchOpen && <SearchBar onClose={closeSearch} />}

        <div className="hidden lg:flex items-center gap-8">
          {allLinks.map((l) => (
            <a key={l.href} href={l.href} aria-current={l.href === pathname ? 'page' : undefined}
              className="text-sm font-medium text-muted hover:text-text aria-[current=page]:text-text transition-colors whitespace-nowrap">
              {l.label}
            </a>
          ))}
          <Link href="/contact" className="btn-gradient px-5 py-2.5 rounded-full text-sm font-semibold text-white whitespace-nowrap">
            Contact Us
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="lg:hidden w-11 h-11 shrink-0 flex flex-col items-center justify-center gap-1.5"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <span className={`w-5 h-0.5 bg-white transition-all duration-200 ${open ? 'rotate-45 translate-y-[8px]' : ''}`} />
          <span className={`w-5 h-0.5 bg-white transition-all duration-200 ${open ? 'opacity-0' : ''}`} />
          <span className={`w-5 h-0.5 bg-white transition-all duration-200 ${open ? '-rotate-45 -translate-y-[8px]' : ''}`} />
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="lg:hidden bg-bg border-b border-border px-6 pb-4 max-h-[calc(100dvh-5rem)] overflow-y-auto">
          {allLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={l.href === pathname ? 'page' : undefined}
              className="block py-3 text-sm font-medium text-muted aria-[current=page]:text-text">
              {l.label}
            </a>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)} className="block mt-2 btn-gradient px-5 py-2.5 rounded-full text-sm font-semibold text-white text-center">
            Contact Us
          </Link>
        </div>
      )}
    </nav>
  );
}
