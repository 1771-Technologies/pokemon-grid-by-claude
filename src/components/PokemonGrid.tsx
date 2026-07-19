/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useClientDataSource } from "@1771technologies/lytenyte-pro";
import type { Grid } from "@1771technologies/lytenyte-pro";
import { LyteNyte } from "./lytenyte-pro";
import { evolvesFromImage, pokemonCardData } from "../data";
import type { PokemonAttack, PokemonCard } from "../data";
import { cn } from "@/lib/utils";

interface GridSpec {
  readonly data: PokemonCard;
  readonly api: {
    toggleSort: (
      columnId: string,
      nextSort: "asc" | "desc" | undefined,
      multi: boolean,
    ) => void;
  };
}

const MAX_HP = 340;
const MAX_DAMAGE = 300;

function topAttack(attacks: PokemonAttack[]): PokemonAttack {
  return attacks.reduce((max, a) => (a.damage > max.damage ? a : max), attacks[0]);
}

// Vintage (WOTC-era) vs. modern sets — used for a small era indicator dot.
const vintageSets = new Set(["Base Set", "Jungle", "Fossil", "Team Rocket"]);

// Every card's `image` already encodes its TCG set id (e.g. ".../base1/4_hires.png"),
// so the expansion symbol can be derived rather than stored redundantly.
function setSymbolUrl(image: string): string | null {
  const match = image.match(/pokemontcg\.io\/([^/]+)\//);
  return match ? `https://images.pokemontcg.io/${match[1]}/symbol.png` : null;
}

// ── Energy type badge colors ────────────────────────────────────────────────
const typeColors: Record<string, string> = {
  Fire: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  Water: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  Grass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  Lightning: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  Psychic: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  Fighting: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
  Darkness: "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30",
  Metal: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30",
  Fairy: "bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30",
  Dragon: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  Colorless: "bg-muted text-muted-foreground border-border",
};

// Raw hex per type — used for non-Tailwind contexts (gradients, SVG strokes).
const typeHex: Record<string, string> = {
  Fire: "#ef4444",
  Water: "#3b82f6",
  Grass: "#10b981",
  Lightning: "#eab308",
  Psychic: "#8b5cf6",
  Fighting: "#f97316",
  Darkness: "#64748b",
  Metal: "#71717a",
  Fairy: "#ec4899",
  Dragon: "#6366f1",
  Colorless: "#9ca3af",
};

function typeColor(type: string): string {
  return typeColors[type] ?? typeColors.Colorless;
}

// ── Energy type glyphs ───────────────────────────────────────────────────────
function TypeIcon({ type, className }: { type: string; className?: string }) {
  const common = { viewBox: "0 0 16 16", className, fill: "currentColor" };
  switch (type) {
    case "Fire":
      return (
        <svg {...common}>
          <path d="M8 1c.3 2.1 2 3 2.6 4.6.4 1-.1 1.7-.6 1.9.9-.3 1.7-1.3 1.6-2.5 1.8 1.4 2.4 3.6 2.4 5 0 2.8-2.2 5-5 5s-5-2.2-5-5c0-1.7.6-2.6 1.3-3.7.3.9 1 1.2 1.5 1.1-.6-.7-.8-1.9-.3-3C6.9 3 7.8 2.3 8 1z" />
        </svg>
      );
    case "Water":
      return (
        <svg {...common}>
          <path d="M8 1.5S3 7.8 3 10.5a5 5 0 0 0 10 0C13 7.8 8 1.5 8 1.5z" />
        </svg>
      );
    case "Grass":
      return (
        <svg {...common} fill="none">
          <path d="M2.5 13.5C2.5 7 7 2.5 13.5 2.5c0 6.5-4.5 11-11 11z" fill="currentColor" />
          <path d="M3.5 12.5 12 4" stroke="var(--background)" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case "Lightning":
      return (
        <svg {...common}>
          <path d="M9 1 4 9h3l-1 6 6-8H9l1.5-6z" />
        </svg>
      );
    case "Psychic":
      return (
        <svg {...common} fill="none">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="8" cy="8" r="2" fill="currentColor" />
        </svg>
      );
    case "Fighting":
      return (
        <svg {...common}>
          <rect x="3.5" y="6" width="9" height="7" rx="2.5" />
          <circle cx="6" cy="5" r="1.6" />
          <circle cx="8.5" cy="4" r="1.8" />
          <circle cx="11" cy="5" r="1.6" />
          <rect x="1.5" y="7.5" width="3" height="4" rx="1.5" />
        </svg>
      );
    case "Darkness":
      return (
        <svg {...common}>
          <path d="M9 1a7 7 0 1 0 0 14A5.5 5.5 0 1 1 9 1z" />
        </svg>
      );
    case "Metal":
      return (
        <svg {...common} fill="none">
          <path d="M8 1.5 13 4.5v6L8 13.5 3 10.5v-6z" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="8" cy="7.5" r="1.8" fill="currentColor" />
        </svg>
      );
    case "Fairy":
      return (
        <svg {...common}>
          <path d="M8 1c.5 2.6 1.4 4.4 4 5-2.6.6-3.5 2.4-4 5-.5-2.6-1.4-4.4-4-5 2.6-.6 3.5-2.4 4-5z" />
        </svg>
      );
    case "Dragon":
      return (
        <svg {...common}>
          <path d="M2 13 6 3l1 5 2-6 1 5 3-4-1 10z" />
        </svg>
      );
    default:
      return (
        <svg {...common} fill="none">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
  }
}

// ── Rarity badge colors ──────────────────────────────────────────────────────
const rarityColors: Record<string, string> = {
  Common: "bg-muted text-muted-foreground border-border",
  Uncommon: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  Rare: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  "Rare Holo": "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  "Rare Holo VMAX": "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  "Rare Rainbow": "bg-gradient-to-r from-pink-500/15 via-amber-500/15 to-blue-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  "Special Illustration Rare": "bg-gradient-to-r from-pink-500/15 via-amber-500/15 to-blue-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  "Double Rare": "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
};

function rarityColor(rarity: string): string {
  return rarityColors[rarity] ?? "bg-muted text-muted-foreground border-border";
}

// Rarities premium enough to warrant a holographic foil shimmer.
function isHolo(rarity: string): boolean {
  return /holo|rainbow|illustration|double rare/i.test(rarity);
}

function hpColor(pct: number): string {
  if (pct < 30) return "bg-red-500";
  if (pct < 55) return "bg-orange-400";
  if (pct < 80) return "bg-yellow-400";
  return "bg-emerald-500";
}

// ── Price trend sparkline ────────────────────────────────────────────────────
function Sparkline({
  data,
  height = 18,
  stroke,
  area = false,
}: {
  data: number[];
  height?: number;
  stroke: string;
  area?: boolean;
}) {
  const W = 100;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const n = data.length;
  const pts = data.map((v, i) => {
    const x = (i / (n - 1)) * W;
    const y = height - ((v - min) / range) * (height - 3) - 1.5;
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath = `M${pts[0][0]},${height} L${line.replaceAll(" ", " L")} L${pts[n - 1][0]},${height} Z`;

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${W} ${height}`}
      preserveAspectRatio="none"
      className="shrink-0 overflow-visible"
    >
      {area && <path d={areaPath} fill={stroke} opacity={0.14} />}
      <polyline
        points={line}
        fill="none"
        stroke={stroke}
        strokeWidth={area ? 1.75 : 1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function trendInfo(history: number[]) {
  const first = history[0];
  const last = history[history.length - 1];
  const pct = first > 0 ? ((last - first) / first) * 100 : 0;
  const up = pct >= 0;
  return { up, pct, color: up ? "#10b981" : "#f43f5e" };
}

// ── Thumbnail cell ───────────────────────────────────────────────────────────
function ThumbnailCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const holo = isHolo(row.data.rarity);
  return (
    <div className="flex h-full w-full items-center py-1">
      <div className={cn("h-full rounded-md", holo && "holo-shimmer")}>
        <img
          src={row.data.image}
          alt={row.data.name}
          className="h-full w-auto rounded-md object-contain drop-shadow-sm"
          loading="lazy"
        />
      </div>
    </div>
  );
}

// ── Name cell ────────────────────────────────────────────────────────────────
function NameCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const d = row.data;
  return (
    <div className="flex h-full w-full flex-col justify-center gap-0.5 overflow-hidden">
      <span className="text-sm font-bold leading-tight truncate">{d.name}</span>
      <span className="text-[10px] text-muted-foreground leading-tight truncate">
        {d.stage}
        {d.evolvesFrom ? ` · from ${d.evolvesFrom}` : ""}
      </span>
    </div>
  );
}

// ── Set / number cells ────────────────────────────────────────────────────────
function SetCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const vintage = vintageSets.has(row.data.set);
  return (
    <div className="flex h-full w-full items-center gap-1.5">
      <span
        className={cn("size-1.5 rounded-full shrink-0", vintage ? "bg-amber-500" : "bg-blue-500")}
        title={vintage ? "Vintage (WOTC era)" : "Modern era"}
      />
      <span className="text-xs text-muted-foreground truncate">{row.data.set}</span>
    </div>
  );
}

function NumberCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  return (
    <div className="flex h-full w-full items-center">
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {row.data.number}
      </span>
    </div>
  );
}

// ── Rarity / type badge cells ─────────────────────────────────────────────────
function RarityCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const holo = isHolo(row.data.rarity);
  return (
    <div className="flex h-full w-full items-center">
      <span
        className={cn(
          "relative inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold truncate",
          rarityColor(row.data.rarity),
          holo && "holo-shimmer",
        )}
      >
        {holo && <span aria-hidden>✦</span>}
        {row.data.rarity}
      </span>
    </div>
  );
}

function TypeCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  return (
    <div className="flex h-full w-full items-center">
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold",
          typeColor(row.data.type),
        )}
      >
        <TypeIcon type={row.data.type} className="size-3 shrink-0" />
        {row.data.type}
      </span>
    </div>
  );
}

// ── HP cell ───────────────────────────────────────────────────────────────────
function HPCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const hp = row.data.hp;
  const pct = Math.min((hp / MAX_HP) * 100, 100);
  return (
    <div className="flex h-full w-full items-center gap-2">
      <div className="relative h-4 flex-1 bg-muted overflow-hidden rounded border border-accent">
        <div
          className={cn("absolute inset-y-0 left-0 rounded", hpColor(pct))}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 text-xs tabular-nums font-medium">{hp}</span>
    </div>
  );
}

// ── Price cell ────────────────────────────────────────────────────────────────
function PriceCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const d = row.data;
  const trend = trendInfo(d.priceHistory);
  return (
    <div className="flex h-full w-full items-center justify-end gap-2">
      <div className="w-10 shrink-0">
        <Sparkline data={d.priceHistory} height={18} stroke={trend.color} />
      </div>
      <div className="flex flex-col items-end leading-tight">
        <span className="font-mono text-xs tabular-nums font-semibold">
          ${d.price.toFixed(2)}
        </span>
        <span
          className={cn(
            "text-[9px] font-semibold tabular-nums",
            trend.up ? "text-emerald-500" : "text-rose-500",
          )}
        >
          {trend.up ? "▲" : "▼"} {Math.abs(trend.pct).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

// ── Power cell — strongest attack's damage, bar tinted by energy type ───────
function PowerCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const d = row.data;
  const atk = topAttack(d.attacks);
  const pct = Math.min((atk.damage / MAX_DAMAGE) * 100, 100);
  const hex = typeHex[d.type] ?? typeHex.Colorless;
  return (
    <div className="flex h-full w-full items-center gap-2" title={`${atk.name} · ${atk.damage} dmg`}>
      <div className="relative h-4 flex-1 bg-muted overflow-hidden rounded border border-accent">
        <div
          className="absolute inset-y-0 left-0 rounded"
          style={{ width: `${pct}%`, backgroundColor: hex }}
        />
      </div>
      <span className="w-10 text-xs tabular-nums font-medium">{atk.damage}</span>
    </div>
  );
}

// ── Weakness cell ────────────────────────────────────────────────────────────
function WeaknessCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const w = row.data.weakness;
  return (
    <div className="flex h-full w-full items-center">
      {w ? (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold",
            typeColor(w),
          )}
        >
          <TypeIcon type={w} className="size-3 shrink-0" />
          &times;2
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">&mdash;</span>
      )}
    </div>
  );
}

// ── Retreat cost cell — colorless energy pips ────────────────────────────────
function RetreatCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const n = row.data.retreatCost;
  return (
    <div className="flex h-full w-full items-center gap-0.5">
      {n > 0 ? (
        Array.from({ length: n }, (_, i) => <EnergyPip key={i} type="Colorless" />)
      ) : (
        <span className="text-xs text-muted-foreground">Free</span>
      )}
    </div>
  );
}

// ── Illustrator cell ─────────────────────────────────────────────────────────
function BrushIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none">
      <path
        d="M11 1 15 5 7.2 12.8c-.6.6-1.6.6-2.2 0L3.4 11.2c-.6-.6-.6-1.6 0-2.2L11 1z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M3.5 12c-1 1-1 2.2-2 3 1.4-.3 2.5-.8 3-2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IllustratorCell({ row, api }: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  return (
    <div className="flex h-full w-full items-center gap-1.5">
      <BrushIcon className="size-3.5 text-muted-foreground shrink-0" />
      <span className="text-xs text-muted-foreground truncate">{row.data.illustrator}</span>
    </div>
  );
}

// ── Marker cell — detail toggle ────────────────────────────────────────────
function MarkerCell({
  row,
  api,
  detailExpanded,
}: Grid.T.CellRendererParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  return (
    <div className="flex h-full w-full items-center justify-center">
      <button
        className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        onClick={() => api.rowDetailToggle(row.id)}
        aria-label="Toggle details"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          className={cn(
            "transition-transform",
            detailExpanded ? "rotate-0" : "-rotate-90",
          )}
        >
          <path
            d="M3 4.5L6 7.5L9 4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

// ── Energy cost pip ───────────────────────────────────────────────────────────
function EnergyPip({ type }: { type: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 w-5 items-center justify-center rounded-full border",
        typeColor(type),
      )}
      title={type}
    >
      <TypeIcon type={type} className="size-2.5" />
    </span>
  );
}

// ── Section card — consistent framed block used throughout the detail panel ─
function SectionCard({
  id,
  title,
  className,
  bodyClassName,
  children,
}: {
  id: string;
  title: string;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  const tint = headerTint[id] ?? "bg-muted text-muted-foreground";
  return (
    <div className={cn("rounded-lg border bg-background flex flex-col", className)}>
      <div className="flex items-center gap-1.5 px-3 pt-2 pb-1 shrink-0">
        <span className={cn("flex size-5 shrink-0 items-center justify-center rounded", tint)}>
          <HeaderIcon id={id} className="size-3" />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </p>
      </div>
      <div className={cn("px-3 pb-2.5 flex-1 min-h-0", bodyClassName)}>{children}</div>
    </div>
  );
}

// ── Row detail — master/detail card view ──────────────────────────────────────
function RowDetail({ row, api }: Grid.T.RowParams<GridSpec>) {
  if (!api.rowIsLeaf(row) || !row.data) return null;
  const d = row.data;
  const pct = Math.min((d.hp / MAX_HP) * 100, 100);
  const holo = isHolo(d.rarity);
  const trend = trendInfo(d.priceHistory);
  const hex = typeHex[d.type] ?? typeHex.Colorless;
  const symbol = setSymbolUrl(d.image);
  const evoImage = evolvesFromImage(d.evolvesFrom);

  return (
    <div className="w-full h-full p-3 flex">
      <div className="relative bg-muted/30 p-3 rounded-xl flex-1 flex flex-col gap-3 overflow-hidden min-h-0">
        {/* Ambient type-tinted glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 620px 320px at 0% 0%, ${hex}22, transparent 70%)`,
          }}
        />

        {/* Title bar */}
        <div className="relative flex items-start justify-between gap-3 rounded-lg border bg-background px-3.5 py-2 shrink-0">
          <div>
            <h3 className="text-lg font-bold leading-tight">{d.name}</h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {symbol && (
                <img
                  src={symbol}
                  alt=""
                  className="size-3.5 object-contain opacity-80"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              )}
              <span>
                {d.set} &middot; {d.number} &middot; {d.stage}
                {d.evolvesFrom ? ` (from ${d.evolvesFrom})` : ""}
              </span>
            </div>
          </div>
          <div className="flex gap-1.5 shrink-0">
            <span
              className={cn(
                "relative inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold",
                rarityColor(d.rarity),
                holo && "holo-shimmer",
              )}
            >
              {holo && <span aria-hidden>✦</span>}
              {d.rarity}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold",
                typeColor(d.type),
              )}
            >
              <TypeIcon type={d.type} className="size-3 shrink-0" />
              {d.type}
            </span>
          </div>
        </div>

        {/* Three-column body: art | stats & attacks | market & flavor */}
        <div className="relative flex-1 min-h-0 flex gap-3">
          {/* Column 1: card art */}
          <div className="shrink-0 flex items-center justify-center">
            <div
              className={cn(
                "h-full max-h-[300px] rounded-lg shadow-xl overflow-hidden",
                holo && "holo-shimmer",
              )}
            >
              <img
                src={d.image}
                alt={d.name}
                className="h-full max-h-[300px] w-auto object-contain"
              />
            </div>
          </div>

          {/* Column 2: HP + attacks */}
          <div className="flex-1 min-w-0 flex flex-col gap-3">
            <SectionCard id="hp" title="HP" className="shrink-0">
              <div className="flex items-center gap-2">
                <div className="relative h-2.5 flex-1 bg-muted overflow-hidden rounded-full border border-accent">
                  <div
                    className={cn("absolute inset-y-0 left-0 rounded-full", hpColor(pct))}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs tabular-nums font-semibold">{d.hp}</span>
              </div>
            </SectionCard>

            <SectionCard id="power" title="Attacks" className="flex-1 min-h-0" bodyClassName="overflow-y-auto">
              <div className="space-y-1.5">
                {d.attacks.map((a) => (
                  <div key={a.name} className="rounded-lg border px-3 py-2 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <div className="flex gap-0.5">
                          {a.cost.map((c, i) => (
                            <EnergyPip key={i} type={c} />
                          ))}
                        </div>
                        <span className="text-xs font-semibold">{a.name}</span>
                      </div>
                      {a.damage > 0 && (
                        <span className="font-mono text-sm font-bold tabular-nums">
                          {a.damage}
                        </span>
                      )}
                    </div>
                    {a.text && (
                      <p className="text-[11px] text-muted-foreground leading-snug">{a.text}</p>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>

            {evoImage && (
              <SectionCard id="evolution" title="Evolves From" className="shrink-0">
                <div className="flex items-center gap-3">
                  <img
                    src={evoImage}
                    alt={d.evolvesFrom}
                    className="h-24 w-auto rounded-lg shadow-md object-contain"
                  />
                  <div>
                    <p className="text-sm font-bold leading-tight">{d.evolvesFrom}</p>
                    <p className="text-xs text-muted-foreground">Pre-evolution</p>
                  </div>
                </div>
              </SectionCard>
            )}
          </div>

          {/* Column 3: market price + battle info + flavor text */}
          <div className="flex-1 min-w-0 flex flex-col gap-3">
            <SectionCard id="price" title="Market Price" className="shrink-0">
              <div className="flex items-center justify-between gap-2 pb-1.5">
                <span className="font-mono text-sm font-semibold tabular-nums">
                  ${d.price.toFixed(2)}
                </span>
                <span
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    trend.up ? "text-emerald-500" : "text-rose-500",
                  )}
                >
                  {trend.up ? "▲" : "▼"} {Math.abs(trend.pct).toFixed(1)}%
                </span>
              </div>
              <div className="rounded-lg border px-2 py-1.5">
                <Sparkline data={d.priceHistory} height={36} stroke={trend.color} area />
              </div>
            </SectionCard>

            <SectionCard id="weakness" title="Battle Info" className="shrink-0">
              <div className="flex gap-5">
                <div className="space-y-1">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Weak To
                  </p>
                  {d.weakness ? (
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                          typeColor(d.weakness),
                        )}
                      >
                        <TypeIcon type={d.weakness} className="size-4" />
                      </span>
                      <span className="text-xs font-bold">&times;2</span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">&mdash;</span>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Resists
                  </p>
                  {d.resistance ? (
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                          typeColor(d.resistance),
                        )}
                      >
                        <TypeIcon type={d.resistance} className="size-4" />
                      </span>
                      <span className="text-xs font-bold">-30</span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">&mdash;</span>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Retreat
                  </p>
                  <div className="flex items-center gap-0.5 h-7">
                    {d.retreatCost > 0 ? (
                      Array.from({ length: d.retreatCost }, (_, i) => (
                        <EnergyPip key={i} type="Colorless" />
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">&mdash;</span>
                    )}
                  </div>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              id="illustrator"
              title="Flavor Text"
              className="flex-1 min-h-0"
              bodyClassName="overflow-y-auto"
            >
              <p className="text-[11px] italic text-muted-foreground leading-snug">
                &ldquo;{d.flavorText}&rdquo;
              </p>
              <p className="text-[10px] text-muted-foreground pt-1.5 flex items-center gap-1">
                <BrushIcon className="size-3 shrink-0" />
                {d.illustrator}
              </p>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Header icon glyphs ───────────────────────────────────────────────────────
function HeaderIcon({ id, className }: { id: string; className?: string }) {
  const common = { viewBox: "0 0 16 16", className, fill: "none" };
  switch (id) {
    case "image":
      return (
        <svg {...common}>
          <rect x="2" y="2.5" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="5.5" cy="6" r="1.2" fill="currentColor" />
          <path d="M2.8 11.5 6 8.3l2 2 2.8-2.8 2.4 2.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "name":
      return (
        <svg {...common}>
          <path d="M2 4.5 8.5 2l5.5 4-1.5 6.5-6 2-4.5-3z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="8.3" cy="6.3" r="1.1" fill="currentColor" />
        </svg>
      );
    case "set":
      return (
        <svg {...common}>
          <path d="M8 1.5 14 4.5 8 7.5 2 4.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M2 8 8 11l6-3M2 11.5 8 14.5l6-3" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      );
    case "number":
      return (
        <svg {...common} strokeWidth="1.3" stroke="currentColor">
          <path d="M4 2.5 2.5 13.5M12.5 2.5 11 13.5M2 6h12M1.5 10.5h12" strokeLinecap="round" />
        </svg>
      );
    case "illustrator":
      return <BrushIcon className={className} />;
    case "rarity":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 1.5l1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 10.9l-3.7 2 .8-4.2-3.1-2.9 4.2-.5z" />
        </svg>
      );
    case "type":
      return (
        <svg {...common}>
          <circle cx="5.5" cy="5.5" r="3" fill="currentColor" opacity="0.9" />
          <circle cx="11" cy="6.5" r="2.4" fill="currentColor" opacity="0.65" />
          <circle cx="7.5" cy="11.5" r="2.6" fill="currentColor" opacity="0.8" />
        </svg>
      );
    case "hp":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 13.5S1.8 9.6 1.8 5.6a3 3 0 0 1 5.4-1.8L8 5l.8-1.2a3 3 0 0 1 5.4 1.8c0 4-6.2 7.9-6.2 7.9z" />
        </svg>
      );
    case "power":
      return (
        <svg {...common} fill="currentColor">
          <path d="M9 1 3.5 9h3.2l-.9 6L13 7H9.5z" />
        </svg>
      );
    case "weakness":
      return (
        <svg {...common} stroke="currentColor" strokeWidth="1.3">
          <path d="M8 1.5 13.5 3.5v4C13.5 11 11 13 8 14.5 5 13 2.5 11 2.5 7.5v-4z" strokeLinejoin="round" />
          <path d="M6 8l1.5 1.5L10.5 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "retreat":
      return (
        <svg {...common} stroke="currentColor" strokeWidth="1.3">
          <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3 4v8" strokeLinecap="round" />
        </svg>
      );
    case "price":
      return (
        <svg {...common} stroke="currentColor" strokeWidth="1.3">
          <path d="M8 2v12M10.5 4.8c0-1-1-1.6-2.5-1.6S5.5 3.9 5.5 5c0 1.2 1 1.6 2.5 2s2.5.8 2.5 2c0 1.1-1 1.7-2.5 1.7S5 9.9 5 9" strokeLinecap="round" />
        </svg>
      );
    case "evolution":
      return (
        <svg {...common} stroke="currentColor" strokeWidth="1.4">
          <path d="M8 13.5V3.5M3.5 8 8 3.5 12.5 8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

const headerTint: Record<string, string> = {
  image: "bg-slate-500/15 text-slate-500 dark:text-slate-400",
  name: "bg-red-500/15 text-red-600 dark:text-red-400",
  set: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  number: "bg-slate-500/15 text-slate-500 dark:text-slate-400",
  illustrator: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  rarity: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  type: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  hp: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  power: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  weakness: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  retreat: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  price: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  evolution: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
};

const headerSubtitle: Record<string, string> = {
  image: "Artwork",
  name: "Species",
  set: "Origin",
  number: "Card #",
  illustrator: "Artist",
  rarity: "Grade",
  type: "Energy",
  hp: "Health",
  power: "Max dmg",
  weakness: "×2 dmg",
  retreat: "Cost",
  price: "Market",
};

// ── Sortable header ────────────────────────────────────────────────────────
function SortableHeader({ column, api }: Grid.T.HeaderParams<GridSpec>) {
  if (!column.name) return null;
  const sort = (column as any).sort as "asc" | "desc" | undefined;
  const next: "asc" | "desc" | undefined =
    sort === undefined ? "asc" : sort === "asc" ? "desc" : undefined;
  const tint = headerTint[column.id] ?? "bg-muted text-muted-foreground";
  const subtitle = headerSubtitle[column.id];

  return (
    <button
      className="flex h-full w-full items-center gap-2 px-2.5 text-left select-none group"
      onClick={(e) => api.toggleSort(column.id, next, e.shiftKey)}
    >
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-md",
          tint,
        )}
      >
        <HeaderIcon id={column.id} className="size-3.5" />
      </span>
      <span className="flex-1 min-w-0 flex flex-col justify-center gap-0">
        <span className="truncate text-xs font-semibold leading-tight">{column.name}</span>
        {subtitle && (
          <span className="truncate text-[10px] font-normal leading-tight text-muted-foreground">
            {subtitle}
          </span>
        )}
      </span>
      <span
        className="w-3 shrink-0 text-center text-[10px] leading-none transition-opacity opacity-0 group-hover:opacity-50"
        style={{ opacity: sort ? 1 : undefined }}
      >
        {sort === "asc" ? "▲" : sort === "desc" ? "▼" : "⇅"}
      </span>
    </button>
  );
}

// ── Marker column header — small pokéball glyph, non-interactive ───────────
function MarkerHeader() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 16 16" className="size-4 text-muted-foreground/60">
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M1.5 8h13" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="8" cy="8" r="2" fill="var(--background)" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    </div>
  );
}

// ── Main grid ──────────────────────────────────────────────────────────────
export function PokemonGrid() {
  const [columns, setColumns] = useState<Grid.Column<GridSpec>[]>(() => [
    {
      id: "image",
      name: "Card",
      width: 56,
      sizeFixed: true,
      cellRenderer: ThumbnailCell,
    },
    {
      id: "name",
      name: "Name",
      width: 160,
      widthFlex: 1,
      cellRenderer: NameCell,
    },
    {
      id: "set",
      name: "Set",
      width: 120,
      widthFlex: 1,
      cellRenderer: SetCell,
    },
    { id: "number", name: "No.", width: 70, cellRenderer: NumberCell },
    {
      id: "illustrator",
      name: "Illustrator",
      width: 130,
      widthFlex: 1,
      cellRenderer: IllustratorCell,
    },
    {
      id: "rarity",
      name: "Rarity",
      width: 165,
      cellRenderer: RarityCell,
    },
    { id: "type", name: "Type", width: 134, cellRenderer: TypeCell },
    {
      id: "hp",
      name: "HP",
      width: 140,
      widthFlex: 1,
      cellRenderer: HPCell,
    },
    {
      id: "power",
      name: "Power",
      width: 130,
      widthFlex: 1,
      cellRenderer: PowerCell,
    },
    {
      id: "weakness",
      name: "Weak",
      width: 140,
      cellRenderer: WeaknessCell,
    },
    {
      id: "retreat",
      name: "Retreat",
      width: 145,
      cellRenderer: RetreatCell,
    },
    {
      id: "price",
      name: "Price",
      width: 150,
      widthFlex: 1,
      cellRenderer: PriceCell,
    },
  ]);

  const columnsRef = useRef(columns);
  columnsRef.current = columns;

  const sort = useMemo(() => {
    const sorted = columns.filter((c) => (c as any).sort);
    if (sorted.length === 0) return null;
    return sorted.map((c) => ({
      dim: { id: c.id },
      descending: (c as any).sort === "desc",
    }));
  }, [columns]);

  const ds = useClientDataSource<GridSpec>({ data: pokemonCardData, sort });

  const apiExtension = useMemo(
    () => (api: Grid.API<GridSpec>) => ({
      toggleSort: (
        columnId: string,
        nextSort: "asc" | "desc" | undefined,
        multi: boolean,
      ) => {
        if (!multi) {
          const clears: Record<string, any> = {};
          columnsRef.current.forEach((c) => {
            if ((c as any).sort && c.id !== columnId)
              clears[c.id] = { sort: undefined };
          });
          if (Object.keys(clears).length) api.columnUpdate(clears as any);
        }
        api.columnUpdate({ [columnId]: { sort: nextSort } } as any);
      },
    }),
    [],
  );

  const columnBase = useMemo<Grid.ColumnBase<GridSpec>>(
    () => ({ resizable: true, headerRenderer: SortableHeader }),
    [],
  );

  const [expansions, setExpansions] = useState(new Set<string>(["leaf-1"]));

  return (
    <div
      className="h-full rounded-lg overflow-hidden"
      style={{ scrollbarWidth: "thin" }}
    >
      <LyteNyte<GridSpec>
        rowSource={ds}
        columns={columns}
        onColumnsChange={setColumns}
        columnBase={columnBase}
        apiExtension={apiExtension}
        rowHeight={60}
        headerHeight={60}
        columnMarker={{
          on: true,
          width: 40,
          cellRenderer: MarkerCell,
          headerRenderer: MarkerHeader,
        }}
        rowDetailRenderer={RowDetail}
        rowDetailHeight={460}
        rowDetailExpansions={expansions}
        onRowDetailExpansionsChange={setExpansions}
      />
    </div>
  );
}
