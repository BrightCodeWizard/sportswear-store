import { useRef } from "react";

// A row you can swipe on a phone, or move with the arrows on a computer
export default function Carousel({ title, children }) {
  const row = useRef(null);
  const move = (direction) =>
    row.current.scrollBy({ left: direction * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section>
      <div className="section-head">
        <h2>{title}</h2>
        <div className="arrows">
          <button type="button" className="button" aria-label="Previous" onClick={() => move(-1)}>←</button>
          <button type="button" className="button" aria-label="Next" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div className="carousel" ref={row}>{children}</div>
    </section>
  );
}
