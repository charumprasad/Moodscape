"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Journal" },
  { href: "/timeline", label: "Timeline" },
  { href: "/garden", label: "Garden" },
  { href: "/gratitude", label: "Gratitude" },
  { href: "/weekly", label: "Weekly" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span
            className="h-6 w-6 rounded-full shadow-soft transition-transform duration-300 group-hover:rotate-45"
            style={{
              backgroundImage:
                "conic-gradient(from 210deg, #FFD23F, #BD5F3D, #457B9D, #B5EAD7, #FFD23F)",
            }}
            aria-hidden
          />
          <span className="font-serif text-xl tracking-tight">MoodScape</span>
        </Link>

        <div className="flex min-w-0 items-center gap-1 overflow-x-auto whitespace-nowrap text-sm [&::-webkit-scrollbar]:hidden">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-full px-3 py-1.5 transition-colors duration-200 ${
                  active
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
