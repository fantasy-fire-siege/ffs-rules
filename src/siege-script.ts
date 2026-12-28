/**
 * The card script — Fantasy Fire Siege's OWN rules vocabulary. A card's rules text
 * is written in this small, strict grammar and the text IS the definition:
 * what the player reads is exactly what the siege engine plays. There is no
 * fuzzy reading of foreign prose — a line that is not in the grammar is an
 * ISSUE (`siegeScriptOf(...).issues`), and the card set's tests keep the
 * issue count at zero (docs/feat/card-script.md).
 *
 * One ability per line. Reminder text in (parentheses) is ignored.
 *
 *   creature   Flying, Focussed strike.         keywords, comma separated
 *              Arrival: <effect>.               when it joins the board
 *              Fallen: <effect>.                when it dies
 *              Breach: <effect>.                each dusk it hits the castle
 *              Once: <effect>.                  an ABILITY — used from the
 *                                               board, free: one time,
 *              Use: <effect>.                   once a day (it does not
 *                                               attack that day), or
 *              Sacrifice: <effect>.             by dying for it
 *              Pact: <Faction>.                 a SECOND COLOUR — one mana of
 *                                               its cost must be that faction's
 *   spell      <effect>.                        one line per effect (a spell
 *                                               or an event)
 *   enchantment  Enchanted creature <lasting>.  it STAYS on the creature it is
 *                                               cast at — a boon on one of
 *                                               mine, a curse on an enemy's
 *   relic   Use: <effect>.                   the attacker's — stays on their
 *                                               board; usable once a day
 *                                               (untargeted effects — or a
 *                                               keyword for one of my creatures)
 *              Sacrifice: <effect>.             usable once — it leaves the board
 *              <effect>.                        further lines of the ONE ability
 *              Equip: Bearer <lasting>.         EQUIPMENT — cast at one of my
 *              Bearer <lasting>.                creatures, it stays on it; when
 *                                               the bearer leaves it lies loose
 *                                               and is moved for free, once a day
 *   city       <city bonus>.                    ONE line, or none: what the
 *                                               city gives its DEFENDER (a city
 *                                               without a line is just a wall)
 *
 * Keywords — the whole list: flying, ranged, deadly, overrun, focussed strike,
 * dual attack, fatigue, swarm, shifting, sanctuary, infiltrate, bodyguard,
 * indestructible, unstoppable, afterlife, tide, plunder, servant, flow,
 * mourn, standoff.
 * Only the ATTACKER has creatures, so every creature keyword is about how a
 * creature is answered (`SIEGE_KEYWORD_RULES`).
 *
 * The ANSWERS — the defender's evergreen, a named verb a spell prints whose
 * rule is known (`SIEGE_ANSWER_RULES`): bolt, destroy, edict, freeze, dampen,
 * bounce, weaken, rout, curse, bind, peace, ward, wall, wipe, blast — and the
 * ones BOTH roles share: neutralise, flicker, break.
 *
 * Effects — the whole list:
 *
 *   Deal N damage to target creature.                 (enemy)
 *   Deal N damage to target creature of yours.        (own — wakes a Wounded line)
 *   Target creature gets -X/-Y today.                 (enemy)
 *   Destroy target creature.                          (enemy)
 *   Destroy target creature with attack|defence N or less.
 *   Destroy target creature with a +1/+1 counter.
 *   Freeze target creature.                           (enemy — it does not
 *   Freeze target creature with attack N or less.      attack today)
 *   Target creature gets +X/+Y today.                 (own)
 *   Put a +X/+Y counter on target creature.           (own, permanent)
 *   Target creature gains <keyword> today.            (own)
 *   Target creature with a +1/+1 counter gains <keyword> today.  (own — dual
 *                                                      attack and focussed strike too)
 *   Your castle gains N defence.                      (the defender's wall)
*   Your castle takes N less damage today.            (the defender's WARD — a pool)
 *   Deal N damage to the enemy castle.                (the attacker's reach)
 *   Deal N damage to the castle.                      (whoever casts it — a
 *                                                      defender hits their own wall)
 *   Your host gets +X/+Y today.     / Your Soldiers get +X/+Y today.
 *   Your creatures with a +1/+1 counter get +X/+Y today.  (own — the grown ones)
 *   Your host gains <keyword> today. / Your Soldiers gain <keyword> today.
 *   Put a 1/1 Soldier token onto your board.
 *   Gain N <Faction> mana today.    / Gain N mana of the battlefield's faction today.
 *   Gain N relic mana today.                       (pays for relics only)
 *   Your city gives N more mana each day.             (ramp — from tomorrow)
 *   Attackers get -X/-Y today.      / Attackers without flying get …  (defender —
 *                                                      every attacker at once)
 *   Return target creature to its owner's hand.       (enemy — a bounce)
 *   Creatures deal no damage to your castle today.    (defender — peace)
 *   Non-Merfolk creatures deal no damage to your castle today. (… for all but one tribe)
 *   Creatures with attack 2 or less deal no damage…  (defender — the palisade)
 *   Destroy all creatures.                            (defender — the wipe)
 *   Destroy all <Faction> creatures.                  (defender — a hate spell)
 *   Deal 3 damage to every creature.                  (defender — the blast)
 *   Put a token copy of target creature onto your board. (attacker)
 *   Cast only on Saturday.                            (a spell's drawback — no effect of its own)
 *   Cannot be cast on Wednesday.                      (a drawback — a creature's, or a spell's)
 *   Deal 1 damage to any target.                      (both roles — an enemy creature; or the castle, or one of my own)
 *   Wounded: I gain dual attack today.                (a creature's trigger: damaged, and alive)
 *   Breach: I die.                                    (a creature's drawback — one battle)
 *   The attacker's weakest creature dies.             (defender — the edict)
 *   Shield target creature.                           (own)
 *   Destroy every enemy enchantment on target creature.  (either — a BREAK:
 *                                                      the attacker frees one of
 *                                                      theirs of its curses, the
 *                                                      defender strips an enemy's
 *                                                      boons)
 *   Target creature gets double attack today. It dies at dusk.   (own — frenzy)
 *   Neutralise a creature with cost 2 or less.
 *   Neutralise a noncreature with
 *   cost 2 or less.                   (a TRAP: it STAYS IN PLAY, ARMED
 *   Neutralise a creature.              AND SEEN, all week, for the first
 *   Neutralise a card.                  cast of the kind at cost 2 or less)
 *   At the next dawn, gain mana of the neutralised spell's faction equal
 *                                                      to its cost.  (the DRAIN —
 *                                                      Faction Drain's second line)
 *   Flicker the next creature your opponent casts.     (a FLICKER — it is taken
 *                                                      out and returns at dawn)
 *   Draw N random cards from your faction's pool.      (a FETCH — the hand grows)
 *   Discard your hand and draw N fresh cards from
 *   your faction's pool.                               (the EXCHANGE)
 *   Your host hits the castle now.                    (attacker — the CHARGE:
 *                                                      an extra hit, before dusk)
 *   Your opponent's spells cost N more today.         (attacker — a TOLL)
 *   Your relics cost N less.                       (attacker — a FORGE; it
 *                                                      lasts: a Legendary Effect)
 *   Your Giants cost 2 less.                      (a TRIBE COST CUT — MOCK: it
 *                                                      lasts, the pay step reads
 *                                                      it in the next pass)
 *   Creatures you cast arrive with a +1/+1 counter.   (attacker — a BLESSING; it
 *                                                      lasts: a Legendary Effect)
 *   Your relics can be used again today.           (attacker — a REWIND)
 *   Cast the last spell you cast this week again, for free.   (a creature's
 *                                                      ability only — the REPEAT)
 *   Target creature hits the castle now.              (own — one creature's charge)
 *   Return target creature to your hand.              (own — it is cast again)
 *   Return target fallen creature to your hand.       (fallen — one of MY
 *                                                      dead creatures)
 *   Return target fallen creature to the board.       (fallen — it stands
 *                                                      again, unpaid)
 *
 * Lasting effects — what an attached card does for as long as it stays:
 *
 *   … gets +X/+Y.                                     (own — a boon)
 *   … has <keyword>.                                  (own — flying, ranged,
 *                                                      deadly or overrun)
 *   … gets -X/-Y.                                     (enemy — a curse; an
 *   … cannot attack.                                   enchantment only)
 *
 * PURE TypeScript. No DB, no clock, no platform imports.
 */

import type { Faction } from './core.js';

/**
 * The grammar's version — what a card set declares against (`scriptVersion`
 * in its `set.json`). Bump it ONLY when the meaning of an existing line
 * form changes in a way that breaks texts written against the older
 * reading; adding new keywords and effects does not (old texts stay
 * valid). A set written against a NEWER version than the engine holds is
 * refused at load — update the game, not the set.
 */
export const SCRIPT_VERSION = 5;

// ── keywords ──────────────────────────────────────────────────────────────────

export type SiegeKeyword =
  | 'flying'
  | 'ranged'
  | 'deadly'
  | 'overrun'
  | 'focussed strike'
  | 'dual attack'
  | 'charge'
  | 'fatigue'
  | 'swarm'
  | 'shifting'
  | 'sanctuary'
  | 'infiltrate'
  | 'bodyguard'
  | 'indestructible'
  | 'unstoppable'
  | 'afterlife'
  | 'tide'
  | 'plunder'
  | 'servant'
  | 'flow'
  | 'mourn'
  | 'standoff'
  | 'chief'
  | 'band'
  | 'burn';

/** Every keyword with its one-line rule (the card's reminder text). */
export const SIEGE_KEYWORD_RULES: Record<SiegeKeyword, string> = {
  flying: 'I cannot be frozen.',
  ranged: 'A spell that targets me costs 1 more.',
  deadly: 'When a spell kills me, I deal my attack to the castle.',
  overrun: 'My attack cannot be reduced.',
  'focussed strike': 'My damage to the castle cannot be prevented.',
  'dual attack': 'The day I arrive, I deal double damage to the castle.',
  charge: 'I only attack together with another creature.',
  fatigue: 'I do not attack the day I arrive.',
  swarm: 'I get +1/+0 for each other creature in your host.',
  shifting: 'I arrive as X/X — X is rolled, 1 to 4.',
  sanctuary: 'The day after I arrive, enemy spells still cannot target me.',
  infiltrate: 'Moats, palisades, passes and thorns do not stop me.',
  bodyguard: 'While I stand, enemy spells can only target creatures with bodyguard.',
  indestructible: 'Damage and destroy do nothing to me.',
  unstoppable: 'I cannot be neutralised.',
  afterlife: 'The first time I die each week, I return to the board at dawn.',
  tide: 'At each dawn, I gain +1/+0.',
  plunder: 'Each dusk my hit lands, I gain +1/+0 for good.',
  servant: 'The first time one of your other creatures is destroyed each day, I die instead.',
  flow: 'Flow state — I grow +1/+1 whenever we cast a noncreature spell.',
  mourn: 'Each time one of your other creatures dies, I gain +1/+0 for good.',
  standoff: 'Each dawn, I gain a shield.',
  chief: 'My tribe-mates get +1/+1 while I stand.',
  band: 'I get +1/+0 for each other creature of my tribe.',
  burn: 'Each time I hit the castle, 50% chance to inflict the burning condition — a burning city takes 1 damage at each dusk.',
};

/** Keywords that are for the day a creature ARRIVES — never granted. */
const ARRIVAL_KEYWORDS: SiegeKeyword[] = ['dual attack', 'fatigue'];
/** Keywords that are part of a creature's print — never granted. */
const PRINTED_KEYWORDS: SiegeKeyword[] = ['focussed strike', 'charge', 'swarm', 'shifting', 'sanctuary', 'infiltrate', 'bodyguard', 'indestructible', 'unstoppable', 'afterlife', 'tide', 'plunder', 'servant', 'flow', 'mourn', 'standoff', 'chief', 'band', 'burn'];

/** The keywords a SPELL may print — the one keyword of BOTH suites: a
 *  creature's cast cannot be neutralised, and neither can a spell's.
 *  Every other keyword is a creature's alone. */
export const SIEGE_SPELL_KEYWORDS: SiegeKeyword[] = ['unstoppable'];

export const SIEGE_KEYWORDS = Object.keys(SIEGE_KEYWORD_RULES) as SiegeKeyword[];

/**
 * The keywords' wording as the TABLE RULES print it — the duel says "turn"
 * and "enemy wall", and speaks of the creature in the third person. Where
 * an entry is absent the reminder text itself is printed
 * (scripts/sync-table-rules.mjs rewrites the book's keyword page from
 * `SIEGE_KEYWORD_RULES` + this, so the book cannot drift).
 */
export const SIEGE_KEYWORD_BOOK: Partial<Record<SiegeKeyword, string>> = {
  flying: 'cannot be frozen.',
  ranged: 'a spell that targets it costs 1 more.',
  deadly: 'when a spell kills it, it deals its attack to the enemy wall.',
  overrun: 'its attack cannot be reduced.',
  'focussed strike': 'its damage to the wall cannot be prevented.',
  'dual attack': 'the turn it arrives, it hits the enemy wall at once, double — and does not attack again that turn.',
  charge: 'it only attacks together with another creature.',
  fatigue: 'it does not attack the turn it arrives.',
  swarm: '+1/+0 for each other creature you have.',
  shifting: 'arrives as X/X; roll a die, 1 to 4.',
  sanctuary: 'on the day it arrives and the day after, enemy spells cannot target it.',
  infiltrate: "a city's own text does not stop it.",
  bodyguard: 'while it stands, enemy spells can only target creatures with bodyguard.',
  indestructible: 'damage and "destroy" do nothing to it.',
  unstoppable: 'cannot be neutralised.',
  afterlife: 'the first time it dies this game, it stands up at its owner’s next dawn.',
  tide: 'at each dawn, +1/+0.',
  plunder: 'each time its attack reaches a wall, +1/+0 for good.',
  servant: 'the first time one of its owner’s other creatures is destroyed in a turn, it dies instead.',
  flow: '+1/+1 whenever its owner casts a noncreature spell.',
  mourn: 'each time one of its owner’s other creatures dies, +1/+0 for good.',
  standoff: 'at each dawn it gains a shield.',
  chief: 'while it stands, its tribe-mates get +1/+1.',
  band: '+1/+0 for each other creature of its tribe.',
  burn: 'each time it hits the wall, 50% chance to inflict the burning condition — a burning city takes 1 damage at every dusk.',
};

// ── the answers (the defender's keywords) ─────────────────────────────────────

/**
 * A NAMED ANSWER — the defender's evergreen: a verb a spell prints
 * ("Freeze target creature.") whose one-line rule the engine, the card
 * face, the design brief and the rules book all hold. The mirror of a
 * creature keyword (siege.md rule 7): the attacker's keywords are about
 * being answered, and the answers NAME what answers the host. The card
 * writes the line; nobody writes the explanation.
 */
export type SiegeAnswer =
  | 'bolt'
  | 'destroy'
  | 'edict'
  | 'freeze'
  | 'dampen'
  | 'bounce'
  | 'weaken'
  | 'rout'
  | 'curse'
  | 'bind'
  | 'peace'
  | 'palisade'
  | 'ward'
  | 'rampart'
  | 'wall'
  | 'wipe'
  | 'blast'
  | 'neutralise'
  | 'flicker'
  | 'break';

export interface SiegeAnswerRule {
  /** The ruling the LINE ITSELF does not say — what a card face prints
   *  after its dash, only when it is not obvious ("Flying answers it.").
   *  A line that says everything (a destroy, a bolt) carries none: not
   *  every line needs an explanation. */
  rule?: string;
  /** The suite: the defender's answer, or one BOTH roles share. */
  side: 'defender' | 'hybrid';
  /** How the attacker plays around it — empty when nothing shields a
   *  creature from it. */
  answeredBy?: string;
  /** The wording the table rules print (the duel says "turn" and "wall");
   *  when absent, `rule` itself. */
  book?: string;
}

/** Every answer with its ruling — the defender's keywords. The `rule`
 *  prints on a face only where the ruling is not obvious; the `book` is
 *  the full reference and always exists. */
export const SIEGE_ANSWER_RULES: Record<SiegeAnswer, SiegeAnswerRule> = {
  bolt: {
    side: 'hybrid',
    answeredBy: 'a big body walks through; indestructible ignores it; deadly fires back',
    book: 'a wound heals at the end of the turn; at 0 defence it dies. The big ones walk through it.',
  },
  destroy: {
    side: 'defender',
    answeredBy: 'indestructible; a shield takes the blow; deadly fires back',
    book: 'it dies outright, counters and all.',
  },
  edict: {
    side: 'defender',
    answeredBy: 'no target, so ranged, sanctuary and a bodyguard do not help; a token can take the fall',
    book: 'no target — the weakest enemy creature simply dies.',
  },
  freeze: {
    rule: 'Flying answers it.',
    side: 'defender',
    answeredBy: 'flying',
    book: 'it does not attack this turn. Flying answers it.',
  },
  dampen: {
    rule: 'The indestructible dies; a flyer freezes.',
    side: 'defender',
    answeredBy: 'ranged, sanctuary and a bodyguard (it targets); today only',
    book: 'it has no keywords this turn — indestructible can be killed, a flyer frozen, deadly fires no more.',
  },
  bounce: {
    rule: 'Counters are lost.',
    side: 'defender',
    answeredBy: 'ranged, sanctuary and a bodyguard (it targets)',
    book: 'its counters are lost; a token is gone for good.',
  },
  weaken: {
    side: 'defender',
    answeredBy: 'overrun keeps its attack',
    book: 'smaller until the turn ends — dead at 0 defence.',
  },
  rout: {
    side: 'defender',
    answeredBy: 'overrun keeps its attack',
    book: 'every attacker is smaller until the turn ends.',
  },
  curse: {
    side: 'defender',
    answeredBy: 'overrun keeps its attack; break strips the card',
    book: 'smaller for as long as the curse stands, and dead at 0 defence; a shield takes a curse that would kill, break strips it',
  },
  bind: {
    side: 'defender',
    answeredBy: 'flying (a flyer refuses it); break strips the card',
    book: 'out of every dusk for as long as it stands — the creature cannot attack; flying refuses it, break strips the card',
  },
  peace: {
    side: 'defender',
    answeredBy: 'focussed strike goes through it',
    book: 'no creature deals damage to your wall this turn.',
  },
  palisade: {
    rule: 'A pump gets through.',
    side: 'defender',
    answeredBy: 'focussed strike and infiltrate go through it; a bigger body walks through',
    book: 'creatures with attack N or less deal no damage this turn — a pump gets a small one through.',
  },
  ward: {
    side: 'defender',
    answeredBy: 'focussed strike goes through it',
    book: 'the first N damage your wall takes this turn is prevented.',
  },
  rampart: {
    rule: 'Creature hits counted together.',
    side: 'defender',
    answeredBy: 'focussed strike goes through it, uncapped; a spell’s strike is no creature attacking',
    book: 'your wall takes at most N damage this turn.',
  },
  wall: {
    side: 'defender',
    book: 'your wall rises, for good.',
  },
  wipe: {
    side: 'defender',
    answeredBy: 'indestructible survives it; today’s arrivals are safe',
    book: 'every creature that stood there last turn dies.',
  },
  blast: {
    side: 'defender',
    answeredBy: 'indestructible ignores it; the big ones live',
    book: 'n damage to every creature that stood there last turn.',
  },
  neutralise: {
    side: 'hybrid',
    rule: 'it stays in play, armed and seen, all week until it springs',
    answeredBy: 'an unstoppable cast passes, and the trap keeps waiting; a dearer cast too',
    book: 'it stays in play, armed and seen, all week: the first cast of that kind with cost X or less is paid, spent and does nothing.',
  },
  flicker: {
    rule: 'It stands up at the next dawn.',
    side: 'defender',
    book: 'it waits: the next creature they cast is taken out and stands up next turn.',
  },
  break: {
    side: 'hybrid',
    book: 'every enchantment the opponent put on a creature is destroyed.',
  },
};

/** The RAMPART's reminder, as its face prints it. */
export const siegeRampartRule = (effect: Extract<SiegeEffect, { kind: 'castleCap' }>): string =>
  'Creature hits counted together.';

export const SIEGE_ANSWERS = Object.keys(SIEGE_ANSWER_RULES) as SiegeAnswer[];

/** The answer an effect carries, or null — the attacker's own effects
 *  (pumps, grants, tokens, mana) are no answer. */
export const siegeAnswerOf = (effect: SiegeEffect): SiegeAnswer | null => {
  switch (effect.kind) {
    case 'damage':
      return effect.mine ? null : 'bolt';
    case 'weaken':
      return 'weaken';
    case 'destroy':
      return 'destroy';
    case 'freeze':
      return 'freeze';
    case 'dampen':
      return 'dampen';
    case 'bounce':
      return 'bounce';
    case 'aura':
      return 'rout';
    case 'curse':
      return 'curse';
    case 'bind':
      return 'bind';
    case 'peace':
      return 'peace';
    case 'palisade':
      return 'palisade';
    case 'castleWard':
      return 'ward';
    case 'castleCap':
      return 'rampart';
    case 'wall':
      return 'wall';
    case 'wipe':
      return 'wipe';
    case 'blast':
      return 'blast';
    case 'edict':
      return 'edict';
    case 'neutralise':
      return 'neutralise';
    case 'flicker':
      return 'flicker';
    case 'break':
      return 'break';
    default:
      return null;
  }
};

/** The answer's reminder for one printed line, or '' — what a defender's
 *  or shared spell line gains after its dash (`siegeTextLines`). An
 *  "It …" line is read as the targeted line before it, an enchantment's
 *  "Enchanted creature …" as its lasting effect. A TRAP's staying-in-force
 *  prints on every trap — no trap card is a Legendary Effect any more
 *  (card-script.md 0.90). */
export const siegeAnswerReminder = (line: string): string => {
  const t = line.replace(/\.$/, '').trim().toLowerCase();
  const it = t.match(/^(?:it|that creature) (.+)$/);
  const effect = parseEffect(it ? `target creature ${it[1]}` : t);
  if (effect?.kind === 'castleCap') return siegeRampartRule(effect);
  const answer = effect && siegeAnswerOf(effect);
  if (answer) return SIEGE_ANSWER_RULES[answer].rule ?? '';
  const enchanted = t.match(/^(?:enchanted creature|bearer) (.+)$/);
  const lasting = enchanted ? parseLasting(enchanted[1]!) : null;
  const lastingAnswer = lasting && siegeAnswerOf(lasting);
  return (lastingAnswer && SIEGE_ANSWER_RULES[lastingAnswer].rule) || '';
};

// ── effects ───────────────────────────────────────────────────────────────────

/** The colour of BATTLEFIELD mana — "mana of the battlefield's faction":
 *  the faction of the city under siege (siege.md rule 2), the same for
 *  both sides. */
export const SIEGE_BATTLEFIELD = 'battlefield';
/** The colour of EVERY-FACTION mana — "mana of every faction": a coin of
 *  each of the five factions at once (the Coin Nomad's purse). */
export const SIEGE_EVERY_FACTION = 'every faction';

export type SiegeEffect =
  /** Damage an enemy creature — a wound heals at dusk, a kill is permanent. */
  /** … `any`: ANY TARGET — the defender's hits an enemy creature; the
   *  attacker's the castle, or a creature of their own they point at. */
  | { kind: 'damage'; amount: number; any?: true; mine?: true }
  /** The creature that prints the line has a keyword for the day (a trigger). */
  | { kind: 'gain'; keyword: SiegeKeyword }
  /** An enemy creature shrinks for the day (dead at 0 defence). `it` — an
   *  `It …` line: it aims at the creature the line before it picked. */
  | { kind: 'weaken'; attack: number; defence: number; it?: true }
  /** An enemy creature dies — optionally only a small one, or
   *  (`countered`) only one that holds a +X/+Y counter. */
  | { kind: 'destroy'; maxAttack?: number; maxDefence?: number; countered?: true; ifOppRelic?: true }
  /** An enemy creature does not attack today — optionally only a small one. */
  | { kind: 'freeze'; maxAttack?: number }
  /** DAMPEN — an enemy creature has NO KEYWORDS today: the indestructible
   *  can be killed, a flyer frozen, deadly fires no more, a swarm counts
   *  no host. Targeted, today only, and it does nothing by itself —
   *  a kill or a freeze follows it. */
  | { kind: 'dampen' }
  /** One of my creatures grows for the day. `it` — an `It …` line: it aims
   *  at the creature the line before it picked. */
  | { kind: 'pump'; attack: number; defence: number; it?: true }
  /** One of my creatures grows for good. `count` — how many counters the
   *  one line puts ("Put two +1/+1 counters on target creature."): they
   *  land as separate counters. */
  | { kind: 'counter'; attack: number; defence: number; count?: number }
  /** One of my creatures has a keyword for the day — `countered`: only one
   *  that holds a +X/+Y counter. `it` — an `It …` line: it aims at the
   *  creature the line before it picked. */
  | { kind: 'grant'; keyword: SiegeKeyword; countered?: true; it?: true }
  /** The defended castle's wall rises (permanent). */
  | { kind: 'wall'; defence: number }
  | { kind: 'castleWard'; amount: number }
  /** THE RAMPART — the defended castle takes AT MOST `amount` damage
   *  today, creature hits counted together (a focussed strike goes
   *  through, uncapped; a spell's strike is no creature attacking). Where
   *  the ward answers many small hits, the rampart answers one huge one. */
  | { kind: 'castleCap'; amount: number }
  /** The castle's wall is hit directly — the enemy's (an attacker only),
   *  or with `whoever` THE castle, even when its own defender casts it. */
  | { kind: 'ram'; damage: number; whoever?: true }
  /** BURN — half the time the defended city CATCHES FIRE (an attacker
   *  only): the fire is a state, not a stack — a second burn does
   *  nothing, and a FIREPROOF city does not catch (a suppress lifts
   *  that). A burning city takes 1 damage at each dusk's end, after the
   *  heals and the rebuild, until a CLEANSE or the fall. The roll is
   *  the seed's hash — the same seed resolves the same fire. Burn is
   *  the city's first STATUS EFFECT (card-script.md 0.96); its kin will
   *  join the ledger and Cleanse answers them all. */
  | { kind: 'burn' }
  /** CLEANSE — every STATUS EFFECT on the defended city is removed (its
   *  defender's line; the fire hurts the defended, so the cleanse is
   *  theirs — there is no other city to cleanse). */
  | { kind: 'cleanse' }
  /** My host (or its named subtypes, or — `countered` — those that hold a
   *  +X/+Y counter) grows for the day. */
  | { kind: 'buff'; attack: number; defence: number; subTypes: string[] | null; countered?: true }
  /** My host (or its named subtypes) has a keyword for the day. */
  | { kind: 'keyword'; keyword: SiegeKeyword; subTypes: string[] | null }
  /** Tokens join my board. */
  | { kind: 'token'; count: number; attack: number; defence: number; label: string }
  /** Today's mana pool grows — in the colour the card names, or in the
   *  BATTLEFIELD's: the faction of the city under siege, whoever casts it. */
  | { kind: 'mana'; faction: Faction | typeof SIEGE_BATTLEFIELD | typeof SIEGE_EVERY_FACTION; amount: number }
  /** Today's mana pool grows by RELIC mana — it pays for casting a
   *  relic and nothing else. */
  | { kind: 'relic mana'; amount: number }
  /** RAMP — my city gives more mana every day from the next dawn, in its
   *  own colour, for the rest of the week. */
  | { kind: 'income'; amount: number }
  /** Every creature attacking the defended castle shrinks for the day
   *  (dead at 0 defence) — the defender's sweeper. */
  | { kind: 'aura'; attack: number; defence: number; exceptFlying: boolean }
  /** An enemy creature goes back to its owner's hand — counters and day
   *  effects are lost, a token is gone; the card may be cast again. */
  | { kind: 'bounce' }
  /** PEACE — creatures deal no damage to the defended castle for the rest
   *  of the day — but those of the tribe `except` names. */
  | { kind: 'peace'; except?: string }
  /** THE PALISADE — creatures whose attack TODAY is maxAttack or less deal
   *  no damage to the defended castle today: a pump gets a small one
   *  through, a focussed strike and infiltrate go through, a big body
   *  walks through. */
  | { kind: 'palisade'; maxAttack: number }
  /** THE WIPE — every creature that stood there the day before dies; no
   *  target, so only indestructible and a shield help. With a `faction` (a HATE
   *  spell) only that faction's. */
  | { kind: 'wipe'; faction?: Faction }
  /** THE BLAST — damage to every creature that stood there the day before. */
  | { kind: 'blast'; amount: number }
  /** THE EDICT — the attacker's weakest standing creature dies; no target,
   *  so nothing protects it from being chosen. */
  | { kind: 'edict' }
  /** A COPY — a token with the body, keywords, Fallen and Breach lines of
   *  one of my creatures joins my board; `me` (a creature's trigger line) —
   *  of the creature that prints it. */
  | { kind: 'copy'; me?: true }
  /** GROWTH — the creature that prints the line (a trigger) grows for good. */
  | { kind: 'grow'; attack: number; defence: number }
  /** ONE BATTLE — the creature that prints the line dies (a `Breach:` line:
   *  once it has hit the castle). */
  | { kind: 'perish' }
  /** One of my creatures is shielded: the next spell that would kill or
   *  freeze it today does nothing. */
  | { kind: 'shield' }
  /** A BREAK — every enchantment the OPPONENT put on a creature is
   *  destroyed: the attacker frees one of theirs of its curses, the
   *  defender strips an enemy's boons. Never an equipment (a relic). */
  | { kind: 'break' }
  /** FRENZY — one of my creatures attacks for double today and dies at dusk.
   *  `it` — an `It …` line: it aims at the creature the line before it picked. */
  | { kind: 'frenzy'; it?: true }
  /** A NEUTRALISE TRAP — it LASTS: a Legendary Effect's line (the caster's
   *  one slot; an `Arrival:` waits one day on its creature, no slot). It
   *  STAYS IN PLAY, ARMED AND SEEN, until it springs: the first cast of
   *  its kind with cost `maxCost` or less is paid, spent and does nothing
   *  (a `noncreature` is every cast that is not a creature) — and then
   *  the slot is free. Not an unstoppable cast. Baitable: the opponent
   *  sees it wait. */
  | { kind: 'neutralise'; what: SiegeNeutralised; maxCost: number }
  | { kind: 'drainTomorrow' }
  /** A FLICKER — it waits for the opponent's next CREATURE cast: that
   *  creature is flickered OUT instead of arriving, and stands up at the
   *  next dawn where it stands, unpaid — no Arrival, no strike today. A
   *  counter erases a card; a flicker delays it by a day. Same slot, same
   *  visibility, same bait drawback. */
  | { kind: 'flicker' }
  /** A FETCH — `count` RANDOM cards of the spell's own faction are drawn
   *  from the week's remaining pool (never a card a hand or a sideboard
   *  already holds): the hand grows past its seven. */
  | { kind: 'fetch'; count: number }
  /** THE EXCHANGE — every hand card I have not cast is discarded for the
   *  week, and `count` fresh random cards of the spell's faction are
   *  drawn from the remaining pool. */
  | { kind: 'exchange'; count: number }
  /** THE CHARGE — my host hits the castle at once, as it would at dusk —
   *  and at dusk it hits again. */
  | { kind: 'charge' }
  /** A TOLL — my opponent's spells cost more for the rest of today (the
   *  attacker's: it is laid before the defender's turn). */
  | { kind: 'toll'; amount: number }
  /** A SUPPRESS — the enemy CASTLE's bonus is disabled: its one line does
   *  nothing. `for good` — for the rest of the week; else for the day (a
   *  `Breach:` line resolves at dusk, so its day is the NEXT one — that
   *  night's thorns and rebuild included). */
  | { kind: 'suppress'; forGood?: true }
  /** A FORGE — my relics cost less, for the week: a LASTING effect, so
   *  a Legendary Effect's line (like the ramp). */
  | { kind: 'forge'; amount: number }
  /** A TRIBE COST CUT — creatures of the named tribe cost less, for the
   *  week: a LASTING effect, so a Legendary Effect's line. MOCK
   *  (card-script.md 0.86): the vocabulary and the face know it; the pay
   *  step does not read it yet — the implementation is the next pass. */
  | { kind: 'cost less'; subTypes: string[] | null; amount: number }
  /** A BLESSING — every creature I cast arrives with a +N/+N counter, for
   *  the week: a LASTING effect, so a Legendary Effect's line. */
  | { kind: 'blessing'; amount: number }
  /** A WALL THAT MENDS — the defended castle gains N defence at each dusk,
   *  for the week: a LASTING effect, so a Legendary Effect's line. */
  | { kind: 'rebuildEachDusk'; amount: number }
  /** SILT ON THE WALLS — every creature attacking the caster's castle deals
   *  N less damage, for the week: a LASTING effect, so a Legendary Effect's
   *  line. */
  | { kind: 'weakenAttackers'; amount: number }
  /** THE OUTLET'S COST — another of my bodies (a token counts) goes into
   *  the ground as the price of the rest of the ability: a voluntary death
   *  — no shield, no servant — whose Fallen lines fire like any death. */
  | { kind: 'sacrificeCost' }
  /** THE CARTOUCHE RING — my costliest OTHER artifact is buried, and the
   *  enemy castle takes its mana value in damage: once a day, from a
   *  relic's Use. The outlet itself stays. */
  | { kind: 'sacrificeArtifact' }
  /** A HOST BUFF — every creature of the caster stands +N/+N bigger, for
   *  the week: a LASTING effect, so a Legendary Effect's line. */
  | { kind: 'hostBuff'; amount: number }
  /** A REWIND — my relics that were used today can be used again. */
  | { kind: 'rewind' }
  /** THE REPEAT — the last spell or event I cast this week resolves
   *  again, unpaid. A creature's `Once:` ability only. */
  | { kind: 'repeat' }
  /** One of my creatures hits the castle at once — and again at dusk. */
  | { kind: 'strike' }
  /** One of my creatures goes back to my hand, to be cast again. */
  | { kind: 'withdraw' }
  /** A fallen creature of mine (the target) is in my hand again. */
  | { kind: 'raise' }
  /** THE REVIVAL — a fallen creature of mine (the target) stands on the
   *  board again, unpaid: it does not arrive a second time, it attacks at
   *  dusk. */
  | { kind: 'revive' }
  // ── lasting effects: the card stays ATTACHED to the creature ──
  /** A boon — the creature is bigger for as long as the card is on it. */
  | { kind: 'attach'; attack: number; defence: number }
  /** A boon — the creature holds a keyword for as long as the card is on it. */
  | { kind: 'attach keyword'; keyword: SiegeKeyword }
  /** THE ARMED BEARER — the creature carries an OUTLET for as long as the
   *  card is on it ("Enchanted creature has Sacrifice another creature: …"):
   *  once a day it buries another of its owner's bodies for the payoff and
   *  sits that day's attack out — the death is real (Fallen fires, afterlife
   *  returns at dawn, no shield takes it, no servant answers it). It refuses
   *  a creature that already has an ability (card-script.md 0.97). */
  | { kind: 'attach ability'; effect: SiegeEffect }
  /** A CURSE — an enemy creature is smaller for good (dead at 0 defence). */
  | { kind: 'curse'; attack: number; defence: number }
  /** A CURSE — an enemy creature does not attack, at any dusk. */
  | { kind: 'bind' };

/** How often a creature's ability is used: one time, once a day (it does
 *  not attack that day), or by dying for it. */
export type SiegeAbilityHead = 'once' | 'use' | 'sacrifice';

/** What a TRAP catches: any cast, a creature, every cast that is not a
 *  creature, or a relic. */
export type SiegeNeutralised = 'card' | 'creature' | 'noncreature' | 'relic';

/** The trap's by-word as prose — the events, the summary and the face. */
export const SIEGE_TRAP_TARGETS: Record<SiegeNeutralised, string> = {
  card: 'card',
  creature: 'creature',
  noncreature: 'noncreature spell',
  relic: 'relic',
};

/** The lasting effects — what an attached card (an enchantment, an
 *  equipment) does; they are never a spell's, a trigger's or a `Use:`'s. */
export type SiegeLastingEffect = Extract<
  SiegeEffect,
  { kind: 'attach' | 'attach keyword' | 'attach ability' | 'curse' | 'bind' }
>;

export const isSiegeLasting = (effect: SiegeEffect): effect is SiegeLastingEffect =>
  effect.kind === 'attach' || effect.kind === 'attach keyword' || effect.kind === 'attach ability' || effect.kind === 'curse' || effect.kind === 'bind';

// ── city bonuses ──────────────────────────────────────────────────────────────

/**
 * What a city gives the player who DEFENDS with it, all week — the city
 * card's one line. A city with a high wall has none. The attacker's city
 * stays home: its line does nothing that week.
 */
export type SiegeCityBonus =
  /** The city gives its defender more mana every day, from Wednesday. */
  | { kind: 'income'; amount: number }
  /** The wall is rebuilt a little after every dusk it survives. */
  | { kind: 'rebuild'; amount: number }
  /** A creature does not attack the day it arrives (a dual attacker's double hit is lost). */
  | { kind: 'moat' }
  /** A creature that hits the castle takes damage for it — dead at 0. */
  | { kind: 'thorns'; amount: number }
  /** Small creatures deal nothing to the castle. */
  | { kind: 'palisade'; maxAttack: number }
  /** Only so many creatures reach the castle a day — the hardest hitters. */
  | { kind: 'pass'; limit: number }
  /** The plain city's tax — the day's mana is one short. */
  | { kind: 'taxIncome' }
  /** The defender's first spell each day is cheaper. */
  | { kind: 'discount'; amount: number }
  /** The defender's damage spells hit harder. */
  | { kind: 'sharpen'; amount: number }
  /** The attacker's first creature each day is dearer. */
  | { kind: 'tax'; amount: number }
  /** Nothing damages the castle on the first day. */
  | { kind: 'calm' }
  /** Only creatures at dusk damage the castle — no castle strikes, no
   *  charge, no deadly death blows — but a focussed striker's. */
  | { kind: 'warded' }
  /** THE FIREPROOF CITY — it cannot catch fire (card-script.md 0.96): a
   *  burn does nothing to it while this line stands. It may sit beside
   *  the city's one bonus — the immunity is a trait, not the bonus. */
  | { kind: 'fireproof' };

/** Every city bonus as text — one canonical example each, with what it
 *  does. The docs, the design prompt and the tests read this list. */
export const SIEGE_CITY_TEMPLATES: { text: string; note: string }[] = [
  { text: 'Your city gives 1 more mana each day.', note: 'the defender\'s mana is 2 … 6 — a mana ahead of the attacker\'s' },
  { text: 'Your city gives 1 less mana each day.', note: "the plain city's tax — the gentlest drawback: the income priced back (rule 8.4's slowest kind, reversed)" },
  { text: 'Each dusk your castle gains 1 defence.', note: 'after the day\'s hits, while the wall stands' },
  { text: 'Creatures do not attack the day they arrive.', note: 'every creature loses its first hit — and a dual attacker its double one' },
  { text: 'A creature that hits your castle takes 1 damage.', note: 'at dusk, after its hit — it dies at 0 defence; wounds heal overnight' },
  { text: 'Creatures with attack 1 or less deal no damage to your castle.', note: 'reads today\'s attack — a buff gets a small creature through' },
  { text: 'At most 3 creatures hit your castle each day.', note: 'the hardest hitters get through; the rest find no room' },
  { text: 'The first spell you cast each day costs 1 less.', note: 'the defender\'s' },
  { text: 'Your spells deal 1 more damage.', note: '"Deal N damage to target creature" only' },
  { text: 'The first creature the attacker casts each day costs 1 more.', note: '' },
  { text: 'Your castle takes no damage on Wednesday.', note: 'from anything' },
  { text: 'Only creatures at dusk damage your castle.', note: 'no castle strikes, no charge, no deadly death blow — but a focussed striker\'s' },
  { text: 'This city can\'t burn.', note: 'FIREPROOF — a burn does nothing while this stands; it may sit beside the city\'s one bonus (the immunity is a trait, not the bonus). A suppress lifts it for its day — and the window is open' },
];

/** One city line (lowercase, no trailing period) → the bonus, or null. */
function parseCityBonus(t: string): SiegeCityBonus | null {
  if (t === 'your city gives 1 less mana each day') return { kind: 'taxIncome' };
  let m = t.match(new RegExp(`^your city gives ${NUM} more mana each day$`));
  if (m) return { kind: 'income', amount: num(m[1]!) };
  m = t.match(/^each dusk your castle gains (\d+) defence$/);
  if (m) return { kind: 'rebuild', amount: Number(m[1]) };
  if (t === 'creatures do not attack the day they arrive') return { kind: 'moat' };
  m = t.match(/^a creature that hits your castle takes (\d+) damage$/);
  if (m) return { kind: 'thorns', amount: Number(m[1]) };
  m = t.match(/^creatures with attack (\d+) or less deal no damage to your castle$/);
  if (m) return { kind: 'palisade', maxAttack: Number(m[1]) };
  m = t.match(/^at most (\d+) creatures hit your castle each day$/);
  if (m) return { kind: 'pass', limit: Number(m[1]) };
  m = t.match(/^the first spell you cast each day costs (\d+) less$/);
  if (m) return { kind: 'discount', amount: Number(m[1]) };
  m = t.match(/^your spells deal (\d+) more damage$/);
  if (m) return { kind: 'sharpen', amount: Number(m[1]) };
  m = t.match(/^the first creature the attacker casts each day costs (\d+) more$/);
  if (m) return { kind: 'tax', amount: Number(m[1]) };
  if (t === 'your castle takes no damage on wednesday') return { kind: 'calm' };
  if (t === 'only creatures at dusk damage your castle') return { kind: 'warded' };
  if (/^this city (?:can['’]?t|cannot) burn$/.test(t)) return { kind: 'fireproof' };
  return null;
}

/** Whom an effect needs pointed at: an enemy creature, one of mine — both
 *  STANDING — or `fallen`, one of my DEAD creatures (the skull on the
 *  board; never a token, which has no card). Only an effect that says
 *  `fallen` here can point at the dead. `either` is a creature of the
 *  host whoever casts it: mine when I attack, an enemy's when I defend;
 *  `any` the same, but the attacker may leave it out — it hits the castle. */
export type SiegeTarget = 'foe' | 'own' | 'either' | 'any' | 'fallen' | 'none';

/** An `It …` line — it shares the creature the targeted line before it
 *  picked ("Target creature gets +2/+0 today. / It gains flying today."):
 *  one target for both lines. */
export const siegeEffectIsIt = (effect: SiegeEffect): boolean =>
  (effect as { it?: true }).it === true;

export function siegeEffectTarget(effect: SiegeEffect): SiegeTarget {
  switch (effect.kind) {
    case 'damage':
      return effect.any ? 'any' : effect.mine ? 'own' : 'foe';
    case 'weaken':
    case 'destroy':
    case 'freeze':
    case 'dampen':
    case 'bounce':
    case 'curse':
    case 'bind':
      return 'foe';
    case 'attach':
    case 'attach keyword':
    case 'attach ability':
    case 'pump':
    case 'counter':
    case 'grant':
    case 'shield':
    case 'frenzy':
    case 'strike':
    case 'withdraw':
    case 'sacrificeCost':
      return 'own';
    case 'sacrificeArtifact':
      return 'none';
    case 'copy':
      return effect.me ? 'none' : 'own';
    case 'break':
      return 'either';
    case 'raise':
    case 'revive':
      return 'fallen';
    default:
      return 'none';
  }
}

/**
 * The vocabulary as text — one canonical example per effect with what it
 * does. The one list the docs, the card-design pipeline's prompt and the
 * tests read (every `text` here must parse — siege-script.test.ts).
 */
export const SIEGE_EFFECT_TEMPLATES: { text: string; target: SiegeTarget; note: string }[] = [
  { text: 'Deal 2 damage to target creature.', target: 'foe', note: 'a wound heals at dusk, a kill is permanent' },
  { text: 'Deal 1 damage to target creature of yours.', target: 'own', note: 'a wound on ONE OF MY OWN creatures — to set off its Wounded line (the Yeti\'s), never to hurt the enemy; a creature\'s ability may carry it' },
  { text: 'Deal 1 damage to any target.', target: 'any', note: 'BOTH roles: the defender hits an enemy creature, the attacker the castle — or one of their own creatures, to set off its Wounded line. Never dead in a hand: a little dearer than damage to a creature alone' },
  { text: 'Target creature gets -2/-1 today.', target: 'foe', note: 'dies at 0 defence' },
  { text: 'Destroy target creature.', target: 'foe', note: 'unconditional removal — expensive' },
  { text: 'Destroy target creature with attack 2 or less.', target: 'foe', note: 'reads printed stats; also "with defence N or less"' },
  { text: 'Destroy target creature if your opponent controls a relic.', target: 'foe', note: 'reads their board — the RAIDER\'S RELICS ARE A LIABILITY: hold the gold and the dark refuses to strike. defender only (the defender fields no creatures of its own to destroy), and it is the tomb-wardens\' answer to the dig' },
  { text: 'Destroy target creature with a +1/+1 counter.', target: 'foe', note: 'a kill for a creature that has GROWN (any +X/+Y counter) — dead against a host without counters, so cheap for a kill: 2 mana, 3 with an untargeted second line' },
  { text: 'Freeze target creature.', target: 'foe', note: 'it does not attack today — cheap, and as good as a kill on Sunday; not on a flyer' },
  { text: 'Freeze target creature with attack 2 or less.', target: 'foe', note: 'reads printed stats' },
  { text: 'Target creature has no keywords today.', target: 'foe', note: 'defender only — DAMPEN: the answer to every printed keyword — the indestructible can be killed, a flyer frozen, deadly fires no more. Targeted, today only, and it does nothing ALONE: a kill or a freeze follows it ("It …"), so it is a line at cost 1 behind one, or a cost 3–4 spell with the follow-up' },
  { text: 'Target creature gets +2/+2 today.', target: 'own', note: 'until dusk' },
  { text: 'Put a +1/+1 counter on target creature.', target: 'own', note: 'permanent — a line may put MORE than one: "Put two +1/+1 counters on target creature." lands two separate counters' },
  { text: 'Target creature gains flying today.', target: 'own', note: 'flying, ranged, deadly or overrun — every other keyword is printed only' },
  { text: 'Target creature with a +1/+1 counter gains dual attack today.', target: 'own', note: 'the same for a creature that has GROWN (any +X/+Y counter) — and it may give dual attack (double damage to the castle that day, on any day) or focussed strike as well. The one line a relic may aim: "Use: Target creature with a +1/+1 counter gains dual attack today." Nothing without a source of counters' },
  { text: 'Your castle gains 2 defence.', target: 'none', note: 'permanent wall; does nothing while attacking' },
  { text: 'Your castle takes 2 less damage today.', target: 'none', note: "defender only — a WARD: the castle's pool for the day. The first N damage it would take is prevented — from dusk swings and from spells alike; a focussed strike goes through it, two wards add. THE protective answer priced cheap: the day's partial shield, a mana under Peace" },
  { text: 'Your castle takes at most 3 damage today.', target: 'none', note: "defender only — the RAMPART: the day's CAP on creature damage, hits counted together (a focussed strike goes through it, uncapped; a spell's strike is no creature attacking). Where the ward answers many small hits, the rampart answers ONE huge hitter. 2 mana at 4, 3 at 2 — near-peace at the small numbers" },
  { text: 'Deal 2 damage to the enemy castle.', target: 'none', note: 'does nothing while defending' },
  { text: 'The enemy city catches fire — 50% chance of inflicting the burning condition.', target: 'none', note: 'attacker only — BURN: the fire is a STATE, not a stack — a second burn does nothing. A burning city takes 1 damage at each dusk\'s end, after the heals and the rebuild — the fire is inside the walls: no peace, moat, palisade, ward or calm answers it, and it burns until a CLEANSE or the fall. A FIREPROOF city ("This city can\'t burn.") does not catch — a suppress lifts that for the day, and the window is open. The roll is the seed\'s hash, so a replay burns the same. Price the CHANCE, not the certainty — and mind the blue and the red: half the cities do not burn' },
  { text: 'Cleanse your city.', target: 'none', note: 'defender only — the fire\'s one answer besides the fall, and every STATUS EFFECT\'s (0.98): the ledger empties. Dead weight while the city is clean — pair it with a small rider, or keep it at cost 1' },
  { text: 'Deal 2 damage to the castle.', target: 'none', note: 'hits the defended castle whoever casts it — a price for the defender, a gift for the attacker' },
  { text: 'Your host gets +1/+1 today.', target: 'none', note: 'all my creatures; or a subtype: "Your Soldiers get +1/+1 today."' },
  { text: 'Your creatures with a +1/+1 counter get +2/+0 today.', target: 'none', note: 'the host buff for those that have GROWN (any +X/+Y counter) — refused with none' },
  { text: 'Your host gains overrun today.', target: 'none', note: 'or a subtype: "Your Knights gain flying today."' },
  { text: 'Put a 1/1 Soldier token onto your board.', target: 'none', note: 'counts: a, two, three; any A/D and label' },
  { text: 'Gain 1 Empire mana today.', target: 'none', note: 'FAST MANA — the burst turns on the day it lands and converts straight into a bigger turn, and the pilot UNDER-prices it (it cannot spend mana like a player): price above the table\'s read, and price a daily engine of it at 3 or more. factions: Gaian, Dark Legion, Red Banner, House of Nobles, Empire' },
  { text: 'Gain 1 mana of the battlefield\'s faction today.', target: 'none', note: 'BATTLEFIELD mana — the faction of the city under siege, whoever casts it: plain ramp for the defender, and for the attacker a second colour the opponent\'s city chooses. FAST MANA — price above the table\'s read' },
  { text: 'Gain 1 mana of every faction today.', target: 'none', note: 'ALL five factions at once — a coin of every colour in one hand; the nomads carry them mixed' },
  { text: 'Gain 2 relic mana today.', target: 'none', note: 'narrow mana — it pays for casting a relic and nothing else; still FAST — price it like a burst, not like a niche' },
  { text: 'Your city gives 1 more mana each day.', target: 'none', note: 'RAMP — from tomorrow, in the city\'s colour, for the rest of the week; only worth it on a cheap card (cost 1–2) cast early' },
  { text: 'Attackers get -1/-0 today.', target: 'none', note: 'defender only — every attacker at once, dead at 0 defence; or "Attackers without flying get -1/-1 today."' },
  { text: 'Return target creature to its owner\'s hand.', target: 'foe', note: 'a bounce — counters and buffs are lost, a token is gone for good; the attacker may cast it again (and pay again). It answers a flyer and an indestructible creature' },
  { text: 'Creatures deal no damage to your castle today.', target: 'none', note: 'defender only — PEACE: from the cast to dusk, whatever stands or arrives. One day bought, and the strongest answer per mana: cost 2 at the very least, 3 as a rule; at most two cards a faction, because they add up over the week' },
  { text: 'Non-Merfolk creatures deal no damage to your castle today.', target: 'none', note: 'defender only — PEACE with a hole: one tribe still hits. A little cheaper than the whole Peace' },
  { text: 'Creatures with attack 2 or less deal no damage to your castle today.', target: 'none', note: 'defender only — the PALISADE: a conditional peace vs wide, small hosts at 2 mana (3 for 3). Reads the attack AT DUSK — a pump gets a small creature through; a focussed strike and infiltrate go through; a big body walks through' },
  { text: 'Put a token copy of target creature onto your board.', target: 'own', note: 'attacker only — a COPY: the body as it stands (counters yes; attached cards and one-day effects no), its keywords, Fallen and Breach lines. It does not repeat the Arrival and has no ability. Worth as much as the best creature beside it: cost 3 or more' },
  { text: 'Destroy all creatures.', target: 'none', note: 'defender only — the WIPE: every creature that stood there the day before. No target, so ranged, sanctuary and a bodyguard do not help; an indestructible one survives, a shield is spent instead. Today\'s arrivals survive. Cost 4, or 5 with a second line — never 6, no city pays it' },
  { text: 'Destroy all Gaian creatures.', target: 'none', note: 'defender only — a HATE spell: the wipe for ONE faction (a token has its maker\'s; a relic\'s token has none). Dead against four factions of five, a whole army gone against the fifth: a sideboard card, and dear — cost 6, which wants ramp' },
  { text: 'Deal 3 damage to every creature.', target: 'none', note: 'defender only — the BLAST: every creature that stood there the day before. The big ones live through it, and a Wounded line goes off. Between a sweeper and the wipe' },
  { text: 'The attacker\'s weakest creature dies.', target: 'none', note: 'defender only — the edict: lowest attack today (then lowest defence). No target, so ranged, sanctuary, a bodyguard and indestructible do not help; a token can take the fall' },
  { text: 'Shield target creature.', target: 'own', note: 'the next spell that would kill or freeze it today does nothing' },
  { text: 'Destroy every enemy enchantment on target creature.', target: 'either', note: 'both roles — a BREAK: the attacker frees one of their creatures of its curses ("cannot attack", -X/-Y), the defender strips an enemy creature of its boons. Never an equipment. Refused without such an enchantment, so it is a narrow card: cost 1, or on a creature\'s "Once:"' },
  { text: 'Target creature gets double attack today. It dies at dusk.', target: 'own', note: 'frenzy — one line; the death at dusk is certain' },
  { text: 'Draw three random cards from your faction\'s pool.', target: 'none', note: 'a FETCH, both roles — N RANDOM cards of the SPELL’S faction, drawn from the week’s remaining pool (never a card a hand or a sideboard holds); the hand grows past seven, for this week only. Which cards come is the pool’s secret. Real card advantage: rare, House of Nobles' },
  { text: 'Discard your hand and draw five fresh cards from your faction\'s pool.', target: 'none', note: 'the EXCHANGE, both roles — every card of the hand not cast yet is discarded for the week, and N fresh random cards of the spell’s faction are drawn from the remaining pool. Card advantage when the hand is nearly empty — and a fresh hand is smaller than a dealt one' },
  { text: 'Flicker the next creature your opponent casts.', target: 'none', note: 'a FLICKER, defender only — the counter’s soft sister. It waits, armed and seen, for the opponent’s next creature: that creature is flickered OUT instead of arriving and stands up at the next dawn where it stands — paid, but without its Arrival and without today’s strike. Same Legendary slot, same visibility, same bait drawback. A spell line only' },
  { text: 'Your host hits the castle now.', target: 'none', note: 'attacker only — the CHARGE: every creature that would hit at dusk hits at once (the city\'s moat, pass, palisade, calm and ward apply), and again at dusk. No Breach, no thorns. A second dusk: rare, and never cheap for what it does' },
  { text: 'Your opponent\'s spells cost 1 more today.', target: 'none', note: 'attacker only — a TOLL: every spell the defender casts for the rest of the day costs N more (tolls add up; never a creature or a relic). A relic\'s line' },
  { text: 'The enemy castle\'s bonus is disabled today.', target: 'none', note: 'attacker only — a SUPPRESS: the city\'s ONE line (a moat, a palisade, thorns, the income …) does nothing. From a cast or an ability: to dusk. From a Breach: line — it resolves at dusk, so it holds through the whole NEXT day, to its dusk, that night\'s thorns and rebuild included. "… for good": the rest of the week. Refused, unpaid, against a city with no line, or with it already off' },
  { text: 'Your relics cost 1 less.', target: 'none', note: 'attacker only — a FORGE: it LASTS, so it is a Legendary Effect\'s line (the caster\'s one slot — instead of a ramp, never beside one). Every relic and equipment I cast costs N less, from the cast on' },
  { text: 'Your Giants cost 2 less.', target: 'none', note: 'MOCK (0.86) — a TRIBE COST CUT: it LASTS, so it is a Legendary Effect\'s line (the caster\'s one slot), the forge generalised from relics to a creature tribe. The vocabulary and the face know it; the PAY STEP DOES NOT READ IT YET — the implementation is the next pass. attacker only in practice — the defender fields no host' },
  { text: 'Creatures you cast arrive with a +1/+1 counter.', target: 'none', note: 'attacker only — a BLESSING: it LASTS, so it is a Legendary Effect\'s line (the caster\'s one slot — instead of a ramp, never beside one). Creatures that are CAST, never a token, a copy or a revived one; the counter is for good' },
  { text: 'Each dusk your castle gains 1 defence.', target: 'none', note: 'a WALL THAT MENDS: it LASTS, so it is a Legendary Effect\'s line (the caster\'s one slot). The defended castle is mended at each dusk, after the day\'s hits, while it stands' },
  { text: 'Each creature attacking your castle deals 2 less damage.', target: 'none', note: 'SILT ON THE WALLS: it LASTS, so it is a Legendary Effect\'s line (the caster\'s one slot). Every attacking creature deals N less at each castle hit it makes, all week — a swing blunted to nothing lands nothing and feeds no plunder; a spell\'s strike is no creature attacking. defender only in practice' },
  { text: 'Sacrifice an artifact: Deal damage to the enemy castle equal to its mana value.', target: 'none', note: 'a SACRIFICE OUTLET for RELICS — once a day (a Use by another name), my costliest OTHER artifact goes into the ground and the enemy castle takes its mana value in damage; the outlet itself stays. A relic\'s line; attacker only. FAST MANA — the worth prices by the feed' },
  { text: 'Your host gets +1/+1.', target: 'none', note: 'a HOST BUFF: it LASTS, so it is a Legendary Effect\'s line (the caster\'s one slot) — every creature of the caster\'s stands +N/+N bigger for the week, standing or joining. attacker only in practice — the defender fields no host' },
  { text: 'Your relics can be used again today.', target: 'none', note: 'attacker only — a REWIND: every relic of mine that was used today is ready again (not equipment, not a creature\'s ability). One more use, once: a spell line or a relic\'s "Sacrifice:"' },
  { text: 'Target creature hits the castle now.', target: 'own', note: 'attacker only — the charge for ONE creature: it hits at once as it would at dusk, and again at dusk. Strong on a big body: an ability used once, or a dear spell' },
  { text: 'Return target creature to your hand.', target: 'own', note: 'attacker only — one of MY creatures comes back with its card, to be cast (and paid) again: its Arrival once more, or out of a sweeper\'s way. Counters and attached enchantments are lost' },
  { text: 'Return target fallen creature to your hand.', target: 'fallen', note: 'attacker only — it aims at one of MY DEAD creatures on the board (never a token): its card is in hand again, to be cast and paid once more' },
  { text: 'Return target fallen creature to the board.', target: 'fallen', note: 'attacker only — the REVIVAL: it aims at one of MY DEAD creatures on the board (never a token), which stands again where it fell, unpaid, with its counters and healed; it does not ARRIVE again (no Arrival line, no dual attack) and attacks at dusk. A whole creature for the price of the spell — strongest on the dearest body' },
  { text: 'Neutralise a noncreature with cost 2 or less.', target: 'none', note: 'a TRAP — it STAYS IN PLAY of its own accord (0.90): NO trap card is a Legendary Effect — a plain spell carries the trap, takes NO slot, replaces nothing, dismisses nothing, and several traps may wait at once. "Neutralise a card with cost X or less." catches any cast; "… a creature …" a creature; "… a noncreature …" every cast that is not one (relics included); "… a relic …" a relic or equipment. The first cast of that kind with cost X or less is paid, spent and does nothing — a dearer cast passes, and the trap KEEPS WAITING — it stays in play, armed and seen by both players, all week until it springs; Unstoppable passes, and it keeps waiting; the opponent can bait it with a cheaper cast. An `Arrival: Neutralise a creature with cost X or less.` waits ONE day on its creature, no slot. The RIDERS beside a trap: the drain, a one-line mana burst, a wall rider, the tribe cost cut. Price: X is the natural cost of the card; the whole-cast trap one over it, the creature trap one under' },
  { text: 'At the next dawn, gain mana of the neutralised spell\'s faction equal to its cost.', target: 'none', note: 'the DRAIN — the rider on a counterspell (Faction Drain): when the neutralise fires, the refused spell\'s cost is owed back to its caster\'s pool at the next dawn, in the refused spell\'s faction (a neutral spell\'s cost comes back open). It collects ONCE, when the trigger fires; a trigger that lapses unfired collects nothing, and a drain sprung on Sunday is owed a dawn that never comes' },
];

/**
 * A creature's ABILITIES as text — one canonical example each, as the
 * creature prints it (a `Once:` line). The docs, the design prompt and the
 * tests read this list (every `text` must parse on a Creature).
 */
export const SIEGE_ABILITY_TEMPLATES: { text: string; note: string }[] = [
  { text: 'Once: Cast the last spell you cast this week again, for free.', note: 'the REPEAT — an ability only; the repeated spell asks for its target again. Spells and events only. As strong as the best spell beside it — on a small body the defender can kill first' },
  { text: 'Once: Deal 3 damage to the enemy castle.', note: 'ONE time — any attacker effect from the list above that is untargeted or aims at one of MY creatures, standing or fallen (never an enemy creature, a counterspell, the exchange or the host\'s charge). It costs no attack' },
  { text: 'Use: Target creature gets +1/+0 today.', note: 'once a DAY — and the creature that uses it does NOT attack that day (it is busy). So it belongs on a small body, or must be worth more than the creature\'s own hit' },
  { text: 'Breach: Put a +1/+1 counter on me.', note: 'GROWTH — a trigger line only (Arrival, Breach): the creature that prints it grows for good, each dusk it gets through' },
  { text: 'Wounded: I gain dual attack today.', note: 'a trigger — when the creature is dealt DAMAGE and lives (an enemy\'s spell that fell short, or one of my own at it): dual attack, focussed strike, overrun, flying, ranged or deadly for the day. Wants 2 defence or more' },
  { text: 'Breach: I die.', note: 'a DRAWBACK — one battle: it dies once it has hit the castle. A mercenary\'s line: a body well past its cost' },
  { text: 'Breach: Put a token copy of me onto your board.', note: 'a COPY of the creature that prints it — a trigger line only (Arrival, Breach). The copies do not copy again' },
  { text: 'Sacrifice: Gain 1 Red Banner mana today.', note: 'the creature DIES for it (its Fallen line resolves) — one time, at any point of my turn' },
  { text: 'Sacrifice another creature: Gain 2 Dark Legion mana today.', note: 'a SACRIFICE OUTLET — once a day (a Use by another name), it buries another body of mine — a token counts, itself does not — as the cost, and the death is real: Fallen lines fire, Afterlife returns it at dawn, no shield takes it and no servant answers it. The payoff does not target. attacker only — the defender fields no bodies. FAST MANA — the payoff prices by the feed: 2 mana per body at the small costs, 3 only at the heavies (a 3-per-body outlet priced hot and was nerfed, 0.91)' },
];

/**
 * The lasting effects as text — one canonical example each, as an
 * enchantment prints it ("Enchanted creature …"); an equipment prints the
 * boons as "Equip: Bearer …". The docs, the design prompt and the tests
 * read this list (every `text` must parse on an Enchantment).
 */
export const SIEGE_LASTING_TEMPLATES: { text: string; target: SiegeTarget; note: string }[] = [
  { text: 'Enchanted creature gets +2/+2.', target: 'own', note: 'a boon — for as long as the card stays on it; on an equipment: "Equip: Bearer gets +2/+2."' },
  { text: 'Enchanted creature has flying.', target: 'own', note: 'a boon — flying, ranged, deadly or overrun; on an equipment: "Bearer has flying."' },
  { text: 'Enchanted creature gets -1/-1.', target: 'foe', note: 'a curse, defender only — for good; it dies at 0 defence. An enchantment only' },
  { text: 'Enchanted creature cannot attack.', target: 'foe', note: 'a curse, defender only — held at every dusk; not on a flyer. A kill for the price of a freeze: cost 4 or more' },
  { text: 'Enchanted creature has Sacrifice another creature: Gain 2 Red Banner mana today.', target: 'own', note: 'the ARMED BEARER (0.97) — the enchantment carries an OUTLET: once a day its bearer buries another of its owner\'s bodies for the payoff and sits that day\'s attack out; the death is real (Fallen fires, afterlife returns, no shield, no servant). It refuses a creature that already has an ability. The inner effect obeys the creature-outlet rules (no enemy targets, no counterspells, nothing that lasts). The mana engines\' home as a card TYPE — price by the feed, rare' },
];

const NUMBER_WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5 };
const num = (raw: string): number => NUMBER_WORDS[raw] ?? Number(raw);
const NUM = '(\\d+|an?|one|two|three|four|five)';
const KEYWORD = `(${SIEGE_KEYWORDS.join('|')})`;

const FACTION_NAMES: Record<string, Faction> = {
  gaian: 'gaian',
  'dark legion': 'darkLegion',
  'red banner': 'redBanner',
  'house of nobles': 'houseOfNobles',
  empire: 'empire',
};

export const SIEGE_FACTION_LABEL: Partial<Record<Faction, string>> = {
  gaian: 'Gaian',
  darkLegion: 'Dark Legion',
  redBanner: 'Red Banner',
  houseOfNobles: 'House of Nobles',
  empire: 'Empire',
};

/** "soldiers" / "flowers and trees" → lowercase singular subtypes. */
function subTypesOf(raw: string): string[] | null {
  if (raw === 'host') return null;
  return raw
    .split(/\s+and\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.length > 3 && s.endsWith('s') && !s.endsWith('ss') ? s.slice(0, -1) : s));
}

const WHO = '(host|[a-z]+(?: and [a-z]+)?)';

/** One effect clause (lowercase, no trailing period) → the effect, or null
 *  when the clause is not in the vocabulary. */
function parseEffect(t: string): SiegeEffect | null {
  let m = t.match(/^deal (\d+) damage to target creature$/);
  if (m) return { kind: 'damage', amount: Number(m[1]) };
  m = t.match(/^deal (\d+) damage to target creature of yours$/);
  if (m) return { kind: 'damage', amount: Number(m[1]), mine: true };
  m = t.match(/^target creature gets -(\d+)\/-(\d+) today$/);
  if (m) return { kind: 'weaken', attack: Number(m[1]), defence: Number(m[2]) };
  if (t === 'destroy target creature with a +1/+1 counter') return { kind: 'destroy', countered: true };
  if (t === 'destroy target creature if your opponent controls a relic') return { kind: 'destroy', ifOppRelic: true };
  if (t === 'sacrifice an artifact: deal damage to the enemy castle equal to its mana value') {
    return { kind: 'sacrificeArtifact' };
  }
  m = t.match(/^destroy target creature(?: with (attack|defence) (\d+) or less)?$/);
  if (m) {
    if (!m[1]) return { kind: 'destroy' };
    return m[1] === 'attack' ? { kind: 'destroy', maxAttack: Number(m[2]) } : { kind: 'destroy', maxDefence: Number(m[2]) };
  }
  m = t.match(/^freeze target creature(?: with attack (\d+) or less)?$/);
  if (m) return m[1] ? { kind: 'freeze', maxAttack: Number(m[1]) } : { kind: 'freeze' };
  if (t === 'target creature has no keywords today') return { kind: 'dampen' };
  m = t.match(/^target creature gets \+(\d+)\/\+(\d+) today$/);
  if (m) return { kind: 'pump', attack: Number(m[1]), defence: Number(m[2]) };
  m = t.match(/^put (?:a|(\d+|one|two|three)) \+(\d+)\/\+(\d+) counters? on target creature$/);
  if (m) {
    const count = m[1] ? num(m[1]) : 1;
    return { kind: 'counter', attack: Number(m[2]), defence: Number(m[3]), ...(count > 1 ? { count } : {}) };
  }
  m = t.match(new RegExp(`^target creature gains ${KEYWORD} today$`));
  if (m) return { kind: 'grant', keyword: m[1] as SiegeKeyword };
  m = t.match(new RegExp(`^target creature with a \\+1/\\+1 counter gains ${KEYWORD} today$`));
  if (m) return { kind: 'grant', keyword: m[1] as SiegeKeyword, countered: true };
  m = t.match(/^your castle gains (\d+) defence$/);
  if (m) return { kind: 'wall', defence: Number(m[1]) };
  m = t.match(/^your castle takes (\d+) less damage today$/);
  if (m) return { kind: 'castleWard', amount: Number(m[1]) };
  m = t.match(/^your castle takes at most (\d+) damage today$/);
  if (m) return { kind: 'castleCap', amount: Number(m[1]) };
  m = t.match(/^deal (\d+) damage to the enemy castle$/);
  if (m) return { kind: 'ram', damage: Number(m[1]) };
  m = t.match(/^deal (\d+) damage to the castle$/);
  if (m) return { kind: 'ram', damage: Number(m[1]), whoever: true };
  m = t.match(new RegExp(`^your ${WHO} gets? \\+(\\d+)\\/\\+(\\d+) today$`));
  if (m) return { kind: 'buff', attack: Number(m[2]), defence: Number(m[3]), subTypes: subTypesOf(m[1]!) };
  m = t.match(new RegExp(`^your ${WHO} gains? ${KEYWORD} today$`));
  if (m) return { kind: 'keyword', keyword: m[2] as SiegeKeyword, subTypes: subTypesOf(m[1]!) };
  m = t.match(new RegExp(`^put ${NUM} (\\d+)\\/(\\d+) ([a-z][a-z ]*?) tokens? onto your board$`));
  if (m) {
    return {
      kind: 'token',
      count: num(m[1]!),
      attack: Number(m[2]),
      defence: Number(m[3]),
      label: m[4]!.replace(/\b\w/g, (ch) => ch.toUpperCase()),
    };
  }
  m = t.match(new RegExp(`^gain ${NUM} (${Object.keys(FACTION_NAMES).join('|')}) mana today$`));
  if (m) return { kind: 'mana', faction: FACTION_NAMES[m[2]!]!, amount: num(m[1]!) };
  m = t.match(new RegExp(`^gain ${NUM} mana of the battlefield's faction today$`));
  if (m) return { kind: 'mana', faction: SIEGE_BATTLEFIELD, amount: num(m[1]!) };
  m = t.match(new RegExp(`^gain ${NUM} mana of every faction today$`));
  if (m) return { kind: 'mana', faction: SIEGE_EVERY_FACTION, amount: num(m[1]!) };
  m = t.match(new RegExp(`^gain ${NUM} relic mana today$`));
  if (m) return { kind: 'relic mana', amount: num(m[1]!) };
  m = t.match(new RegExp(`^your city gives ${NUM} more mana each day$`));
  if (m) return { kind: 'income', amount: num(m[1]!) };
  m = t.match(/^attackers (without flying )?get -(\d+)\/-(\d+) today$/);
  if (m) return { kind: 'aura', attack: Number(m[2]), defence: Number(m[3]), exceptFlying: !!m[1] };
  if (/^return target creature to its owner['’]s hand$/.test(t)) return { kind: 'bounce' };
  if (t === 'creatures deal no damage to your castle today') return { kind: 'peace' };
  m = t.match(/^non-([a-z]+) creatures deal no damage to your castle today$/);
  if (m) return { kind: 'peace', except: m[1]!.replace(/^./, (ch) => ch.toUpperCase()) };
  m = t.match(/^creatures with attack (\d+) or less deal no damage to your castle today$/);
  if (m) return { kind: 'palisade', maxAttack: Number(m[1]) };
  if (t === 'destroy all creatures') return { kind: 'wipe' };
  // a HATE spell — the wipe that reads the creature's faction
  m = t.match(new RegExp(`^destroy all (${Object.keys(FACTION_NAMES).join('|')}) creatures$`));
  if (m) return { kind: 'wipe', faction: FACTION_NAMES[m[1]!]! };
  m = t.match(/^deal (\d+) damage to every creature$/);
  if (m) return { kind: 'blast', amount: Number(m[1]) };
  if (t === 'put a token copy of target creature onto your board') return { kind: 'copy' };
  if (t === 'put a token copy of me onto your board') return { kind: 'copy', me: true };
  if (t === 'i die') return { kind: 'perish' };
  m = t.match(new RegExp(`^i gain ${KEYWORD} today$`));
  if (m) return { kind: 'gain', keyword: m[1] as SiegeKeyword };
  m = t.match(/^deal (\d+) damage to any target$/);
  if (m) return { kind: 'damage', amount: Number(m[1]), any: true };
  m = t.match(/^put a \+(\d+)\/\+(\d+) counter on me$/);
  if (m) return { kind: 'grow', attack: Number(m[1]), defence: Number(m[2]) };
  if (/^the attacker['’]s weakest creature dies$/.test(t)) return { kind: 'edict' };
  if (t === 'shield target creature') return { kind: 'shield' };
  if (t === 'destroy every enemy enchantment on target creature') return { kind: 'break' };
  if (t === 'target creature gets double attack today. it dies at dusk') return { kind: 'frenzy' };
  m = t.match(/^neutralise a (creature|noncreature|relic|card) with cost (\d+) or less$/);
  if (m) return { kind: 'neutralise', what: m[1] as SiegeNeutralised, maxCost: Number(m[2]) };
  if (t === 'at the next dawn, gain mana of the neutralised spell\'s faction equal to its cost') return { kind: 'drainTomorrow' };
  if (t === 'flicker the next creature your opponent casts') return { kind: 'flicker' };
  m = t.match(new RegExp(`^draw ${NUM} random cards? from your faction['’]?s? pool$`));
  if (m) return { kind: 'fetch', count: num(m[1]!) };
  m = t.match(new RegExp(`^discard your hand and draw ${NUM} fresh cards from your faction['’]?s? pool$`));
  if (m) return { kind: 'exchange', count: num(m[1]!) };
  if (t === 'your host hits the castle now') return { kind: 'charge' };
  m = t.match(/^your opponent['’]s spells cost (\d+) more today$/);
  if (m) return { kind: 'toll', amount: Number(m[1]) };
  if (t === 'the enemy castle\'s bonus is disabled today') return { kind: 'suppress' };
  if (t === 'the enemy castle\'s bonus is disabled for good') return { kind: 'suppress', forGood: true };
  if (/^the enemy city catches fire(?: —)? 50% chance of inflicting the burning condition$/.test(t)) return { kind: 'burn' };
  if (/^cleanse (?:your|the) (?:city|castle)$/.test(t)) return { kind: 'cleanse' };
  m = t.match(/^your creatures with a \+1\/\+1 counter get \+(\d+)\/\+(\d+) today$/);
  if (m) return { kind: 'buff', attack: Number(m[1]), defence: Number(m[2]), subTypes: null, countered: true };
  m = t.match(/^creatures you cast arrive with a \+(\d+)\/\+\1 counter$/);
  if (m) return { kind: 'blessing', amount: Number(m[1]) };
  m = t.match(/^each dusk your castle gains (\d+) defence$/);
  if (m) return { kind: 'rebuildEachDusk', amount: Number(m[1]) };
  m = t.match(/^each creature attacking your castle deals (\d+) less damage$/);
  if (m) return { kind: 'weakenAttackers', amount: Number(m[1]) };
  m = t.match(/^your host gets \+(\d+)\/\+\1$/);
  if (m) return { kind: 'hostBuff', amount: Number(m[1]) };
  m = t.match(/^your relics cost (\d+) less$/);
  if (m) return { kind: 'forge', amount: Number(m[1]) };
  m = t.match(new RegExp(`^your ${WHO} cost (\\d+) less$`));
  if (m) return { kind: 'cost less', subTypes: subTypesOf(m[1]!), amount: Number(m[2]) };
  if (t === 'your relics can be used again today') return { kind: 'rewind' };
  if (t === 'cast the last spell you cast this week again, for free') return { kind: 'repeat' };
  if (t === 'target creature hits the castle now') return { kind: 'strike' };
  if (t === 'return target creature to your hand') return { kind: 'withdraw' };
  if (t === 'return target fallen creature to your hand') return { kind: 'raise' };
  if (t === 'return target fallen creature to the board') return { kind: 'revive' };
  return null;
}

/** One lasting clause, its subject taken off ("gets +2/+2", "has flying",
 *  "cannot attack") → the effect, or null. */
function parseLasting(t: string): SiegeLastingEffect | null {
  let m = t.match(/^gets \+(\d+)\/\+(\d+)$/);
  if (m) return { kind: 'attach', attack: Number(m[1]), defence: Number(m[2]) };
  m = t.match(new RegExp(`^has ${KEYWORD}$`));
  if (m) return { kind: 'attach keyword', keyword: m[1] as SiegeKeyword };
  m = t.match(/^has sacrifice another creature: (.+)$/);
  if (m) {
    const inner = parseEffect(m[1]!);
    return inner ? { kind: 'attach ability', effect: inner } : null;
  }
  m = t.match(/^gets -(\d+)\/-(\d+)$/);
  if (m) return { kind: 'curse', attack: Number(m[1]), defence: Number(m[2]) };
  if (t === 'cannot attack') return { kind: 'bind' };
  return null;
}

/** Why a parsed effect is not allowed on any card (null = it is). */
function effectIssue(effect: SiegeEffect): string | null {
  if (effect.kind === 'attach ability') {
    // the bearer's outlet obeys the creature-outlet rules — the same list
    // a creature's "Sacrifice another creature:" line passes
    const inner = effect.effect;
    if (inner.kind === 'attach ability') return 'an outlet does not carry an outlet';
    if (siegeEffectTarget(inner) === 'any') return 'damage to any target is a spell\'s line';
    if (siegeEffectTarget(inner) === 'foe') return 'a creature\'s ability cannot target an enemy creature — only the attacker has creatures';
    if (inner.kind === 'neutralise' || inner.kind === 'flicker') return 'a counterspell or a flicker is cast — a spell line only';
    if (isSpellOnly(inner)) return SPELL_ONLY;
    if (ofMe(inner)) return ME_ONLY;
    if (inner.kind === 'forge') return FORGE_ONLY;
    if (inner.kind === 'rebuildEachDusk') return REBUILD_LASTS;
    if (inner.kind === 'hostBuff') return HOSTBUFF_LASTS;
    if (inner.kind === 'weakenAttackers') return WEAKEN_LASTS;
    if (inner.kind === 'blessing') return BLESSING_ONLY;
    if (inner.kind === 'rewind') return REWIND_ONCE;
    if (inner.kind === 'repeat') return REPEAT_ONLY;
    return null;
  }
  if (effect.kind !== 'grant' && effect.kind !== 'keyword' && effect.kind !== 'attach keyword') return null;
  // a creature that has GROWN may be given what a creature may gain by itself
  if (effect.kind === 'grant' && effect.countered && GAINABLE.includes(effect.keyword)) return null;
  if (PRINTED_KEYWORDS.includes(effect.keyword)) return `${effect.keyword} is printed on a creature — it cannot be granted`;
  if (ARRIVAL_KEYWORDS.includes(effect.keyword)) return `${effect.keyword} is for the day a creature arrives — it cannot be granted`;
  return null;
}

/** The exchange, the charge and the flicker are a SPELL's — never a
 *  creature's trigger or a relic's ability (no second dusk every day,
 *  no hand that refills itself, no trigger printed on a body). A FETCH
 *  may sit anywhere: a card a day from the pool is a fine relic's use. */
const isSpellOnly = (effect: SiegeEffect): boolean =>
  effect.kind === 'exchange' || effect.kind === 'charge' || effect.kind === 'flicker';
const SPELL_ONLY = 'the exchange, the charge and the flicker are cast — a spell line only';
/** A RELIC may hold a fetch (a card a day is its whole use) and — by
 *  `Sacrifice:` alone — the charge: one extra hit, never one every day. */
const CHARGE_ONCE = 'a relic charges once — the charge is a "Sacrifice:" line, never a "Use:"';
/** A FORGE lasts — it is a Legendary Effect's line, never a creature's or
 *  a relic's. */
const FORGE_ONLY = 'cheaper relics last — a Legendary Effect\'s line only';
/** … and so does a wall that mends itself, each dusk, for a week. */
const REBUILD_LASTS = 'a wall that mends lasts — a Legendary Effect\'s line only';
/** … and so does a host buff (Saffron's conscription decree). */
const HOSTBUFF_LASTS = 'a host buff lasts — a Legendary Effect\'s line only';
const WEAKEN_LASTS = 'a weakening of the attackers lasts — a Legendary Effect\'s line only';
/** … and so does a BLESSING. */
const BLESSING_ONLY = 'a blessing lasts — a Legendary Effect\'s line only';
/** A REWIND is one more use, once: a spell's line or a relic's
 *  `Sacrifice:` — never a `Use:` (two uses every day) or a creature's. */
const REWIND_ONCE = 'a rewind is one more use, once — a spell line or a relic\'s "Sacrifice:" only';

/** "… me" is the creature that prints the line — as it arrives or hits; a
 *  dead one (Fallen) leaves no body to copy or to grow. */
const ofMe = (effect: SiegeEffect): boolean => effect.kind === 'grow' || effect.kind === 'perish' || effect.kind === 'gain' || (effect.kind === 'copy' && !!effect.me);
const ME_ONLY = '"me" is the creature that prints the line — an Arrival, a Wounded or a Breach line only';
/** What a creature may gain for the day by its own line — or be given once
 *  it has grown. */
const GAINABLE: SiegeKeyword[] = ['dual attack', 'focussed strike', 'overrun', 'flying', 'ranged', 'deadly'];

const REPEAT_ONLY = 'the repeat is a creature\'s ability — a "Once:", "Use:" or "Sacrifice:" line only';

/** One line for ladders, pills and the play-by-play. */
export function siegeEffectSummary(effect: SiegeEffect): string {
  const plural = (s: string) => {
    const cap = s.charAt(0).toUpperCase() + s.slice(1);
    return /dead$/.test(s) ? cap : `${cap}s`;
  };
  const who = (subTypes: string[] | null) => (subTypes ? `your ${subTypes.map(plural).join(' & ')}` : 'your host');
  switch (effect.kind) {
    case 'damage':
      return `${effect.amount} damage to ${effect.any ? 'any target' : effect.mine ? 'a creature of yours' : 'a creature'}`;
    case 'gain':
      return `it gains ${effect.keyword} today`;
    case 'weaken':
      return `a creature gets −${effect.attack}/−${effect.defence} today`;
    case 'destroy':
      return effect.ifOppRelic
        ? 'destroy a creature while they hold a relic'
        : effect.countered
        ? 'destroy a creature with a +1/+1 counter'
        : effect.maxAttack != null
        ? `destroy a creature with attack ${effect.maxAttack} or less`
        : effect.maxDefence != null
          ? `destroy a creature with defence ${effect.maxDefence} or less`
          : 'destroy a creature';
    case 'freeze':
      return effect.maxAttack != null ? `freeze a creature with attack ${effect.maxAttack} or less` : 'freeze a creature';
    case 'dampen':
      return 'a creature has no keywords today';
    case 'pump':
      return `a creature gets +${effect.attack}/+${effect.defence} today`;
    case 'counter':
      return `${effect.count ? `${effect.count}× ` : ''}+${effect.attack}/+${effect.defence} counter${effect.count && effect.count > 1 ? 's' : ''}`;
    case 'grant':
      return `a creature${effect.countered ? ' with a +1/+1 counter' : ''} gains ${effect.keyword} today`;
    case 'wall':
      return `castle wall +${effect.defence}`;
    case 'castleWard':
      return `the castle takes −${effect.amount} damage today`;
    case 'castleCap':
      return `the castle takes at most ${effect.amount} damage today`;
    case 'ram':
      return effect.whoever ? `${effect.damage} damage to the castle` : `${effect.damage} damage to the enemy castle`;
    case 'burn':
      return '50% chance to inflict the burning condition';
    case 'cleanse':
      return 'every status on the city is removed';
    case 'buff':
      return `${effect.countered ? 'your creatures with a +1/+1 counter' : who(effect.subTypes)} +${effect.attack}/+${effect.defence} today`;
    case 'keyword':
      return `${who(effect.subTypes)} ${effect.subTypes ? 'gain' : 'gains'} ${effect.keyword} today`;
    case 'token':
      return `${effect.count > 1 ? `${effect.count}× ` : ''}${effect.attack}/${effect.defence} ${effect.label} token`;
    case 'mana':
      return effect.faction === SIEGE_BATTLEFIELD
        ? `+${effect.amount} mana of the battlefield's faction today`
        : effect.faction === SIEGE_EVERY_FACTION
          ? `+${effect.amount} mana of every faction today`
          : `+${effect.amount} ${SIEGE_FACTION_LABEL[effect.faction] ?? effect.faction} mana today`;
    case 'relic mana':
      return `+${effect.amount} relic mana today`;
    case 'income':
      return `your city gives +${effect.amount} mana each day`;
    case 'rebuildEachDusk':
      return `the castle gains +${effect.amount} defence at each dusk`;
    case 'weakenAttackers':
      return `each attacker deals −${effect.amount} at the castle`;
    case 'sacrificeCost':
      return 'buries another creature of mine';
    case 'sacrificeArtifact':
      return 'buries my costliest other artifact — the castle takes its worth';
    case 'hostBuff':
      return `your host stands +${effect.amount}/+${effect.amount} bigger`;
    case 'aura':
      return `attackers${effect.exceptFlying ? ' without flying' : ''} −${effect.attack}/−${effect.defence}`;
    case 'bounce':
      return 'return a creature to its owner’s hand';
    case 'peace':
      return `peace — ${effect.except ? `non-${effect.except} ` : ''}creatures deal no damage to the castle today`;
    case 'palisade':
      return `the palisade — creatures with attack ${effect.maxAttack} or less deal no damage today`;
    case 'wipe':
      return `every ${effect.faction ? `${SIEGE_FACTION_LABEL[effect.faction] ?? effect.faction} ` : ''}creature that stood there yesterday dies`;
    case 'blast':
      return `${effect.amount} damage to every creature that stood there yesterday`;
    case 'edict':
      return 'the attacker’s weakest creature dies';
    case 'copy':
      return effect.me ? 'a token copy of itself' : 'a token copy of a creature';
    case 'perish':
      return 'it dies';
    case 'grow':
      return `+${effect.attack}/+${effect.defence} counter on itself`;
    case 'shield':
      return 'shield a creature — the next kill or freeze does nothing';
    case 'break':
      return 'every enemy enchantment on a creature is destroyed';
    case 'frenzy':
      return 'a creature attacks for double today and dies at dusk';
    case 'neutralise':
      return `neutralise the next ${SIEGE_TRAP_TARGETS[effect.what]} the opponent casts at cost ${effect.maxCost} or less`;
    case 'drainTomorrow':
      return 'the drain — the refused spell\'s cost is owed back at the next dawn';
    case 'flicker':
      return 'flicker the next creature the opponent casts — it returns at the next dawn';
    case 'fetch':
      return effect.count === 1 ? 'a random card of your faction is drawn' : `${effect.count} random cards of your faction are drawn`;
    case 'exchange':
      return `the hand is discarded — ${effect.count} fresh cards of your faction are drawn`;
    case 'charge':
      return 'your host hits the castle now';
    case 'toll':
      return `the opponent's spells cost ${effect.amount} more today`;
    case 'suppress':
      return effect.forGood ? 'the enemy castle\'s bonus is disabled, for good' : 'the enemy castle\'s bonus is disabled today';
    case 'forge':
      return `your relics cost ${effect.amount} less`;
    case 'cost less':
      return `${who(effect.subTypes)} cost ${effect.amount} less`;
    case 'blessing':
      return `creatures you cast arrive with a +${effect.amount}/+${effect.amount} counter`;
    case 'rewind':
      return 'your relics can be used again today';
    case 'repeat':
      return 'the last spell you cast is cast again, for free';
    case 'strike':
      return 'a creature hits the castle now';
    case 'withdraw':
      return 'a creature of yours returns to your hand';
    case 'raise':
      return 'a fallen creature of yours returns to your hand';
    case 'revive':
      return 'a fallen creature of yours stands on the board again';
    case 'attach':
      return `attached: +${effect.attack}/+${effect.defence}`;
    case 'attach keyword':
      return `attached: ${effect.keyword}`;
    case 'attach ability':
      return `attached: its bearer may ${effect.effect.kind === 'sacrificeArtifact' ? 'bury an artifact' : 'sacrifice another creature'} for the effect`;
    case 'curse':
      return `cursed: −${effect.attack}/−${effect.defence} for good`;
    case 'bind':
      return 'cursed: it cannot attack';
  }
}

// ── the script ────────────────────────────────────────────────────────────────

/** A card's rules text, read. */
export interface SiegeScript {
  keywords: SiegeKeyword[];
  /** Effects that resolve when the creature joins the board. */
  arrival: SiegeEffect[];
  /** Effects that resolve when the creature dies (`Fallen:`). */
  fallen: SiegeEffect[];
  /** Effects that resolve when the creature is dealt damage and lives
   *  (`Wounded:`). */
  wounded: SiegeEffect[];
  /** Effects that resolve each dusk the creature hits the castle (`Breach:`). */
  breach: SiegeEffect[];
  /** A creature's ABILITY — its ONE line, used from the board; `head`
   *  says how often: `once` (one time), `use` (once a day — the creature
   *  does not attack that day), `sacrifice` (it dies for it). */
  ability: SiegeEffect[];
  head: SiegeAbilityHead | null;
  /** A PACT — the creature's second colour: one mana of its cost must be
   *  this faction's, beside the one of its own (`siegePay`). */
  pact: Faction | null;
  /** A spell's effects, in printed order — an ENCHANTMENT's are lasting
   *  ones (`isSiegeLasting`): the card stays on its target. */
  effects: SiegeEffect[];
  /** A spell's DRAWBACK — the one battle day it can be cast on (0 =
   *  Wednesday … 4 = Sunday); null: any day. */
  castDay: number | null;
  /** MULTICAST (Laurel wave five) — the card's targeted lines pick one
   *  more target for each noncreature spell WE cast before this one
   *  today; picks beyond the list are unused. */
  multicast?: true;
  /** A DRAWBACK — the one battle day the card cannot be cast on (a
   *  creature's, or a spell's); null: none. */
  notDay: number | null;
  /** An EQUIPMENT's boons (`Equip:`) — what its bearer gets. */
  equip: SiegeLastingEffect[];
  /** A relic's ONE ability — what resolves when it is used on the board. */
  use: SiegeEffect[];
  /** A city's bonus for its defender (none, or one). */
  city: SiegeCityBonus[];
  /** The relic leaves the board when used (`Sacrifice:`), else it is
   *  usable once a day (`Use:`). */
  sacrifice: boolean;
  /** Every line the vocabulary does not cover, with the reason. Empty for
   *  a card of our own set. */
  issues: string[];
}

/** The battle days, in order — what a day-bound spell names. */
export const SIEGE_DAYS = ['Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

/** Why `card` cannot be cast on battle day `day` — "Cast only on Saturday."
 *  on any other; null: the day is not in its way. */
export function siegeDayRefusal(card: { types: string[]; ruleText: string }, day: number): string | null {
  const { castDay, notDay } = siegeScriptOf(card);
  if (notDay === day) return `not on ${SIEGE_DAYS[day]}`;
  return castDay == null || castDay === day ? null : `only on ${SIEGE_DAYS[castDay]}`;
}

const cache = new Map<string, SiegeScript>();

/** The sub-type of a LEGENDARY EFFECT — a spell whose effect stays in
 *  force for its caster. A player has ONE at a time: a new one replaces it. */
export const SIEGE_LEGENDARY = 'Legendary Effect';
/** Its reminder, as a card face prints it. */
export const SIEGE_LEGENDARY_RULE = 'It stays in force for the week. You have one at a time: a new one replaces it.';

/** Is this card a Legendary Effect? */
export function isSiegeLegendary(card: { types: string[]; subTypes: string[] }): boolean {
  return card.subTypes.includes(SIEGE_LEGENDARY) && !card.types.includes('Creature') && !card.types.includes('City') && !card.types.includes('Relic');
}

/** The lasting effects a Legendary Effect may carry: the ramp, the forge
 *  (cheaper relics), the blessing (counters on what I cast), the wall
 *  that mends (card-script.md 0.64 — the Decrees) — and the TRAP
 *  (card-script.md 0.81), beside which a DRAIN rider, a one-line mana
 *  burst, a wall rider and a TRIBE COST CUT are allowed. A trap itself is
 *  NO Legendary Effect: it is its own duration, and no trap card is one
 *  (card-script.md 0.90 — the decoupling). */
export const isSiegeLegendaryEffect = (effect: SiegeEffect): boolean => effect.kind === 'income' || effect.kind === 'forge' || effect.kind === 'blessing' || effect.kind === 'rebuildEachDusk' || effect.kind === 'hostBuff' || effect.kind === 'weakenAttackers' || effect.kind === 'neutralise' || effect.kind === 'cost less';

/** What is wrong with a card as a Legendary Effect, or as a spell that is
 *  none: a lasting ramp on a spell IS a Legendary Effect, and a Legendary
 *  Effect carries nothing else — but for a DRAIN rider or a mana burst
 *  beside its TRAP. Null — fine. */
export function siegeLegendaryIssue(card: { types: string[]; subTypes: string[]; ruleText: string }): string | null {
  if (card.types.includes('Creature') || card.types.includes('City') || card.types.includes('Relic')) {
    return card.subTypes.includes(SIEGE_LEGENDARY) ? 'only a spell is a Legendary Effect' : null;
  }
  const { effects } = siegeScriptOf(card);
  const trap = effects.some((e) => e.kind === 'neutralise');
  const rider = (e: SiegeEffect): boolean =>
    e.kind === 'drainTomorrow' || e.kind === 'mana' || e.kind === 'wall' || e.kind === 'cost less';
  const ok = effects.every((e) => isSiegeLegendaryEffect(e) || (trap && rider(e)) || e.kind === 'peace');
  if (isSiegeLegendary(card)) {
    return effects.length > 0 && ok ? null : 'a Legendary Effect carries only lasting effects ("Your city gives N more mana each day.", "Each dusk your castle gains N defence.", "Your relics cost N less.", "Creatures you cast arrive with a +N/+N counter.", "Neutralise 2 noncreature.")';
  }
  // a TRAP is its own duration (card-script.md 0.90): a plain spell may
  // carry one, with its riders — only a lasting effect of the slot's own
  // (a forge, a ramp, a blessing, …) forces the Legendary Effect on. A
  // LEGENDARY Effect may carry, beside its lasting lines, a ONE-DAY PEACE
  // — the decree's first day is quiet (card-script.md 0.91, the Empty
  // Throne); a plain spell with the same mix is still one of the slot's.
  return effects.some((e) => isSiegeLegendaryEffect(e) && e.kind !== 'neutralise' && !(trap && rider(e)))
    ? 'a spell whose effect lasts is a Legendary Effect'
    : null;
}

/** A PACT's reminder, as a card face prints it. */
export const siegePactRule = (pact: Faction): string => `One mana of my cost must be ${SIEGE_FACTION_LABEL[pact] ?? pact} mana.`;

/** What is wrong with a card's pact — null when it has none, or a sound
 *  one: another faction than its own, on a cost that holds both colours. */
export function siegePactIssue(card: { types: string[]; factions: Faction[]; cost: number; ruleText: string }): string | null {
  const { pact } = siegeScriptOf(card);
  if (!pact) return null;
  if (card.factions.includes(pact)) return 'a pact names ANOTHER faction than the card\'s own';
  if (card.cost < 2) return 'a pact card costs at least 2 — one mana of each colour';
  return null;
}

/** Read a card's rules text. `types` picks the line forms that are legal. */
export function siegeScriptOf(card: { types: string[]; ruleText: string }): SiegeScript {
  const isCity = card.types.includes('City');
  const isCreature = card.types.includes('Creature');
  const isRelic = !isCity && !isCreature && card.types.includes('Relic');
  const isEnchantment = !isCity && !isCreature && !isRelic && card.types.includes('Enchantment');
  const key = `${isCity ? 'city' : isCreature ? 'creature' : isRelic ? 'relic' : isEnchantment ? 'enchantment' : 'spell'}\u0000${card.ruleText}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const script: SiegeScript = { keywords: [], arrival: [], fallen: [], wounded: [], breach: [], ability: [], head: null, pact: null, effects: [], castDay: null, notDay: null, equip: [], use: [], city: [], sacrifice: false, issues: [] };
  let headed = false; // a relic's ability has had its `Use:` / `Sacrifice:` / `Equip:` line
  let equipping = false; // … and it was `Equip:` — the lines that follow are the bearer's
  const lines = card.ruleText
    .replace(/\([^)]*\)/g, '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  for (const line of lines) {
    const bare = line.replace(/\.$/, '').trim();
    const t = bare.toLowerCase();
    const issue = (why: string) => script.issues.push(`${why}: "${line}"`);

    // the DAY a creature or a spell cannot be cast on — a drawback, no effect
    const never = t.match(/^cannot be cast on ([a-z]+)$/);
    if (never && !isCity && !isRelic && !isEnchantment) {
      const off = SIEGE_DAYS.findIndex((d) => d.toLowerCase() === never[1]);
      if (off < 0) issue('a battle day is Wednesday to Sunday');
      else if (script.notDay != null || script.castDay != null) issue('a card names one day');
      else script.notDay = off;
      continue;
    }

    if (isCity) {
      // ONE line: what the city gives its defender — plus, since 0.96, the
      // FIREPROOF trait ("This city can't burn."), which is not the bonus
      // but an immunity: it may sit beside the one line, never beside itself
      const bonus = parseCityBonus(t);
      if (!bonus) issue('not a city bonus');
      else if (bonus.kind === 'fireproof') {
        if (script.city.some((b) => b.kind === 'fireproof')) issue('a city has one bonus');
        else script.city.push(bonus);
      } else if (script.city.some((b) => b.kind !== 'fireproof')) issue('a city has one bonus');
      else script.city.push(bonus);
      continue;
    }

    if (isCreature) {
      // a trigger line: when it arrives, when it dies, when it hits the castle
      // an ABILITY line: used from the board — it may aim at one of my
      // own creatures (there is no enemy creature to aim at)
      const able = t.match(/^(once|use|sacrifice): (.+)$/);
      const outlet = t.match(/^sacrifice another creature: (.+)$/);
      if (able || outlet) {
        const effect = parseEffect((outlet ? outlet[1] : able![2])!);
        if (!effect) issue('unknown effect');
        else if (effectIssue(effect)) issue(effectIssue(effect)!);
        else if (outlet && siegeEffectTarget(effect) !== 'none') issue('the sacrifice aims alone — the payoff does not target');
        else if (!outlet && siegeEffectTarget(effect) === 'any') issue('damage to any target is a spell\'s line');
        else if (!outlet && siegeEffectTarget(effect) === 'foe') issue('a creature\'s ability cannot target an enemy creature — only the attacker has creatures');
        else if (effect.kind === 'neutralise' || effect.kind === 'flicker') issue('a counterspell or a flicker is cast — a spell line only');
        else if (isSpellOnly(effect)) issue(SPELL_ONLY);
        else if (ofMe(effect)) issue(ME_ONLY);
        else if (effect.kind === 'forge' || effect.kind === 'rebuildEachDusk' || effect.kind === 'hostBuff' || effect.kind === 'weakenAttackers') issue(effect.kind === 'forge' ? FORGE_ONLY : effect.kind === 'hostBuff' ? HOSTBUFF_LASTS : effect.kind === 'weakenAttackers' ? WEAKEN_LASTS : REBUILD_LASTS);
        else if (effect.kind === 'blessing') issue(BLESSING_ONLY);
        else if (effect.kind === 'rewind') issue(REWIND_ONCE);
        else if (script.head) issue('a creature has one ability');
        else {
          if (outlet) script.ability.push({ kind: 'sacrificeCost' });
          script.ability.push(effect);
          script.head = outlet ? 'use' : (able![1] as SiegeAbilityHead);
        }
        continue;
      }
      // a PACT line: the second colour of the cost
      const pact = t.match(/^pact: (.+)$/);
      if (pact) {
        const faction = FACTION_NAMES[pact[1]!];
        if (!faction) issue('a pact names a faction');
        else if (script.pact) issue('a creature has one pact');
        else script.pact = faction;
        continue;
      }
      const trigger = t.match(/^(arrival|fallen|wounded|breach): (.+)$/);
      if (trigger) {
        const when = trigger[1] as 'arrival' | 'fallen' | 'wounded' | 'breach';
        const effect = parseEffect(trigger[2]!);
        if (!effect) issue('unknown effect');
        else if (effectIssue(effect)) issue(effectIssue(effect)!);
        else if (siegeEffectTarget(effect) !== 'none') issue(when === 'arrival' ? 'an arrival cannot target' : `a ${when} line cannot target`);
        else if (effect.kind === 'neutralise' && when !== 'arrival') issue('a counterspell is cast — a spell line or an Arrival');
        else if (isSpellOnly(effect)) issue(SPELL_ONLY);
        else if (effect.kind === 'forge' || effect.kind === 'rebuildEachDusk' || effect.kind === 'hostBuff' || effect.kind === 'weakenAttackers') issue(effect.kind === 'forge' ? FORGE_ONLY : effect.kind === 'hostBuff' ? HOSTBUFF_LASTS : effect.kind === 'weakenAttackers' ? WEAKEN_LASTS : REBUILD_LASTS);
        else if (effect.kind === 'blessing') issue(BLESSING_ONLY);
        else if (effect.kind === 'rewind') issue(REWIND_ONCE);
        else if (effect.kind === 'repeat') issue(REPEAT_ONLY);
        else if (ofMe(effect) && when === 'fallen') issue(ME_ONLY);
        else if (effect.kind === 'gain' && !GAINABLE.includes(effect.keyword)) issue(`${effect.keyword} cannot be gained for a day`);
        else if (effect.kind === 'perish' && when !== 'breach') issue('"I die" is a Breach line — after one battle');
        else script[when].push(effect);
        continue;
      }
      const words = t.split(/\s*,\s*/);
      if (words.every((w) => (SIEGE_KEYWORDS as string[]).includes(w))) {
        for (const w of words) if (!script.keywords.includes(w as SiegeKeyword)) script.keywords.push(w as SiegeKeyword);
        if (script.keywords.includes('dual attack') && script.keywords.includes('fatigue')) {
          issue('fatigue holds the one hit a dual attack doubles');
        }
        continue;
      }
      issue('not a keyword line, an Arrival / Fallen / Breach line, an ability (Once / Use / Sacrifice) or a Pact');
      continue;
    }

    if (isRelic) {
      // ONE ability: a `Use:`, `Sacrifice:`, `Sacrifice another creature:`
      // or `Equip:` line, then plain lines
      const outlet = t.match(/^sacrifice another creature: (.+)$/);
      const bury = t === 'sacrifice an artifact: deal damage to the enemy castle equal to its mana value';
      const head = t.match(/^(use|sacrifice|equip): (.+)$/);
      if ((head || outlet || bury) && headed) {
        issue('a relic has one ability');
        continue;
      }
      if (!head && !outlet && !bury && !headed) {
        issue('a relic stays on the board — its ability starts with "Use:", "Sacrifice:", "Sacrifice another creature:" or "Equip:"');
        continue;
      }
      if (bury) {
        headed = true;
        script.use.push({ kind: 'sacrificeArtifact' });
        continue;
      }
      if (outlet) {
        headed = true;
        const effect = parseEffect(outlet[1]!);
        if (!effect) issue('unknown effect');
        else if (effectIssue(effect)) issue(effectIssue(effect)!);
        else if (siegeEffectTarget(effect) !== 'none') issue('the sacrifice aims alone — the payoff does not target');
        else if (ofMe(effect)) issue(ME_ONLY);
        else if (effect.kind === 'neutralise' || effect.kind === 'flicker') issue('a counterspell or a flicker is cast — a spell line only');
        else if (effect.kind === 'exchange') issue(SPELL_ONLY);
        else if (effect.kind === 'charge') issue(CHARGE_ONCE);
        else if (effect.kind === 'forge' || effect.kind === 'rebuildEachDusk' || effect.kind === 'hostBuff' || effect.kind === 'weakenAttackers') issue(effect.kind === 'forge' ? FORGE_ONLY : effect.kind === 'hostBuff' ? HOSTBUFF_LASTS : effect.kind === 'weakenAttackers' ? WEAKEN_LASTS : REBUILD_LASTS);
        else if (effect.kind === 'blessing') issue(BLESSING_ONLY);
        else if (effect.kind === 'rewind') issue(REWIND_ONCE);
        else if (effect.kind === 'repeat') issue(REPEAT_ONLY);
        else {
          script.use.push({ kind: 'sacrificeCost' });
          script.use.push(effect);
        }
        continue;
      }
      if (head) {
        headed = true;
        script.sacrifice = head[1] === 'sacrifice';
        equipping = head[1] === 'equip';
      }
      if (equipping) {
        // EQUIPMENT — every line is a boon for its bearer
        const clause = (head ? head[2]! : t).match(/^bearer (.+)$/);
        const boon = clause ? parseLasting(clause[1]!) : null;
        if (!boon) issue('an equipment line reads "Bearer gets +X/+Y" or "Bearer has <keyword>"');
        else if (effectIssue(boon)) issue(effectIssue(boon)!);
        else if (siegeEffectTarget(boon) !== 'own') issue('an equipment is carried by my own creature — a curse is an enchantment');
        else script.equip.push(boon);
        continue;
      }
      const effect = parseEffect(head ? head[2]! : t);
      if (!effect) issue('unknown effect');
      else if (effectIssue(effect)) issue(effectIssue(effect)!);
      else if (siegeEffectTarget(effect) !== 'none' && effect.kind !== 'grant') issue('a relic cannot target — but to give one of my creatures a keyword');
      else if (ofMe(effect)) issue(ME_ONLY);
      else if (effect.kind === 'neutralise' || effect.kind === 'flicker') issue('a counterspell or a flicker is cast — a spell line only');
      else if (effect.kind === 'exchange') issue(SPELL_ONLY);
      else if (effect.kind === 'charge' && !script.sacrifice) issue(CHARGE_ONCE);
      else if (effect.kind === 'forge' || effect.kind === 'rebuildEachDusk' || effect.kind === 'hostBuff' || effect.kind === 'weakenAttackers') issue(effect.kind === 'forge' ? FORGE_ONLY : effect.kind === 'hostBuff' ? HOSTBUFF_LASTS : effect.kind === 'weakenAttackers' ? WEAKEN_LASTS : REBUILD_LASTS);
      else if (effect.kind === 'blessing') issue(BLESSING_ONLY);
      else if (effect.kind === 'rewind' && !script.sacrifice) issue(REWIND_ONCE);
      else if (effect.kind === 'repeat') issue(REPEAT_ONLY);
      else script.use.push(effect);
      continue;
    }

    if (isEnchantment) {
      // it STAYS on the creature it is cast at: every line is a lasting effect
      const clause = t.match(/^enchanted creature (.+)$/);
      const lasting = clause ? parseLasting(clause[1]!) : null;
      if (!lasting) issue('an enchantment stays on a creature — its lines read "Enchanted creature …"');
      else if (effectIssue(lasting)) issue(effectIssue(lasting)!);
      else script.effects.push(lasting);
      continue;
    }

    // a KEYWORD line — a spell may print UNSTOPPABLE (the one keyword of
    // both suites: its cast cannot be neutralised); every other keyword is
    // a creature's alone
    const spellWords = t.split(/\s*,\s*/);
    if (spellWords.every((w) => (SIEGE_KEYWORDS as string[]).includes(w))) {
      const stranger = spellWords.find((w) => !SIEGE_SPELL_KEYWORDS.includes(w as SiegeKeyword));
      if (stranger) issue(`${stranger} is a creature's keyword — a spell prints unstoppable alone`);
      else for (const w of spellWords) if (!script.keywords.includes(w as SiegeKeyword)) script.keywords.push(w as SiegeKeyword);
      continue;
    }

    // the DAY a spell is bound to — a drawback, no effect
    const bound = t.match(/^cast only on ([a-z]+)$/);
    if (bound) {
      const on = SIEGE_DAYS.findIndex((d) => d.toLowerCase() === bound[1]);
      if (on < 0) issue('a battle day is Wednesday to Sunday');
      else if (script.castDay != null || script.notDay != null) issue('a card names one day');
      else script.castDay = on;
      continue;
    }

    // MULTICAST (Laurel wave five) — a storm: the card's targeted lines
    // pick one more target for each spell we cast before this one today
    if (t === 'multicast — one more target for each spell we cast before this today') {
      if (script.multicast) issue('one multicast line a card');
      else script.multicast = true;
      continue;
    }

    // an IT line — it stays on the creature the targeted line before it
    // picked ("Target creature gets +2/+0 today. / It gains flying today."):
    // ONE creature for both lines, where a second "Target creature" line
    // asks for its own pick
    const it = t.match(/^(?:it|that creature) (.+)$/);
    const effect = parseEffect(it ? `target creature ${it[1]}` : t);
    if (!effect) {
      issue('unknown effect');
      continue;
    }
    if (ofMe(effect)) {
      issue(ME_ONLY);
      continue;
    }
    if (effectIssue(effect)) {
      issue(effectIssue(effect)!);
      continue;
    }
    if (effect.kind === 'repeat') {
      issue(REPEAT_ONLY);
      continue;
    }
    if (it) {
      const aim = siegeEffectTarget(effect);
      const before = script.effects[script.effects.length - 1];
      if (aim === 'none' || aim === 'any' || aim === 'either') {
        issue('an "It" line aims at the creature the targeted line before it picked');
      } else if (!before || isSiegeLasting(before) || siegeEffectIsIt(before) || siegeEffectTarget(before) === 'none') {
        issue('an "It" line needs a targeted line before it');
      } else {
        (effect as { it?: true }).it = true;
        script.effects.push(effect);
      }
      continue;
    }
    script.effects.push(effect);
  }

  if (!isCity && !isCreature && !isRelic) {
    const targets = new Set(script.effects.map(siegeEffectTarget));
    if (targets.has('foe') && targets.has('own')) {
      script.issues.push(isEnchantment ? 'an enchantment is a boon or a curse — not both' : 'a spell cannot target both sides');
    }
    // MULTICAST rides a targeted line — a card with none refuses the rider.
    // Script 2: the castle counts — a WALL line repeats with the rider.
    if (script.multicast && ![...targets].some((t) => t !== 'none') && !script.effects.some((e) => e.kind === 'wall' || e.kind === 'castleWard')) {
      script.issues.push('multicast needs a targeted line — there is nothing to pick more of');
    }
    // a BREAK points at my creature or an enemy's, by the role that casts it
    if (targets.has('either') && (targets.has('foe') || targets.has('own') || targets.has('fallen'))) {
      script.issues.push('a break aims alone — no other line of the card may target');
    }
    // … and so does damage to any target
    if (targets.has('any') && (targets.has('foe') || targets.has('own') || targets.has('fallen') || targets.has('either'))) {
      script.issues.push('damage to any target aims alone — no other line of the card may target');
    }
    // one target a card: a fallen creature is not a standing one
    if (targets.has('fallen') && (targets.has('foe') || targets.has('own'))) {
      script.issues.push('a spell cannot target a fallen creature and a standing one');
    }
  }
  cache.set(key, script);
  return script;
}

// ── the card face ─────────────────────────────────────────────────────────────

/** One printed ability line: a bold head and, for keywords, its rule. */
export interface SiegeTextLine {
  head: string;
  rule: string;
}

/** A `Wounded:` line's reminder — when it goes off, and what the keyword
 *  it gives does that day. */
const GAINED_RULE: Partial<Record<SiegeKeyword, string>> = {
  'dual attack': 'I deal double damage to the castle that day.',
  'focussed strike': 'My damage to the castle cannot be prevented that day.',
  overrun: 'My attack cannot be reduced that day.',
};
const woundedRule = (line: string): string => {
  const gained = line.match(/^wounded: i gain ([a-z ]+) today\.?$/i)?.[1]?.toLowerCase() as SiegeKeyword | undefined;
  if (!/^wounded:/i.test(line)) return '';
  return `When I am dealt damage and live.${gained && GAINED_RULE[gained] ? ` ${GAINED_RULE[gained]}` : ''}`;
};

/** What a keyword given to a GROWN creature does that day — its print's
 *  rule speaks of the day a creature arrives. */
const GRANTED_RULE: Partial<Record<SiegeKeyword, string>> = {
  'dual attack': 'It deals double damage to the castle that day.',
  'focussed strike': 'Its damage to the castle cannot be prevented that day.',
};
const grantedRule = (line: string): string => {
  const keyword = line.match(/with a \+1\/\+1 counter gains ([a-z ]+) today\.?$/i)?.[1]?.toLowerCase() as SiegeKeyword | undefined;
  return (keyword && GRANTED_RULE[keyword]) ?? '';
};

/**
 * A card's rules text as it is PRINTED — on the rendered card and in the
 * card popover alike: every keyword on its own line with its one-line
 * rule, then the card's other lines as written — where a defender's or
 * shared spell line carries its ANSWER's rule (a "Freeze target
 * creature." prints what freeze does). `extraKeywords` adds what
 * a creature holds beyond its print (granted on the board today).
 */
export function siegeTextLines(card: { types: string[]; subTypes?: string[]; ruleText: string }, extraKeywords: string[] = []): SiegeTextLine[] {
  const script = siegeScriptOf(card);
  const keywords = new Set<string>([...script.keywords, ...extraKeywords]);
  const isCreature = card.types.includes('Creature');
  const isKeywordLine = (line: string): boolean =>
    line
      .replace(/\.$/, '')
      .toLowerCase()
      .split(/\s*,\s*/)
      .every((w) => w in SIEGE_KEYWORD_RULES);
  const isSpellKeywordLine = (line: string): boolean =>
    line
      .replace(/\.$/, '')
      .toLowerCase()
      .split(/\s*,\s*/)
      .every((w) => SIEGE_SPELL_KEYWORDS.includes(w as SiegeKeyword));
  const rest = card.ruleText
    .replace(/\([^)]*\)/g, '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line && !(isCreature && isKeywordLine(line)) && !isSpellKeywordLine(line));
  const isPactLine = (line: string): boolean => isCreature && /^pact:/i.test(line);
  return [
    // a PACT is part of the cost — it is read first, with what it asks
    ...(script.pact ? [{ head: `Pact: ${SIEGE_FACTION_LABEL[script.pact] ?? script.pact}`, rule: siegePactRule(script.pact) }] : []),
    // a Legendary Effect says what it is before what it does
    ...(isSiegeLegendary({ types: card.types, subTypes: card.subTypes ?? [] }) ? [{ head: SIEGE_LEGENDARY, rule: SIEGE_LEGENDARY_RULE }] : []),
    ...[...keywords].map((k) => ({
      head: k.charAt(0).toUpperCase() + k.slice(1),
      rule: SIEGE_KEYWORD_RULES[k as SiegeKeyword] ?? '',
    })),
    ...rest.filter((line) => !isPactLine(line)).map((line) => ({
      head: line,
      rule: (isCreature ? woundedRule(line) : '') || grantedRule(line) || (isCreature ? '' : siegeAnswerReminder(line)),
    })),
  ];
}
