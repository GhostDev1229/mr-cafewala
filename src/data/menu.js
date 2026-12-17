/** All food data lives here. Prices are sample values in INR: edit freely. */
export const CATEGORIES = ['All', 'Beverages', 'Burgers', 'Dim Sum', 'Snacks', 'Desserts', 'Noodles', 'Mains'];

const item = (id, name, category, price, veg, image, description, details, extra = {}) =>
  ({ id, name, category, price, veg, image, description, details, ...extra });

export const menu = [
  item('masala-chai', 'Masala Chai', 'Beverages', 89, true, 'chai', 'Spiced milk tea in an earthen kulhad.', 'Assam CTC, whole milk, ginger, green cardamom, cinnamon, clove and star anise. Contains dairy.', { signature: true, popularity: 98 }),
  item('smash-burger', 'Chicken Smash Burger', 'Burgers', 329, false, 'burger', 'Crispy patty, cheddar and smoked sauce.', 'Smashed chicken patty, cheddar, lettuce, tomato and red onion in toasted brioche. Contains gluten, dairy and sesame.', { signature: true, popularity: 93 }),
  item('har-gow', 'Prawn Har Gow', 'Dim Sum', 349, false, 'hargow', 'Crystal-wrapped prawn dumplings, four pieces.', 'Hand-pleated wheat-starch wrappers, prawn, bamboo shoot and garlic chive. Contains shellfish.', { signature: true, popularity: 80 }),
  item('samosa', 'Punjabi Samosa', 'Snacks', 119, true, 'samosa', 'Flaky pastry, spiced potato and peas. Two pieces.', 'Potato, green peas, cumin, coriander seed and amchur, served with mint chutney. Contains gluten.', { signature: true, popularity: 95 }),
  item('pancakes', 'Golden Syrup Pancakes', 'Desserts', 279, true, 'pancakes', 'Buttermilk stack, butter and warm syrup.', 'Five buttermilk pancakes, cultured butter, blueberries and golden syrup. Egg-free batter. Contains gluten and dairy.', { signature: true, popularity: 84 }),
  item('hakka-noodles', 'Hakka Noodles', 'Noodles', 259, true, 'noodles', 'Wok-tossed noodles with crunchy vegetables.', 'Wheat noodles, capsicum, carrot, spring onion, chilli and soy. Contains gluten and soy.', { signature: true, popularity: 90 }),
  item('butter-chicken', 'Butter Chicken', 'Mains', 449, false, 'butterchicken', 'Tandoori chicken in velvet makhani gravy.', 'Charred chicken, tomato, butter, cream and kasoori methi. Contains dairy and nuts.', { signature: true, popularity: 99 }),
  item('filter-kaapi', 'Filter Kaapi', 'Beverages', 109, true, 'kaapi', 'South Indian decoction, frothed in steel.', 'Coffee and chicory decoction with boiled milk. Contains dairy.', { popularity: 76 }),
  item('paneer-burger', 'Paneer Smash Burger', 'Burgers', 289, true, 'paneerburger', 'Seared paneer with makhani sauce.', 'Griddled paneer, cheddar, lettuce, tomato and makhani sauce. Contains gluten, dairy and sesame.', { popularity: 82 }),
  item('veg-momo', 'Steamed Veg Momos', 'Dim Sum', 219, true, 'momo', 'Pleated vegetable dumplings from the steamer.', 'Cabbage, carrot and chive filling in wheat wrappers. Contains gluten and soy.', { popularity: 88 }),
  item('choc-pancakes', 'Dark Chocolate Pancakes', 'Desserts', 309, true, 'chocpancakes', 'Cocoa stack under a dark chocolate pour.', 'Cocoa pancakes, butter, blueberries and chocolate sauce. Contains gluten and dairy.', { popularity: 71 }),
  item('schezwan-noodles', 'Schezwan Noodles', 'Noodles', 279, true, 'schezwan', 'Fiery red noodles with Sichuan pepper.', 'Wheat noodles in house schezwan sauce with vegetables. Contains gluten and soy.', { popularity: 78 }),
  item('paneer-makhani', 'Paneer Butter Masala', 'Mains', 379, true, 'paneermakhani', 'Charred paneer in tomato butter gravy.', 'Paneer, tomato, butter, cream and kasoori methi. Contains dairy and nuts.', { popularity: 86 }),
];

export const byId = Object.fromEntries(menu.map((m) => [m.id, m]));
export const signature = menu.filter((m) => m.signature);
