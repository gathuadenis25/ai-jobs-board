import { cn } from "@/lib/utils";

const palette = [
  "from-brand-500 to-violet-500",
  "from-mint-500 to-teal-500",
  "from-sky-500 to-brand-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-fuchsia-500 to-purple-600",
  "from-cyan-500 to-blue-600",
];

export function CompanyLogo({
  name,
  logoUrl,
  size = 44,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const style = { width: size, height: size };
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={`${name} logo`}
        style={style}
        className={cn("shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1", className)}
        loading="lazy"
      />
    );
  }
  return (
    <div
      style={style}
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br font-display font-bold text-white shadow-sm",
        palette[hash % palette.length],
        className,
      )}
    >
      <span style={{ fontSize: size * 0.42 }}>{name.replace(/[^A-Za-z0-9]/g, "").slice(0, 1).toUpperCase()}</span>
    </div>
  );
}
