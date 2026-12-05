import { useState } from "react";
import { WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import presets from "@/lib/studio/influencer-presets.json";
interface PresetGroup {
  label: string;
  subcategories: {
    id: string;
    label: string;
    options: { id: string; label: string; promptVal?: string }[];
  }[];
}
const groups: Record<string, PresetGroup> = presets;
export function InfluencerControls({ onAppend }: { onAppend: (text: string) => void }) {
  const [tab, setTab] = useState(Object.keys(groups)[0] || "face"),
    [selected, setSelected] = useState<Record<string, string>>({});
  const group = groups[tab];
  return (
    <div className="mb-5 border-y border-border py-4">
      <h3 className="text-sm mb-4">Character direction</h3>
      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Character direction categories">
        {Object.entries(groups).map(([key, g]) => (
          <Button
            key={key}
            variant={tab === key ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            {g.label}
          </Button>
        ))}
      </div>
      {group?.subcategories.map((g) => (
        <div className="field" key={g.id}>
          <label htmlFor={`preset-${g.id}`}>{g.label}</label>
          <select
            id={`preset-${g.id}`}
            className="form-input"
            value={selected[g.id] || ""}
            onChange={(e) => setSelected({ ...selected, [g.id]: e.target.value })}
          >
            <option value="">Not specified</option>
            {g.options.map((o) => (
              <option value={o.promptVal || o.label} key={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <Button
        size="sm"
        variant="secondary"
        className="w-full"
        onClick={() => onAppend(Object.values(selected).filter(Boolean).join(", "))}
        disabled={!Object.values(selected).some(Boolean)}
      >
        <WandSparkles />
        Apply character direction
      </Button>
    </div>
  );
}
