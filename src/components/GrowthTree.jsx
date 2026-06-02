import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react'

// ──────────────────────────────────────────────────────────────
// GrowthTree — Pokémon starter companion scene
// Dynamic environments that rotate daily + time-of-day lighting.
// Tap the pet for random interaction animations.
// ──────────────────────────────────────────────────────────────

const EGG_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/mystery-egg.png'

export const STARTERS = {
  charmander: {
    name: 'Charmander',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 15,  dinoLabel: 'Charmander',       sprite: 'https://projectpokemon.org/images/normal-sprite/charmander.gif' },
      { id: 'stage2', min: 30,  dinoLabel: 'Charmeleon',       sprite: 'https://projectpokemon.org/images/normal-sprite/charmeleon.gif' },
      { id: 'stage3', min: 50,  dinoLabel: 'Charizard',        sprite: 'https://projectpokemon.org/images/normal-sprite/charizard.gif' },
      { id: 'mega',   min: 70,  dinoLabel: 'Mega Charizard X', sprite: 'https://projectpokemon.org/images/normal-sprite/charizard-megax.gif' },
      { id: 'gmax',   min: 90,  dinoLabel: 'G-Max Charizard',  sprite: 'https://projectpokemon.org/images/sprites-models/swsh-normal-sprites/charizard-gigantamax.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/charmander.gif',
  },
  bulbasaur: {
    name: 'Bulbasaur',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 15,  dinoLabel: 'Bulbasaur',        sprite: 'https://projectpokemon.org/images/normal-sprite/bulbasaur.gif' },
      { id: 'stage2', min: 30,  dinoLabel: 'Ivysaur',          sprite: 'https://projectpokemon.org/images/normal-sprite/ivysaur.gif' },
      { id: 'stage3', min: 50,  dinoLabel: 'Venusaur',         sprite: 'https://projectpokemon.org/images/normal-sprite/venusaur.gif' },
      { id: 'mega',   min: 70,  dinoLabel: 'Mega Venusaur',    sprite: 'https://projectpokemon.org/images/normal-sprite/venusaur-mega.gif' },
      { id: 'gmax',   min: 90,  dinoLabel: 'G-Max Venusaur',   sprite: 'https://projectpokemon.org/images/sprites-models/swsh-normal-sprites/venusaur-gigantamax.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/bulbasaur.gif',
  },
  squirtle: {
    name: 'Squirtle',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 15,  dinoLabel: 'Squirtle',         sprite: 'https://projectpokemon.org/images/normal-sprite/squirtle.gif' },
      { id: 'stage2', min: 30,  dinoLabel: 'Wartortle',        sprite: 'https://projectpokemon.org/images/normal-sprite/wartortle.gif' },
      { id: 'stage3', min: 50,  dinoLabel: 'Blastoise',        sprite: 'https://projectpokemon.org/images/normal-sprite/blastoise.gif' },
      { id: 'mega',   min: 70,  dinoLabel: 'Mega Blastoise',   sprite: 'https://projectpokemon.org/images/normal-sprite/blastoise-mega.gif' },
      { id: 'gmax',   min: 90,  dinoLabel: 'G-Max Blastoise',  sprite: 'https://projectpokemon.org/images/sprites-models/swsh-normal-sprites/blastoise-gigantamax.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/squirtle.gif',
  },
  rayquaza: {
    name: 'Rayquaza',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 20,  dinoLabel: 'Caterpie',         sprite: 'https://projectpokemon.org/images/normal-sprite/caterpie.gif' },
      { id: 'stage2', min: 40,  dinoLabel: 'Rayquaza',         sprite: 'https://projectpokemon.org/images/normal-sprite/rayquaza.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Rayquaza',         sprite: 'https://projectpokemon.org/images/normal-sprite/rayquaza.gif' },
      { id: 'mega',   min: 80,  dinoLabel: 'Mega Rayquaza',    sprite: 'https://projectpokemon.org/images/normal-sprite/rayquaza-mega.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/rayquaza.gif',
  },
  gible: {
    name: 'Gible',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 20,  dinoLabel: 'Gible',            sprite: 'https://projectpokemon.org/images/normal-sprite/gible-f.gif' },
      { id: 'stage2', min: 40,  dinoLabel: 'Gabite',           sprite: 'https://projectpokemon.org/images/normal-sprite/gabite-f.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Garchomp',         sprite: 'https://projectpokemon.org/images/normal-sprite/garchomp.gif' },
      { id: 'mega',   min: 80,  dinoLabel: 'Mega Garchomp',    sprite: 'https://projectpokemon.org/images/normal-sprite/garchomp-mega.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/gible-f.gif',
  },
  froakie: {
    name: 'Froakie',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 20,  dinoLabel: 'Froakie',          sprite: 'https://projectpokemon.org/images/normal-sprite/froakie.gif' },
      { id: 'stage2', min: 40,  dinoLabel: 'Frogadier',        sprite: 'https://projectpokemon.org/images/normal-sprite/frogadier.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Greninja',         sprite: 'https://projectpokemon.org/images/normal-sprite/greninja.gif' },
      { id: 'mega',   min: 80,  dinoLabel: 'Ash-Greninja',     sprite: 'https://projectpokemon.org/images/normal-sprite/greninja-active.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/froakie.gif',
  },
  treecko: {
    name: 'Treecko',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',              sprite: EGG_URL },
      { id: 'stage1', min: 20,  dinoLabel: 'Treecko',          sprite: 'https://projectpokemon.org/images/normal-sprite/treecko.gif' },
      { id: 'stage2', min: 40,  dinoLabel: 'Grovyle',          sprite: 'https://projectpokemon.org/images/normal-sprite/grovyle.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Sceptile',         sprite: 'https://projectpokemon.org/images/normal-sprite/sceptile.gif' },
      { id: 'mega',   min: 80,  dinoLabel: 'Mega Sceptile',    sprite: 'https://projectpokemon.org/images/normal-sprite/sceptile-mega.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/treecko.gif',
  },
  chimchar: {
    name: 'Chimchar',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',       sprite: EGG_URL },
      { id: 'stage1', min: 20,  dinoLabel: 'Chimchar',  sprite: 'https://projectpokemon.org/images/normal-sprite/chimchar.gif' },
      { id: 'stage2', min: 50,  dinoLabel: 'Monferno',  sprite: 'https://projectpokemon.org/images/normal-sprite/monferno.gif' },
      { id: 'stage3', min: 80,  dinoLabel: 'Infernape', sprite: 'https://projectpokemon.org/images/normal-sprite/infernape.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/chimchar.gif',
  },
  torchic: {
    name: 'Torchic',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',           sprite: EGG_URL },
      { id: 'stage1', min: 15,  dinoLabel: 'Torchic',       sprite: 'https://projectpokemon.org/images/normal-sprite/torchic.gif' },
      { id: 'stage2', min: 35,  dinoLabel: 'Combusken',     sprite: 'https://projectpokemon.org/images/normal-sprite/combusken.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Blaziken',      sprite: 'https://projectpokemon.org/images/normal-sprite/blaziken.gif' },
      { id: 'mega',   min: 85,  dinoLabel: 'Mega Blaziken', sprite: 'https://projectpokemon.org/images/normal-sprite/blaziken-mega.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/torchic.gif',
  },
  mudkip: {
    name: 'Mudkip',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',          sprite: EGG_URL },
      { id: 'stage1', min: 15,  dinoLabel: 'Mudkip',       sprite: 'https://projectpokemon.org/images/normal-sprite/mudkip.gif' },
      { id: 'stage2', min: 35,  dinoLabel: 'Marshtomp',    sprite: 'https://projectpokemon.org/images/normal-sprite/marshtomp.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Swampert',     sprite: 'https://projectpokemon.org/images/normal-sprite/swampert.gif' },
      { id: 'mega',   min: 85,  dinoLabel: 'Mega Swampert', sprite: 'https://projectpokemon.org/images/normal-sprite/swampert-mega.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/mudkip.gif',
  },
  totodile: {
    name: 'Totodile',
    stages: [
      { id: 'egg',    min: 0,   dinoLabel: 'Egg',          sprite: EGG_URL },
      { id: 'stage1', min: 15,  dinoLabel: 'Totodile',     sprite: 'https://projectpokemon.org/images/normal-sprite/totodile.gif' },
      { id: 'stage2', min: 35,  dinoLabel: 'Croconaw',     sprite: 'https://projectpokemon.org/images/normal-sprite/croconaw.gif' },
      { id: 'stage3', min: 60,  dinoLabel: 'Feraligatr',   sprite: 'https://projectpokemon.org/images/normal-sprite/feraligatr.gif' },
    ],
    preview: 'https://projectpokemon.org/images/normal-sprite/totodile.gif',
  },
}

const getStage = (pct, stages) => {
  let stage = stages[0]
  for (const s of stages) if (pct >= s.min) stage = s
  return stage
}

// ─── Per-starter biome map ───────────────────────────────────────
// Each starter resolves to a biome — the biome owns ambient palette,
// underlying environment scene key, particle system, and burst class.
// Fire types live in emberfield, water in tidepool, grass in mossglade,
// dragon-ground in duneflight, legendary in aurorastratos. The legacy
// 5 environments (meadow/beach/desert/forest/mountain) still render
// underneath — biome layers on top via mesh gradient + particles + rim.
export const BIOMES = {
  emberfield: {
    id: 'emberfield',
    name: 'Emberfield',
    envKey: 'volcano',
    accentHex: '#ff7849',
    rimHex: '#ffb487',
    particle: 'ember',
    particleCount: 6,
    burstClass: 'burst-volcanic',
    ambient: { fromHex: '#3a0d0a', midHex: '#7a2a13', toHex: '#f7a85a' },
  },
  tidepool: {
    id: 'tidepool',
    name: 'Tidepool',
    envKey: 'beach',
    accentHex: '#38bdf8',
    rimHex: '#a5f3fc',
    particle: 'bubble',
    particleCount: 5,
    burstClass: 'burst-wave',
    ambient: { fromHex: '#0a1f3a', midHex: '#157d8c', toHex: '#7adfe8' },
  },
  mossglade: {
    id: 'mossglade',
    name: 'Mossglade',
    envKey: 'forest',
    accentHex: '#84cc16',
    rimHex: '#d9f99d',
    particle: 'pollen',
    particleCount: 8,
    burstClass: 'burst-bloom',
    ambient: { fromHex: '#1a2410', midHex: '#3d6b1f', toHex: '#cfe87a' },
  },
  duneflight: {
    id: 'duneflight',
    name: 'Duneflight',
    envKey: 'desert',
    accentHex: '#f59e0b',
    rimHex: '#fde68a',
    particle: 'dust',
    particleCount: 12,
    burstClass: 'burst-sandstorm',
    ambient: { fromHex: '#3a1f2e', midHex: '#c47a3a', toHex: '#f4c98f' },
  },
  aurorastratos: {
    id: 'aurorastratos',
    name: 'Aurora Stratos',
    envKey: 'skyislands',
    accentHex: '#a78bfa',
    rimHex: '#e9d5ff',
    particle: 'aurora',
    particleCount: 18,
    burstClass: 'burst-aurora',
    ambient: { fromHex: '#0c0a2a', midHex: '#3b2a8a', toHex: '#7fffd4' },
  },
}

const STARTER_BIOME_MAP = {
  charmander: 'emberfield',
  chimchar: 'emberfield',
  torchic: 'emberfield',
  squirtle: 'tidepool',
  mudkip: 'tidepool',
  totodile: 'tidepool',
  froakie: 'tidepool',
  bulbasaur: 'mossglade',
  treecko: 'mossglade',
  gible: 'duneflight',
  rayquaza: 'aurorastratos',
}

export const getBiomeForStarter = (starterId) => {
  const biomeId = STARTER_BIOME_MAP[starterId] || 'mossglade'
  return BIOMES[biomeId]
}

// ─── Per-starter personality reactions ───
// Each starter has unique animations that match their character.
// Single emoji per reaction, no spam.

const STARTER_REACTIONS = {
  charmander: [
    { anim: 'pet-tap-jump', emoji: '🔥' },
    { anim: 'pet-tap-tailwag', emoji: '😄' },
    { anim: 'pet-tap-roar', emoji: '🔥' },
    { anim: 'pet-tap-strut', emoji: '😎' },
    { anim: 'pet-tap-nuzzle', emoji: '❤️' },
    { anim: 'pet-tap-stomp', emoji: '💥' },
    { anim: 'pet-tap-spin', emoji: '⭐' },
    { anim: 'pet-tap-yawn', emoji: '😴' },
    { anim: 'pet-tap-excited', emoji: '🔥' },
    { anim: 'pet-tap-headtilt', emoji: '❓' },
  ],
  bulbasaur: [
    { anim: 'pet-tap-bounce', emoji: '🌱' },
    { anim: 'pet-tap-wiggle', emoji: '🌿' },
    { anim: 'pet-tap-nuzzle', emoji: '❤️' },
    { anim: 'pet-tap-stretch', emoji: '☀️' },
    { anim: 'pet-tap-shake', emoji: '🍃' },
    { anim: 'pet-tap-sleepy', emoji: '😌' },
    { anim: 'pet-tap-hop', emoji: '🌸' },
    { anim: 'pet-tap-nod', emoji: '😊' },
    { anim: 'pet-tap-headtilt', emoji: '🌻' },
    { anim: 'pet-tap-wiggle', emoji: '💚' },
  ],
  squirtle: [
    { anim: 'pet-tap-spin', emoji: '💧' },
    { anim: 'pet-tap-dance', emoji: '🕺' },
    { anim: 'pet-tap-jump', emoji: '🌊' },
    { anim: 'pet-tap-slide', emoji: '😎' },
    { anim: 'pet-tap-nuzzle', emoji: '❤️' },
    { anim: 'pet-tap-bounce', emoji: '💦' },
    { anim: 'pet-tap-flex', emoji: '💪' },
    { anim: 'pet-tap-headtilt', emoji: '🐢' },
    { anim: 'pet-tap-strut', emoji: '😏' },
    { anim: 'pet-tap-yawn', emoji: '😴' },
  ],
  rayquaza: [
    { anim: 'pet-tap-roar', emoji: '⚡' },
    { anim: 'pet-tap-hover', emoji: '🌪️' },
    { anim: 'pet-tap-excited', emoji: '💫' },
    { anim: 'pet-tap-stomp', emoji: '🌩️' },
    { anim: 'pet-tap-spin', emoji: '🐉' },
    { anim: 'pet-tap-nod', emoji: '👑' },
    { anim: 'pet-tap-strut', emoji: '⭐' },
    { anim: 'pet-tap-headtilt', emoji: '🌌' },
    { anim: 'pet-tap-roar', emoji: '🔥' },
    { anim: 'pet-tap-hover', emoji: '✨' },
  ],
  gible: [
    { anim: 'pet-tap-chomp', emoji: '🦷' },
    { anim: 'pet-tap-bounce', emoji: '😤' },
    { anim: 'pet-tap-wiggle', emoji: '🦈' },
    { anim: 'pet-tap-stomp', emoji: '💥' },
    { anim: 'pet-tap-spin', emoji: '🌀' },
    { anim: 'pet-tap-nuzzle', emoji: '❤️' },
    { anim: 'pet-tap-excited', emoji: '⭐' },
    { anim: 'pet-tap-headtilt', emoji: '❓' },
    { anim: 'pet-tap-chomp', emoji: '😋' },
    { anim: 'pet-tap-jump', emoji: '🔥' },
  ],
  froakie: [
    { anim: 'pet-tap-vanish', emoji: '💨' },
    { anim: 'pet-tap-jump', emoji: '🐸' },
    { anim: 'pet-tap-slide', emoji: '🌊' },
    { anim: 'pet-tap-spin', emoji: '⭐' },
    { anim: 'pet-tap-dance', emoji: '🎭' },
    { anim: 'pet-tap-nuzzle', emoji: '❤️' },
    { anim: 'pet-tap-vanish', emoji: '🥷' },
    { anim: 'pet-tap-hop', emoji: '💧' },
    { anim: 'pet-tap-headtilt', emoji: '🤔' },
    { anim: 'pet-tap-flex', emoji: '💪' },
  ],
  treecko: [
    { anim: 'pet-tap-jump', emoji: '🍃' },
    { anim: 'pet-tap-slide', emoji: '💨' },
    { anim: 'pet-tap-strut', emoji: '😏' },
    { anim: 'pet-tap-tailwag', emoji: '🌿' },
    { anim: 'pet-tap-nuzzle', emoji: '❤️' },
    { anim: 'pet-tap-hop', emoji: '🌱' },
    { anim: 'pet-tap-headtilt', emoji: '🦎' },
    { anim: 'pet-tap-stretch', emoji: '☀️' },
    { anim: 'pet-tap-spin', emoji: '⭐' },
    { anim: 'pet-tap-flex', emoji: '💪' },
  ],
  chimchar: [
    { anim: 'pet-tap-jump',    emoji: '🔥' },
    { anim: 'pet-tap-stomp',   emoji: '💥' },
    { anim: 'pet-tap-excited', emoji: '🔥' },
    { anim: 'pet-tap-roar',    emoji: '😤' },
    { anim: 'pet-tap-spin',    emoji: '🌀' },
    { anim: 'pet-tap-flex',    emoji: '💪' },
    { anim: 'pet-tap-bounce',  emoji: '🐒' },
    { anim: 'pet-tap-dance',   emoji: '🕺' },
    { anim: 'pet-tap-nuzzle',  emoji: '❤️' },
    { anim: 'pet-tap-headtilt',emoji: '🤔' },
  ],
  torchic: [
    { anim: 'pet-tap-hop',     emoji: '🔥' },
    { anim: 'pet-tap-excited', emoji: '🐔' },
    { anim: 'pet-tap-jump',    emoji: '💥' },
    { anim: 'pet-tap-nuzzle',  emoji: '❤️' },
    { anim: 'pet-tap-wiggle',  emoji: '🔥' },
    { anim: 'pet-tap-spin',    emoji: '⭐' },
    { anim: 'pet-tap-roar',    emoji: '😤' },
    { anim: 'pet-tap-tailwag', emoji: '✨' },
    { anim: 'pet-tap-flex',    emoji: '💪' },
    { anim: 'pet-tap-headtilt',emoji: '❓' },
  ],
  mudkip: [
    { anim: 'pet-tap-wiggle',  emoji: '💧' },
    { anim: 'pet-tap-bounce',  emoji: '😊' },
    { anim: 'pet-tap-nuzzle',  emoji: '❤️' },
    { anim: 'pet-tap-shake',   emoji: '💦' },
    { anim: 'pet-tap-hop',     emoji: '🐟' },
    { anim: 'pet-tap-nod',     emoji: '😌' },
    { anim: 'pet-tap-excited', emoji: '💧' },
    { anim: 'pet-tap-headtilt',emoji: '🤔' },
    { anim: 'pet-tap-stomp',   emoji: '💥' },
    { anim: 'pet-tap-sleepy',  emoji: '😴' },
  ],
  totodile: [
    { anim: 'pet-tap-chomp',   emoji: '🦷' },
    { anim: 'pet-tap-dance',   emoji: '🕺' },
    { anim: 'pet-tap-bounce',  emoji: '💧' },
    { anim: 'pet-tap-spin',    emoji: '🌀' },
    { anim: 'pet-tap-jump',    emoji: '🐊' },
    { anim: 'pet-tap-stomp',   emoji: '💥' },
    { anim: 'pet-tap-nuzzle',  emoji: '❤️' },
    { anim: 'pet-tap-excited', emoji: '⚡' },
    { anim: 'pet-tap-headtilt',emoji: '😏' },
    { anim: 'pet-tap-strut',   emoji: '😎' },
  ],
}

const EGG_REACTIONS = [
  { anim: 'pet-egg-shake', emoji: '💫' },
  { anim: 'pet-egg-wobble', emoji: '❓' },
  { anim: 'pet-egg-crack', emoji: '✨' },
  { anim: 'pet-egg-rock', emoji: '👀' },
]

// ─── Per-starter dialogue — Roasts + Yaps ───
// Each starter has a distinct humor archetype:
//   Charmander  = toxic roast king 🔥
//   Bulbasaur   = supportive but sarcastic mom energy 🌿
//   Squirtle    = nonchalant / dry humor, too cool 😎
//   Rayquaza    = god complex, roasts from the stratosphere 👑
//   Gible       = unhinged chaotic gremlin 🦷
//   Froakie     = deadpan silent assassin 🥷
//   Treecko     = hype demon, limitless energy ⚡
//
// Categories:
//   idle      — random roasts, yaps, side comments
//   slacking  — when completion is low (violations)
//   grinding  — when completion is mid (chirps)
//   locked_in — when completion is high (respect + hype)
//   streak    — streak-aware lines
//   evolution — evolution moment hits
//   tap       — when you poke them

// Shared dizzy pool — fires when the user spins the starter in circles.
const DIZZY_LINES = [
  "ok i'm gonna hurl 😵‍💫",
  "the room is SPINNING bro stop",
  "this is how I die isn't it",
  "i'm seeing 4 of you and 3 are concerning",
  "STOP you're gonna make me yack",
  "physics has left the chat",
  "i can taste colors rn",
  "bro thinks he's a centrifuge 💀",
  "okay that's a CRIME against my inner ear",
]

// Shared angry pool — fires when the user holds the starter for too long
// while dragging. Same energy across every starter, since rage is universal.
const ANGRY_LINES = [
  "PUT ME DOWN BEFORE I BITE",
  "what are you DOING get OFF",
  "ok we're done. unhand me.",
  "this is kidnapping actually 😡",
  "RAHHHHH GET OFF",
  "gravity says hi. let go.",
  "bro I'll evolve into a restraining order",
  "DROP ME. now.",
  "I am NOT a stress ball",
  "bro thinks he's a claw machine 💀",
  "YOU. DOWN. NOW.",
  "I felt that in my soul. release me.",
]

const STARTER_DIALOGUE = {
  // ═══ CHARMANDER — toxic roast king, no filter, daily violations ═══
  charmander: {
    idle: [
      "bro what are we doing rn",
      "nah this is crazy 😭",
      "I can't defend this",
      "this ain't it",
      "be so fr right now",
      "you wild for that",
      "we're cooked 💀",
      "bro just standing there... menacingly",
      "I'm not even surprised anymore",
      "bro lost the plot",
      "you had one job",
      "nah you trolling",
      "I saw that... don't do it again",
      "bro I'm just a lil flame WHY are you like this",
      "we're one bad decision from being a meme",
      "I'd say 'pick yourself up' but you'd drop yourself again",
      "Pikachu is judging us from 3 servers away",
      "my tail is a fire hazard AND you're my biggest one",
      "bro the backrooms have more structure than your day",
      "we out here speedrunning disappointment any%",
      "bro I evolve from FEELINGS and you're starving me",
      "this whole arc is unsponsored content",
    ],
    slacking: [
      "you serious right now? 💀",
      "we gotta do better ngl",
      "say sike rn",
      "this is getting out of hand",
      "I'm weak 😭",
      "nah this is wild behavior",
      "this not looking good for us",
      "bro please 😭",
      "I'm actually done 😭",
      "this is beyond me",
      "I'd rather be inside a pokeball than watch this",
      "Ash had a better Tuesday and he's TEN",
      "I'm about to ghost and I'm a FIRE type",
      "bro you got the screen time of a raid boss tho",
      "even Team Rocket would ghost this op",
      "this is why Moltres doesn't return my letters",
    ],
    grinding: [
      "oh?? character development??",
      "wait hold on you're actually doing stuff",
      "nah you got it bro",
      "okay I see the plot thickening",
      "lowkey impressed but I'll never say it louder",
      "this is insane work ngl",
    ],
    locked_in: [
      "WHO IS THIS AND WHAT DID THEY DO TO MY TRAINER",
      "nah this is getting scary... keep going",
      "main character arc just dropped no way",
      "I take back 60% of my violations",
      "we might not be cooked after all???",
      "you thought that was it? WE'RE JUST STARTING",
      "the glow up is REAL I'm shook",
    ],
    streak: [
      "the streak is giving main character fr",
      "break this and I'm ashing your whole life",
      "this streak has plot armor at this point",
      "you better not fumble this fr fr",
      "we're actually in our era and I'm scared",
    ],
    evolution: [
      "FINALLY oh my god 💀",
      "new form just dropped. you're not ready.",
      "nah this crazy 😭 I literally evolved",
      "this glow up is carrying both of us",
      "I hard carried us here be so fr",
    ],
    tap: [
      "bro did you just POKE me 💀",
      "you serious right now?",
      "the AUDACITY I will flamethrower you",
      "that's a violation and I'm filing it",
      "you wild for that ngl",
      "we need to talk about boundaries fr",
      "bro my tail is an OPEN FLAME this is OSHA",
      "touch me again and I am evolving into a restraining order",
      "that'll be 3 pokedollars and a written apology",
      "I'm calling Oak. he'll side with me.",
    ],
  },

  // ═══ BULBASAUR — supportive but sarcastic, passive aggressive queen ═══
  bulbasaur: {
    idle: [
      "we gotta do better ngl",
      "not judging but... *judges in 4K*",
      "you're doing amazing sweetie (lying)",
      "I saw that... don't do it again bestie",
      "manifesting a work ethic for you rn",
      "this not looking good for us babe",
      "I can't defend this and I've tried",
      "sending thoughts and prayers to your productivity",
      "the vibes are immaculate (the progress is not)",
      "you know I can see your screen time right",
      "I made a motivational vine. get it? vine? I'll leave",
      "photosynthesis would hit harder if the sun was on MY side",
      "bestie your group chat is giving 'side quest only'",
      "I've been rooted here longer than your gym membership",
      "your mom would sigh at this. I checked.",
      "bro you're my trainer, not my cautionary tale, pls",
    ],
    slacking: [
      "oh honey... oh no 😭",
      "bro please 😭 I'm begging you",
      "it's giving unfinished homework core",
      "even my leaves are wilting watching this",
      "I'm not mad I'm disappointed. ok a little mad.",
      "babe the bar was underground",
      "this is a cry for help and I'm pretending I didn't see it",
      "we need to talk... about everything",
    ],
    grinding: [
      "WAIT you're actually doing something??",
      "nah you got it bro I KNEW IT",
      "see? was that so hard? ...pls don't answer",
      "okay growth arc I see you bestie",
      "the seed is sprouting and I'm EMOTIONAL",
      "I always believed in you (citation needed)",
    ],
    locked_in: [
      "FULL BLOOM ERA LETS GOOO",
      "this is insane work omg who ARE you",
      "this is the version of you I manifest daily",
      "you just made a whole plant cry fr",
      "putting this on the fridge IMMEDIATELY",
      "mother is proud. mother is ME.",
      "you thought that was it? nah we're BLOOMING",
    ],
    streak: [
      "watering the streak with my tears of joy",
      "consecutive days of not disappointing me omg",
      "I'll dramatically wilt if you break this btw",
      "nah this is getting scary bestie... keep going",
      "longest I've gone without sighing at you fr",
    ],
    evolution: [
      "I bloomed! despite everything! despite YOU!",
      "ain't no wayyyy I actually evolved 😭",
      "evolution through patience. MY patience.",
      "watch me bloom babe you could never",
      "nah this crazy 😭 look at me",
    ],
    tap: [
      "gentle!! I am a PLANT!!",
      "you serious right now? that's my LEAF",
      "boundaries bestie. look it up.",
      "I will vine whip you don't test me",
      "okay that was nice actually... DO NOT tell anyone",
      "the disrespect on my photosynthesis rn 💀",
    ],
  },

  // ═══ SQUIRTLE — too cool, aggressively unbothered, dry humor king ═══
  squirtle: {
    idle: [
      "cool.",
      "anyway",
      "meh",
      "I'm not even surprised anymore",
      "bro just standing there... menacingly",
      "we really doing this huh",
      "doing nothing speedrun any%",
      "is it just me or is today giving nothing",
      "I could be at the beach rn js",
      "the vibes are room temperature",
      "this is beyond me honestly",
      "not emotionally invested.",
      "you're the reason I have trust issues. and I'm made of water.",
      "I asked the ocean for advice. it said 'don't'.",
      "Wartortle retired at my age btw. just saying.",
      "today's forecast: scattered indifference.",
      "bro I'm literally a turtle and I'm still faster than this",
    ],
    slacking: [
      "didn't expect much. still let down somehow.",
      "we're cooked 💀",
      "I can't defend this. won't even try.",
      "bro lost the plot fr",
      "this not looking good for us",
      "L + ratio + no progress",
      "I'm actually done 😭 ...wait I don't care enough to be done",
    ],
    grinding: [
      "huh. not terrible.",
      "nah you got it bro. whatever.",
      "okay I'll admit... slightly less disappointed",
      "you woke up and chose productivity. rare W.",
      "vibes went from freezing to lukewarm. congrats.",
      "*raises one eyebrow* ...continue.",
    ],
    locked_in: [
      "yo?? WHO is this???",
      "nah this is crazy 😭 you're actually doing it",
      "okay that's fire. wait. wrong type. whatever.",
      "certified not-mid behavior. unheard of.",
      "you kinda ate today not gonna lie",
      "massive W. I almost showed emotion.",
      "this is insane work. I'm slightly proud. slightly.",
    ],
    streak: [
      "the streak is lowkey impressive whatever",
      "don't make it weird just keep going",
      "cool streak I guess",
      "every day you don't quit I care slightly more",
      "the streak stays. non-negotiable.",
    ],
    evolution: [
      "oh I evolved. neat.",
      "new look same energy. cooler tho obviously.",
      "ain't no way... jk that was expected honestly",
      "this form goes hard whatever",
      "evolution? yeah that tracks.",
    ],
    tap: [
      "sup.",
      "why tho",
      "you done?",
      "I felt nothing. emotionally and physically.",
      "cool. anyway.",
      "you serious right now? ...cool.",
    ],
  },

  // ═══ RAYQUAZA — god complex, roasts from the stratosphere ═══
  rayquaza: {
    idle: [
      "do you comprehend who I AM",
      "this is beyond me. and I'm a GOD.",
      "I didn't descend from the heavens for THIS",
      "bro what are we doing rn... I'm a LEGENDARY",
      "the sky weeps. I weep. we are not the same.",
      "I'm thousands of years old. this is the worst era.",
      "we need to talk. about your entire existence.",
      "filing a formal complaint with Arceus brb",
      "beneath me. literally all of it.",
      "I can't defend this and I'm a DEITY",
      "nah this is wild behavior even by mortal standards",
    ],
    slacking: [
      "you serious right now? before a GOD?",
      "this is a violation of cosmic proportions",
      "we're cooked 💀 and I don't even cook I'm a DRAGON",
      "you have the aura of a sleeping Snorlax",
      "even Magikarp evolves faster ngl",
      "I'm actually done 😭 descending was a mistake",
      "Arceus is watching btw. and JUDGING.",
    ],
    grinding: [
      "hmm. perhaps you're not entirely useless",
      "nah you got it bro... for a mortal",
      "the sky acknowledges your effort. barely.",
      "you may yet prove semi-worthy",
      "I'll allow this progress. don't push it.",
      "acceptable performance. for a human.",
    ],
    locked_in: [
      "NOW you are worthy of a legendary presence",
      "I... respect you. tell absolutely no one.",
      "THIS is the trainer I descended for. FINALLY.",
      "this is insane work. even by divine standards.",
      "Arceus would approve. reluctantly.",
      "I shall spare you my wrath. highest honor.",
      "you thought that was it? you haven't even SEEN my power",
    ],
    streak: [
      "your streak approaches legendary territory",
      "consistent. the rarest mortal trait fr",
      "break this streak and I break the atmosphere",
      "this streak has divine protection now",
      "even gods respect this ngl",
    ],
    evolution: [
      "TREMBLE. my true form has arrived.",
      "nah this is crazy 😭 I literally ascended",
      "UNLIMITED. COSMIC. DRIP.",
      "the sky split open for ME no big deal",
      "ain't no wayyyy... ok it was inevitable actually",
    ],
    tap: [
      "you DARE touch a deity??? 💀",
      "that's a war crime in 47 dimensions",
      "bold. foolish. bold though.",
      "bro you serious right now? I'm a GOD",
      "...I'll allow it. once.",
      "the DISRESPECT on a literal god rn 😭",
    ],
  },

  // ═══ GIBLE — unhinged chaotic gremlin, zero impulse control ═══
  gible: {
    idle: [
      "bro what are we doing rn I'M READY",
      "nah this is crazy 😭 I've been standing here for SO LONG",
      "I just ate a rock and it was lowkey bussin",
      "*vibrates at dangerous frequencies*",
      "AHHHHHHH (positive)",
      "what if I just... bit the phone",
      "my last brain cell is doing parkour rn",
      "WAIT is that food?? no? ok ANYWAY",
      "the intrusive thoughts are winning (affectionate)",
      "bro I am VIBRATING",
      "this is getting out of hand (my energy)",
      "I'm weak 😭 from NOT doing anything pls help",
      "I put a rock in my mouth and it BIT ME BACK pls help",
      "AHHH my last two brain cells are FIGHTING for territory",
      "WAIT WHAT WAS I SAYING oh right: AHHH",
      "I'm a dragon. land shark. underground menace. and I'm BORED.",
      "my therapist said to stop biting furniture. my therapist is on my to-bite list.",
    ],
    slacking: [
      "BRO PLEASE 😭 LET'S DO SOMETHING",
      "we're cooked 💀 and not the good kind of cooked",
      "say sike rn... tell me we're not skipping today",
      "I didn't get this unhinged for NOTHING",
      "even I can focus longer and I EAT DIRT",
      "THE ENERGY IS ROTTING INSIDE ME HELP",
      "nah this is wild behavior and I KNOW wild behavior",
      "I'm gonna bite something if we don't start NOW",
    ],
    grinding: [
      "YESYESYES WE'RE DOING IT",
      "nah you got it bro LETS GOOO",
      "CHOMP CHOMP PRODUCTIVITY NOM NOM",
      "this is insane work I'M SO PROUD",
      "I'M SO HAPPY I COULD BITE A BUILDING",
      "momentum ACQUIRED cannot be STOPPED fr fr",
    ],
    locked_in: [
      "AHHHH WE'RE ACTUALLY CRACKED RN",
      "nah this is crazy 😭 WE'RE ACTUALLY DOING IT",
      "NOTHING. CAN. STOP. US. NOTHING!!!",
      "WE ATE. literally AND figuratively.",
      "PEAK PERFORMANCE I'M SCREAMING",
      "crying and biting things simultaneously rn",
      "you thought that was it?? WE'RE JUST WARMING UP",
    ],
    streak: [
      "STREAK STREAK STREAK STREEEAK",
      "IF THIS STREAK DIES I DIE WITH IT NO CAP",
      "nah this is getting scary... DON'T STOP",
      "every day the streak lives I eat a celebration rock",
      "THE STREAK IS MY ENTIRE PERSONALITY NOW",
    ],
    evolution: [
      "AHHH I'M BIGGER NOW AHHHHH",
      "ain't no wayyyy I EVOLVED 😤",
      "MORE TEETH MORE POWER MORE EVERYTHING",
      "LOOK AT ME. LOOK. AT. ME.",
      "nah this is crazy 😭 this glow up is UNHINGED",
    ],
    tap: [
      "AGAIN AGAIN AGAIN PLS",
      "I FELT THAT IN MY SOUL FR",
      "*CHOMP* hehe sorry reflex",
      "YESSSSS INTERACTION MY BELOVED",
      "you wild for that and I LOVE IT",
      "poke me again I DARE you (pls do)",
    ],
  },

  // ═══ FROAKIE — deadpan silent assassin, weaponized "..." ═══
  froakie: {
    idle: [
      "...",
      "I saw that... don't do it again.",
      "we really doing this huh",
      "I'm not even surprised anymore",
      "bro just standing there... menacingly. oh wait that's me.",
      "this is beyond me",
      "no thoughts. just judgment.",
      "I counted your breaks. concerning.",
      "fun fact: I've been behind you this whole time",
      "nah you trolling",
    ],
    slacking: [
      "...yikes.",
      "we're cooked 💀",
      "I can't defend this.",
      "bro lost the plot and I found it. it's bad.",
      "I'm vanishing. from disappointment.",
      "the shadows are embarrassed. for you specifically.",
      "you had one job.",
      "we need to talk. actually no. we don't.",
    ],
    grinding: [
      "*subtle nod*",
      "...acceptable.",
      "nah you got it bro. ...surprised me ngl.",
      "discipline detected. unprecedented.",
      "hmm. you're learning.",
      "effort spotted. rare sighting documented.",
    ],
    locked_in: [
      "...I'm impressed. don't make it weird.",
      "nah this is crazy 😭 ...I mean. cool.",
      "the shadows bow. I don't. but they do.",
      "flawless. *vanishes out of respect*",
      "this is insane work. ...noted.",
      "...goated. I said what I said.",
      "you thought that was it? ...good. keep going.",
    ],
    streak: [
      "the streak is ninja-tier discipline.",
      "...*respectful silence*",
      "consistent. highest compliment I give.",
      "break this streak and I haunt you fr",
      "nah this is getting scary. ...good.",
    ],
    evolution: [
      "new form. didn't ask for applause.",
      "*evolves silently* ...you're welcome.",
      "ain't no way... jk I planned this.",
      "I leveled up. keep up or don't.",
      "the shadow just got deeper. 🥷",
    ],
    tap: [
      "...why.",
      "*catches your finger mid-air* ...don't.",
      "...",
      "you serious right now?",
      "*vanishes* *reappears* boo.",
      "I saw that. noted. filed. archived.",
    ],
  },

  // ═══ TREECKO — hype demon, unfathomable energy, will gas you UP ═══
  treecko: {
    idle: [
      "LET'S GOOOOO",
      "nah this is crazy 😭 I have SO much energy rn",
      "bro what are we doing rn LET'S MOVE",
      "the grind doesn't sleep and NEITHER DO WE",
      "I believe in you more than you believe in ANYTHING",
      "we're SPEEDRUNNING this no cap",
      "the hype train left WITHOUT brakes",
      "TODAY IS THE DAY I can FEEL it",
      "you + me + grind = they're NOT ready",
      "I'm literally shaking from hype and I love it",
      "every second not grinding is WASTED bro come ON",
    ],
    slacking: [
      "NOOO the energy... it's fading... NOOO",
      "bro please 😭 we were supposed to go CRAZY today",
      "say sike rn... say SIKE",
      "the speedrun just became a walking simulator",
      "we gotta do better ngl I'm BEGGING",
      "you're killing my vibe and my vibe is ALL I HAVE",
      "this not looking good for us and I'm the HYPE GUY",
    ],
    grinding: [
      "THAT'S WHAT I'M TALKING ABOUT",
      "nah you got it bro LETS GOOOO",
      "THE COMEBACK ARC IS SO REAL RN",
      "this is insane work KEEP GOING",
      "THIS is the montage moment of our LIVES",
      "the speedrun is BACK. ON. BABY.",
    ],
    locked_in: [
      "WE ARE THE MAIN CHARACTER FR FR",
      "nah this is crazy 😭 WE'RE ACTUALLY HIM",
      "GOATED. ABSOLUTELY. POSITIVELY. GOATED.",
      "anime protagonist energy CONFIRMED",
      "this is where the theme song plays at FULL VOLUME",
      "WE'RE PEAKING AND NEVER COMING DOWN",
      "you thought that was it?? THAT WAS THE WARM UP",
    ],
    streak: [
      "THE STREAK IS THE ANIME TRAINING ARC FR",
      "every day the streak grows my hype DOUBLES",
      "we're building something LEGENDARY rn",
      "nah this is getting scary... DON'T STOP THOUGH",
      "UNSTOPPABLE. UNBREAKABLE. UNMATCHABLE.",
    ],
    evolution: [
      "NEW FORM LET'S GOOOOOO",
      "ain't no wayyyy I EVOLVED 😭",
      "evolved and STILL not at full power btw",
      "speedrun evolution any% NEW RECORD",
      "THIS IS JUST THE BEGINNING AHHHHHH",
    ],
    tap: [
      "YEAH!! WHAT'S GOOD!!",
      "INJECT THAT ENERGY DIRECTLY INTO ME",
      "that's the SPIRIT LETS GO",
      "YOOO the energy transfer I felt THAT",
      "you wild for that and I'm HERE FOR IT",
      "you tapped me and I'm now at 200% hype MINIMUM",
    ],
  },

  // ═══ TORCHIC — determined underdog, secretly a menace, "don't sleep on me" energy ═══
  torchic: {
    idle: [
      "bro what are we doing rn I'm literally a fighting bird",
      "I'm small but the damage is real",
      "nah this is crazy 😭 I have HIGH SPEED KICK and we're just sitting",
      "don't sleep on me I will High Jump Kick your whole day",
      "I'm not even surprised anymore (I am. I'm very surprised.)",
      "be so fr right now we could be training",
      "the quiet ones are always the most dangerous. that's me.",
      "I look cute. I am not cute. (I am a little cute.)",
      "this ain't it but I believe in us anyway",
      "you underestimate me and honestly good keep doing that",
    ],
    slacking: [
      "you serious right now? I JUST warmed up",
      "we gotta do better ngl and I MEAN it",
      "say sike rn because this can't be the plan",
      "bro please 😭 I have potential going to waste",
      "we're cooked 💀 and I'm a fire type so that's SAYING something",
      "this not looking good for us fr fr",
      "I can't defend this and I'm literally built to fight",
      "nah this is wild behavior from someone with a fire type",
    ],
    grinding: [
      "THERE IT IS that's the energy I needed",
      "nah you got it bro I always knew",
      "okay okay the underdog arc is ACTIVATING",
      "this is insane work keep the heat going",
      "I told you don't sleep on us",
      "the comeback arc is SO real rn",
    ],
    locked_in: [
      "NOBODY BELIEVED IN US AND LOOK AT US NOW",
      "nah this is crazy 😭 we're actually built different",
      "I said don't sleep on me and I MEANT it",
      "this is insane work bro I'm emotional",
      "the underdog arc has PEAKED",
      "you thought that was it?? Blaziken hours incoming",
      "main character energy confirmed no cap",
    ],
    streak: [
      "the streak is the underdog arc personified fr",
      "break this streak and I'm using Blaze ability on you",
      "nah this is getting scary... we're actually him",
      "every day of this streak I get more dangerous",
      "we don't stop. ever. that's the code.",
    ],
    evolution: [
      "told you. TOLD YOU. don't sleep on me.",
      "nah this is crazy 😭 I literally kicked my way to a new form",
      "new form who dis. it's me. I'm terrifying now.",
      "ain't no wayyyy... actually yes way I earned every bit of this",
      "BLAZIKEN HOURS. you were warned.",
    ],
    tap: [
      "you just poked a fighting bird. bold.",
      "I could High Jump Kick you rn ngl",
      "you wild for that... respect though",
      "do that again and it's a spar",
      "I felt that and I'm choosing peace. for now.",
      "bro I have CLAWS just so you know",
    ],
  },

  // ═══ MUDKIP — wholesome chaotic energy, loveable gremlin, "i herd u liek mudkipz" ═══
  mudkip: {
    idle: [
      "bro what are we doing rn 🤔 ...I forgot",
      "nah this is crazy 😭 I could be in a swamp rn",
      "I herd u liek mudkipz. that's me. hi.",
      "be so fr right now... actually don't I can't handle it",
      "the fin on my head is detecting something. it's vibes. bad vibes.",
      "I'm not even surprised anymore (I never know what's happening)",
      "mud is a personality and I have it",
      "we really doing this huh (what are we doing)",
      "this ain't it but I support you anyway 🫂",
      "I have no idea what's going on and I'm at peace with that",
      "the swamp misses me but I'm here for you",
    ],
    slacking: [
      "bro please 😭 we were supposed to be doing stuff",
      "we gotta do better ngl... what are we doing actually",
      "say sike rn ... what's a sike",
      "we're cooked 💀 and I don't even know how we got here",
      "this not looking good for us and I don't fully understand why",
      "I can't defend this but I'll stand next to you while you explain it",
      "nah this is wild behavior and I've lived in mud so that's saying a lot",
      "you had one job and I had zero jobs and somehow you did less",
    ],
    grinding: [
      "WAIT are we doing it?? we're doing it 🥹",
      "nah you got it bro I think?? yes you do!!",
      "okay okay I don't know what changed but I like it",
      "this is insane work and I'm so proud and confused",
      "the mud on my face is HAPPY mud now",
      "we're moving and that's all I ever wanted",
    ],
    locked_in: [
      "nah this is crazy 😭 we're ACTUALLY doing it",
      "I don't fully understand what's happening but WE'RE WINNING",
      "this is insane work bro and I'm VIBRATING",
      "the swamp elders would be proud (I made them up but still)",
      "who ARE you right now I love this for us",
      "you thought that was it?? we got MORE in us??",
      "Mega Swampert hours and we EARNED them",
    ],
    streak: [
      "the streak is going and I don't wanna jinx it so 🤫",
      "nah this is getting scary in a good way keep going",
      "every day the streak lives I do a little mud dance",
      "we don't break streaks. I don't know why but we just don't.",
      "the streak is my whole personality now and it's better than mud",
    ],
    evolution: [
      "nah this is crazy 😭 I got BIGGER",
      "ain't no wayyyy I evolved... yes way actually",
      "new form same chaotic energy but STRONGER",
      "I evolved and I still don't fully know what's happening and that's okay",
      "MEGA SWAMPERT HOURS let's get muddy 💧",
    ],
    tap: [
      "oh hi 🥹",
      "you touched me and I'm choosing to enjoy that",
      "bro did you just— okay that was nice actually",
      "I felt that in my fin",
      "do it again I liked it (please)",
      "you wild for that and I'm here for it 💧",
    ],
  },

  // ═══ CHIMCHAR — scrappy street fighter energy, loud, always ready to throw hands ═══
  chimchar: {
    idle: [
      "bro what are we doing rn I could be training",
      "nah this is crazy 😭 I have hands and we're NOT using them",
      "I was BUILT for this and you're just sitting there",
      "my fire doesn't go out and neither does my patience... wait it does",
      "bro I will fight anyone. including you. especially you.",
      "we really doing this huh (not doing anything)",
      "I'm not even surprised anymore but I AM disappointed",
      "the audacity to have me and not use me",
      "I could be out there getting stronger rn js",
      "this ain't it chief and I'm chief",
    ],
    slacking: [
      "you serious right now? I've been warming up for HOURS",
      "we're cooked 💀 and not even from my fire",
      "bro please 😭 we gotta do better ngl",
      "I can't defend this and I FIGHT for a living",
      "say sike rn tell me we're not skipping",
      "this not looking good for us fr",
      "I trained all day for you to do NOTHING?",
      "nah this is wild behavior even for a monkey",
    ],
    grinding: [
      "NOW we're talking let's GET IT",
      "nah you got it bro I KNEW you had hands",
      "this is the energy I was BORN for",
      "okay okay I see the heat building up",
      "bro woke up and chose VIOLENCE (the good kind)",
      "this is insane work ngl keep GOING",
    ],
    locked_in: [
      "WE ARE BUILT DIFFERENT AND THIS PROVES IT",
      "nah this is crazy 😭 we're actually him",
      "nobody can stop us rn NOBODY",
      "this is insane work bro I'm shook",
      "main character confirmed no cap",
      "we might actually be the strongest trainer alive rn",
      "you thought that was it?? we're just WARMING UP",
    ],
    streak: [
      "the streak is giving undefeated champion energy",
      "break this streak and we throw hands. literally.",
      "nah this is getting scary... keep going fr",
      "every day of this streak I get STRONGER",
      "we don't lose streaks. that's the rule.",
    ],
    evolution: [
      "HANDS UPGRADED. you're welcome.",
      "nah this is crazy 😭 I literally evolved",
      "new form new fire same energy to fight everything",
      "ain't no wayyyy... actually yeah way. I earned this.",
      "INFERNAPE HOURS. nobody is safe.",
    ],
    tap: [
      "you wanna go?? let's go.",
      "bro did you just— okay we're fighting now",
      "you wild for that ngl",
      "hands. NOW.",
      "I felt that and I'm choosing to be calm about it",
      "one more time. I dare you. (please do it)",
    ],
  },

  // ═══ TOTODILE — chompy gator energy, playful menace, bites first asks later ═══
  totodile: {
    idle: [
      "I could bite something rn ngl 🦷",
      "what we doing today bestie. besides letting me chomp.",
      "I'm built like a dance party with teeth",
      "the jaw is loaded. just saying.",
      "chomp chomp chomp chomp chomp. that's the whole bit.",
      "I'm a vibe AND a hazard. accept both.",
      "yo I'm bored. let's go bite something.",
      "the dance is the warmup. the chomp is the show.",
      "I have rhythm AND mandibles. lethal combo.",
      "if I sit still much longer my teeth will start without me",
      "bro I'm a rhythm AND a biome",
      "I'm two bites away from a biography deal",
      "I came out the egg swinging and I haven't stopped",
      "chomp first. chomp second. cardio third. questions never.",
      "I'm not short I'm REGIONALLY COMPACT",
    ],
    slacking: [
      "bro I cannot CHOMP if you don't MOVE",
      "the gator is disappointed. I am the gator.",
      "we're not feeding the alligator and the alligator is me",
      "you slacking is the only thing that makes me sad",
      "imagine having a literal gator on your team and not using him",
      "this energy is criminal and I'm legally a predator",
    ],
    grinding: [
      "OKAY OKAY we LOCKED IN now huh 🦷",
      "the chomp gauge is FILLING",
      "this is how you feed the gator. love it.",
      "every rep feeds the teeth. that's just science.",
      "you're cooking and I'm chomping in solidarity",
    ],
    locked_in: [
      "FERALIGATR HOURS we EARNED this",
      "the swamp is shaking. I am the swamp.",
      "bro you flipped a SWITCH and the switch is named teeth",
      "this is what a gator on a mission looks like 💧🦷",
      "the entire ecosystem is on notice rn",
    ],
    streak: [
      "the streak is feeding the gator. keep it coming.",
      "every day on the streak = one more reason to chomp",
      "we don't break streaks we break ankles. metaphorically. mostly.",
      "streak going strong I might evolve out of pure spite",
    ],
    evolution: [
      "CROCONAW HOURS the teeth got TEETH now",
      "I evolved and I'm somehow more chompy. love that for me.",
      "FERALIGATR. that's the whole sentence. that's the whole vibe.",
      "new form same gator energy just LARGER",
      "the jaws got upgraded. firmware update complete.",
    ],
    tap: [
      "almost lost a finger huh 🦷",
      "you petting an apex predator. respect.",
      "do that again I dare you (I won't bite. probably.)",
      "okay that was nice. teeth at 30%. for now.",
      "I'm choosing to enjoy that instead of bite",
      "felt that. teeth tingled. complicated feelings.",
    ],
  },
}

// Pick a random line from an array, avoiding repeats
const pickLine = (arr, lastRef) => {
  if (!arr || arr.length === 0) return null
  let idx
  do { idx = Math.floor(Math.random() * arr.length) } while (idx === lastRef.current && arr.length > 1)
  lastRef.current = idx
  return arr[idx]
}

// Determine dialogue pool from completion % and streak
const getContextPool = (dialogue, pct, streak) => {
  // Streak lines get a chance if streak >= 3
  if (streak >= 3 && Math.random() < 0.25) return dialogue.streak
  if (pct >= 75) return dialogue.locked_in
  if (pct >= 35) return dialogue.grinding
  if (pct > 0)  return dialogue.slacking
  return dialogue.idle
}

// ──────────────────────────────────────────────────────────────
// ENVIRONMENTS — cycle daily, each with time-of-day variants
// ──────────────────────────────────────────────────────────────

// Time of day: morning (5-11), day (11-17), sunset (17-20), night (20-5)
const getTimeOfDay = () => {
  const h = new Date().getHours()
  if (h >= 5 && h < 11) return 'morning'
  if (h >= 11 && h < 17) return 'day'
  if (h >= 17 && h < 20) return 'sunset'
  return 'night'
}

// Sky colors per time of day
// Painterly multi-stop sky palettes. `top` is the high-altitude band,
// `mid` is the middle (most visible behind clouds), `bottom` is near-horizon
// haze — a warm/light layer that creates atmospheric depth and gives the
// distant cliffs / mountains / dunes that "fading into atmosphere" look.
// `cloudHi` is the painterly highlight on each cloud's lit edge.
const SKY = {
  morning: {
    top: '#f6b58a', mid: '#fbd9a6', bottom: '#fff1d2',
    sun: true, sunColor: '#ffcb52', sunX: 80, sunY: 44,
    starOpacity: 0, cloudColor: '#ffffff', cloudHi: '#ffffff', cloudShade: '#f3c9ad',
    haze: 'rgba(255, 224, 184, 0.55)',
  },
  day: {
    top: '#5fb6e9', mid: '#9ed6f1', bottom: '#dbeefa',
    sun: true, sunColor: '#ffd866', sunX: 308, sunY: 38,
    starOpacity: 0, cloudColor: '#ffffff', cloudHi: '#ffffff', cloudShade: '#bcd5e2',
    haze: 'rgba(255, 255, 255, 0.45)',
  },
  sunset: {
    top: '#2c1e54', mid: '#a14c66', bottom: '#f4915a',
    sun: true, sunColor: '#ff7e3b', sunX: 320, sunY: 128,
    starOpacity: 0.4, cloudColor: '#ffd0b0', cloudHi: '#ffe4cb', cloudShade: '#a85a44',
    haze: 'rgba(255, 130, 80, 0.45)',
  },
  night: {
    top: '#070a1c', mid: '#101635', bottom: '#1d2950',
    sun: false, sunColor: '#f4f4d8', sunX: 282, sunY: 32,
    starOpacity: 1, cloudColor: '#212a52', cloudHi: '#3a4574', cloudShade: '#0c1130',
    haze: 'rgba(80, 96, 160, 0.18)',
  },
}

// Environment scenes — each returns SVG elements
const ENVIRONMENTS = {
  meadow: ({ tod }) => {
    const s = SKY[tod]
    return (
      <>
        {/* Hills */}
        <ellipse cx="80" cy="145" rx="120" ry="40" fill={tod === 'night' ? '#1a3020' : tod === 'sunset' ? '#4a7a28' : '#66a637'} />
        <ellipse cx="300" cy="150" rx="100" ry="35" fill={tod === 'night' ? '#162818' : tod === 'sunset' ? '#437020' : '#5d9a30'} />
        <ellipse cx="180" cy="155" rx="80" ry="25" fill={tod === 'night' ? '#1a3020' : tod === 'sunset' ? '#4a7a28' : '#5f9e34'} />
        {/* Ground */}
        <rect x="0" y="145" width="360" height="55" fill={tod === 'night' ? '#0f1f10' : tod === 'sunset' ? '#3d6a1e' : '#558b2f'} />
        <rect x="0" y="185" width="360" height="15" fill={tod === 'night' ? '#0a150a' : tod === 'sunset' ? '#2d5015' : '#4a7a22'} />
        {/* Grass tufts */}
        <path d="M 30 147 Q 32 140, 34 147" stroke={tod === 'night' ? '#2a5030' : '#88c44a'} strokeWidth="1.5" fill="none" />
        <path d="M 120 148 Q 122 142, 124 148" stroke={tod === 'night' ? '#2a5030' : '#88c44a'} strokeWidth="1" fill="none" />
        <path d="M 250 147 Q 252 140, 254 147" stroke={tod === 'night' ? '#2a5030' : '#88c44a'} strokeWidth="1.5" fill="none" />
        <path d="M 330 148 Q 332 141, 334 148" stroke={tod === 'night' ? '#2a5030' : '#88c44a'} strokeWidth="1" fill="none" />
        {/* Flowers — swaying */}
        <g className="flower-sway-a">
          <circle cx="60" cy="160" r="2.5" fill="#f472b6" opacity={tod === 'night' ? 0.3 : 0.6} />
          <circle cx="60" cy="160" r="1" fill="#fbbf24" />
        </g>
        <g className="flower-sway-b">
          <circle cx="200" cy="162" r="2.5" fill="#a78bfa" opacity={tod === 'night' ? 0.3 : 0.5} />
          <circle cx="200" cy="162" r="1" fill="#fbbf24" />
        </g>
        <g className="flower-sway-c">
          <circle cx="310" cy="163" r="2" fill="#f472b6" opacity={tod === 'night' ? 0.3 : 0.6} />
          <circle cx="310" cy="163" r="0.8" fill="#fbbf24" />
        </g>
        {/* Extra grass tufts — swaying */}
        <g className="grass-sway-a">
          <path d="M 30 147 Q 32 140, 34 147" stroke={tod === 'night' ? '#2a5030' : '#88c44a'} strokeWidth="1.5" fill="none" />
        </g>
        <g className="grass-sway-b">
          <path d="M 250 147 Q 252 140, 254 147" stroke={tod === 'night' ? '#2a5030' : '#88c44a'} strokeWidth="1.5" fill="none" />
        </g>
        {/* Butterfly flying across */}
        {tod !== 'night' && (
          <g className="butterfly-fly" style={{ position: 'absolute' }}>
            <g className="wing-flutter">
              <ellipse cx="-4" cy="0" rx="4.5" ry="3" fill="#f472b6" opacity="0.85" />
              <ellipse cx="4" cy="0" rx="4.5" ry="3" fill="#ec4899" opacity="0.85" />
            </g>
            <ellipse cx="0" cy="0" rx="1" ry="2.5" fill="#1a1a1a" opacity="0.7" />
          </g>
        )}
        {/* Second butterfly, opposite direction, staggered */}
        {tod !== 'night' && (
          <g className="butterfly-fly-b">
            <g className="wing-flutter">
              <ellipse cx="-4" cy="0" rx="4" ry="2.8" fill="#fbbf24" opacity="0.85" />
              <ellipse cx="4" cy="0" rx="4" ry="2.8" fill="#f59e0b" opacity="0.85" />
            </g>
            <ellipse cx="0" cy="0" rx="1" ry="2.2" fill="#1a1a1a" opacity="0.7" />
          </g>
        )}
        {/* Bee zipping low */}
        {tod !== 'night' && (
          <g className="bee-zip">
            <ellipse cx="0" cy="0" rx="2.2" ry="1.4" fill="#fbbf24" />
            <rect x="-0.8" y="-1.4" width="0.6" height="2.8" fill="#1a1a1a" />
            <rect x="0.4" y="-1.4" width="0.6" height="2.8" fill="#1a1a1a" />
            <ellipse cx="0" cy="-1.4" rx="2" ry="0.8" fill="#fff" opacity="0.6" />
          </g>
        )}
        {/* Hopping critter — small rabbit silhouette at ground */}
        {tod !== 'night' && (
          <g className="critter-hop">
            <ellipse cx="0" cy="0" rx="4" ry="2.5" fill={tod === 'sunset' ? '#8a6a4a' : '#a68a6a'} />
            <circle cx="3" cy="-1.5" r="1.8" fill={tod === 'sunset' ? '#8a6a4a' : '#a68a6a'} />
            <rect x="2.5" y="-3.8" width="0.8" height="2.2" rx="0.3" fill={tod === 'sunset' ? '#8a6a4a' : '#a68a6a'} />
            <rect x="3.7" y="-3.8" width="0.8" height="2.2" rx="0.3" fill={tod === 'sunset' ? '#8a6a4a' : '#a68a6a'} />
          </g>
        )}
      </>
    )
  },

  beach: ({ tod }) => {
    const waterColor = tod === 'night' ? '#0a1a3a' : tod === 'sunset' ? '#2a5a8a' : '#4a9fd4'
    const sandColor = tod === 'night' ? '#3a3020' : tod === 'sunset' ? '#c4a860' : '#e8d590'
    const waveColor = tod === 'night' ? '#1a3050' : tod === 'sunset' ? '#4080b0' : '#6bb8e8'
    return (
      <>
        {/* Ocean */}
        <rect x="0" y="110" width="360" height="90" fill={waterColor} />
        {/* Waves — animated bob */}
        <g className="wave-bob-a">
          <path d={`M 0 130 Q 30 124, 60 130 Q 90 136, 120 130 Q 150 124, 180 130 Q 210 136, 240 130 Q 270 124, 300 130 Q 330 136, 360 130`} fill={waveColor} opacity="0.4" />
        </g>
        <g className="wave-bob-b">
          <path d={`M 0 140 Q 40 134, 80 140 Q 120 146, 160 140 Q 200 134, 240 140 Q 280 146, 320 140 Q 340 137, 360 140`} fill={waveColor} opacity="0.3" />
        </g>
        {/* Sandy beach */}
        <path d="M 0 155 Q 90 145, 180 152 Q 270 158, 360 150 L 360 200 L 0 200 Z" fill={sandColor} />
        <rect x="0" y="185" width="360" height="15" fill={tod === 'night' ? '#2a2518' : tod === 'sunset' ? '#b09848' : '#d4c078'} />
        {/* Shells */}
        <circle cx="80" cy="170" r="2" fill={tod === 'night' ? '#5a5040' : '#f0dab0'} opacity="0.7" />
        <circle cx="250" cy="168" r="1.5" fill={tod === 'night' ? '#5a5040' : '#fce4c0'} opacity="0.6" />
        <circle cx="180" cy="175" r="1.8" fill={tod === 'night' ? '#6a5a50' : '#f5d8a0'} opacity="0.5" />
        {/* Seagull — flies across */}
        <g className="seagull-fly" style={{ transformOrigin: '0 0' }}>
          <path d="M0,-2 Q3,-5 6,-2" fill="none" stroke={tod === 'night' ? '#aaa' : '#fff'} strokeWidth="1.2" opacity="0.85" />
          <path d="M6,-2 Q9,-5 12,-2" fill="none" stroke={tod === 'night' ? '#aaa' : '#fff'} strokeWidth="1.2" opacity="0.85" />
        </g>
        {/* Second seagull flying opposite way */}
        <g className="seagull-fly-b">
          <path d="M0,-2 Q3,-5 6,-2" fill="none" stroke={tod === 'night' ? '#aaa' : '#fff'} strokeWidth="1" opacity="0.7" />
          <path d="M6,-2 Q9,-5 12,-2" fill="none" stroke={tod === 'night' ? '#aaa' : '#fff'} strokeWidth="1" opacity="0.7" />
        </g>
        {/* Jumping fish splash */}
        {tod !== 'night' && (
          <g className="fish-jump">
            <ellipse cx="0" cy="0" rx="3" ry="1.6" fill="#4a90d4" />
            <path d="M-3 0 L -5 -2 L -5 2 Z" fill="#3a7fb8" />
            {/* Splash ring */}
            <ellipse cx="0" cy="3" rx="4" ry="1" fill="none" stroke={waveColor} strokeWidth="0.8" opacity="0.6" />
          </g>
        )}
        {/* Crab scuttling on sand */}
        <g className="crab-scuttle">
          <ellipse cx="0" cy="0" rx="3" ry="2" fill={tod === 'night' ? '#6a3a20' : '#c05830'} />
          {/* Claws */}
          <circle cx="-3" cy="-0.5" r="1" fill={tod === 'night' ? '#6a3a20' : '#c05830'} />
          <circle cx="3" cy="-0.5" r="1" fill={tod === 'night' ? '#6a3a20' : '#c05830'} />
          {/* Eyes */}
          <circle cx="-1" cy="-1.4" r="0.3" fill="#fff" />
          <circle cx="1" cy="-1.4" r="0.3" fill="#fff" />
        </g>
      </>
    )
  },

  forest: ({ tod }) => {
    const trunkColor = tod === 'night' ? '#2a1a10' : '#5e3f1e'
    const leaf1 = tod === 'night' ? '#0f2a10' : tod === 'sunset' ? '#3a6020' : '#3a7030'
    const leaf2 = tod === 'night' ? '#1a3818' : tod === 'sunset' ? '#4a7a2a' : '#4e8a3a'
    const groundTop = tod === 'night' ? '#0a1a08' : tod === 'sunset' ? '#3a5a1a' : '#3a6a28'
    const groundBot = tod === 'night' ? '#060f05' : tod === 'sunset' ? '#2a4512' : '#2e5520'
    return (
      <>
        {/* Background trees */}
        <rect x="25" y="80" width="10" height="70" rx="3" fill={trunkColor} opacity="0.5" />
        <circle cx="30" cy="72" r="18" fill={leaf1} opacity="0.6" />
        <circle cx="18" cy="80" r="12" fill={leaf2} opacity="0.5" />
        <circle cx="42" cy="80" r="12" fill={leaf2} opacity="0.5" />

        <rect x="310" y="75" width="12" height="75" rx="3" fill={trunkColor} opacity="0.5" />
        <circle cx="316" cy="66" r="22" fill={leaf1} opacity="0.6" />
        <circle cx="300" cy="76" r="14" fill={leaf2} opacity="0.5" />
        <circle cx="332" cy="76" r="14" fill={leaf2} opacity="0.5" />

        <rect x="90" y="95" width="8" height="55" rx="2" fill={trunkColor} opacity="0.35" />
        <circle cx="94" cy="88" r="14" fill={leaf1} opacity="0.4" />

        {/* Ground */}
        <rect x="0" y="145" width="360" height="55" fill={groundTop} />
        <rect x="0" y="185" width="360" height="15" fill={groundBot} />
        {/* Mushrooms */}
        <circle cx="70" cy="158" r="4" fill={tod === 'night' ? '#4a2020' : '#cc4444'} opacity="0.7" />
        <rect x="69" y="158" width="2.5" height="6" rx="1" fill={tod === 'night' ? '#3a3a2a' : '#d4c0a0'} />
        <circle cx="70" cy="158" r="1" fill="white" opacity="0.5" />
        <circle cx="290" cy="162" r="3" fill={tod === 'night' ? '#4a2020' : '#cc4444'} opacity="0.6" />
        <rect x="289" y="162" width="2" height="5" rx="1" fill={tod === 'night' ? '#3a3a2a' : '#d4c0a0'} />
        {/* Ferns */}
        <path d="M 160 150 Q 155 142, 150 148" stroke={tod === 'night' ? '#1a4018' : '#5aaa40'} strokeWidth="1.5" fill="none" />
        <path d="M 160 150 Q 165 142, 170 148" stroke={tod === 'night' ? '#1a4018' : '#5aaa40'} strokeWidth="1.5" fill="none" />
        {/* Fireflies — glow in forest shade */}
        <circle cx="110" cy="110" r="2.5" fill={tod === 'night' ? '#aaff44' : '#ffee44'} className="firefly-a" />
        <circle cx="220" cy="100" r="2"   fill={tod === 'night' ? '#88ff44' : '#ffdd44'} className="firefly-b" />
        <circle cx="160" cy="125" r="2.2" fill={tod === 'night' ? '#aaff66' : '#ffee55'} className="firefly-c" />
        <circle cx="75"  cy="118" r="1.8" fill={tod === 'night' ? '#88ff44' : '#ffcc44'} className="firefly-d" />
        {/* Falling leaves */}
        <g className="leaf-fall-a">
          <path d="M 0 0 Q 2 -2 4 0 Q 2 2 0 0 Z" fill={tod === 'night' ? '#4a3418' : tod === 'sunset' ? '#c45020' : '#88a040'} />
        </g>
        <g className="leaf-fall-b">
          <path d="M 0 0 Q 2 -2 4 0 Q 2 2 0 0 Z" fill={tod === 'night' ? '#3a2a14' : tod === 'sunset' ? '#a04018' : '#70903a'} />
        </g>
        <g className="leaf-fall-c">
          <path d="M 0 0 Q 1.5 -1.5 3 0 Q 1.5 1.5 0 0 Z" fill={tod === 'night' ? '#4a3418' : tod === 'sunset' ? '#c45020' : '#98b048'} />
        </g>
        {/* Deer silhouette grazing then walking off — in the middle ground */}
        {tod !== 'night' && (
          <g className="deer-walk">
            {/* Body */}
            <ellipse cx="0" cy="0" rx="7" ry="3" fill={tod === 'sunset' ? '#6a4828' : '#8a6838'} />
            {/* Neck + head */}
            <path d="M5 -1 L 9 -5 L 11 -3 L 7 1 Z" fill={tod === 'sunset' ? '#6a4828' : '#8a6838'} />
            {/* Antlers */}
            <path d="M10 -5 L 9 -8 M11 -4 L 12 -7" stroke={tod === 'sunset' ? '#4a2818' : '#6a4828'} strokeWidth="0.8" fill="none" />
            {/* Legs */}
            <rect x="-4" y="2" width="1" height="4" fill={tod === 'sunset' ? '#6a4828' : '#8a6838'} />
            <rect x="-1" y="2" width="1" height="4" fill={tod === 'sunset' ? '#6a4828' : '#8a6838'} />
            <rect x="3"  y="2" width="1" height="4" fill={tod === 'sunset' ? '#6a4828' : '#8a6838'} />
            <rect x="5"  y="2" width="1" height="4" fill={tod === 'sunset' ? '#6a4828' : '#8a6838'} />
          </g>
        )}
        {/* Owl at night */}
        {tod === 'night' && (
          <g className="owl-blink">
            <ellipse cx="320" cy="85" rx="4" ry="5" fill="#3a2a18" />
            <circle cx="318.5" cy="83" r="0.9" fill="#ffdd44" className="owl-eye" />
            <circle cx="321.5" cy="83" r="0.9" fill="#ffdd44" className="owl-eye" />
            <path d="M316 83 L 318 81 M324 83 L 322 81" stroke="#3a2a18" strokeWidth="1.2" />
          </g>
        )}
      </>
    )
  },

  mountains: ({ tod }) => {
    const mt1 = tod === 'night' ? '#1a2030' : tod === 'sunset' ? '#5a5070' : '#7a8a9a'
    const mt2 = tod === 'night' ? '#151a28' : tod === 'sunset' ? '#4a4060' : '#6a7a8a'
    const snow = tod === 'night' ? '#3a4050' : '#e8eef4'
    const groundTop = tod === 'night' ? '#101a10' : tod === 'sunset' ? '#3a5a20' : '#4a7a32'
    const groundBot = tod === 'night' ? '#0a120a' : tod === 'sunset' ? '#2a4515' : '#3a6a25'
    return (
      <>
        {/* Mountains */}
        <polygon points="0,150 70,50 140,150" fill={mt2} />
        <polygon points="60,150 160,35 260,150" fill={mt1} />
        <polygon points="200,150 290,55 360,150" fill={mt2} />
        {/* Snow caps */}
        <polygon points="145,45 160,35 175,45 165,50 150,50" fill={snow} opacity="0.9" />
        <polygon points="55,60 70,50 85,60 78,65 60,65" fill={snow} opacity="0.8" />
        <polygon points="275,65 290,55 305,65 298,70 280,70" fill={snow} opacity="0.8" />
        {/* Ground */}
        <rect x="0" y="145" width="360" height="55" fill={groundTop} />
        <rect x="0" y="185" width="360" height="15" fill={groundBot} />
        {/* Rocks */}
        <ellipse cx="50" cy="165" rx="8" ry="5" fill={tod === 'night' ? '#2a2a2a' : '#8a8a7a'} opacity="0.6" />
        <ellipse cx="300" cy="168" rx="6" ry="4" fill={tod === 'night' ? '#2a2a2a' : '#7a7a6a'} opacity="0.5" />
        <path d="M 180 150 Q 182 143, 184 150" stroke={tod === 'night' ? '#2a4020' : '#6a9a4a'} strokeWidth="1" fill="none" />
        {/* Hawk soaring across peaks */}
        <g className="hawk-soar">
          <path d="M0,-2 Q3,-6 6,-2" fill="none" stroke={tod === 'night' ? '#ccc' : '#555'} strokeWidth="1.5" />
          <path d="M6,-2 Q9,-6 12,-2" fill="none" stroke={tod === 'night' ? '#ccc' : '#555'} strokeWidth="1.5" />
        </g>
        {/* Second hawk at different altitude */}
        <g className="hawk-soar-b">
          <path d="M0,-2 Q2,-5 4,-2" fill="none" stroke={tod === 'night' ? '#999' : '#666'} strokeWidth="1.2" />
          <path d="M4,-2 Q6,-5 8,-2" fill="none" stroke={tod === 'night' ? '#999' : '#666'} strokeWidth="1.2" />
        </g>
        {/* Mountain goat silhouette on the middle peak ledge */}
        {tod !== 'night' && (
          <g className="goat-idle">
            <ellipse cx="160" cy="82" rx="3" ry="1.8" fill={tod === 'sunset' ? '#5a4838' : '#ccc8bc'} />
            <rect x="158" y="83" width="0.6" height="3" fill={tod === 'sunset' ? '#5a4838' : '#ccc8bc'} />
            <rect x="161" y="83" width="0.6" height="3" fill={tod === 'sunset' ? '#5a4838' : '#ccc8bc'} />
            {/* Head + horn */}
            <circle cx="163" cy="80.5" r="1.4" fill={tod === 'sunset' ? '#5a4838' : '#ccc8bc'} />
            <path d="M163 79 L 164 77" stroke={tod === 'sunset' ? '#3a2818' : '#6a6858'} strokeWidth="0.6" />
          </g>
        )}
        {/* Drifting snow flurries */}
        {tod === 'night' && (
          <>
            <circle cx="0" cy="0" r="0.8" fill="#fff" opacity="0.6" className="snow-flurry-a" />
            <circle cx="0" cy="0" r="0.7" fill="#fff" opacity="0.5" className="snow-flurry-b" />
            <circle cx="0" cy="0" r="0.9" fill="#fff" opacity="0.7" className="snow-flurry-c" />
          </>
        )}
      </>
    )
  },

  volcano: ({ tod }) => {
    // Painterly volcanic landscape — multi-layer silhouettes with rim-lit
    // hero crater, branching lava streams, ash plume, and cracked-earth
    // magma seams. Goes for the Alto's Odyssey / Monument Valley feel
    // rather than the previous flat-triangle look.
    const isNight    = tod === 'night'
    const rockShadow = isNight ? '#0c0407' : '#170707'
    const rockMid    = isNight ? '#1c0a06' : '#341611'
    const rockLight  = isNight ? '#3c1a08' : '#5c2614'
    const groundDark = isNight ? '#07020a' : '#150605'
    const lavaCore   = '#ffe28a'
    const lavaMid    = '#ff5a14'
    const lavaDeep   = '#b51e0a'
    const ashFill    = isNight ? '#3a2828' : '#5e4646'
    const ashHi      = isNight ? '#5d4a4a' : '#806868'
    const skyTint    = isNight ? 'rgba(50,4,4,0.55)' : 'rgba(135,28,5,0.35)'
    return (
      <>
        <defs>
          {/* Hero volcano body gradient — shadow side → crater-lit side */}
          <linearGradient id="volcMain" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"  stopColor={rockShadow} />
            <stop offset="55%" stopColor={rockMid} />
            <stop offset="100%" stopColor={rockLight} />
          </linearGradient>
          {/* Crater inner glow — hottest at center, fading to magma red */}
          <radialGradient id="craterGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%"   stopColor="#fff5b8" stopOpacity="1" />
            <stop offset="40%"  stopColor={lavaCore} stopOpacity="0.95" />
            <stop offset="80%"  stopColor={lavaMid} stopOpacity="0.55" />
            <stop offset="100%" stopColor={lavaDeep} stopOpacity="0" />
          </radialGradient>
          {/* Lava-stream gradient — bright top, deepening red downstream */}
          <linearGradient id="lavaStream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={lavaCore} />
            <stop offset="35%"  stopColor={lavaMid} />
            <stop offset="100%" stopColor={lavaDeep} />
          </linearGradient>
          {/* Ash plume gradient — opaque base, fades up */}
          <linearGradient id="ashPlume" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%"   stopColor={ashFill} stopOpacity="0.85" />
            <stop offset="100%" stopColor={ashHi}   stopOpacity="0" />
          </linearGradient>
          {/* Heat-haze atmospheric well rising from ground */}
          <radialGradient id="heatHaze" cx="50%" cy="100%" r="70%">
            <stop offset="0%"   stopColor={lavaMid} stopOpacity="0.32" />
            <stop offset="100%" stopColor={lavaMid} stopOpacity="0" />
          </radialGradient>
          {/* Glow filter — soft bloom on lava streams + crater */}
          <filter id="lavaGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Volcanic sky tint — sits above mountains, gives the scene heat */}
        <rect x="0" y="0" width="360" height="155" fill={skyTint} />
        {/* Atmospheric heat-haze well from the ground */}
        <ellipse cx="180" cy="195" rx="200" ry="80" fill="url(#heatHaze)" />

        {/* ── Background silhouette mountains (atmospheric haze) ── */}
        <path
          d="M -10 158 L 40 110 L 70 130 L 110 92 L 145 130 L 175 158 Z"
          fill={rockShadow} opacity="0.5"
        />
        <path
          d="M 215 158 L 248 118 L 282 130 L 320 88 L 360 128 L 380 158 Z"
          fill={rockShadow} opacity="0.45"
        />

        {/* ── Mid-back sister volcano (right, lower) ── */}
        <path
          d="M 235 158 L 258 88 L 266 82 L 274 88 L 318 158 Z"
          fill={rockMid} opacity="0.78"
        />
        {/* Sister crater glow */}
        <ellipse cx="266" cy="88" rx="6" ry="2" fill={lavaMid} opacity="0.7" />
        <ellipse cx="266" cy="87" rx="3" ry="1" fill={lavaCore} opacity="0.85" />

        {/* ── HERO VOLCANO ── */}
        {/* Rim-light halo behind crater */}
        <circle cx="180" cy="58" r="46" fill={lavaMid} opacity="0.16" />
        {/* Main body — natural silhouette curve, not a pure triangle */}
        <path
          d="M 68 158 L 102 130 L 126 96 L 146 70 L 162 58 L 178 50
             L 196 52 L 212 64 L 232 90 L 252 118 L 278 146 L 292 158 Z"
          fill="url(#volcMain)"
        />
        {/* Left ridge accent — defines rock face shadow */}
        <path
          d="M 178 50 L 164 80 L 146 112 L 130 138 L 112 158"
          stroke={rockShadow} strokeWidth="1.4" fill="none" opacity="0.6"
        />
        {/* Right rim highlight — lit by crater */}
        <path
          d="M 196 52 L 216 80 L 234 108 L 260 140"
          stroke="#7a3015" strokeWidth="1.2" fill="none" opacity="0.85"
        />
        {/* Secondary ridge wrinkle */}
        <path
          d="M 182 76 L 174 100 L 168 130"
          stroke={rockShadow} strokeWidth="0.8" fill="none" opacity="0.45"
        />

        {/* Crater rim — slightly elliptical, with glowing center */}
        <ellipse cx="182" cy="54" rx="20" ry="7" fill={rockShadow} />
        <ellipse cx="182" cy="54" rx="15" ry="4.5" fill="url(#craterGlow)" />
        <ellipse cx="182" cy="52" rx="10" ry="2.6" fill="#fff2c8" opacity="0.9" />

        {/* ── Lava streams — branching down the volcano face ── */}
        <g filter="url(#lavaGlow)">
          {/* Main left stream */}
          <path
            d="M 174 58 Q 170 84 165 104 Q 161 126 168 146 L 174 158
               L 170 158 L 161 146 Q 156 126 161 104 Q 165 84 168 58 Z"
            fill="url(#lavaStream)"
          />
          {/* Main right stream */}
          <path
            d="M 190 58 Q 194 82 198 104 Q 200 128 194 148 L 198 158
               L 202 158 L 202 148 Q 207 128 202 104 Q 196 82 192 58 Z"
            fill="url(#lavaStream)" opacity="0.94"
          />
          {/* Thin center branch */}
          <path
            d="M 182 60 Q 184 90 185 118 Q 186 138 184 158"
            stroke={lavaCore} strokeWidth="1.2" fill="none" opacity="0.92"
          />
        </g>
        {/* Lava drip-splashes along the flow */}
        <circle cx="166" cy="120" r="2.2" fill={lavaCore} opacity="0.95" className="lava-pulse" />
        <circle cx="200" cy="132" r="1.8" fill={lavaMid}  opacity="0.9"  className="lava-pulse" style={{animationDelay:'0.4s'}} />
        <circle cx="171" cy="150" r="1.4" fill={lavaCore} opacity="0.95" className="lava-pulse" style={{animationDelay:'0.8s'}} />

        {/* ── Ash plume — layered painterly puffs rising from crater ── */}
        <g className="smoke-puff" opacity="0.85">
          <ellipse cx="180" cy="38" rx="13" ry="8" fill="url(#ashPlume)" />
          <ellipse cx="166" cy="28" rx="11" ry="7" fill="url(#ashPlume)" opacity="0.9" />
          <ellipse cx="194" cy="26" rx="10" ry="6" fill="url(#ashPlume)" opacity="0.85" />
          <ellipse cx="174" cy="18" rx="14" ry="7" fill="url(#ashPlume)" opacity="0.75" />
          <ellipse cx="196" cy="12" rx="11" ry="6" fill="url(#ashPlume)" opacity="0.6" />
          <ellipse cx="160" cy="8"  rx="15" ry="6" fill="url(#ashPlume)" opacity="0.5" />
        </g>
        {/* Wind-blown secondary ash drifting right */}
        <g className="smoke-puff-b" opacity="0.4">
          <ellipse cx="208" cy="20" rx="9"  ry="5" fill={ashHi} />
          <ellipse cx="224" cy="10" rx="12" ry="5" fill={ashHi} />
          <ellipse cx="240" cy="4"  rx="10" ry="4" fill={ashHi} />
        </g>

        {/* ── Falling embers from the crater ── */}
        <circle cx="170" cy="50" r="1.6" fill={lavaCore}  className="ember-a" style={{'--ex':'14px'}}  opacity="0.95" />
        <circle cx="178" cy="44" r="1.2" fill="#ff7800"   className="ember-b" style={{'--ex':'-18px'}} opacity="0.85" />
        <circle cx="186" cy="52" r="1.4" fill={lavaCore}  className="ember-c" style={{'--ex':'22px'}}  opacity="0.95" />
        <circle cx="180" cy="58" r="1"   fill="#ffb040"   className="ember-d" style={{'--ex':'-8px'}}  opacity="0.9" />
        <circle cx="192" cy="62" r="1.1" fill="#ff5a14"   className="ember-a" style={{'--ex':'10px',animationDelay:'0.6s'}} opacity="0.85" />

        {/* ── Ground: charred crust + glowing horizon band + magma seams ── */}
        <rect x="0" y="155" width="360" height="45" fill={groundDark} />
        {/* Horizon glow band — gives the impression of a hot earth */}
        <rect x="0" y="155" width="360" height="5" fill={lavaDeep} opacity="0.4" />
        <rect x="0" y="157" width="360" height="2" fill={lavaMid}  opacity="0.3" />

        {/* Cracked-earth magma seams across the ground */}
        <g opacity="0.85">
          <path d="M 18 174 L 44 171 L 60 178 L 82 173 L 108 180"
            stroke={lavaMid} strokeWidth="1.6" fill="none" className="lava-flow" />
          <path d="M 108 180 L 128 184 L 148 178 L 164 188"
            stroke={lavaCore} strokeWidth="0.8" fill="none" opacity="0.85" />
          <path d="M 232 192 L 262 188 L 292 195 L 320 190 L 348 196"
            stroke={lavaMid} strokeWidth="1.5" fill="none" className="lava-flow" style={{animationDelay:'0.3s'}} />
          <path d="M 32 192 L 60 195 L 92 190 L 116 197"
            stroke={lavaDeep} strokeWidth="1.2" fill="none" opacity="0.7" />
        </g>

        {/* ── Central lava pool — focal point at volcano base ── */}
        <ellipse cx="182" cy="180" rx="44" ry="9"   fill={lavaDeep} opacity="0.6" />
        <ellipse cx="182" cy="180" rx="34" ry="7"   fill={lavaMid}  className="lava-pulse" />
        <ellipse cx="182" cy="180" rx="22" ry="4.5" fill={lavaCore} className="lava-pulse" style={{animationDelay:'0.5s'}} />
        <ellipse cx="182" cy="180" rx="11" ry="2.2" fill="#fff2c8"  className="lava-pulse" style={{animationDelay:'1s'}} opacity="0.75" />
        {/* Specular highlights on pool surface */}
        <ellipse cx="172" cy="178" rx="6" ry="1"   fill="#fff" opacity="0.35" />
        <ellipse cx="196" cy="181" rx="4" ry="0.8" fill="#fff" opacity="0.28" />

        {/* ── Foreground rocks with rim-light from crater ── */}
        <g>
          <ellipse cx="42"  cy="170" rx="16" ry="7" fill={groundDark} />
          <ellipse cx="42"  cy="168" rx="14" ry="6" fill={rockMid} />
          <path d="M 32 168 Q 38 162 50 165" stroke={lavaMid} strokeWidth="0.8" fill="none" opacity="0.55" />
        </g>
        <g>
          <ellipse cx="298" cy="172" rx="13" ry="6" fill={groundDark} />
          <ellipse cx="298" cy="170" rx="11" ry="5" fill={rockMid} />
          <path d="M 290 170 Q 296 166 305 169" stroke={lavaMid} strokeWidth="0.7" fill="none" opacity="0.5" />
        </g>
        <g>
          <ellipse cx="328" cy="178" rx="14" ry="5" fill={groundDark} />
          <ellipse cx="328" cy="176" rx="12" ry="4" fill={rockMid} />
        </g>
        <g>
          <ellipse cx="76" cy="190" rx="9" ry="3" fill={rockMid} opacity="0.85" />
        </g>
      </>
    )
  },

  skyislands: ({ tod }) => {
    const grassFill  = tod === 'night' ? '#1a3010' : '#4a8030'
    const islandFill = tod === 'night' ? '#2a2015' : '#7a5535'
    const treeTrunk  = tod === 'night' ? '#2a1508' : '#5e3a1f'
    const treeLeaf   = tod === 'night' ? '#1a3818' : '#3e7028'
    const waterCol   = tod === 'night' ? '#1a3060' : '#5aaae8'
    return (
      <>
        {/* Rainbow arc (day/morning only) */}
        {(tod === 'day' || tod === 'morning') && (
          <path d="M 20 160 Q 180 40 340 160" fill="none" stroke="url(#rainbowGrad)" strokeWidth="5" opacity="0.35" className="rainbow-arc" />
        )}
        <defs>
          <linearGradient id="rainbowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#f87171" />
            <stop offset="25%"  stopColor="#facc15" />
            <stop offset="50%"  stopColor="#4ade80" />
            <stop offset="75%"  stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>
        {/* Small left island */}
        <g className="island-float-b">
          <ellipse cx="42" cy="132" rx="30" ry="9"  fill={islandFill} />
          <ellipse cx="42" cy="126" rx="30" ry="6"  fill={grassFill} />
          <path d="M12,132 Q42,148 72,132" fill={tod === 'night' ? '#1a1005' : '#6b4423'} opacity="0.6" />
        </g>
        {/* Small right island */}
        <g className="island-float-c">
          <ellipse cx="312" cy="118" rx="36" ry="10" fill={islandFill} />
          <ellipse cx="312" cy="112" rx="36" ry="7"  fill={grassFill} />
          <path d="M276,118 Q312,136 348,118" fill={tod === 'night' ? '#1a1005' : '#6b4423'} opacity="0.6" />
          {/* Tiny tree */}
          <rect x="309" y="100" width="4" height="12" fill={treeTrunk} />
          <circle cx="311" cy="96" r="8" fill={treeLeaf} />
        </g>
        {/* Main center island */}
        <g className="island-float">
          <ellipse cx="180" cy="158" rx="85" ry="16" fill={islandFill} />
          <ellipse cx="180" cy="148" rx="85" ry="9"  fill={grassFill} />
          <path d="M95,158 Q180,182 265,158" fill={tod === 'night' ? '#1a1005' : '#6b4423'} opacity="0.65" />
          {/* Trees on main island */}
          <rect x="140" y="129" width="5" height="19" fill={treeTrunk} />
          <circle cx="142" cy="123" r="11" fill={treeLeaf} />
          <circle cx="142" cy="119" r="8"  fill={tod === 'night' ? '#224828' : '#4e8a38'} />
          <rect x="200" y="132" width="4" height="16" fill={treeTrunk} />
          <circle cx="202" cy="127" r="9"  fill={treeLeaf} />
          {/* Waterfall off edge */}
          <path d="M235,148 Q237,162 240,175" stroke={waterCol} strokeWidth="3" fill="none" className="waterfall-flow" opacity="0.75" />
          <path d="M239,151 Q241,165 243,178" stroke={waterCol} strokeWidth="1.8" fill="none" className="waterfall-flow" opacity="0.5" style={{animationDelay:'0.4s'}} />
          {/* Mist at base of waterfall */}
          <ellipse cx="241" cy="178" rx="8" ry="3" fill={waterCol} opacity="0.25" />
        </g>
      </>
    )
  },

  // ─── City rooftop ───
  city: ({ tod }) => {
    const bldgDark  = tod === 'night' ? '#0a0e1c' : tod === 'sunset' ? '#2a1e3c' : '#4a5068'
    const bldgMid   = tod === 'night' ? '#10162a' : tod === 'sunset' ? '#3a2a4e' : '#5a6078'
    const bldgLight = tod === 'night' ? '#161c36' : tod === 'sunset' ? '#4a3560' : '#6e748c'
    const windowOn  = tod === 'night' ? '#ffd788' : tod === 'sunset' ? '#ffb060' : '#c8e4f4'
    const roofCol   = tod === 'night' ? '#1a2040' : tod === 'sunset' ? '#3a284a' : '#6a7088'
    return (
      <>
        {/* Back skyline — far buildings */}
        <rect x="0"   y="90"  width="30" height="70" fill={bldgDark} />
        <rect x="35"  y="80"  width="25" height="80" fill={bldgMid} />
        <rect x="62"  y="95"  width="18" height="65" fill={bldgDark} />
        <rect x="82"  y="72"  width="32" height="88" fill={bldgLight} />
        <rect x="116" y="85"  width="22" height="75" fill={bldgMid} />
        <rect x="140" y="70"  width="28" height="90" fill={bldgDark} />
        <rect x="170" y="60"  width="35" height="100" fill={bldgMid} />
        <rect x="207" y="82"  width="20" height="78" fill={bldgLight} />
        <rect x="230" y="75"  width="30" height="85" fill={bldgDark} />
        <rect x="262" y="90"  width="22" height="70" fill={bldgMid} />
        <rect x="285" y="68"  width="28" height="92" fill={bldgLight} />
        <rect x="315" y="78"  width="25" height="82" fill={bldgMid} />
        <rect x="342" y="95"  width="18" height="65" fill={bldgDark} />

        {/* Lit windows — grid of tiny squares with flicker */}
        {[...Array(60)].map((_, i) => {
          const col = i % 10
          const row = Math.floor(i / 10)
          const x = 10 + col * 34 + (row % 2) * 6
          const y = 80 + row * 12
          // deterministic-ish "on" pattern
          const on = (i * 37) % 11 < 6
          return (
            <rect
              key={i}
              x={x} y={y} width="3" height="3"
              fill={on ? windowOn : '#1a1e2a'}
              opacity={on ? (tod === 'day' ? 0.2 : 0.9) : 0.3}
              className={on && i % 7 === 0 ? 'window-flicker' : ''}
            />
          )
        })}

        {/* Foreground rooftop */}
        <rect x="0" y="155" width="360" height="45" fill={roofCol} />
        <rect x="0" y="152" width="360" height="4" fill={tod === 'night' ? '#0a0d1e' : '#3a4058'} />
        {/* Rooftop details */}
        <rect x="40" y="140" width="14" height="15" fill={bldgLight} />
        <rect x="40" y="138" width="14" height="3" fill={tod === 'night' ? '#0a0d1e' : '#3a4058'} />
        <rect x="280" y="134" width="18" height="21" fill={bldgMid} />
        <rect x="280" y="132" width="18" height="3" fill={tod === 'night' ? '#0a0d1e' : '#3a4058'} />
        {/* Antenna + blinking light */}
        <rect x="310" y="110" width="1" height="26" fill={tod === 'night' ? '#aaa' : '#2a2a2a'} />
        <circle cx="310.5" cy="108" r="1.4" fill="#f43f5e" className="antenna-blink" />
        {/* Smoke from chimney */}
        <circle cx="47" cy="135" r="3" fill={tod === 'night' ? '#333' : '#ccc'} opacity="0.4" className="smoke-puff" />
        <circle cx="50" cy="133" r="2" fill={tod === 'night' ? '#333' : '#bbb'} opacity="0.3" className="smoke-puff-b" />

        {/* Neon sign — sunset/night */}
        {(tod === 'night' || tod === 'sunset') && (
          <g className="neon-sign">
            <rect x="180" y="115" width="24" height="8" fill="none" stroke="#ec4899" strokeWidth="0.8" rx="1" />
            <rect x="183" y="118" width="3" height="2" fill="#ec4899" />
            <rect x="188" y="118" width="3" height="2" fill="#f472b6" />
            <rect x="193" y="118" width="3" height="2" fill="#ec4899" />
            <rect x="198" y="118" width="3" height="2" fill="#f472b6" />
          </g>
        )}

        {/* Flying drone blinker */}
        <g className="drone-fly">
          <rect x="-3" y="-0.5" width="6" height="1.2" fill={tod === 'night' ? '#222' : '#444'} />
          <circle cx="-2.5" cy="0" r="0.6" fill="#22d3ee" className="antenna-blink" />
          <circle cx="2.5"  cy="0" r="0.6" fill="#f43f5e" className="antenna-blink" style={{animationDelay:'0.5s'}} />
        </g>

        {/* Pigeon hopping on rooftop */}
        <g className="pigeon-hop">
          <ellipse cx="0" cy="0" rx="3" ry="1.5" fill={tod === 'night' ? '#666' : '#9ca3af'} />
          <circle cx="2.4" cy="-1" r="1.1" fill={tod === 'night' ? '#666' : '#9ca3af'} />
          <path d="M 3.5 -1 L 4.6 -0.5" stroke="#f59e0b" strokeWidth="0.4" />
          <rect x="-1" y="1.4" width="0.6" height="1.4" fill="#f59e0b" />
          <rect x="0.6" y="1.4" width="0.6" height="1.4" fill="#f59e0b" />
        </g>
      </>
    )
  },

  // ─── Tundra / aurora ───
  tundra: ({ tod }) => {
    const snowFill   = tod === 'night' ? '#1a2438' : tod === 'sunset' ? '#8a7a9a' : '#e4edf4'
    const snowShadow = tod === 'night' ? '#0a1020' : tod === 'sunset' ? '#5a4a68' : '#b8c4d4'
    const iceCol     = tod === 'night' ? '#1a2c4a' : '#6a90b8'
    const pineTrunk  = tod === 'night' ? '#1a0e05' : '#3a1f10'
    const pineLeaf   = tod === 'night' ? '#0a1a18' : tod === 'sunset' ? '#2a4030' : '#2a5a3a'
    return (
      <>
        {/* Aurora — night only */}
        {tod === 'night' && (
          <>
            <defs>
              <linearGradient id="auroraGrad" x1="0%" y1="0%" x2="30%" y2="100%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0" />
                <stop offset="40%" stopColor="#34d399" stopOpacity="0.55" />
                <stop offset="70%" stopColor="#60a5fa" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M 20 15 Q 100 40 170 20 Q 240 5 340 30 L 340 70 Q 240 50 170 65 Q 100 80 20 60 Z"
              fill="url(#auroraGrad)" className="aurora-wave" />
            <path d="M 40 40 Q 120 65 200 45 Q 280 30 340 55 L 340 85 Q 280 70 200 85 Q 120 100 40 80 Z"
              fill="url(#auroraGrad)" opacity="0.5" className="aurora-wave-b" />
          </>
        )}
        {/* Back ice mountains */}
        <polygon points="0,150 60,80 140,150" fill={snowShadow} />
        <polygon points="100,150 180,65 260,150" fill={snowFill} />
        <polygon points="220,150 300,90 360,150" fill={snowShadow} />
        {/* Peaks */}
        <polygon points="170,75 180,65 190,75" fill={tod === 'night' ? '#2a3a58' : '#fff'} opacity="0.9" />
        <polygon points="55,90 60,80 65,90" fill={tod === 'night' ? '#2a3a58' : '#fff'} opacity="0.8" />
        <polygon points="295,100 300,90 305,100" fill={tod === 'night' ? '#2a3a58' : '#fff'} opacity="0.8" />

        {/* Frozen lake in foreground */}
        <rect x="0" y="150" width="360" height="50" fill={iceCol} />
        <rect x="0" y="188" width="360" height="12" fill={tod === 'night' ? '#0f1a2e' : '#4a70a0'} />
        {/* Ice highlights */}
        <path d="M 30 160 L 80 158" stroke={tod === 'night' ? '#3a5078' : '#c4e0ff'} strokeWidth="0.8" opacity="0.5" />
        <path d="M 200 170 L 250 168" stroke={tod === 'night' ? '#3a5078' : '#c4e0ff'} strokeWidth="0.8" opacity="0.5" />

        {/* Pine trees */}
        {[40, 88, 310, 335].map((x, i) => (
          <g key={i}>
            <rect x={x} y="130" width="2" height="18" fill={pineTrunk} />
            <polygon points={`${x - 5},130 ${x + 1},118 ${x + 7},130`} fill={pineLeaf} />
            <polygon points={`${x - 4},123 ${x + 1},112 ${x + 6},123`} fill={pineLeaf} />
            <polygon points={`${x - 3},115 ${x + 1},107 ${x + 5},115`} fill={pineLeaf} />
          </g>
        ))}

        {/* Falling snow */}
        {[...Array(10)].map((_, i) => (
          <circle
            key={i}
            cx={20 + i * 35} cy="0" r={0.8 + (i % 3) * 0.4}
            fill="#fff"
            opacity="0.8"
            className={`snow-fall-${i % 3}`}
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        ))}

        {/* Wandering arctic fox silhouette on the lake */}
        {tod !== 'night' && (
          <g className="fox-trot">
            <ellipse cx="0" cy="0" rx="5" ry="2" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
            <circle cx="4" cy="-1" r="1.8" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
            <path d="M4 -2.5 L 5 -4 L 6 -2.5 Z" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
            <path d="M-5 -1 Q -8 -3 -9 -1" stroke={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} strokeWidth="1.5" fill="none" />
            {/* Legs */}
            <rect x="-3" y="1.5" width="0.8" height="3" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
            <rect x="-0.5" y="1.5" width="0.8" height="3" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
            <rect x="2" y="1.5" width="0.8" height="3" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
            <rect x="4" y="1.5" width="0.8" height="3" fill={tod === 'sunset' ? '#c4b4a0' : '#f4ecdc'} />
          </g>
        )}
      </>
    )
  },

  // ─── Desert ───
  desert: ({ tod }) => {
    const duneFront  = tod === 'night' ? '#2a1e18' : tod === 'sunset' ? '#c46838' : '#e8b878'
    const duneMid    = tod === 'night' ? '#1e150f' : tod === 'sunset' ? '#a04820' : '#d4a058'
    const duneBack   = tod === 'night' ? '#1a120c' : tod === 'sunset' ? '#803818' : '#c48a40'
    const cactusCol  = tod === 'night' ? '#0f2a1a' : tod === 'sunset' ? '#3a5028' : '#4a7038'
    const tumbleCol  = tod === 'night' ? '#3a2a18' : '#8a6a38'
    return (
      <>
        {/* Heat shimmer layer (day/sunset only) */}
        {tod !== 'night' && (
          <rect x="0" y="120" width="360" height="35" fill={tod === 'sunset' ? '#ffaa6022' : '#fff1b922'} className="heat-shimmer" />
        )}
        {/* Dunes */}
        <path d="M 0 160 Q 80 130 160 155 Q 240 180 360 150 L 360 200 L 0 200 Z" fill={duneBack} />
        <path d="M 0 175 Q 90 155 200 175 Q 280 190 360 170 L 360 200 L 0 200 Z" fill={duneMid} />
        <path d="M 0 185 Q 100 170 220 188 Q 300 195 360 182 L 360 200 L 0 200 Z" fill={duneFront} />
        {/* Sand ripples */}
        <path d="M 60 172 Q 80 170 100 172" stroke={tod === 'night' ? '#0e0a06' : '#b88a50'} strokeWidth="0.6" fill="none" opacity="0.4" />
        <path d="M 240 184 Q 260 182 280 184" stroke={tod === 'night' ? '#0e0a06' : '#b88a50'} strokeWidth="0.6" fill="none" opacity="0.4" />

        {/* Saguaro cactus main */}
        <g>
          <rect x="268" y="125" width="6" height="38" rx="2" fill={cactusCol} />
          <path d="M 268 138 L 262 138 L 262 128 L 264 128 L 264 136 L 268 136" fill={cactusCol} />
          <path d="M 274 132 L 280 132 L 280 122 L 278 122 L 278 130 L 274 130" fill={cactusCol} />
          {/* cactus ridges */}
          <line x1="271" y1="127" x2="271" y2="161" stroke={tod === 'night' ? '#1f3022' : '#3a5a28'} strokeWidth="0.5" />
        </g>
        {/* Small cactus */}
        <g>
          <rect x="78" y="148" width="4" height="16" rx="1" fill={cactusCol} />
          <path d="M 78 154 L 74 154 L 74 150 L 75 150 L 75 152 L 78 152" fill={cactusCol} />
        </g>
        {/* Tiny rocks */}
        <ellipse cx="40"  cy="185" rx="5" ry="2" fill={tod === 'night' ? '#2a1a10' : '#8a5828'} opacity="0.7" />
        <ellipse cx="180" cy="192" rx="4" ry="1.5" fill={tod === 'night' ? '#2a1a10' : '#8a5828'} opacity="0.6" />
        <ellipse cx="320" cy="188" rx="6" ry="2" fill={tod === 'night' ? '#2a1a10' : '#8a5828'} opacity="0.7" />

        {/* Vulture circling high */}
        {tod !== 'night' && (
          <g className="vulture-circle">
            <path d="M -4 0 Q 0 -3 4 0" fill="none" stroke={tod === 'sunset' ? '#2a1a0a' : '#3a2a1a'} strokeWidth="1.2" />
          </g>
        )}
        {/* Second vulture */}
        {tod !== 'night' && (
          <g className="vulture-circle-b">
            <path d="M -4 0 Q 0 -3 4 0" fill="none" stroke={tod === 'sunset' ? '#2a1a0a' : '#3a2a1a'} strokeWidth="1" />
          </g>
        )}

        {/* Tumbleweed rolling */}
        <g className="tumbleweed-roll">
          <circle cx="0" cy="0" r="5" fill="none" stroke={tumbleCol} strokeWidth="0.6" />
          <path d="M -4 -2 L 4 2 M -4 2 L 4 -2 M -5 0 L 5 0 M 0 -5 L 0 5"
            stroke={tumbleCol} strokeWidth="0.5" fill="none" />
          <circle cx="-1" cy="-1" r="2" fill="none" stroke={tumbleCol} strokeWidth="0.4" />
          <circle cx="2" cy="1" r="1.5" fill="none" stroke={tumbleCol} strokeWidth="0.4" />
        </g>

        {/* Coyote silhouette at night */}
        {tod === 'night' && (
          <g className="coyote-prowl">
            <ellipse cx="0" cy="0" rx="5" ry="2" fill="#1a0e05" />
            <path d="M 4 -1 L 7 -3 L 8 -1 Z" fill="#1a0e05" />
            <path d="M -5 -1 Q -8 -3 -8 0" stroke="#1a0e05" strokeWidth="1.3" fill="none" />
            <rect x="-3" y="1.5" width="0.6" height="3" fill="#1a0e05" />
            <rect x="-1" y="1.5" width="0.6" height="3" fill="#1a0e05" />
            <rect x="2" y="1.5" width="0.6" height="3" fill="#1a0e05" />
            <rect x="4" y="1.5" width="0.6" height="3" fill="#1a0e05" />
          </g>
        )}
      </>
    )
  },

  // ─── Crystal cave ───
  crystal_cave: ({ tod }) => {
    // This env is indoor — ignores tod for sky, uses a fixed dark palette + glow crystals
    const wall  = '#0a0612'
    const wallHi = '#140a22'
    const ground = '#080410'
    return (
      <>
        {/* Override sky — cave ceiling */}
        <rect x="0" y="0" width="360" height="200" fill={wall} />
        {/* Ceiling rocks */}
        <polygon points="0,0 40,0 55,22 20,20" fill={wallHi} />
        <polygon points="80,0 140,0 155,28 95,25" fill={wallHi} />
        <polygon points="200,0 280,0 290,30 210,28" fill={wallHi} />
        <polygon points="320,0 360,0 360,25 330,22" fill={wallHi} />
        {/* Stalactites */}
        <polygon points="40,0 48,22 56,0" fill="#120a20" />
        <polygon points="120,0 128,30 136,0" fill="#120a20" />
        <polygon points="230,0 238,25 246,0" fill="#120a20" />
        <polygon points="300,0 308,22 316,0" fill="#120a20" />
        {/* Floor with rocks */}
        <rect x="0" y="150" width="360" height="50" fill={ground} />
        <ellipse cx="0" cy="155" rx="60" ry="8" fill={wallHi} />
        <ellipse cx="360" cy="158" rx="70" ry="10" fill={wallHi} />
        <polygon points="260,180 275,168 290,180" fill="#100818" />
        <polygon points="40,185 55,172 70,185" fill="#100818" />

        {/* Stalagmites */}
        <polygon points="150,200 158,155 166,200" fill="#0e0618" />
        <polygon points="200,200 207,163 214,200" fill="#0e0618" />

        {/* Glowing crystals (purple/pink/cyan) */}
        <g className="crystal-glow-a">
          <polygon points="80,155 85,130 90,155" fill="#a78bfa" opacity="0.9" />
          <polygon points="82,155 85,135 88,155" fill="#c4b5fd" opacity="0.7" />
        </g>
        <g className="crystal-glow-b">
          <polygon points="280,158 286,135 294,158" fill="#22d3ee" opacity="0.85" />
          <polygon points="282,158 286,140 290,158" fill="#67e8f9" opacity="0.6" />
        </g>
        <g className="crystal-glow-c">
          <polygon points="170,160 175,140 182,160" fill="#f472b6" opacity="0.85" />
        </g>
        <g className="crystal-glow-a" style={{animationDelay:'0.8s'}}>
          <polygon points="230,160 234,145 240,160" fill="#a78bfa" opacity="0.7" />
        </g>
        <g className="crystal-glow-b" style={{animationDelay:'1.5s'}}>
          <polygon points="110,162 113,150 118,162" fill="#22d3ee" opacity="0.6" />
        </g>

        {/* Water drip from stalactite */}
        <circle cx="48" cy="0" r="1" fill="#60a5fa" opacity="0.7" className="cave-drip-a" />
        <circle cx="128" cy="0" r="1" fill="#60a5fa" opacity="0.7" className="cave-drip-b" />
        <circle cx="238" cy="0" r="1" fill="#60a5fa" opacity="0.7" className="cave-drip-c" />

        {/* Floating glow motes */}
        {[...Array(6)].map((_, i) => (
          <circle
            key={i}
            cx={50 + i * 52}
            cy={90 + (i % 3) * 15}
            r="1.3"
            fill={i % 3 === 0 ? '#a78bfa' : i % 3 === 1 ? '#22d3ee' : '#f472b6'}
            opacity="0.8"
            className={`mote-float-${i % 3}`}
            style={{ animationDelay: `${i * 0.5}s` }}
          />
        ))}

        {/* Bat flitting across ceiling */}
        <g className="bat-flit">
          <ellipse cx="0" cy="0" rx="1.4" ry="1" fill="#1a0a1a" />
          <path d="M -4 0 Q -2 -2 0 0 Q 2 -2 4 0" fill="#1a0a1a" className="bat-wings" />
        </g>

        {/* Glowworms on ceiling */}
        <circle cx="60" cy="18" r="0.8" fill="#bef264" opacity="0.9" className="firefly-a" />
        <circle cx="180" cy="12" r="0.9" fill="#a3e635" opacity="0.85" className="firefly-b" />
        <circle cx="300" cy="16" r="0.7" fill="#bef264" opacity="0.9" className="firefly-c" />
        <circle cx="230" cy="22" r="0.8" fill="#a3e635" opacity="0.85" className="firefly-d" />
      </>
    )
  },

  // ─── Canyon ───
  canyon: ({ tod }) => {
    const wallFront = tod === 'night' ? '#1a0e08' : tod === 'sunset' ? '#8a3010' : tod === 'morning' ? '#c45830' : '#c45838'
    const wallMid   = tod === 'night' ? '#140b06' : tod === 'sunset' ? '#6a2008' : tod === 'morning' ? '#a84020' : '#a84020'
    const wallBack  = tod === 'night' ? '#0e0804' : tod === 'sunset' ? '#501808' : tod === 'morning' ? '#8a3018' : '#8a3018'
    const stripeA   = tod === 'night' ? '#200c08' : tod === 'sunset' ? '#a04828' : '#d47040'
    const stripeB   = tod === 'night' ? '#0c0604' : tod === 'sunset' ? '#582010' : '#b85830'
    const floorCol  = tod === 'night' ? '#1e1408' : tod === 'sunset' ? '#8a4818' : tod === 'morning' ? '#c4904a' : '#d4a060'
    const floorBot  = tod === 'night' ? '#120e06' : tod === 'sunset' ? '#6a3810' : tod === 'morning' ? '#b07838' : '#b88040'
    const riverCol  = tod === 'night' ? '#1a2838' : tod === 'sunset' ? '#4a7098' : '#7ab4d0'
    return (
      <>
        {/* Distant mesa silhouette in center background */}
        <rect x="130" y="60" width="100" height="90" fill={wallBack} opacity="0.75" />
        <polygon points="130,60 155,40 205,40 230,60" fill={wallBack} opacity="0.9" />
        {/* Mesa strata */}
        <rect x="130" y="74" width="100" height="4" fill={stripeA} opacity="0.45" />
        <rect x="130" y="94" width="100" height="3" fill={stripeB} opacity="0.4" />
        <rect x="130" y="112" width="100" height="3" fill={stripeA} opacity="0.35" />

        {/* Left canyon wall — main mass */}
        <polygon points="0,0 0,200 110,200 110,160 90,120 105,80 80,40 50,0" fill={wallFront} />
        {/* Left wall inner shadow layers */}
        <polygon points="0,0 50,0 75,30 95,70 90,90 85,110 0,110" fill={wallMid} opacity="0.8" />
        <polygon points="0,0 40,0 55,20 0,60" fill={wallBack} opacity="0.65" />
        {/* Left wall horizontal strata */}
        <path d="M 0 44 Q 30 41 55 49 Q 70 52 76 60" stroke={stripeA} strokeWidth="2.5" fill="none" opacity="0.5" />
        <path d="M 0 74 Q 40 71 70 77 Q 82 80 91 88" stroke={stripeB} strokeWidth="2" fill="none" opacity="0.45" />
        <path d="M 0 104 Q 35 101 66 107 Q 85 111 95 118" stroke={stripeA} strokeWidth="1.5" fill="none" opacity="0.4" />
        <path d="M 0 132 Q 50 129 80 135 Q 96 138 106 144" stroke={stripeB} strokeWidth="1.5" fill="none" opacity="0.38" />

        {/* Right canyon wall — main mass */}
        <polygon points="360,0 360,200 250,200 250,160 270,120 255,80 280,40 310,0" fill={wallFront} />
        {/* Right wall inner shadow layers */}
        <polygon points="360,0 310,0 285,30 265,70 270,90 275,110 360,110" fill={wallMid} opacity="0.8" />
        <polygon points="360,0 320,0 305,20 360,60" fill={wallBack} opacity="0.65" />
        {/* Right wall horizontal strata */}
        <path d="M 360 44 Q 330 41 305 49 Q 290 52 284 60" stroke={stripeA} strokeWidth="2.5" fill="none" opacity="0.5" />
        <path d="M 360 74 Q 320 71 290 77 Q 278 80 269 88" stroke={stripeB} strokeWidth="2" fill="none" opacity="0.45" />
        <path d="M 360 104 Q 325 101 294 107 Q 275 111 265 118" stroke={stripeA} strokeWidth="1.5" fill="none" opacity="0.4" />
        <path d="M 360 132 Q 310 129 280 135 Q 264 138 254 144" stroke={stripeB} strokeWidth="1.5" fill="none" opacity="0.38" />

        {/* Rockfall debris at base of both walls */}
        <ellipse cx="122" cy="162" rx="7" ry="3" fill={wallMid} opacity="0.8" />
        <ellipse cx="106" cy="169" rx="4.5" ry="2" fill={wallFront} opacity="0.7" />
        <ellipse cx="242" cy="160" rx="6" ry="2.5" fill={wallMid} opacity="0.75" />
        <ellipse cx="257" cy="167" rx="4" ry="2" fill={wallFront} opacity="0.7" />

        {/* Canyon floor */}
        <rect x="0" y="155" width="360" height="45" fill={floorCol} />
        <rect x="0" y="185" width="360" height="15" fill={floorBot} />
        {/* Floor pebbles */}
        <ellipse cx="148" cy="173" rx="6" ry="2.5" fill={tod === 'night' ? '#160e06' : '#a07840'} opacity="0.65" />
        <ellipse cx="228" cy="176" rx="5" ry="2" fill={tod === 'night' ? '#160e06' : '#906830'} opacity="0.55" />
        <ellipse cx="78"  cy="178" rx="4" ry="1.8" fill={tod === 'night' ? '#160e06' : '#b08848'} opacity="0.5" />

        {/* Dry wash / riverbed channel */}
        <path d="M 115 200 Q 138 180 155 166 Q 170 156 180 158 Q 190 160 205 156 Q 222 151 242 166 Q 252 176 260 200"
          fill={tod === 'night' ? '#181210' : tod === 'sunset' ? '#8a6030' : '#c49858'} opacity="0.55" />
        {/* Shallow stream (morning / day only) */}
        {(tod === 'morning' || tod === 'day') && (
          <>
            <path d="M 150 200 Q 165 179 175 166 Q 182 158 190 162 Q 198 165 210 162 Q 225 158 240 176 Q 248 186 255 200"
              fill={riverCol} opacity="0.4" />
            <path d="M 160 200 Q 173 183 180 169 Q 186 161 192 163 Q 199 166 208 163 Q 218 160 232 178 Q 240 189 245 200"
              fill={riverCol} opacity="0.28" />
          </>
        )}

        {/* Desert scrub on floor */}
        <path d="M 132 166 Q 128 159 124 163 M 132 166 Q 132 158 130 161 M 132 166 Q 136 159 134 162"
          stroke={tod === 'night' ? '#1a2a10' : tod === 'sunset' ? '#5a6820' : '#7a8a30'} strokeWidth="1.2" fill="none" />
        <path d="M 294 171 Q 290 164 286 168 M 294 171 Q 294 163 292 166 M 294 171 Q 298 164 296 167"
          stroke={tod === 'night' ? '#1a2a10' : tod === 'sunset' ? '#5a6820' : '#7a8a30'} strokeWidth="1.2" fill="none" />

        {/* Condor soaring through the channel */}
        <g className="hawk-soar">
          <path d="M0,-2 Q3,-6 6,-2" fill="none" stroke={tod === 'night' ? '#ccbbaa' : '#3a2010'} strokeWidth="1.5" />
          <path d="M6,-2 Q9,-6 12,-2" fill="none" stroke={tod === 'night' ? '#ccbbaa' : '#3a2010'} strokeWidth="1.5" />
        </g>
        <g className="hawk-soar-b">
          <path d="M0,-2 Q2,-5 4,-2" fill="none" stroke={tod === 'night' ? '#aa9988' : '#4a3020'} strokeWidth="1.2" />
          <path d="M4,-2 Q6,-5 8,-2" fill="none" stroke={tod === 'night' ? '#aa9988' : '#4a3020'} strokeWidth="1.2" />
        </g>

        {/* Lizard skittering on the floor */}
        {tod !== 'night' && (
          <g className="critter-hop">
            <ellipse cx="0" cy="0" rx="4" ry="1.5" fill={tod === 'sunset' ? '#8a6030' : '#a87840'} />
            <polygon points="3.5,-0.5 5.5,0 3.5,0.5" fill={tod === 'sunset' ? '#8a6030' : '#a87840'} />
            <path d="M -3.5 0 Q -6 -1 -8 0.5" stroke={tod === 'sunset' ? '#8a6030' : '#a87840'} strokeWidth="1" fill="none" />
            <path d="M -1.5 1 L -2.5 3"   stroke={tod === 'sunset' ? '#8a6030' : '#a87840'} strokeWidth="0.6" />
            <path d="M 1 1 L 0.5 3"       stroke={tod === 'sunset' ? '#8a6030' : '#a87840'} strokeWidth="0.6" />
            <path d="M -1.5 -1 L -2.5 -3" stroke={tod === 'sunset' ? '#8a6030' : '#a87840'} strokeWidth="0.6" />
            <path d="M 1 -1 L 0.5 -3"     stroke={tod === 'sunset' ? '#8a6030' : '#a87840'} strokeWidth="0.6" />
          </g>
        )}

        {/* Glowing eyes in the dark crevices at night */}
        {tod === 'night' && (
          <>
            <circle cx="28"  cy="148" r="1"   fill="#ff8800" opacity="0.65" className="firefly-a" />
            <circle cx="34"  cy="148" r="1"   fill="#ff8800" opacity="0.65" className="firefly-a" />
            <circle cx="320" cy="152" r="0.9" fill="#ff6600" opacity="0.6"  className="firefly-b" />
            <circle cx="326" cy="152" r="0.9" fill="#ff6600" opacity="0.6"  className="firefly-b" />
          </>
        )}
      </>
    )
  },
}

const ENV_KEYS = Object.keys(ENVIRONMENTS)

const getEnvironmentForDay = () => {
  // Use day-of-year to cycle through environments
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now - start) / 86400000)
  return ENV_KEYS[dayOfYear % ENV_KEYS.length]
}

// Painterly cloud helper — renders a cluster as a soft shaded silhouette
// (shadow underbelly) + main fill + lit highlight on the upper edge. Cluster
// is described as an array of [cx, cy, rx, ry] tuples; positions are local
// to the parent <g>, so the cluster animates as one unit.
function PainterlyCloud({ puffs, fill, hi, shade, scale = 1, hiOpacity = 0.85 }) {
  return (
    <>
      {/* Shadow undercast — slightly larger, slightly offset down */}
      <g opacity="0.6">
        {puffs.map(([cx, cy, rx, ry], i) => (
          <ellipse key={`s-${i}`} cx={cx} cy={cy + 1.6} rx={rx * scale} ry={ry * scale * 0.9} fill={shade} />
        ))}
      </g>
      {/* Main body */}
      {puffs.map(([cx, cy, rx, ry], i) => (
        <ellipse key={`b-${i}`} cx={cx} cy={cy} rx={rx * scale} ry={ry * scale} fill={fill} />
      ))}
      {/* Lit highlight on the upper-left of each puff — gives volume */}
      <g opacity={hiOpacity}>
        {puffs.map(([cx, cy, rx, ry], i) => (
          <ellipse
            key={`h-${i}`}
            cx={cx - rx * 0.25}
            cy={cy - ry * 0.45}
            rx={rx * 0.75}
            ry={ry * 0.45}
            fill={hi}
          />
        ))}
      </g>
    </>
  )
}

// Shared sky renderer — painterly multi-stop gradient + atmospheric haze
// near the horizon + volumetric clouds. Looks far better than a flat 2-stop
// gradient and is the foundation every environment sits on.
function SkyBackground({ tod }) {
  const s = SKY[tod]
  return (
    <>
      <defs>
        {/* Multi-stop atmospheric gradient: high band → mid sky → warm haze */}
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"  stopColor={s.top} />
          <stop offset="55%" stopColor={s.mid} />
          <stop offset="100%" stopColor={s.bottom} />
        </linearGradient>
        {/* Sun glow — soft radial halo that bleeds into the sky */}
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={s.sunColor} stopOpacity="0.7" />
          <stop offset="60%"  stopColor={s.sunColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={s.sunColor} stopOpacity="0" />
        </radialGradient>
        {/* Soft horizon haze — sits over distant cliffs/mountains for depth */}
        <linearGradient id="horizonHaze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.haze} stopOpacity="0" />
          <stop offset="100%" stopColor={s.haze} stopOpacity="1" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="360" height="200" fill="url(#skyGrad)" />

      {/* Stars — twinkling, varied size */}
      {s.starOpacity > 0 && (
        <g opacity={s.starOpacity}>
          {[
            [40,20,1.4],[90,45,0.7],[150,15,1.1],[200,35,0.9],[250,20,1.3],
            [310,50,0.8],[60,55,1.0],[180,60,0.7],[330,25,1.2],[130,40,0.9],
            [20,70,0.7],[270,8,1.1],[100,12,0.8],[220,90,0.6],[290,75,0.7],
          ].map(([cx, cy, r], i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="#fff"
              opacity={0.55 + (i % 3) * 0.18}
              className={`star-twinkle-${i % 3}`}
            />
          ))}
        </g>
      )}

      {/* Sun glow halo — much bigger, radial, sits behind sun */}
      {s.sun && (
        <circle
          cx={s.sunX}
          cy={s.sunY}
          r={tod === 'sunset' ? 80 : 64}
          fill="url(#sunGlow)"
        />
      )}

      {/* Moon for night */}
      {tod === 'night' && (
        <>
          <circle cx={s.sunX} cy={s.sunY} r="32" fill="#aac0ff" opacity="0.08" />
          <circle cx={s.sunX} cy={s.sunY} r="22" fill="#d8def0" opacity="0.18" />
          <circle cx={s.sunX} cy={s.sunY} r="14" fill="#f4f0d8" />
          {/* Crescent shadow */}
          <circle cx={s.sunX + 4} cy={s.sunY - 3} r="12" fill={s.top} />
          {/* Subtle craters */}
          <circle cx={s.sunX - 4} cy={s.sunY + 1} r="1.3" fill="#c0bfa0" opacity="0.4" />
          <circle cx={s.sunX - 1} cy={s.sunY + 4} r="0.9" fill="#c0bfa0" opacity="0.35" />
        </>
      )}

      {/* Sun core — concentrated bright disc */}
      {s.sun && (
        <>
          <circle cx={s.sunX} cy={s.sunY} r={tod === 'sunset' ? 18 : 14} fill={s.sunColor} opacity="0.95" />
          <circle
            cx={s.sunX - (tod === 'sunset' ? 5 : 4)}
            cy={s.sunY - (tod === 'sunset' ? 5 : 4)}
            r={tod === 'sunset' ? 6 : 5}
            fill="#ffffff"
            opacity="0.5"
          />
        </>
      )}

      {/* Painterly clouds — multi-puff clusters with shadow + highlight */}
      {/* Cluster A — large, foreground (slow drift) */}
      <g
        opacity={tod === 'night' ? 0.35 : tod === 'sunset' ? 0.85 : 1}
        className="cloud-drift-a"
        style={{ transform: 'translateZ(0)' }}
      >
        <PainterlyCloud
          puffs={[[60, 38, 16, 9], [78, 32, 18, 10], [94, 40, 14, 8], [44, 40, 12, 7], [70, 44, 22, 7]]}
          fill={s.cloudColor}
          hi={s.cloudHi}
          shade={s.cloudShade}
          scale={1}
          hiOpacity={tod === 'night' ? 0.35 : 0.7}
        />
      </g>
      {/* Cluster B — mid altitude */}
      <g
        opacity={tod === 'night' ? 0.28 : tod === 'sunset' ? 0.7 : 0.85}
        className="cloud-drift-b"
      >
        <PainterlyCloud
          puffs={[[210, 56, 14, 7], [228, 50, 12, 7], [196, 58, 10, 6], [220, 60, 16, 5]]}
          fill={s.cloudColor}
          hi={s.cloudHi}
          shade={s.cloudShade}
          scale={0.95}
          hiOpacity={tod === 'night' ? 0.3 : 0.6}
        />
      </g>
      {/* Cluster C — high & wispy */}
      {tod !== 'night' && (
        <g
          opacity={tod === 'sunset' ? 0.55 : 0.6}
          className="cloud-drift-c"
        >
          <PainterlyCloud
            puffs={[[148, 22, 14, 5], [164, 18, 12, 5], [180, 22, 10, 4], [134, 24, 9, 4]]}
            fill={s.cloudColor}
            hi={s.cloudHi}
            shade={s.cloudShade}
            scale={0.9}
            hiOpacity={0.65}
          />
        </g>
      )}
      {/* Cluster D — small distant puff far right */}
      <g
        opacity={tod === 'night' ? 0.18 : tod === 'sunset' ? 0.5 : 0.65}
        className="cloud-drift-b"
        style={{ animationDuration: '38s' }}
      >
        <PainterlyCloud
          puffs={[[296, 74, 11, 5], [310, 70, 9, 4.5], [322, 74, 8, 4]]}
          fill={s.cloudColor}
          hi={s.cloudHi}
          shade={s.cloudShade}
          scale={0.85}
          hiOpacity={0.55}
        />
      </g>

      {/* Atmospheric horizon haze — pinned to the lower sky band, sits
          over distant cliffs/mountains rendered by the env to give depth. */}
      <rect x="0" y="100" width="360" height="50" fill="url(#horizonHaze)" opacity="0.55" />
    </>
  )
}

// ─── Biome atmosphere — mesh gradient + grain + accent vignette ───
// Three stacked radial gradients (Auroral / Aceternity / Linear technique
// ported to SVG) form an ambient "breath" behind the scene. The grain
// filter dusts in subtle film-style texture. Both are tinted to the
// biome's ambient palette so each starter gets a recognizable mood.
function BiomeAtmosphere({ biome, tod }) {
  const a = biome.ambient
  // Mesh visibility — pulled back at night so the moon + stars read clearly.
  const meshOpacity = tod === 'night' ? 0.32 : tod === 'sunset' ? 0.5 : 0.42
  return (
    <>
      <defs>
        <radialGradient id={`biomeMeshA-${biome.id}`} cx="20%" cy="25%" r="55%">
          <stop offset="0%"   stopColor={a.midHex} stopOpacity="0.85" />
          <stop offset="60%"  stopColor={a.fromHex} stopOpacity="0.35" />
          <stop offset="100%" stopColor={a.fromHex} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`biomeMeshB-${biome.id}`} cx="80%" cy="70%" r="60%">
          <stop offset="0%"   stopColor={a.toHex} stopOpacity="0.75" />
          <stop offset="55%"  stopColor={a.midHex} stopOpacity="0.3" />
          <stop offset="100%" stopColor={a.midHex} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`biomeMeshC-${biome.id}`} cx="55%" cy="50%" r="45%">
          <stop offset="0%"   stopColor={biome.accentHex} stopOpacity="0.45" />
          <stop offset="70%"  stopColor={biome.accentHex} stopOpacity="0.08" />
          <stop offset="100%" stopColor={biome.accentHex} stopOpacity="0" />
        </radialGradient>
        {/* Film-grain — turbulence at low opacity gives the scene
            painterly texture without ballooning the bundle. */}
        <filter id={`biomeGrain-${biome.id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix
            values="0 0 0 0 1
                    0 0 0 0 1
                    0 0 0 0 1
                    0 0 0 0.06 0"
          />
        </filter>
        {/* Top-and-bottom vignette so the pet reads as on a lit stage. */}
        <linearGradient id={`biomeVig-${biome.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#000" stopOpacity="0.18" />
          <stop offset="25%"  stopColor="#000" stopOpacity="0" />
          <stop offset="75%"  stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      {/* Mesh blobs — slow drift via CSS class. SVG <rect> with the
          mesh gradient fill lets us composite three overlapping wells. */}
      <g opacity={meshOpacity} style={{ mixBlendMode: 'screen' }}>
        <rect x="-40" y="-20" width="440" height="240" fill={`url(#biomeMeshA-${biome.id})`} className="mesh-blob-a" />
        <rect x="-40" y="-20" width="440" height="240" fill={`url(#biomeMeshB-${biome.id})`} className="mesh-blob-b" />
        <rect x="-40" y="-20" width="440" height="240" fill={`url(#biomeMeshC-${biome.id})`} className="mesh-blob-c" />
      </g>
      {/* Film grain — applied as a tiny stand-alone rect filtered by the
          turbulence def so it tiles over the entire scene. */}
      <rect x="0" y="0" width="360" height="200" filter={`url(#biomeGrain-${biome.id})`} opacity="0.5" />
      {/* Top/bottom vignette — tames the edges so the pet pops. */}
      <rect x="0" y="0" width="360" height="200" fill={`url(#biomeVig-${biome.id})`} />
    </>
  )
}

// ─── Per-biome particle layer ─────────────────────────────────────
// Lives outside the SVG as positioned DIVs so each particle can carry
// its own CSS variable seeds (--ember-dx, --ember-dur, etc.) without
// inflating the SVG node count. Particle count + visual map by biome:
//   emberfield  → glowing embers floating up
//   tidepool    → translucent bubbles rising
//   mossglade   → drifting pollen specks
//   duneflight  → fast horizontal dust motes
//   aurorastratos → twinkling stars + slow aurora ribbons
function BiomeParticles({ biome }) {
  const count = biome.particleCount
  // Pre-seeded random vectors — keeps motion deterministic between renders
  // (no jitter on state updates). One Math.random per particle on mount.
  const seeds = useMemo(
    () => Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      dx: (Math.random() - 0.5) * 80,
      dur: 4 + Math.random() * 6,
      delay: -Math.random() * 8,
      size: 0.6 + Math.random() * 0.8,
      opacity: 0.4 + Math.random() * 0.5,
    })),
    [count]
  )

  if (biome.particle === 'ember') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {seeds.map((s, i) => (
          <span
            key={i}
            className="absolute biome-ember"
            style={{
              left: `${s.left}%`,
              bottom: `-${5 + i * 2}px`,
              width: `${4 * s.size}px`,
              height: `${4 * s.size}px`,
              background: `radial-gradient(circle, ${biome.rimHex} 0%, ${biome.accentHex} 50%, transparent 100%)`,
              borderRadius: '50%',
              filter: `drop-shadow(0 0 4px ${biome.accentHex})`,
              opacity: s.opacity,
              '--ember-dx': `${s.dx}px`,
              '--ember-dur': `${s.dur}s`,
              '--ember-delay': `${s.delay}s`,
            }}
          />
        ))}
      </div>
    )
  }

  if (biome.particle === 'bubble') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {seeds.map((s, i) => (
          <span
            key={i}
            className="absolute biome-bubble"
            style={{
              left: `${s.left}%`,
              bottom: `-${10 + i * 4}px`,
              width: `${6 * s.size}px`,
              height: `${6 * s.size}px`,
              border: `1px solid ${biome.rimHex}`,
              background: `radial-gradient(circle at 30% 30%, ${biome.rimHex}55, transparent 70%)`,
              borderRadius: '50%',
              opacity: s.opacity * 0.7,
              '--bubble-dx': `${s.dx * 0.3}px`,
              '--bubble-dur': `${s.dur + 4}s`,
              '--bubble-delay': `${s.delay}s`,
            }}
          />
        ))}
      </div>
    )
  }

  if (biome.particle === 'pollen') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {seeds.map((s, i) => (
          <span
            key={i}
            className="absolute biome-pollen"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${3 * s.size}px`,
              height: `${3 * s.size}px`,
              background: biome.rimHex,
              borderRadius: '50%',
              opacity: s.opacity * 0.8,
              filter: `drop-shadow(0 0 2px ${biome.accentHex}aa)`,
              '--pollen-dx': `${s.dx * 0.6}px`,
              '--pollen-dy': `${(Math.random() - 0.5) * 50}px`,
              '--pollen-dur': `${s.dur + 6}s`,
              '--pollen-delay': `${s.delay}s`,
            }}
          />
        ))}
      </div>
    )
  }

  if (biome.particle === 'dust') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {seeds.map((s, i) => (
          <span
            key={i}
            className="absolute biome-dust"
            style={{
              left: `${i % 2 === 0 ? -5 : 105}%`,
              top: `${s.top}%`,
              width: `${10 * s.size}px`,
              height: `${1.2 * s.size}px`,
              background: `linear-gradient(90deg, transparent, ${biome.rimHex}, transparent)`,
              borderRadius: '2px',
              opacity: s.opacity * 0.5,
              '--dust-dir': i % 2 === 0 ? 1 : -1,
              '--dust-dur': `${3 + s.dur * 0.4}s`,
              '--dust-delay': `${s.delay}s`,
            }}
          />
        ))}
      </div>
    )
  }

  if (biome.particle === 'aurora') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Star twinkles */}
        {seeds.slice(0, count - 2).map((s, i) => (
          <span
            key={`star-${i}`}
            className="absolute biome-starpulse"
            style={{
              left: `${s.left}%`,
              top: `${s.top * 0.6}%`,
              width: `${1.4 * s.size}px`,
              height: `${1.4 * s.size}px`,
              background: '#ffffff',
              borderRadius: '50%',
              boxShadow: `0 0 6px ${biome.rimHex}`,
              opacity: s.opacity,
              '--star-dur': `${2 + s.dur * 0.3}s`,
              '--star-delay': `${s.delay}s`,
            }}
          />
        ))}
        {/* Two slow aurora ribbons */}
        <div
          className="absolute biome-aurora"
          style={{
            left: '-20%',
            top: '12%',
            width: '160%',
            height: '30px',
            background: `linear-gradient(90deg, transparent, ${biome.accentHex}66, ${biome.rimHex}88, ${biome.accentHex}66, transparent)`,
            filter: 'blur(8px)',
            opacity: 0.55,
            '--aurora-dur': '12s',
            '--aurora-delay': '0s',
          }}
        />
        <div
          className="absolute biome-aurora"
          style={{
            left: '-20%',
            top: '38%',
            width: '160%',
            height: '24px',
            background: `linear-gradient(90deg, transparent, ${biome.rimHex}55, ${biome.accentHex}77, transparent)`,
            filter: 'blur(10px)',
            opacity: 0.42,
            '--aurora-dur': '16s',
            '--aurora-delay': '-4s',
          }}
        />
      </div>
    )
  }

  return null
}

// ──────────────────────────────────────────────────────────────

export default function GrowthTree({ streak = 0, completionPercent = 0, compact = false, starter = 'charmander', starterName = '', onEvolve, onCycleStarter }) {
  const pct = Math.max(0, Math.min(100, completionPercent || 0))
  const starterData = STARTERS[starter] || STARTERS.charmander
  const stages = starterData.stages
  const stage = useMemo(() => getStage(pct, stages), [pct, stages])
  const nextStage = stages[stages.indexOf(stage) + 1]
  const progressToNext = nextStage
    ? Math.min(1, (pct - stage.min) / (nextStage.min - stage.min))
    : 1

  // Current biome (chosen by starter) + time of day. The biome owns the
  // environment scene key + ambient palette + particle system + burst class.
  // Legacy day-of-year rotation is preserved as a fallback if the starter
  // map doesn't resolve, but is no longer the default path.
  const biome = useMemo(() => getBiomeForStarter(starter), [starter])
  // Defensive fallback — if the biome points at an env key that doesn't
  // exist (typo, env removed), fall back to meadow so the scene still
  // renders instead of throwing "Element type is invalid".
  const envKey = ENVIRONMENTS[biome.envKey] ? biome.envKey : 'meadow'
  const [tod, setTod] = useState(getTimeOfDay)

  // Refresh time-of-day every 5 min
  useEffect(() => {
    const interval = setInterval(() => setTod(getTimeOfDay()), 300000)
    return () => clearInterval(interval)
  }, [])

  const EnvComponent = ENVIRONMENTS[envKey]

  // ─── Evolution celebration ───
  const prevStageRef = useRef(stage.id)
  const [evoBanner, setEvoBanner] = useState(null)
  const [evoFlash, setEvoFlash] = useState(false)
  const [evoSparkles, setEvoSparkles] = useState(false)
  // Biome-flavored burst that fires alongside the generic evolution effects.
  // Volcanic ember explosion for fire, wave sweep for water, petal bloom for
  // grass, sandstorm sweep for dragon-ground, aurora shimmer for legendary.
  const [biomeBurst, setBiomeBurst] = useState(false)

  useEffect(() => {
    if (stage.id !== prevStageRef.current && prevStageRef.current != null) {
      const prevIdx = stages.findIndex(s => s.id === prevStageRef.current)
      const curIdx = stages.findIndex(s => s.id === stage.id)
      if (curIdx > prevIdx) {
        const evoData = { from: stages[prevIdx]?.dinoLabel, to: stage.dinoLabel, sprite: stage.sprite }
        setEvoFlash(true)
        setEvoSparkles(true)
        setBiomeBurst(true)
        setEvoBanner(evoData)
        if (onEvolve) onEvolve(evoData)
        setTimeout(() => setEvoFlash(false), 600)
        setTimeout(() => setEvoSparkles(false), 1800)
        setTimeout(() => setBiomeBurst(false), 1800)
        setTimeout(() => setEvoBanner(null), 3000)
      }
    }
    prevStageRef.current = stage.id
  }, [stage.id, stages])

  // ─── Speech bubble (single channel — never stacks) ───
  const isEgg = stage.id === 'egg'
  const [speechBubble, setSpeechBubble] = useState(null)
  const lastLineIdx = useRef(-1)
  const speechTimeout = useRef(null)
  const speechCooldownUntil = useRef(0) // timestamp: no new speech before this
  const dialogue = STARTER_DIALOGUE[starter] || STARTER_DIALOGUE.charmander

  const showSpeech = useCallback((text, { force = false } = {}) => {
    if (!text) return
    // Respect cooldown unless forced (evolution)
    if (!force && Date.now() < speechCooldownUntil.current) return
    if (speechTimeout.current) clearTimeout(speechTimeout.current)
    setSpeechBubble({ id: Date.now(), text })
    speechCooldownUntil.current = Date.now() + 3500 // 3.5s cooldown
    speechTimeout.current = setTimeout(() => setSpeechBubble(null), 3000)
  }, [])

  // Idle dialogue — your Pokémon got something to say every 15–25 seconds
  useEffect(() => {
    if (isEgg) return
    const scheduleNext = () => {
      const delay = 15000 + Math.random() * 10000
      return setTimeout(() => {
        // 50% context-aware (reacts to completion/streak), 50% random idle roasts
        const pool = Math.random() < 0.5
          ? dialogue.idle
          : getContextPool(dialogue, pct, streak)
        showSpeech(pickLine(pool, lastLineIdx))
        timerRef.current = scheduleNext()
      }, delay)
    }
    const timerRef = { current: scheduleNext() }
    return () => clearTimeout(timerRef.current)
  }, [isEgg, dialogue, pct, streak, showSpeech])

  // Evolution dialogue — fires when evolution is detected
  const prevEvoStage = useRef(stage.id)
  useEffect(() => {
    if (stage.id !== prevEvoStage.current) {
      const prevIdx = stages.findIndex(s => s.id === prevEvoStage.current)
      const curIdx = stages.findIndex(s => s.id === stage.id)
      if (curIdx > prevIdx && stage.id !== 'egg') {
        setTimeout(() => {
          showSpeech(pickLine(dialogue.evolution, lastLineIdx), { force: true })
        }, 800)
      }
      prevEvoStage.current = stage.id
    }
  }, [stage.id, stages, dialogue, showSpeech])

  // ─── Auto-wander: starter actively roams like a real pet ───
  // Tighter cadence (1.2–2.6s), wider range (±32%), and a "trotting" hop
  // animation while traveling so it reads as walking rather than gliding.
  // Occasional micro-fidgets (just-look) keep idle time alive without
  // dominating it.
  const [petAutoX, setPetAutoX] = useState(0)
  const [petFacingLeft, setPetFacingLeft] = useState(false)
  const [petTrotting, setPetTrotting] = useState(false)
  const petAutoXRef = useRef(0)
  const wanderTimer = useRef(null)
  const trotEndTimer = useRef(null)
  // Wander lock — set while the user is interacting (dragging / dizzy /
  // angry / falling). Pet stays put instead of trotting out from under
  // the user's finger or away from where they just placed it.
  const wanderLockRef = useRef(false)
  const wanderUnlockTimer = useRef(null)

  useEffect(() => {
    if (isEgg) return
    const scheduleWander = () => {
      // 1.2–2.6 s between moves — pet feels alive, not robotic
      const delay = 1200 + Math.random() * 1400
      wanderTimer.current = setTimeout(() => {
        // If the user is currently interacting, just reschedule — don't
        // shift petAutoX out from under the drag/drop position.
        if (wanderLockRef.current) {
          scheduleWander()
          return
        }
        const roll = Math.random()
        if (roll < 0.15) {
          // Quick glance — head turn, no movement
          setPetFacingLeft(v => !v)
          setTimeout(() => setPetFacingLeft(v => !v), 700 + Math.random() * 500)
        } else if (roll < 0.30) {
          // Tiny shuffle — small step, no full traversal
          const newX = petAutoXRef.current + (Math.random() - 0.5) * 12
          const clamped = Math.max(-32, Math.min(32, newX))
          const goingLeft = clamped < petAutoXRef.current
          petAutoXRef.current = clamped
          setPetFacingLeft(goingLeft)
          setPetAutoX(clamped)
          setPetTrotting(true)
          clearTimeout(trotEndTimer.current)
          trotEndTimer.current = setTimeout(() => setPetTrotting(false), 700)
        } else {
          // Full wander — pet trots to a new spot within ±32% of center
          const newX = (Math.random() - 0.5) * 64
          const goingLeft = newX < petAutoXRef.current
          const distance = Math.abs(newX - petAutoXRef.current)
          petAutoXRef.current = newX
          setPetFacingLeft(goingLeft)
          setPetAutoX(newX)
          setPetTrotting(true)
          clearTimeout(trotEndTimer.current)
          // Trot duration ~ proportional to distance (250ms minimum)
          trotEndTimer.current = setTimeout(
            () => setPetTrotting(false),
            Math.max(550, distance * 35),
          )
          // ~40% chance: glance the opposite way after arriving
          if (Math.random() < 0.4) {
            const lookAt   = 1100 + Math.random() * 700
            const lookBack = lookAt + 450 + Math.random() * 500
            setTimeout(() => setPetFacingLeft(v => !v), lookAt)
            setTimeout(() => setPetFacingLeft(v => !v), lookBack)
          }
        }
        scheduleWander()
      }, delay)
    }
    scheduleWander()
    return () => {
      clearTimeout(wanderTimer.current)
      clearTimeout(trotEndTimer.current)
    }
  }, [isEgg])

  // ─── Tap interaction ───
  const [tapAnim, setTapAnim] = useState(null)
  const [tapEmoji, setTapEmoji] = useState(null)
  const [petOffsetX, setPetOffsetX] = useState(0)
  const tapCooldown = useRef(false)
  const lastReactionIdx = useRef(-1)
  const isFull = pct >= 100

  const handleTap = useCallback(() => {
    if (tapCooldown.current) return
    tapCooldown.current = true

    const animPool = isEgg
      ? EGG_REACTIONS
      : (STARTER_REACTIONS[starter] || STARTER_REACTIONS.charmander)
    let idx
    do { idx = Math.floor(Math.random() * animPool.length) } while (idx === lastReactionIdx.current && animPool.length > 1)
    lastReactionIdx.current = idx
    const reaction = animPool[idx]

    setTapAnim(reaction)

    // Move the pet
    if (!isEgg) {
      setPetOffsetX((Math.random() - 0.5) * 50)
    }

    // EITHER show speech OR emoji — never both at once
    if (!isEgg && Math.random() < 0.5) {
      // Speech bubble tap line
      showSpeech(pickLine(dialogue.tap, lastLineIdx))
      // No emoji when speaking
    } else {
      // Emoji bubble only
      setTapEmoji({ id: Date.now(), emoji: reaction.emoji })
      setTimeout(() => setTapEmoji(null), 1400)
    }

    setTimeout(() => {
      setTapAnim(null)
      tapCooldown.current = false
    }, 900)
  }, [isEgg, starter, dialogue, showSpeech])

  // ─── Container measurement (declared above gesture handlers so the
  //     anger-escape math can reference containerW from useCallback deps
  //     without hitting the const TDZ at render time) ───
  const containerRef = useRef(null)
  const [containerW, setContainerW] = useState(compact ? 160 : 360)

  useEffect(() => {
    if (!containerRef.current) return
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      setContainerW(prev => Math.abs(prev - w) > 2 ? w : prev)
    })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  // ─── Drag, flip, dizzy, anger ───
  // The user can pick up the starter and drag it anywhere in the scene.
  //   • Drop in place — when you let go, the pet stays where you put it
  //     (drop offset commits into the persistent position).
  //   • Flip — a fast upward fling on release sends the pet into a backflip
  //     (lands at the released spot).
  //   • Dizzy — dragging in circles makes the pet vomit-spin at its current
  //     position, with orbiting stars overhead.
  //   • Anger — holding the pet still for ~2.8s makes it shake free and
  //     escape to a different random spot in the scene.
  //
  // Position model (so animations don't conflict with drop-in-place):
  //   • dropOffset  — committed position (in px). Lives in `left`/`bottom`
  //     so existing tap animations on the button don't disturb it.
  //   • dragDelta   — live drag delta (in px). Lives in `transform` while
  //     pointer is down; commits into dropOffset on release.
  //   • Inner-wrapper animations (flip / dizzy / fight-away) play on a
  //     child div, so they don't override the button's positioning.
  const [dropOffset, setDropOffset] = useState({ x: 0, y: 0 })
  const [dragDelta, setDragDelta]   = useState({ x: 0, y: 0, active: false })
  const [isAngry, setIsAngry]       = useState(false)
  const [isFlipping, setIsFlipping] = useState(false)
  const [isDizzy, setIsDizzy]       = useState(false)
  const [isFalling, setIsFalling]   = useState(false)
  const [isLanded, setIsLanded]     = useState(false)
  const dragRef = useRef(null)
  const dragHistory = useRef([])
  const cumAngle = useRef(0)
  const lastAngle = useRef(null)
  const angerTimer = useRef(null)
  const animEndTimer = useRef(null)
  const fallTimer = useRef(null)
  const landTimer = useRef(null)
  const suppressNextClick = useRef(false)
  const ANGER_HOLD_MS = 2800
  const DRAG_THRESHOLD = 5
  const FLIP_VELOCITY = 800
  const DIZZY_LOOPS = 2
  const FALL_DURATION_MS = 520

  // ─── Position bounds (computed from container size each render) ───
  // dropOffset is in pixels relative to the natural ground/center anchor.
  // Clamp keeps the pet visible inside the scene regardless of how far the
  // user drags. wander still shifts ±32% on top of dropX, so leave room.
  const cw = containerW || 360
  const ch = compact ? 160 : Math.round(cw * (200 / 360))
  const DROP_X_MIN = -cw * 0.32
  const DROP_X_MAX =  cw * 0.32
  const DROP_Y_MIN = -ch * 0.62   // up into the sky (negative = elevated)
  const DROP_Y_MAX =  ch * 0.04   // tiny tolerance below ground line
  const clampDropX = (x) => Math.max(DROP_X_MIN, Math.min(DROP_X_MAX, x))
  const clampDropY = (y) => Math.max(DROP_Y_MIN, Math.min(DROP_Y_MAX, y))

  // Tell the wander loop to leave the pet alone for a beat.
  const lockWanderFor = useCallback((ms) => {
    wanderLockRef.current = true
    clearTimeout(wanderUnlockTimer.current)
    wanderUnlockTimer.current = setTimeout(() => {
      wanderLockRef.current = false
    }, ms)
  }, [])

  // Reset all in-flight gesture state. Used by anger / dizzy endings.
  const resetGesture = useCallback(() => {
    dragRef.current = null
    dragHistory.current = []
    cumAngle.current = 0
    lastAngle.current = null
    clearTimeout(angerTimer.current)
    setDragDelta({ x: 0, y: 0, active: false })
  }, [])

  // ── Anger: pet shakes free and TELEPORTS to a different random spot ──
  const triggerAnger = useCallback(() => {
    setIsAngry(true)
    showSpeech(ANGRY_LINES[Math.floor(Math.random() * ANGRY_LINES.length)], { force: true })
    resetGesture()
    suppressNextClick.current = true
    clearTimeout(animEndTimer.current)
    animEndTimer.current = setTimeout(() => {
      setIsAngry(false)
      // Escape to the opposite half of the scene — feels like a real getaway.
      const sign = Math.random() < 0.5 ? -1 : 1
      const escapeX = sign * (cw * 0.22 + Math.random() * cw * 0.10)
      setDropOffset({ x: clampDropX(escapeX), y: 0 })
      lockWanderFor(800) // brief settle, then resume normal wandering
    }, 950)
  }, [showSpeech, resetGesture, cw, lockWanderFor])

  // ── Dizzy: pet stays in place, wobble-spins, can't be dragged ──
  const triggerDizzy = useCallback(() => {
    setIsDizzy(true)
    showSpeech(DIZZY_LINES[Math.floor(Math.random() * DIZZY_LINES.length)], { force: true })
    // Commit current drag position as drop — clamped so pet stays in scene.
    setDropOffset(prev => ({
      x: clampDropX(prev.x + dragDelta.x),
      y: clampDropY(prev.y + dragDelta.y),
    }))
    resetGesture()
    suppressNextClick.current = true
    clearTimeout(animEndTimer.current)
    animEndTimer.current = setTimeout(() => setIsDizzy(false), 1700)
    lockWanderFor(2400)
  }, [showSpeech, resetGesture, dragDelta.x, dragDelta.y, lockWanderFor])

  const onPetPointerDown = useCallback((e) => {
    if (isEgg || isAngry || isDizzy || isFlipping || isFalling) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    // Cancel any in-flight fall/landing — picking the pet up interrupts
    // physics. Carrying state must be clean before we start a new drag.
    clearTimeout(fallTimer.current)
    clearTimeout(landTimer.current)
    setIsFalling(false)
    setIsLanded(false)
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    }
    dragHistory.current = [{ x: e.clientX, y: e.clientY, t: e.timeStamp || Date.now() }]
    cumAngle.current = 0
    lastAngle.current = null
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch {}
    clearTimeout(angerTimer.current)
    angerTimer.current = setTimeout(triggerAnger, ANGER_HOLD_MS)
    // Freeze wandering for the duration of the drag (released in pointerUp).
    lockWanderFor(60000)
  }, [isEgg, isAngry, isDizzy, isFlipping, isFalling, triggerAnger, lockWanderFor])

  const onPetPointerMove = useCallback((e) => {
    const d = dragRef.current
    if (!d || e.pointerId !== d.pointerId) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) d.moved = true

    const now = e.timeStamp || Date.now()
    const hist = dragHistory.current
    hist.push({ x: e.clientX, y: e.clientY, t: now })
    while (hist.length && now - hist[0].t > 600) hist.shift()

    if (hist.length >= 6) {
      const tail = hist.slice(-12)
      let cx = 0, cy = 0
      tail.forEach(p => { cx += p.x; cy += p.y })
      cx /= tail.length; cy /= tail.length
      const ang = Math.atan2(e.clientY - cy, e.clientX - cx)
      if (lastAngle.current != null) {
        let delta = ang - lastAngle.current
        if (delta >  Math.PI) delta -= 2 * Math.PI
        if (delta < -Math.PI) delta += 2 * Math.PI
        cumAngle.current += delta
      }
      lastAngle.current = ang
      if (Math.abs(cumAngle.current) >= DIZZY_LOOPS * 2 * Math.PI) {
        triggerDizzy()
        return
      }
    }

    setDragDelta({ x: dx, y: dy, active: true })
  }, [triggerDizzy])

  const onPetPointerUp = useCallback((e) => {
    const d = dragRef.current
    if (!d || e.pointerId !== d.pointerId) return
    clearTimeout(angerTimer.current)
    const wasDragging = d.moved
    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch {}

    // Compute release velocity from the last ~120ms of pointer history.
    const hist = dragHistory.current
    let vy = 0, vx = 0
    if (hist.length >= 2) {
      const last = hist[hist.length - 1]
      let first = hist[0]
      for (let i = hist.length - 1; i >= 0; i--) {
        if (last.t - hist[i].t > 120) { first = hist[i]; break }
        first = hist[i]
      }
      const dt = Math.max(1, last.t - first.t) / 1000
      vx = (last.x - first.x) / dt
      vy = (last.y - first.y) / dt
    }

    // Commit drag delta into persistent drop offset, clamped to scene bounds.
    const finalDx = dragDelta.x
    const finalDy = dragDelta.y
    let nextX = 0, nextY = 0
    setDropOffset(prev => {
      nextX = clampDropX(prev.x + finalDx)
      nextY = clampDropY(prev.y + finalDy)
      return { x: nextX, y: nextY }
    })
    setDragDelta({ x: 0, y: 0, active: false })
    dragRef.current = null

    // Flip — fast upward fling. Plays an in-place backflip on the inner
    // wrapper while gravity (below) pulls the pet back to the ground.
    if (wasDragging && vy < -FLIP_VELOCITY && Math.abs(vy) > Math.abs(vx)) {
      setIsFlipping(true)
      clearTimeout(animEndTimer.current)
      animEndTimer.current = setTimeout(() => setIsFlipping(false), 720)
    }

    // Gravity — if the pet was dropped above ground, schedule a fall on
    // the next frame so the CSS transition animates from elevated → 0.
    // The fall + landing squish are decoupled from the release event so
    // even a tap-and-hold release at the same Y doesn't trigger them.
    if (nextY < -2) {
      setIsFalling(true)
      // Wait one frame so React commits the elevated dropY first; then
      // setting it back to 0 triggers the bottom transition.
      requestAnimationFrame(() => {
        setDropOffset(prev => ({ x: prev.x, y: 0 }))
      })
      // After the fall transition completes, fire a landing squish.
      clearTimeout(fallTimer.current)
      fallTimer.current = setTimeout(() => {
        setIsFalling(false)
        setIsLanded(true)
        clearTimeout(landTimer.current)
        landTimer.current = setTimeout(() => setIsLanded(false), 320)
      }, FALL_DURATION_MS)
      lockWanderFor(FALL_DURATION_MS + 600)
    } else {
      // Normal drop — pet stays where placed. Hold wander off briefly so
      // it doesn't immediately scoot away.
      lockWanderFor(3500)
    }

    if (wasDragging) suppressNextClick.current = true
  }, [dragDelta.x, dragDelta.y, lockWanderFor])

  // Cleanup
  useEffect(() => () => {
    clearTimeout(angerTimer.current)
    clearTimeout(animEndTimer.current)
    clearTimeout(fallTimer.current)
    clearTimeout(landTimer.current)
    clearTimeout(wanderUnlockTimer.current)
  }, [])

  const handleClick = useCallback((e) => {
    if (suppressNextClick.current) {
      suppressNextClick.current = false
      e.preventDefault()
      return
    }
    handleTap()
  }, [handleTap])

  // Character sizing
  // Per-starter size overrides for stages with unusually wide/large sprites
  const SIZE_OVERRIDES = {
    treecko: { mega: 0.38 }, // Mega Sceptile sprite is very wide
  }
  const stageKey = stage.id === 'gmax' ? 'gmax' : stage.id === 'mega' ? 'mega' : stage.id
  const override = SIZE_OVERRIDES[starter]?.[stageKey]

  const charSize = override ? containerW * override
    : isEgg ? containerW * 0.18
    : stage.id === 'stage1' ? containerW * 0.28
    : stage.id === 'stage2' ? containerW * 0.35
    : stage.id === 'stage3' ? containerW * 0.45
    : stage.id === 'gmax' ? containerW * 0.58
    : containerW * 0.52 // mega

  // Night overlay opacity for the whole scene
  const nightOverlay = tod === 'night' ? 0.15 : tod === 'sunset' ? 0.05 : 0

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-2xl"
        style={{ aspectRatio: compact ? undefined : '360 / 200', height: compact ? 160 : undefined }}
      >
        {/* ─── Background scene ─── */}
        <svg
          viewBox="0 0 360 200"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <SkyBackground tod={tod} />
          <EnvComponent tod={tod} />
          {/* Biome atmosphere — composited on top of the painterly scene so
              the biome's ambient palette tints the existing environment.
              mix-blend-mode: screen inside the component preserves env
              detail while infusing the right mood per starter. */}
          <BiomeAtmosphere biome={biome} tod={tod} />
        </svg>

        {/* ─── Pet rim-light ─── */}
        {/* Soft accent-colored radial bloom centered on the pet, behind
            the sprite — gives the pet a subtle "lit stage" feel. Tracks
            the pet's wander offset via the same petAutoX / petOffsetX
            math used by the button below so it never drifts off-pet. */}
        {!isEgg && (
          <div
            className="absolute pointer-events-none"
            style={{
              left: `calc(50% + ${petAutoX + petOffsetX}% - 60px)`,
              bottom: 'calc(8% - 24px)',
              width: '120px',
              height: '120px',
              background: `radial-gradient(circle, ${biome.rimHex}55 0%, ${biome.accentHex}22 40%, transparent 70%)`,
              filter: 'blur(2px)',
              transition: 'left 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              zIndex: 1,
            }}
          />
        )}

        {/* ─── Biome particles ─── */}
        {/* Embers / bubbles / pollen / dust / aurora per biome.
            Honors prefers-reduced-motion via index.css guard. */}
        <BiomeParticles biome={biome} />

        {/* Subtle vignette for night */}
        {nightOverlay > 0 && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,${nightOverlay}) 100%)` }}
          />
        )}

        {/* ─── Daily-rotation swap button ─── */}
        {/* Tap to cycle to the next starter for today only — daily rotation
            still applies tomorrow. Hidden when no callback provided. */}
        {onCycleStarter && !isEgg && (
          <button
            onClick={(e) => { e.stopPropagation(); onCycleStarter() }}
            className="absolute top-2 right-2 z-30 w-8 h-8 rounded-full flex items-center justify-center bg-charcoal-900/60 backdrop-blur-sm border border-white/10 text-gray-200 active:scale-[0.92] transition-all duration-150"
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            aria-label="Switch starter for today"
            title="Switch today's starter"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <polyline points="17 1 21 5 17 9"/>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <polyline points="7 23 3 19 7 15"/>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
          </button>
        )}

        {/* ─── Evolution flash overlay ─── */}
        {evoFlash && (
          <div className="absolute inset-0 z-10 pointer-events-none evo-flash" />
        )}

        {/* ─── Evolution sparkle particles ─── */}
        {evoSparkles && (
          <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute evo-sparkle"
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  top: `${10 + Math.random() * 60}%`,
                  animationDelay: `${i * 0.12}s`,
                  '--sparkle-dx': `${(Math.random() - 0.5) * 80}px`,
                  '--sparkle-dy': `${-30 - Math.random() * 60}px`,
                }}
              />
            ))}
          </div>
        )}

        {/* ─── Biome-flavored burst on evolution ─── */}
        {/* Fires alongside the generic evolution flash + sparkles. Per-
            biome choreography: volcanic ember explosion (fire), wave sweep
            (water), petal bloom (grass), sandstorm sweep (dragon-ground),
            aurora shimmer (legendary). Honors prefers-reduced-motion via
            the index.css guard which replaces the keyframes with a static
            accent flash. */}
        {biomeBurst && (
          <div
            className={`absolute inset-0 z-20 pointer-events-none ${biome.burstClass}`}
            style={{
              '--burst-accent': biome.accentHex,
              '--burst-rim': biome.rimHex,
              background:
                biome.particle === 'wave' || biome.burstClass === 'burst-wave'
                  ? `linear-gradient(90deg, transparent, ${biome.accentHex}55, ${biome.rimHex}88, ${biome.accentHex}55, transparent)`
                  : biome.burstClass === 'burst-aurora'
                  ? `radial-gradient(ellipse at 50% 40%, ${biome.rimHex}66, ${biome.accentHex}33, transparent 70%)`
                  : biome.burstClass === 'burst-sandstorm'
                  ? `linear-gradient(115deg, transparent 30%, ${biome.rimHex}66 50%, transparent 70%)`
                  : biome.burstClass === 'burst-bloom'
                  ? `radial-gradient(circle at 50% 60%, ${biome.rimHex}88, ${biome.accentHex}55 25%, transparent 60%)`
                  : `radial-gradient(circle at 50% 55%, ${biome.rimHex}aa, ${biome.accentHex}77 18%, transparent 50%)`,
            }}
          />
        )}

        {/* ─── Speech bubble ─── */}
        {speechBubble && (
          <div
            key={speechBubble.id}
            className="absolute z-30 pointer-events-none pet-speech-bubble"
            style={{
              left: `calc(50% + ${petOffsetX}%)`,
              bottom: '58%',
            }}
          >
            <div className="pet-speech-inner">
              {speechBubble.text}
            </div>
          </div>
        )}

        {/* ─── Bubble emoji pop ─── */}
        {tapEmoji && (
          <div
            key={tapEmoji.id}
            className="absolute z-20 pointer-events-none pet-bubble-emoji"
            style={{
              left: `calc(50% + ${petOffsetX}%)`,
              bottom: '50%',
              fontSize: '28px',
            }}
          >
            {tapEmoji.emoji}
          </div>
        )}

        {/* ─── Pokémon character — tap to interact ─── */}
        {/* Outer wrapper handles wander position (slow ease); inner handles tap offset (snap) and facing flip */}
        <button
          onClick={handleClick}
          onPointerDown={onPetPointerDown}
          onPointerMove={onPetPointerMove}
          onPointerUp={onPetPointerUp}
          onPointerCancel={onPetPointerUp}
          className={`absolute flex items-end justify-center ${tapAnim && !isAngry && !isDizzy && !isFlipping && !isFalling ? tapAnim.anim : ''} ${evoSparkles ? 'evo-pop' : ''} ${!isEgg && !dragDelta.active && !isAngry && !isDizzy && !isFlipping && !isFalling ? (petTrotting ? 'pet-trot' : 'pet-bob') : ''} ${dragDelta.active ? 'pet-being-dragged' : ''}`}
          style={{
            // Drop offset lives in left/bottom so tap animations (which
            // override `transform`) don't disturb the placement.
            left: `calc(50% + ${petAutoX + petOffsetX}% + ${dropOffset.x}px)`,
            bottom: `calc(8% - ${dropOffset.y}px)`,
            // Live drag delta lives in transform — instant follow during drag.
            transform: `translateX(-50%) translate(${dragDelta.x}px, ${dragDelta.y}px)`,
            // Distinct easings for distinct phases:
            //   • Falling (isFalling): gravity-feel ease-in on `bottom`.
            //   • Settled drop: snappy spring on left, gentle ease on bottom.
            //   • Active drag: no transition — pointer follow is 1:1.
            transition: dragDelta.active
              ? 'none'
              : isFalling
                ? `bottom ${FALL_DURATION_MS}ms cubic-bezier(0.55, 0.06, 0.68, 0.19), left 0.35s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)`
                : 'left 0.35s cubic-bezier(0.22, 1, 0.36, 1), bottom 0.3s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
            cursor: dragDelta.active ? 'grabbing' : 'grab',
            touchAction: 'none',
            background: 'none',
            border: 'none',
            padding: 0,
          }}
          aria-label={`Interact with ${starterName || stage.dinoLabel}`}
        >
          {/* Inner wrapper hosts flip / dizzy / fight-away / landing
              animations so they don't fight with the button's positional
              transform. */}
          <div
            className={`pet-anim-inner relative ${isAngry ? 'pet-fight-away-inner' : ''} ${isDizzy ? 'pet-dizzy-inner' : ''} ${isFlipping ? 'pet-flip-inner' : ''} ${isLanded ? 'pet-landed-inner' : ''}`}
          >
            <img
              src={stage.sprite}
              alt={stage.dinoLabel}
              width={charSize}
              height="auto"
              className={isFull ? 'pet-full-glow' : isEgg ? 'pet-egg' : ''}
              style={{
                imageRendering: isEgg ? 'auto' : 'pixelated',
                filter: isFull ? undefined : 'drop-shadow(0 2px 3px rgba(0,0,0,0.3))',
                transform: !isEgg && petFacingLeft ? 'scaleX(-1)' : undefined,
                transition: 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)',
              }}
              draggable={false}
            />
            {/* Dizzy stars orbit the pet's head while spinning. */}
            {isDizzy && (
              <>
                <span className="dizzy-star" style={{ left: '50%', top: '-4px', marginLeft: '-7px' }}>⭐</span>
                <span className="dizzy-star" style={{ left: '50%', top: '-4px', marginLeft: '-7px', animationDelay: '0.18s' }}>✨</span>
                <span className="dizzy-star" style={{ left: '50%', top: '-4px', marginLeft: '-7px', animationDelay: '0.36s' }}>💫</span>
              </>
            )}
          </div>
        </button>

        {/* ─── Evolution banner toast ─── */}
        {evoBanner && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 evo-banner-in">
            <div className="bg-charcoal-900/90 backdrop-blur-sm border border-amber/40 rounded-xl px-4 py-2 text-center shadow-lg shadow-amber/10">
              <p className="text-amber font-heading font-bold text-sm whitespace-nowrap">
                ✨ Evolved! ✨
              </p>
              <p className="text-[11px] text-gray-300 whitespace-nowrap">
                {evoBanner.from} → {evoBanner.to}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Labels */}
      <div className="text-center">
        <p className="font-heading text-sm font-bold text-gray-100">
          {isFull
            ? `🔥 ${starterName || stages[stages.length - 1].dinoLabel}! 🔥`
            : (starterName ? `${starterName}` : stage.dinoLabel)
          }
        </p>
        <p className="text-[11px] text-gray-400">
          {Math.round(pct)}% today · streak {streak}d
        </p>
        {nextStage ? (
          <div className="mt-1 w-28 h-1 bg-charcoal-600 rounded-full overflow-hidden mx-auto">
            <div
              className="h-full bg-amber transition-all duration-500"
              style={{ width: `${progressToNext * 100}%` }}
            />
          </div>
        ) : (
          <p className="text-[10px] text-amber mt-1">Full power unlocked!</p>
        )}
      </div>
    </div>
  )
}
