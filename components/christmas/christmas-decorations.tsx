const bulbs = Array.from({ length: 14 }, (_, index) => index);

export function ChristmasDivider() {
  return (
    <div className="christmas-divider" aria-hidden="true">
      <span className="christmas-divider__glow" />
      <span className="christmas-divider__wire" />
      <span className="christmas-divider__star christmas-divider__star--left" />
      <span className="christmas-divider__star christmas-divider__star--right" />
      <span className="christmas-divider__lights">
        {bulbs.map((index) => (
          <span
            key={index}
            className="christmas-bulb"
            style={{ animationDelay: `${(index % 5) * 0.45}s` }}
          />
        ))}
      </span>
      <span className="christmas-divider__snow" />
    </div>
  );
}
