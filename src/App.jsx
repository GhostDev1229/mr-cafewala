import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import Home from './pages/Home.jsx';
import Checkout from './pages/Checkout.jsx';
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import FoodModal from './components/FoodModal.jsx';
import { BackToTop, Cursor, Loader } from './components/Extras.jsx';
import { byId } from './data/menu.js';
import { cartReducer, count, sanitize } from './utils/cart.js';
import { load, save } from './utils/storage.js';
import { createSound } from './utils/sound.js';
import { createSmoothScroll } from './animations/smoothScroll.js';

const KEY = 'mrcafewala.cart.v1';
const useHash = () => useSyncExternalStore((cb) => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb); }, () => location.hash);

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, null, () => sanitize(load(KEY, {}), byId));
  const [cartOpen, setCartOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState('');
  const [ready, setReady] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef(null);
  const checkout = useHash() === '#/checkout';

  useEffect(() => save(KEY, cart), [cart]);
  useEffect(() => createSmoothScroll(), []);
  useEffect(() => { const t = setTimeout(() => setReady(true), 4000); return () => clearTimeout(t); }, []); // never trap the visitor on the loader
  useEffect(() => { if (checkout) { scrollTo(0, 0); setReady(true); } }, [checkout]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); }, [toast]);
  // keep the cart in step across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== KEY) return;
      const next = sanitize(load(KEY, {}), byId);
      dispatch({ type: 'clear' });
      Object.entries(next).forEach(([id, qty]) => dispatch({ type: 'set', id, qty }));
    };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);
  useEffect(() => () => audio.current?.close(), []);

  const add = useCallback((id, qty = 1) => { dispatch({ type: 'add', id, qty }); setToast(`${byId[id].name} added to cart`); }, []);
  const onReady = useCallback(() => setReady(true), []);
  const onScene = useCallback((i) => { if (i >= 0) audio.current?.chime(i); }, []);
  const toggleSound = () => {
    if (audio.current) { audio.current.close(); audio.current = null; setSound(false); }
    else { audio.current = createSound(); setSound(!!audio.current); }
  };

  return (
    <>
      <Loader done={ready} />
      {checkout ? <Checkout cart={cart} dispatch={dispatch} /> : (
        <>
          <Navbar count={count(cart)} onCart={() => setCartOpen(true)} sound={sound} onSound={toggleSound} />
          <Home onAdd={add} onOpen={setDetail} onReady={onReady} onScene={onScene} />
          <BackToTop />
        </>
      )}
      <CartDrawer open={cartOpen} cart={cart} dispatch={dispatch} onClose={() => setCartOpen(false)} onCheckout={() => { setCartOpen(false); location.hash = '#/checkout'; }} />
      <FoodModal id={detail} onClose={() => setDetail(null)} onAdd={add} />
      <div className={`toast ${toast ? 'toast--on' : ''}`} role="status">{toast}</div>
      <Cursor />
    </>
  );
}
