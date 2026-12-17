import { useMemo, useState } from 'react';
import { CATEGORIES, menu } from '../data/menu.js';
import FoodCard from './FoodCard.jsx';
import { Search } from './Icons.jsx';
import { filterMenu } from '../utils/filter.js';
import { useReveal } from '../hooks/index.js';

export default function FullMenu(props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [diet, setDiet] = useState('all');
  const [sort, setSort] = useState('popular');
  const items = useMemo(() => filterMenu(menu, { query, category, diet, sort }), [query, category, diet, sort]);
  useReveal(items);
  const reset = () => { setQuery(''); setCategory('All'); setDiet('all'); };
  return (
    <section id="menu" className="section full-menu">
      <header className="section-head" data-reveal>
        <p className="eyebrow">Full menu</p>
        <h2>Find your <em>order.</em></h2>
      </header>
      <div className="toolbar">
        <label className="search"><Search /><input type="search" placeholder="Search dishes or ingredients" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the menu" /></label>
        <label>Diet
          <select value={diet} onChange={(e) => setDiet(e.target.value)}>
            <option value="all">Everything</option><option value="veg">Vegetarian</option><option value="nonveg">Non-vegetarian</option>
          </select>
        </label>
        <label>Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="popular">Most loved</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A–Z</option>
          </select>
        </label>
      </div>
      <div className="chips" role="group" aria-label="Categories">
        {CATEGORIES.map((c) => <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      <p className="result-count" role="status">{items.length} {items.length === 1 ? 'dish' : 'dishes'}</p>
      <div className="grid">{items.map((i) => <FoodCard key={i.id} item={i} {...props} />)}</div>
      {!items.length && <div className="empty"><p>No dishes match those choices.</p><button className="btn btn--ghost" onClick={reset}>Clear search and filters</button></div>}
    </section>
  );
}
