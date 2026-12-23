// Site search: a small in-memory index over the projects, products, team and
// pages. No dependencies so it can be tested with plain Node.

export type SearchGroup = 'Project' | 'Product' | 'Team' | 'Page';

export type SearchField = {
  text: string;
  weight: number;
  /** Shown before the excerpt when a result matched in this field. */
  label?: string;
};

export type SearchDoc = {
  group: SearchGroup;
  title: string;
  href: string;
  subtitle?: string;
  image?: string;
  boost?: number;
  fields: SearchField[];
};

export type SearchHit = {
  doc: SearchDoc;
  score: number;
  /** Why it matched, when the title alone does not explain it. */
  excerpt?: string;
};

export type SearchResult = {
  hits: SearchHit[];
  /** True when no result matched every word, so these only match some. */
  partial: boolean;
};

// Different spellings and names of the same thing, applied to the index and to
// the query alike.
const ALIASES: [RegExp, string][] = [
  [/\btheatre/g, 'theater'],
  [/\bcentre/g, 'center'],
  [/\b(apple vision pro|vision pro|visionpro|visionos|avp)\b/g, 'visionpro'],
  [/\bvirtual reality\b/g, 'vr'],
  [/\baugmented reality\b/g, 'ar'],
  [/\bmixed reality\b/g, 'mr'],
  [/\bextended reality\b/g, 'xr'],
  [/\b(motion capture|mo cap)\b/g, 'mocap'],
  [/\b(unreal engine( [45])?|ue[45]?)\b/g, 'unreal'],
  [/\b(meta quest|oculus quest|oculus)\b/g, 'quest'],
  [/\bmeta human/g, 'metahuman'],
  [/\bholo deck/g, 'holodeck'],
  [/\barch ?viz\b/g, 'architectural visualization'],
  [/\b(new york city|new york)\b/g, 'nyc'],
  [/\b(co located|colocation)\b/g, 'colocated'],
  [/\b(multi user|multiplayer)\b/g, 'multiuser'],
  [/\bartificial intelligence\b/g, 'ai'],
];

// Looser connections: they count, but rank below the word that was typed.
const RELATED: Record<string, string[]> = {
  theater: ['theatrical', 'stage', 'opera'],
  architecture: ['architectural', 'architect'],
  xr: ['vr', 'ar', 'mr'],
  headset: ['quest', 'visionpro', 'vive'],
  museum: ['exhibition'],
};

const STOPWORDS = new Set(['a', 'an', 'and', 'at', 'for', 'in', 'of', 'on', 'the', 'to', 'with']);

export function normalize(text: string): string {
  let out = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  for (const [pattern, replacement] of ALIASES) out = out.replace(pattern, replacement);
  return out;
}

/** Edit distance counting a swap of neighboring letters as one; stops past `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, before[j - 2] + 1);
      row.push(cost);
      best = Math.min(best, cost);
    }
    if (best > max) return max + 1;
    before = prev;
    prev = row;
  }
  return prev[b.length];
}

type Indexed = {
  doc: SearchDoc;
  title: string;
  fields: { field: SearchField; words: string[] }[];
};

export type SearchIndex = { docs: Indexed[]; vocabulary: string[] };

export function buildIndex(docs: SearchDoc[]): SearchIndex {
  const vocabulary = new Set<string>();
  const indexed = docs.map(doc => {
    const title = normalize(doc.title);
    const titleWords = title.split(' ');
    // Lets "lovebird" find "Love Bird".
    const joined = titleWords.slice(1).map((w, i) => titleWords[i] + w);
    const fields = [{ text: doc.title, weight: 10 }, ...doc.fields]
      .filter(f => f.text)
      .map((field, i) => ({
        field,
        words: [...new Set([...normalize(field.text).split(' '), ...(i === 0 ? joined : [])])],
      }));
    for (const f of fields) for (const w of f.words) vocabulary.add(w);
    return { doc, title, fields };
  });
  return { docs: indexed, vocabulary: [...vocabulary] };
}

function quality(term: string, word: string, inTitle: boolean): number {
  if (word === term) return 1;
  if (word.startsWith(term) && (term.length >= 3 || inTitle)) return 0.7;
  if (term.length >= 4 && word.includes(term)) return 0.35;
  return 0;
}

type Alternative = { term: string; factor: number; exact?: boolean };

function alternatives(token: string, index: SearchIndex): Alternative[] {
  const list: Alternative[] = [{ term: token, factor: 1 }];
  // Half-typed British spelling: "theatr" should already find "theater".
  if (token.length >= 6 && 'theatre'.startsWith(token)) list.push({ term: 'theater', factor: 1 });
  const key = list[list.length - 1].term;
  for (const term of RELATED[key] ?? []) list.push({ term, factor: 0.35, exact: true });
  // Typo tolerance, only for words that match nothing as typed.
  if (token.length >= 4 && !/\d/.test(token) && !index.vocabulary.some(w => quality(token, w, true))) {
    const max = token.length >= 8 ? 2 : 1;
    for (const word of index.vocabulary) {
      if (word.length >= 4 && distance(token, word, max) <= max) list.push({ term: word, factor: 0.5, exact: true });
    }
  }
  return list;
}

function excerptFrom(field: SearchField, terms: string[]): string | undefined {
  const sentences = field.text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
  for (const sentence of sentences) {
    const words = normalize(sentence).split(' ');
    const term = terms.find(t => words.some(w => w === t || w.startsWith(t)));
    if (!term) continue;
    let text = sentence.trim();
    if (text.length > 110) {
      // Center the window on the matched word where it can be located.
      const at = Math.max(0, text.toLowerCase().indexOf(term.slice(0, 4)));
      const start = Math.max(0, Math.min(at - 40, text.length - 110));
      text = (start ? '…' : '') + text.slice(start, start + 110).trim() + (start + 110 < text.length ? '…' : '');
    }
    return field.label ? `${field.label}: ${text}` : text;
  }
}

export function search(index: SearchIndex, query: string): SearchResult {
  const phrase = normalize(query);
  if (!phrase) return { hits: [], partial: false };
  const words = phrase.split(' ');
  const meaningful = words.filter(w => !STOPWORDS.has(w));
  const tokens = (meaningful.length ? meaningful : words).map(t => alternatives(t, index));

  const scored = index.docs.map(({ doc, title, fields }) => {
    let score = 0;
    let matched = 0;
    let why: { field: SearchField; terms: string[]; value: number } | undefined;
    let titleExplains = true;
    for (const options of tokens) {
      let best = 0;
      let bestInTitle = 0;
      let source: { field: SearchField; term: string } | undefined;
      for (let i = 0; i < fields.length; i++) {
        const { field, words } = fields[i];
        for (const { term, factor, exact } of options) {
          for (const word of words) {
            const q = exact ? Number(word === term) : quality(term, word, i === 0);
            const value = q * factor * field.weight;
            if (i === 0) bestInTitle = Math.max(bestInTitle, value);
            if (value > best) {
              best = value;
              source = { field, term };
            }
          }
        }
      }
      if (!best || !source) continue;
      matched++;
      score += best;
      if (!bestInTitle) {
        titleExplains = false;
        if (!why || best > why.value) why = { field: source.field, terms: [source.term], value: best };
      }
    }
    if (matched) {
      if (title === phrase) score += 100;
      else if (title.startsWith(phrase)) score += 50;
      else if (` ${title} `.includes(` ${phrase} `)) score += 30;
      score += doc.boost ?? 0;
    }
    const excerpt = titleExplains || !why ? undefined : excerptFrom(why.field, why.terms);
    return { doc, score, matched, excerpt };
  });

  let hits = scored.filter(h => h.matched === tokens.length);
  const partial = hits.length === 0;
  if (partial) {
    const most = Math.max(0, ...scored.map(h => h.matched));
    hits = most ? scored.filter(h => h.matched === most) : [];
  }
  return {
    hits: hits.sort((a, b) => b.score - a.score).map(({ doc, score, excerpt }) => ({ doc, score, excerpt })),
    partial: partial && hits.length > 0,
  };
}
