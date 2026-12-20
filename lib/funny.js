// Shared humour helpers. Everything here is deterministic per username so a
// shared roast link always shows the same "damage report".

export function hashStr(str = "") {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// 0..1, stable for (username, salt)
export function seeded(username, salt = "") {
  const h = hashStr(`${username}:${salt}`);
  return ((h ^ (h >>> 15)) % 10000) / 10000;
}

export const HEAT_LEVELS = [
  { max: 30, label: "Barely Warmed", emoji: "🥶", note: "We were gentle. Suspiciously gentle." },
  { max: 50, label: "Medium Rare", emoji: "🥩", note: "Still mooing, but cooking." },
  { max: 70, label: "Well Done", emoji: "🍗", note: "Crispy on the outside, sad on the inside." },
  { max: 88, label: "Charred", emoji: "🔥", note: "The smoke alarm has opinions." },
  { max: 101, label: "Charcoal", emoji: "🪦", note: "Nothing left but ash and screenshots." },
];

export function heatLevel(heat) {
  return HEAT_LEVELS.find((l) => heat < l.max) || HEAT_LEVELS[HEAT_LEVELS.length - 1];
}

export function damageReport(username = "") {
  const heat = Math.round(48 + seeded(username, "heat") * 51); // 48–99, we're not nice
  return {
    heat,
    level: heatLevel(heat),
    stats: [
      { label: "Copium level", value: Math.round(40 + seeded(username, "cope") * 59), suffix: "%" },
      { label: "Touch-grass needed", value: Math.round(55 + seeded(username, "grass") * 44), suffix: "%" },
      { label: "Main-character energy", value: Math.round(30 + seeded(username, "main") * 69), suffix: "%" },
      { label: "Brain cells remaining", value: Math.round(2 + seeded(username, "brain") * 9), suffix: "" },
    ],
  };
}

export const CHAT_REACTIONS = [
  "lol", "omg", "wait what", "hold up", "no way", "really?", "oh my...",
  "yikes", "hmm", "okay then", "well well well", "oof", "bold of you", "sir...",
  "the audacity", "noted. and judged.", "oh we're SO back", "my notes are growing",
];

export const LOADING_LINES = [
  "Consulting the council of angry redditors…",
  "Reading your 2am comments. Yikes.",
  "Counting your 'Edit: thanks for the gold'…",
  "Sharpening the burns…",
  "Politely asking the AI to be mean…",
  "Finding your most cursed take…",
];

export const SECTION_TITLES = {
  detailedRoast: { kicker: "The main event", title: "The Roast", sticker: "🔥" },
  strengthAnalysis: { kicker: "Plot twist", title: "Surprisingly not terrible", sticker: "💪" },
  weaknessAnalysis: { kicker: "Where it gets ugly", title: "The Weaknesses", sticker: "🫠" },
  loveLifeAnalysis: { kicker: "Allegedly", title: "Why you're single", sticker: "💔" },
  lifePurposeAnalysis: { kicker: "Existential crisis", title: "Your purpose (we guess)", sticker: "🐺" },
};
