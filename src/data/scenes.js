/** Copy, lighting and camera work for the seven scroll scenes. Camera: [yaw, pitch, distance] at entry -> exit. */
export const scenes = [
  { id: 'chai', dish: 'chai', kicker: 'Slow-brewed', title: 'Masala Chai', text: 'Assam leaf simmered with milk, crushed ginger and whole spice, poured into an earthen kulhad.',
    key: '#ffd29a', rim: '#ff8a2a', fill: '#5a3d2e', glow: '#c9701f', cam: [[-0.45, 0.3, 8.6], [0.4, 0.44, 8]], keyDir: [0.6, 0.8, 0.55] },
  { id: 'burger', dish: 'burger', kicker: 'Seared to order', title: 'Smash Burger', text: 'A lacy-edged patty, molten cheddar and smoked house sauce between toasted brioche.',
    key: '#ffe3b8', rim: '#ff5a2a', fill: '#4a302a', glow: '#b9441a', cam: [[0.5, 0.12, 9.4], [-0.45, 0.22, 9.6]], keyDir: [-0.55, 0.7, 0.65] },
  { id: 'hargow', dish: 'hargow', kicker: 'Steamed in bamboo', title: 'Har Gow', text: 'Pleated crystal wrappers around sweet prawn and bamboo shoot, lifted from the steamer.',
    key: '#fff0d8', rim: '#6fb4c9', fill: '#33424a', glow: '#3f7a80', cam: [[-0.3, 0.55, 9], [0.35, 0.4, 8.4]], keyDir: [0.3, 1, 0.35] },
  { id: 'samosa', dish: 'samosa', kicker: 'Fried golden', title: 'Samosa', text: 'Blistered, flaky pastry hiding cumin potato, green peas and fresh coriander.',
    key: '#ffd58a', rim: '#d9482a', fill: '#4d3522', glow: '#c2860f', cam: [[0.35, 0.34, 9], [-0.4, 0.5, 8.6]], keyDir: [0.75, 0.6, 0.5] },
  { id: 'pancakes', dish: 'pancakes', kicker: 'All-day sweet', title: 'Pancakes', text: 'A tall buttermilk stack, a slab of cultured butter and a long pour of golden syrup.',
    key: '#fff0c8', rim: '#ffab3d', fill: '#55402c', glow: '#d99a22', cam: [[-0.5, 0.2, 9.8], [0.45, 0.34, 9.4]], keyDir: [-0.6, 0.75, 0.5] },
  { id: 'noodles', dish: 'noodles', kicker: 'Breath of the wok', title: 'Hakka Noodles', text: 'Springy noodles tossed over a roaring flame with crunchy vegetables and soy.',
    key: '#ffd9a8', rim: '#ff3d1f', fill: '#3f2723', glow: '#b02612', cam: [[-0.9, 0.62, 9.6], [0.85, 0.28, 8.8]], keyDir: [0.5, 0.9, 0.3] },
  { id: 'butterchicken', dish: 'butterchicken', kicker: 'The house signature', title: 'Butter Chicken', text: 'Tandoor-charred chicken folded into velvet tomato gravy, finished with butter and cream.',
    key: '#ffdcab', rim: '#ff6a1a', fill: '#4f3024', glow: '#d0520c', cam: [[0.4, 0.66, 9.4], [-0.3, 0.52, 8.8]], keyDir: [-0.45, 0.85, 0.5] },
];
