// Hand-drawn fruit, in the swirl's colors: the fruit their drinks are named
// after, and the strawberry, kiwi and blueberries that sit on their logo.

export type FruitName = "strawberry" | "mango" | "banana" | "pineapple" | "kiwi" | "blueberry";

export default function Fruit({ name, className = "" }: { name: FruitName; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {FRUIT[name]}
    </svg>
  );
}

const FRUIT: Record<FruitName, React.ReactNode> = {
  strawberry: (
    <>
      <path d="M32 58 C18 50 10 38 12 28 C14 19 23 17 32 20 C41 17 50 19 52 28 C54 38 46 50 32 58Z" fill="var(--strawberry)" />
      <path d="M20 30 C21 26 24 24 27 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
      {[
        [24, 34], [32, 31], [40, 34], [28, 41], [36, 41], [32, 48], [22, 42], [42, 42],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.3" ry="1.9" fill="#FDE3A0" />
      ))}
      <path d="M32 22 L24 14 L30 17 L32 9 L34 17 L40 14 Z" fill="var(--leaf)" />
      <path d="M18 22 Q32 12 46 22 Q38 21 32 24 Q26 21 18 22Z" fill="var(--leaf)" />
    </>
  ),
  mango: (
    <>
      <path d="M14 38 C12 24 24 12 38 14 C50 16 56 28 52 40 C48 52 34 58 24 54 C18 51 15 45 14 38Z" fill="var(--mango)" />
      <path d="M30 54 C42 52 50 44 52 34 C54 44 46 54 34 56Z" fill="var(--peel)" opacity="0.85" />
      <path d="M22 26 Q26 20 33 19" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      <path d="M38 14 Q44 4 54 6 Q50 14 38 14Z" fill="var(--leaf)" />
    </>
  ),
  banana: (
    <>
      <path d="M10 22 C14 42 30 54 52 48 C56 47 56 43 52 43 C34 44 22 36 16 20 C15 16 9 17 10 22Z" fill="#F7D04A" />
      <path d="M14 24 C20 38 32 45 48 45" fill="none" stroke="var(--peel)" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M10 22 C9 18 11 15 14 16" fill="none" stroke="#5A3A2A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="53" cy="45.5" r="2" fill="#5A3A2A" />
    </>
  ),
  pineapple: (
    <>
      <path d="M32 20 L24 6 L31 13 L32 3 L34 13 L41 6 Z" fill="var(--leaf)" />
      <path d="M32 22 L20 12 L28 16 Z M32 22 L44 12 L36 16 Z" fill="var(--leaf)" />
      <ellipse cx="32" cy="40" rx="16" ry="20" fill="var(--mango)" />
      <g stroke="var(--peel)" strokeWidth="1.8" opacity="0.8">
        <path d="M20 30 L40 56 M18 40 L32 59 M26 22 L46 48 M34 21 L48 38" />
        <path d="M44 30 L24 56 M46 40 L32 59 M38 22 L18 48 M30 21 L16 38" />
      </g>
    </>
  ),
  kiwi: (
    <>
      <circle cx="32" cy="32" r="25" fill="#8A6A3A" />
      <circle cx="32" cy="32" r="22" fill="var(--kiwi)" />
      <circle cx="32" cy="32" r="15" fill="#C9DE6A" />
      <circle cx="32" cy="32" r="7" fill="#F4F6DC" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <ellipse key={i} cx={32 + Math.cos(a) * 11} cy={32 + Math.sin(a) * 11} rx="1.2" ry="2.2" transform={`rotate(${(a * 180) / Math.PI + 90} ${32 + Math.cos(a) * 11} ${32 + Math.sin(a) * 11})`} fill="#1E2416" />;
      })}
    </>
  ),
  blueberry: (
    <>
      {[
        [22, 38, 14],
        [42, 40, 13],
        [32, 22, 12],
      ].map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill="var(--blueberry)" />
          <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.22} fill="#fff" opacity="0.4" />
          <path d={`M${cx - 3} ${cy - r + 4} L${cx} ${cy - r + 7} L${cx + 3} ${cy - r + 4}`} fill="none" stroke="#233F75" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
};
