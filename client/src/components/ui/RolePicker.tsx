import { pulse } from "@/lib/feedback";
import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeftRight, ChevronRight } from "lucide-react";
import { titleOf, index } from "@/lib/catalog";
import { alternatives, role, impact } from "@/lib/plans";

export function RolePicker({
  id,
  items,
  recipe,
  onSwap,
  reason,
}: {
  id: string;
  items: string[];
  recipe: string;
  onSwap: (next: string) => void;
  reason?: string;
}) {
  const [choice, setChoice] = useState("");
  const options = alternatives(id, items, recipe);
  return (
    <div className="py-4 border-b border-foreground/10 last:border-0">
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0 lg:grid lg:grid-cols-[132px_1fr] lg:items-center gap-2">
          <span className="text-xs text-foreground/65">{role(id)}</span>
          <Link
            className="flex items-center gap-1 font-medium hover:text-[#e8702a]"
            href={"/tool/" + id}
          >
            {titleOf(id)}
            <ChevronRight size={14} />
          </Link>
        </div>
        {options.length > 0 && (
          <button
            className="lyra-pill"
            aria-expanded={!!choice}
            onClick={() => setChoice(choice ? "" : options[0])}
          >
            <ArrowLeftRight size={13} />
            Swap
          </button>
        )}
      </div>
      {reason && (
        <details className="mt-1 text-xs leading-relaxed text-foreground/70">
          <summary className="cursor-pointer">Why this choice?</summary>
          <p className="mt-2">{reason.replaceAll("**", "")}</p>
        </details>
      )}
      {choice && (
        <div className="mt-3 space-y-3 p-4 rounded-2xl border border-[#e8702a]/30 bg-[#e8702a]/5 animate-[heroFadeUp_0.2s_ease-out]">
          <div className="flex flex-wrap gap-2">
            {options.map(o => (
              <button
                className="lyra-pill"
                key={o}
                aria-pressed={o === choice}
                onClick={() => setChoice(o)}
              >
                {titleOf(o)}
              </button>
            ))}
          </div>
          <p className="text-sm">{index.get(choice)?.description}</p>
          <p className="text-sm text-foreground/80" aria-live="polite">
            <strong>What changes · </strong>
            {impact(id, choice)}
          </p>
          <button
            className="lyra-pill"
            onClick={() => {
              onSwap(choice);
              pulse();
              setChoice("");
            }}
          >
            Use {titleOf(choice)}
          </button>
        </div>
      )}
    </div>
  );
}
