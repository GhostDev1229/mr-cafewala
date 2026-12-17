/** Responsive, lazy-loaded dish render (two sizes per image in public/images). */
export default function FoodImage({ name, alt, sizes = '(max-width: 700px) 92vw, 380px', eager = false }) {
  return (
    <img className="food-img" src={`images/${name}-480.webp`} srcSet={`images/${name}-480.webp 480w, images/${name}-960.webp 960w`}
      sizes={sizes} width="960" height="720" alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  );
}
