interface PaletteBarProps {
  colors: string[];
  className?: string;
}

/** A soft horizontal gradient band blending an entry's palette. */
export default function PaletteBar({ colors, className = "" }: PaletteBarProps) {
  const stops =
    colors.length > 1
      ? colors.join(", ")
      : `${colors[0] ?? "#ccc"}, ${colors[0] ?? "#ccc"}`;

  return (
    <div
      className={`w-full ${className}`}
      style={{ backgroundImage: `linear-gradient(100deg, ${stops})` }}
      aria-hidden
    />
  );
}
