# ffs-rules — the Fantasy Fire Siege rules reader

The card model, the **card script** and the siege's playability check —
the copy that card set repositories build on. A card's rules text is
written in a small, strict grammar and the text IS the definition: what
the player reads is exactly what a game built on this engine plays.
There is no fuzzy reading of foreign prose — a line that is not in the
grammar is an issue (`siegeScriptOf(...).issues`), and every card set's
CI keeps the issue count at zero.

This package is consumed by set repositories through their `game.ts`:

```ts
import { siegeScriptOf, siegeTextLines, SIEGE_KEYWORD_RULES } from 'ffs-rules';
```

- `core.ts` — the card model and the payment rule.
- `siege-script.ts` — the card script: the vocabulary (`SIEGE_KEYWORD_RULES`,
  the effect templates), the reader (`siegeScriptOf`), and the printed
  line reader (`siegeTextLines`). Its `SCRIPT_VERSION` is what a set's
  `set.json` declares against.
- `siege.ts` — the siege itself: `isSiegeDraftable`, `isSiegePlayable`,
  the legendary-effect and pact checks the design gate uses.

It is a synced copy of the game engine (`packages/scoring` in the private
game repository), MIT licensed. The engine changes first; a sync lands
here right behind it. TypeScript source, run through `tsx` (no build
step) — same as the pipeline that uses it.

## Licence

MIT. The card contents it reads live in the set repositories and carry
their own licence (CC BY-SA 4.0).
