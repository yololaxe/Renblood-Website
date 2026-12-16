import "./kingdom-embers.css";

const embers = Array.from({ length: 16 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  "--ember-delay": `${-index * 1.7}s`,
  "--ember-duration": `${12 + index % 7}s`,
  "--ember-drift": `${(index % 2 ? 1 : -1) * (18 + index * 3)}px`,
}));
export default function KingdomEmbers({ active }) {
  return <div className="kingdom-embers" data-active={active} aria-hidden="true">
    <div className="kingdom-embers-glow" />
    {embers.map((style, index) => <i key={index} style={style} />)}
  </div>;
}
