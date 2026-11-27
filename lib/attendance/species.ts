export const SPECIES = [
  { id: "masato", label: "まさと", name: "まさと", accent: "#ff3b6b", desc: "金髪のトリックスター。双剣使いへ" },
  { id: "kinkou", label: "金こう", name: "金こう", accent: "#9b8bff", desc: "天パの策士。魔導書の賢者へ" },
  { id: "mikihiro", label: "みきひろ", name: "みきひろ", accent: "#4dff9a", desc: "穏やかな守護者。盾と剣の騎士へ" },
  { id: "tamon", label: "たもん", name: "たもん", accent: "#ffe14d", desc: "前髪に目を隠す雷使い" },
  { id: "yuga", label: "ゆうが", name: "ゆうが", accent: "#ff8a3d", desc: "笑顔の熱血ヒーロー。拳で切り開く" },
] as const;

export type SpeciesId = (typeof SPECIES)[number]["id"];

export const DEFAULT_SPECIES: SpeciesId = "masato";

export function isSpecies(v: unknown): v is SpeciesId {
  return SPECIES.some((s) => s.id === v);
}

// 以前のキャラを選んでいた人は新キャラに置きかえる
const LEGACY: Record<string, SpeciesId> = {
  ryu: "masato",
  okami: "kinkou",
  mecha: "mikihiro",
  phoenix: "yuga",
  shinobi: "tamon",
  mochi: "mikihiro",
  neko: "kinkou",
  piyo: "yuga",
  dragon: "masato",
  obake: "tamon",
};

export function normalizeSpecies(v: unknown): SpeciesId {
  if (isSpecies(v)) return v;
  if (typeof v === "string" && LEGACY[v]) return LEGACY[v];
  return DEFAULT_SPECIES;
}

export function speciesInfo(id: SpeciesId) {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}
