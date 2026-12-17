import { lazy, Suspense, useEffect } from 'react';
import Story from '../components/Story.jsx';
import Signature from '../components/Signature.jsx';
import FullMenu from '../components/FullMenu.jsx';
import Offers from '../components/Offers.jsx';
import Location from '../components/Location.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';
import { useReveal } from '../hooks/index.js';

const Experience = lazy(() => import('../components/Experience.jsx'));

export default function Home({ onAdd, onOpen, onReady, onScene }) {
  useReveal('home');
  // honour #section links, including the return trip from checkout
  useEffect(() => { if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);
  return (
    <>
      <main>
        <Suspense fallback={<div className="experience experience--loading" />}><Experience onReady={onReady} onScene={onScene} /></Suspense>
        <Story />
        <Signature onAdd={onAdd} onOpen={onOpen} />
        <FullMenu onAdd={onAdd} onOpen={onOpen} />
        <Offers />
        <Location />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
