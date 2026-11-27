"use client";

import { SPECIES, speciesInfo, type SpeciesId } from "@/lib/attendance/species";
import Character from "./Character";
import { accentText } from "./parts";

const EVOLUTION = [
  { stage: "egg", level: 1, label: "CORE" },
  { stage: "baby", level: 3, label: "LV.3" },
  { stage: "kid", level: 6, label: "LV.6" },
  { stage: "adult", level: 10, label: "LV.10" },
] as const;

export default function SpeciesPicker({ value, onChange }: { value: SpeciesId; onChange: (s: SpeciesId) => void }) {
  const selected = speciesInfo(value);
  return (
    <div>
      <div className="grid grid-cols-5 gap-1.5">
        {SPECIES.map((s) => {
          const on = s.id === value;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(s.id)}
              className="rounded-xl border bg-ink/60 px-0.5 pb-1.5 pt-1 transition active:scale-95"
              style={on ? { borderColor: s.accent, boxShadow: `0 0 14px ${s.accent}66` } : { borderColor: "var(--line)" }}
            >
              <div className="aspect-square w-full">
                <Character species={s.id} stage="kid" level={6} mood="happy" animate={on} />
              </div>
              <span className="block whitespace-nowrap text-[11px] font-black leading-none" style={{ color: on ? accentText(s.accent) : "var(--mute)" }}>
                {s.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 rounded-xl border border-line bg-ink/60 px-3 py-2.5">
        <p className="text-xs">
          <span className="font-tech font-bold tracking-widest" style={{ color: accentText(selected.accent) }}>
            {selected.name}
          </span>
          <span className="ml-2 text-mute">{selected.desc}</span>
        </p>
        <div className="mt-1 flex items-end justify-between">
          {EVOLUTION.map((e, i) => (
            <div key={e.stage} className="flex items-end">
              {i > 0 && <span className="mb-5 mr-1 text-[10px] text-mute">▶</span>}
              <div className="text-center">
                <div className="h-12 w-12">
                  <Character species={value} stage={e.stage} level={e.level} mood="normal" animate={false} />
                </div>
                <span className="font-tech text-[9px] text-mute">{e.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
