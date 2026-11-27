export const SPECIES = [
  { id: "ryu", label: "竜", name: "ドラゴン", accent: "#ff3b5c", desc: "紅蓮の竜。翼とツノが育つ" },
  { id: "okami", label: "狼", name: "ウルフ", accent: "#38e1ff", desc: "孤高の狼。マフラーをなびかせる" },
  { id: "mecha", label: "機", name: "メカ", accent: "#4dff9a", desc: "自律型ロボ。装甲が強化される" },
  { id: "phoenix", label: "鳳", name: "フェニックス", accent: "#ffb020", desc: "不死鳥。炎の翼で羽ばたく" },
  { id: "shinobi", label: "影", name: "シノビ", accent: "#b57bff", desc: "影の忍。刀を背負う" },
] as const;

export type SpeciesId = (typeof SPECIES)[number]["id"];

export const DEFAULT_SPECIES: SpeciesId = "ryu";

export function isSpecies(v: unknown): v is SpeciesId {
  return SPECIES.some((s) => s.id === v);
}

// 以前のキャラ（もちもち等）を選んでいた人は新キャラに置きかえる
const LEGACY: Record<string, SpeciesId> = {
  mochi: "mecha",
  neko: "okami",
  piyo: "phoenix",
  dragon: "ryu",
  obake: "shinobi",
};

export function normalizeSpecies(v: unknown): SpeciesId {
  if (isSpecies(v)) return v;
  if (typeof v === "string" && LEGACY[v]) return LEGACY[v];
  return DEFAULT_SPECIES;
}

export function speciesInfo(id: SpeciesId) {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}
