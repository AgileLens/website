'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { mediaUrl } from '@/lib/media';
import { search } from '@/lib/search';
import { siteIndex } from '@/lib/site-index';

const SUGGESTIONS = ['theater', 'holodeck', 'architecture', 'motion capture', 'MetaHuman', 'museum'];
const LIMIT = 12;

/** Site-wide search in a modal dialog. Loaded on demand by Navigation. */
export default function SearchBar({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listId = useId();

  const { hits, partial } = useMemo(() => search(siteIndex(), q), [q]);
  const shown = hits.slice(0, LIMIT);
  const projectCount = hits.filter(h => h.doc.group === 'Project').length;
  const typed = q.trim() !== '';
  const optionId = (i: number) => `${listId}-${i}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    inputRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      dialog?.close();
    };
  }, []);

  useEffect(() => {
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' });
  });

  function type(value: string) {
    setQ(value);
    setActive(0);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      // A search field would otherwise spend the first press clearing itself.
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(i => Math.max(0, Math.min(i + step, shown.length - 1)));
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing && shown[active]) {
      e.preventDefault();
      onClose();
      router.push(shown[active].doc.href);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search the site"
      className="search-dialog"
      // Ignore the event if the dialog has been reopened since (React's
      // development double-mount does exactly that).
      onClose={e => { if (!e.currentTarget.open) onClose(); }}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-bg border border-border rounded-2xl overflow-hidden flex flex-col max-h-full">
        <div className="flex items-center gap-3 px-4 border-b border-border">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-pink shrink-0">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            autoFocus
            type="search"
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls={listId}
            aria-activedescendant={shown[active] ? optionId(active) : undefined}
            aria-autocomplete="list"
            aria-label="Search"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            value={q}
            onChange={e => type(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search projects, clients, tech, people…"
            className="flex-1 min-w-0 bg-transparent outline-none py-4 text-base md:text-lg placeholder:text-muted text-text"
          />
          <button type="button" onClick={onClose} aria-label="Close search"
            className="text-xs text-muted hover:text-text border border-border rounded px-2 py-1.5">
            Esc
          </button>
        </div>

        <p role="status" className="sr-only">
          {typed ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'}` : ''}
        </p>

        {!typed && (
          <div className="p-4">
            <p className="text-xs uppercase tracking-wider text-muted mb-3">Try</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map(s => (
                <button key={s} type="button" onClick={() => { type(s); inputRef.current?.focus(); }}
                  className="px-3 py-1.5 rounded-full border border-border text-sm text-muted hover:text-text hover:border-pink/60">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {typed && hits.length === 0 && (
          <div className="p-4 text-sm text-muted">
            No matches for &ldquo;{q}&rdquo;.{' '}
            <Link href="/portfolio" onClick={onClose} className="text-pink underline">Browse all projects</Link>
            {' '}or{' '}
            <Link href="/contact" onClick={onClose} className="text-pink underline">ask us about it</Link>.
          </div>
        )}

        {partial && <p className="px-4 pt-3 text-xs text-muted">Nothing matches every word. Closest results:</p>}

        <ul id={listId} role="listbox" aria-label="Search results" className="overflow-y-auto overscroll-contain px-2 py-2 empty:hidden">
          {shown.map(({ doc, excerpt }, i) => (
            <li key={doc.group + doc.href + doc.title} id={optionId(i)} role="option" aria-selected={i === active}>
              <Link
                href={doc.href}
                tabIndex={-1}
                onClick={onClose}
                onMouseMove={() => setActive(i)}
                className={`flex items-center gap-3 px-2 py-2 rounded-lg ${i === active ? 'bg-pink/15' : ''}`}
              >
                <span className="w-14 h-10 shrink-0 rounded-md overflow-hidden bg-surface border border-border">
                  {doc.image && <img src={mediaUrl(doc.image, 160)} alt="" loading="lazy" className="w-full h-full object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-text truncate">{doc.title}</span>
                  <span className="block text-xs text-muted truncate">{excerpt ?? doc.subtitle}</span>
                </span>
                <span className={`hidden sm:block text-[10px] uppercase tracking-wider shrink-0 ${i === active ? 'text-pink' : 'text-muted'}`}>
                  {doc.group}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {projectCount > 0 && (
          <Link href={`/portfolio?q=${encodeURIComponent(q.trim())}`} onClick={onClose}
            className="block border-t border-border px-4 py-3 text-sm text-pink hover:underline">
            See {projectCount === 1 ? 'the matching project' : `all ${projectCount} matching projects`} in the portfolio &rarr;
          </Link>
        )}
      </div>
    </dialog>
  );
}
