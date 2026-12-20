export function Odometer({ value }: { value: number }) {
  const digits = String(Math.max(0, Math.round(value))).split('').map(Number);
  return (
    <span className="odo" dir="ltr" aria-label={String(Math.round(value))}>
      {digits.map((d, i) => (
        <span className="odo-col" key={digits.length - i} aria-hidden="true">
          <span className="odo-strip" style={{ transform: `translateY(${-d * 10}%)` }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
