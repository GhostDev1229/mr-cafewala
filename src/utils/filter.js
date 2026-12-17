const sorters = {
  popular: (a, b) => b.popularity - a.popularity,
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};
export function filterMenu(items, { query = '', category = 'All', diet = 'all', sort = 'popular' }) {
  const q = query.trim().toLowerCase();
  return items
    .filter((i) => category === 'All' || i.category === category)
    .filter((i) => diet === 'all' || (diet === 'veg') === i.veg)
    .filter((i) => !q || `${i.name} ${i.description} ${i.details}`.toLowerCase().includes(q))
    .sort(sorters[sort] || sorters.popular);
}
