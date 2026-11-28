import { useEffect, useState } from 'react';
import './App.css';

/* ---------- API helpers (talk to the Express server) ---------- */
const BASE = '/api/papers';

async function request(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data.errors || ['Request failed.']).join(' '));
  return data;
}

const getPapers = (params) =>
  request(`${BASE}?${new URLSearchParams(Object.entries(params).filter(([, v]) => v))}`);
const getMeta = () => request(`${BASE}/meta`);
const addPaper = (paper) =>
  request(BASE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(paper) });
const likePaper = (id) => request(`${BASE}/${id}/like`, { method: 'POST' });

/* ---------- Paper card ---------- */
function PaperCard({ paper, liked, onLike, onTag }) {
  const [open, setOpen] = useState(false);
  const long = paper.abstract.length > 220;
  const text = open || !long ? paper.abstract : paper.abstract.slice(0, 220).trimEnd() + '…';
  const link = paper.sourceUrl || (paper.doi ? `https://doi.org/${paper.doi}` : null);

  return (
    <article className="paper">
      <div className="paper-meta">
        <span className="chip chip-cat">{paper.category}</span>
        {paper.year && <span>{paper.year}</span>}
        {paper.isSample && <span className="chip chip-sample">Demo entry</span>}
      </div>
      <h3>{paper.title}</h3>
      <p className="authors">{paper.authors.join(', ')}</p>
      <p className="abstract">{text}</p>
      {long && (
        <button className="link" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      <div className="paper-foot">
        <div className="tags">
          {paper.tags.map((t) => (
            <button key={t} className="tag" onClick={() => onTag(t)}>#{t}</button>
          ))}
        </div>
        <div className="actions">
          {link && <a href={link} target="_blank" rel="noreferrer noopener">Open source</a>}
          <button className={`like ${liked ? 'liked' : ''}`} onClick={() => onLike(paper._id)} disabled={liked}>
            {liked ? 'Saved' : 'Save'} · {paper.likes}
          </button>
        </div>
      </div>
      <p className="byline">Added by {paper.submittedBy}</p>
    </article>
  );
}

/* ---------- Add-paper form ---------- */
const emptyForm = {
  title: '', authors: '', abstract: '', category: 'Other', tags: '',
  year: '', sourceUrl: '', doi: '', submittedBy: ''
};

function PaperForm({ categories, onDone }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await addPaper(form);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h2>Add a research paper</h2>
      <p className="hint">Write the summary in your own words. Link to the original so others can read the full paper.</p>

      <label>Title
        <input value={form.title} onChange={set('title')} required maxLength={200} />
      </label>
      <label>Authors
        <input value={form.authors} onChange={set('authors')} placeholder="Separate names with commas" required />
      </label>
      <label>Summary
        <textarea value={form.abstract} onChange={set('abstract')} rows={6} required maxLength={3000} />
      </label>

      <div className="row">
        <label>Category
          <select value={form.category} onChange={set('category')}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Year
          <input type="number" value={form.year} onChange={set('year')} min="1900" max={new Date().getFullYear() + 1} />
        </label>
      </div>

      <label>Tags
        <input value={form.tags} onChange={set('tags')} placeholder="mars, rockets, propulsion" />
      </label>
      <label>Link to the paper
        <input type="url" value={form.sourceUrl} onChange={set('sourceUrl')} placeholder="https://" />
      </label>
      <label>DOI (optional)
        <input value={form.doi} onChange={set('doi')} placeholder="10.1000/xyz123" />
      </label>
      <label>Your name (optional)
        <input value={form.submittedBy} onChange={set('submittedBy')} maxLength={80} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add paper'}</button>
        <button type="button" className="btn btn-ghost" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

/* ---------- Main app ---------- */
const getLiked = () => {
  try { return JSON.parse(localStorage.getItem('liked') || '[]'); } catch { return []; }
};

export default function App() {
  const [view, setView] = useState('library');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState('');
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [meta, setMeta] = useState({ categories: [], tags: [], allCategories: [] });
  const [liked, setLiked] = useState(getLiked);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // wait briefly after typing so we don't query on every keystroke
  useEffect(() => {
    const t = setTimeout(() => { setQuery(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => { getMeta().then(setMeta).catch(() => {}); }, [view]);

  useEffect(() => {
    if (view !== 'library') return;
    setLoading(true);
    setError('');
    getPapers({ q: query, category, tag, sort, page })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [query, category, tag, sort, page, view]);

  async function handleLike(id) {
    if (liked.includes(id)) return;
    try {
      const updated = await likePaper(id);
      setData((d) => ({ ...d, items: d.items.map((p) => (p._id === id ? updated : p)) }));
      const next = [...liked, id];
      setLiked(next);
      localStorage.setItem('liked', JSON.stringify(next));
    } catch (e) { setError(e.message); }
  }

  const pickCategory = (c) => { setCategory(c === category ? '' : c); setPage(1); };
  const pickTag = (t) => { setTag(t === tag ? '' : t); setPage(1); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const clearAll = () => { setQ(''); setCategory(''); setTag(''); setPage(1); };
  const filtered = q || category || tag;

  return (
    <>
      <header className="top">
        <button className="brand" onClick={() => setView('library')}>Research Hub</button>
        <button className="btn" onClick={() => setView(view === 'library' ? 'submit' : 'library')}>
          {view === 'library' ? 'Add a paper' : 'Back to library'}
        </button>
      </header>

      {view === 'submit' ? (
        <main className="narrow">
          <PaperForm categories={meta.allCategories} onDone={() => setView('library')} />
        </main>
      ) : (
        <main>
          <section className="hero">
            <h1>What do you want to learn about?</h1>
            <input
              className="search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Try “mars”, “cancer”, “transformers”…"
              aria-label="Search research papers"
            />
            <p className="count" aria-live="polite">
              {loading ? 'Searching…' : `${data.total} paper${data.total === 1 ? '' : 's'}${filtered ? ' match' : ' in the library'}`}
              {filtered && <button className="link" onClick={clearAll}>Clear filters</button>}
            </p>
          </section>

          <div className="layout">
            <aside className="filters" aria-label="Filters">
              <h2>Topics</h2>
              {meta.categories.map((c) => (
                <button key={c._id} className={`filter ${category === c._id ? 'on' : ''}`} onClick={() => pickCategory(c._id)}>
                  <span>{c._id}</span><span>{c.count}</span>
                </button>
              ))}
              <h2>Popular tags</h2>
              <div className="tags">
                {meta.tags.map((t) => (
                  <button key={t._id} className={`tag ${tag === t._id ? 'on' : ''}`} onClick={() => pickTag(t._id)}>#{t._id}</button>
                ))}
              </div>
            </aside>

            <section className="results">
              <div className="sortbar">
                <label>Sort by
                  <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                    <option value="new">Newest added</option>
                    <option value="popular">Most saved</option>
                  </select>
                </label>
              </div>

              {error && <p className="error" role="alert">{error} Check that the server and MongoDB are running.</p>}
              {!loading && !error && data.items.length === 0 && (
                <div className="empty">
                  <p>No papers found. Try a shorter search, or add the first one on this topic.</p>
                  <button className="btn" onClick={() => setView('submit')}>Add a paper</button>
                </div>
              )}

              {data.items.map((p) => (
                <PaperCard key={p._id} paper={p} liked={liked.includes(p._id)} onLike={handleLike} onTag={pickTag} />
              ))}

              {data.pages > 1 && (
                <nav className="pager" aria-label="Pages">
                  <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                  <span>Page {page} of {data.pages}</span>
                  <button className="btn btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
                </nav>
              )}
            </section>
          </div>
        </main>
      )}
      <footer className="foot">Summaries are written by contributors. Always check the original paper before citing it.</footer>
    </>
  );
}