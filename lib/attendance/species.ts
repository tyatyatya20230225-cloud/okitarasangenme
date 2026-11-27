export const SPECIES = [
  { id: "mochi", label: "もちもち", emoji: "🍡", desc: "やわらか。芽が出て王さまに" },
  { id: "neko", label: "にゃんこ", emoji: "🐱", desc: "気まぐれ。鈴をつけて成長" },
  { id: "piyo", label: "ぴよぴよ", emoji: "🐤", desc: "元気いっぱい。伝説の鳥へ" },
  { id: "dragon", label: "ドラゴン", emoji: "🐲", desc: "強くなりたい。翼が育つ" },
  { id: "obake", label: "おばけ", emoji: "👻", desc: "ふわふわ。魔法使いになる" },
] as const;

export type SpeciesId = (typeof SPECIES)[number]["id"];

export const DEFAULT_SPECIES: SpeciesId = "mochi";

export function isSpecies(v: unknown): v is SpeciesId {
  return SPECIES.some((s) => s.id === v);
}
