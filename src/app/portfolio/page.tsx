'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { categories, listedProjects, portfolioCategory, projectHref } from '@/data/projects';
import { buildIndex, search, type SearchIndex } from '@/lib/search';
import { projectDocs } from '@/lib/site-index';

let cached: SearchIndex | undefined;
const projectIndex = () => cached ??= buildIndex(projectDocs());

export default function PortfolioPage() {
  // The fallback is the whole grid, so the exported HTML lists every project and
  // the page does not jump when the URL's filters are applied.
  return (
    <Suspense fallback={<PortfolioView category="All" query="" />}>
      <PortfolioFromUrl />
    </Suspense>
  );
}

function PortfolioFromUrl() {
  const params = useSearchParams();
  return <PortfolioView category={portfolioCategory(params.get('category'))} query={params.get('q') ?? ''} />;
}

/** Keeps filters shareable without adding a history entry per keystroke. */
function setUrl(category: string, query: string) {
  const params = new URLSearchParams();
  if (category !== 'All') params.set('category', category);
  if (query) params.set('q', query);
  window.history.replaceState(null, '', params.size ? `/portfolio?${params}` : '/portfolio');
}

function PortfolioView({ category, query }: { category: string; query: string }) {
  // The input keeps its own value: the URL updates a tick later, which would
  // otherwise move the cursor while typing.
  const [text, setText] = useState(query);
  const [urlQuery, setUrlQuery] = useState(query);
  if (query !== urlQuery) {
    setUrlQuery(query);
    if (query !== text) setText(query);
  }

  const { filtered, partial } = useMemo(() => {
    const inCategory = listedProjects(category);
    if (!text.trim()) return { filtered: inCategory, partial: false };
    const bySlug = new Map(inCategory.map(p => [projectHref(p), p]));
    const result = search(projectIndex(), text);
    return { filtered: result.hits.flatMap(h => bySlug.get(h.doc.href) ?? []), partial: result.partial };
  }, [category, text]);

  const change = (nextCategory: string, nextText: string) => {
    setText(nextText);
    setUrl(nextCategory, nextText);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-24">
      <div className="text-center mb-10 md:mb-12 pt-4">
        <h1 className="text-4xl md:text-6xl font-black mb-4">Portfolio</h1>
        <p className="text-lg text-muted max-w-2xl mx-auto">
          Over a decade of pushing boundaries in immersive technology across architecture, entertainment, and beyond.
        </p>
      </div>

      <form role="search" className="max-w-xl mx-auto mb-6" onSubmit={e => e.preventDefault()}>
        <label htmlFor="portfolio-search" className="sr-only">Search projects</label>
        <input
          id="portfolio-search"
          type="search"
          value={text}
          onChange={e => change(category, e.target.value)}
          placeholder="Search projects: theater, holodeck, museum…"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="w-full rounded-full border border-border bg-surface px-5 py-3 text-base text-text placeholder:text-muted focus:border-pink"
        />
      </form>

      <div className="flex flex-wrap gap-2 md:gap-3 justify-center mb-6" role="group" aria-label="Filter by category">
        {categories.map(c => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => change(c, text)}
            className={`px-4 py-2 text-sm rounded-full border transition-all ${
              category === c
                ? 'border-pink bg-pink/10 text-pink'
                : 'border-border text-muted hover:border-pink/50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p role="status" className="text-center text-sm text-muted mb-8 min-h-5">
        {text.trim() && filtered.length > 0 && (partial
          ? 'Nothing matches every word. Closest projects:'
          : `${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'}`)}
      </p>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted mb-4">
            No projects match{text.trim() ? <> &ldquo;{text.trim()}&rdquo;</> : null}
            {category !== 'All' ? ` in ${category}` : ''}.
          </p>
          <button type="button" onClick={() => change('All', '')}
            className="px-5 py-2.5 rounded-full border border-border text-sm hover:border-pink/60">
            Show all projects
          </button>
        </div>
      )}

      <h2 className="sr-only">Projects</h2>
      <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p, i) => {
          const yearLabel = p.yearCompleted ? `Released: ${p.yearCompleted}` : '';

          return (
            <li key={p.slug}>
              <Link href={projectHref(p)} className="group block h-full p-4 md:p-6 rounded-xl border border-border bg-surface hover:border-pink/40 transition-all">
                <div className="w-full aspect-video md:aspect-auto md:h-40 rounded-lg bg-gradient-to-br from-pink/5 to-purple/5 border border-border mb-4 flex items-center justify-center overflow-hidden">
                  {p.image ? (
                    <SmartImage src={p.image} alt="" priority={i === 0}
                      sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 90vw"
                      className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white/40 text-sm font-medium tracking-wider uppercase">{p.category1}</span>
                  )}
                </div>
                <h3 className="text-lg font-bold mb-1 group-hover:text-pink transition-colors">{p.name}</h3>
                {yearLabel && (
                  <div className="mb-2">
                    <span className="text-xs text-muted">{yearLabel}</span>
                  </div>
                )}
                {p.clients && <div className="text-xs text-muted mb-2">Client: {p.clients}</div>}
                <p className="text-sm text-muted leading-relaxed mb-3 line-clamp-3">{p.overview || p.description}</p>
                {p.awards && <div className="text-xs text-yellow-400 mb-2 line-clamp-2">{p.awards}</div>}
                {p.tech && <div className="text-xs text-muted">Tech: {p.tech}</div>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
