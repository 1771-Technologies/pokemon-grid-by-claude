import { useMemo, useState } from "react";
import { PokemonGrid } from "./components/PokemonGrid";
import { ThemeToggle } from "./components/ThemeToggle";
import { IntroOverlay } from "./components/IntroOverlay";
import { pokemonCardData } from "./data";

function StatChip({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 shadow-sm">
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className={`text-xs font-bold tabular-nums ${color}`}>{value}</span>
    </div>
  );
}

function PokeballIcon({ className }: { className?: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" className={className}>
      <circle cx="14" cy="14" r="12" fill="var(--primary)" />
      <path
        d="M2 14a12 12 0 0 0 24 0Z"
        fill="var(--background)"
      />
      <rect x="2" y="12.5" width="24" height="3" fill="currentColor" />
      <circle cx="14" cy="14" r="5" fill="var(--background)" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="14" cy="14" r="2" fill="currentColor" />
    </svg>
  );
}

function App() {
  const [gridReady, setGridReady] = useState(false);

  const stats = useMemo(() => {
    const total = pokemonCardData.length;
    const avgPrice = (
      pokemonCardData.reduce((s, r) => s + r.price, 0) / total
    ).toFixed(2);
    const topCard = pokemonCardData.reduce(
      (max, r) => (r.price > max.price ? r : max),
      pokemonCardData[0],
    );
    const typeCounts = new Map<string, number>();
    pokemonCardData.forEach((r) =>
      typeCounts.set(r.type, (typeCounts.get(r.type) ?? 0) + 1),
    );
    const dominantType = [...typeCounts.entries()].reduce((a, b) =>
      b[1] > a[1] ? b : a,
    )[0];
    return {
      total,
      avgPrice,
      topCardName: topCard.name,
      topCardPrice: topCard.price.toFixed(2),
      dominantType,
    };
  }, []);

  return (
    <div className="relative flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <IntroOverlay onDone={() => setGridReady(true)} />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b bg-card/60 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <PokeballIcon className="text-foreground shrink-0" />
            <div>
              <h1 className="text-sm font-semibold tracking-tight">
                Pokédex Grid
              </h1>
              <p className="text-[11px] text-muted-foreground">
                {stats.total} cards
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 pl-2 border-l">
            <StatChip
              label="Avg Price"
              value={`$${stats.avgPrice}`}
              color="text-amber-500"
            />
            <StatChip
              label="Top Value"
              value={stats.topCardName}
              color="text-blue-500"
            />
            <StatChip
              label="Price"
              value={`$${stats.topCardPrice}`}
              color="text-emerald-500"
            />
            <StatChip
              label="Top Type"
              value={stats.dominantType}
              color="text-red-500"
            />
          </div>
        </div>

        <ThemeToggle />
      </header>

      {/* Main */}
      <main className="flex-1 min-h-0 flex justify-center bg-muted/20 p-6">
        <div
          className="rounded-xl border shadow-2xl overflow-hidden bg-background"
          style={{
            width: "90vw",
            height: "90vh",
            opacity: gridReady ? 1 : 0,
            transform: gridReady
              ? "translateY(0) scale(1)"
              : "translateY(16px) scale(0.97)",
            transition: "opacity 0.6s ease-out, transform 0.6s ease-out",
          }}
        >
          <PokemonGrid />
        </div>
      </main>
    </div>
  );
}

export default App;
