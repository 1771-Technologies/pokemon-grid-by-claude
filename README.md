This project was generated with the prompt below using Claude Code and Fable 5. All the code was written by
Claude, with zero human intervention.

# Pokédex Grid build prompt

```
Build "Pokédex Grid," a React demo that showcases a Pokémon TCG data grid.

## Stack

Use Vite, React, TypeScript, Tailwind v4, and shadcn/ui, with @1771technologies/lytenyte-pro as the
headless data grid. Build an app shell with a header that has a title, a few stat chips computed from
the data, and a theme toggle. Center the grid below it inside a bordered card that takes up about 90% of
the viewport width and height. Default to light mode.

## Theme

Use red for the primary color to evoke a Poké Ball, blue for the ring and accent color, and save gold
for rare card accents, all through the standard shadcn CSS variables. Also re-tint the grid library's
own variables, things like `--ln-bg-ui-panel`, `--ln-bg-row-alternate`, `--ln-bg-row-hover`,
`--ln-border`, and `--ln-border-row`. Scope that override to a selector with at least two classes worth
of specificity so it actually wins against the library's own theme rule. When you mix these colors, use
`color-mix` in the oklab color space rather than oklch. If you mix oklch against a pure white background
(which is achromatic), the hue gets interpolated the wrong way around the color wheel, and you'll end up
with a pink tint instead of the blue you wanted.

## Data

Put together around 30 real Pokémon TCG cards, spanning vintage sets like Base Set, Jungle, and Fossil
through modern VMAX and ex cards. Give each one a name, set, number, rarity, type, stage, evolvesFrom,
hp, price, image, a list of attacks (each with name, cost, damage, and text), weakness, resistance,
retreat cost, illustrator, flavor text, and a generated price history trend. For the price history, seed
a pseudo random walk per card id that ends at the card's listed price, rather than hand writing every
array yourself. Pull images from images.pokemontcg.io using the pattern `{setId}/{number}_hires.png`.
Before you commit to any of this, verify every image URL actually resolves (curl it and check for a 200)
and cross check the names and numbers against api.pokemontcg.io. Card numbers recalled from memory for
real sets are often wrong, and that mistake will silently show the wrong Pokémon's artwork. Also verify
the set symbol images (using the pattern `{setId}/symbol.png`) and build a small lookup for evolution
art, mapping species name to a real card image, since most pre-evolutions won't already be part of your
30 card dataset.

## Grid

Use a client side data source with no grouping, and make both the rows and the headers 60px tall. Keep
in mind that LyteNyte's cell container is itself set to display flex, so any custom cell renderer
wrapper div needs an explicit `w-full` class on it, otherwise it'll shrink to fit its content instead of
filling the cell, which silently breaks progress bars, centering, and text truncation.

For columns, include a thumbnail, name (with a stage and evolved from subtitle), set (with a small dot
marking vintage versus modern), number, illustrator, rarity, type (with a hand drawn energy glyph per
type, like a flame, droplet, leaf, bolt, or eye), an HP bar, a power bar tinted by the card's own type
color, a weakness icon, retreat cost shown as energy pips, and price with a trend sparkline and percent
change. Rarity badges for Holo, VMAX, and Rainbow tiers should get an animated holo foil shimmer, and
that same shimmer should also apply to the thumbnails.

For headers, give each column an icon chip, a bold name, and a muted one word subtitle, stacked so they
fill the 60px height, and widen any column that would otherwise truncate. Align the sort arrow indicator
using `items-center` rather than `self-start`, since `self-start` makes it float near the top border
instead of sitting level with the label. Don't put a border on the grid's own wrapper either, just let
it sit flush inside the outer shell.

## Master detail

When a row expands, lay it out in three columns: the card art, then HP and attacks, then market price,
battle info, and flavor text. Every section should share the same framed card style (an icon chip plus a
label header), rather than mixing framed and unframed sections. Add a type tinted ambient glow behind
the whole panel, and apply the holo shimmer to the card art when it's warranted.

Give "evolves from" its own section below the attacks list, with a real pre-evolution card image around
96px tall, rather than a tiny inline thumbnail. Show "weak to" and "resists" as large colored circular
icon badges instead of plain text. Pick a generous fixed height for the detail row, and confirm nothing
is getting clipped by checking that `scrollHeight` equals `clientHeight` on the tallest sections in an
actual browser, since visual truncation is easy to miss in a screenshot.

## Verification

Once it's built, verify it with a running dev server and browser screenshots in both light and dark
mode, including edge cases like a basic stage card with no evolution, a card with two attacks, and a
card that has both a weakness and a resistance.
```
