import { Link, useLocation } from "wouter";
import { SearchDock } from "@/components/ui/SearchDock";
import { RolePicker } from "@/components/ui/RolePicker";
import { usePageTitle } from "@/hooks/usePageTitle";
import { ArrowLeft, Undo2 } from "lucide-react";
import { useState } from "react";
import { plans, type Plan, impact, outcomes } from "@/lib/plans";
import { originalRecipes } from "@/lib/recipes";
import { index, titleOf } from "@/lib/catalog";
import { create } from "@/lib/workspace";

export function BuildIntent({ params }: { params?: { intent?: string } }) {
  const plan = plans.find(p => p.id === params?.intent);
  usePageTitle(plan?.title || "Blueprint unavailable");
  return plan ? (
    <Editor key={plan.id} plan={plan} />
  ) : (
    <div className="pt-40 text-center">
      Blueprint unavailable.{" "}
      <Link href="/blueprints" className="underline">
        See all plans
      </Link>
    </div>
  );
}
function Editor({ plan }: { plan: Plan }) {
  const [, navigate] = useLocation();
  const [name, setName] = useState(plan.title);
  const [history, setHistory] = useState([plan.items]);
  const items = history[history.length - 1];
  const original = originalRecipes[plan.id];
  const changes = items.flatMap((id, i) =>
    plan.items[i] === id
      ? []
      : [
          titleOf(plan.items[i]) +
            " → " +
            titleOf(id) +
            ". " +
            impact(plan.items[i], id),
        ]
  );
  const tasks = [...changes, ...plan.tasks];
  return (
    <div className="min-h-screen bg-transparent pt-20 sm:pt-28 pb-32">
      <div className="container max-w-5xl relative z-10 px-4 sm:px-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/blueprints"
            className="inline-flex items-center gap-2 text-text-tertiary hover:text-white transition-colors group text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Blueprints
          </Link>

          <span className="text-xs text-foreground/70">
            {plan.area} · {plan.time}
          </span>
        </div>
        <div className="mb-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#e8702a] mb-3">
            Curated Blueprint
          </div>
          <h1 className="text-white text-4xl sm:text-5xl md:text-6xl font-playfair italic mb-4 animate-[heroFadeUp_0.5s_ease-out]">
            {plan.title}
          </h1>
          <p className="text-foreground/80 max-w-2xl leading-relaxed">
            {outcomes[plan.id] || original?.description}
          </p>
        </div>
        <div className="grid md:grid-cols-[1.35fr_1fr] gap-5 items-start">
          <section className="lyra-panel">
            <div className="flex justify-between items-center gap-2 pb-2">
              <h2 className="text-xl font-semibold">Your stack</h2>
              {history.length > 1 && (
                <button
                  className="lyra-pill"
                  onClick={() => setHistory(history.slice(0, -1))}
                >
                  <Undo2 size={14} />
                  Undo
                </button>
              )}
            </div>
            {items.map((id, i) => (
              <RolePicker
                key={id}
                id={id}
                items={items}
                recipe={plan.id}
                reason={
                  original?.tools.find(t => t.id === id)?.rationale ||
                  index.get(id)?.description
                }
                onSwap={next =>
                  setHistory([
                    ...history,
                    items.map((v, n) => (n === i ? next : v)),
                  ])
                }
              />
            ))}
          </section>
          <section className="lyra-panel md:sticky md:top-24">
            <h2 className="text-xl font-semibold">Build checklist</h2>
            <ol className="my-5 space-y-4" aria-live="polite">
              {tasks.map((t, i) => (
                <li
                  className="flex items-start gap-3 text-sm leading-relaxed"
                  key={t}
                >
                  <span className="text-[#e8702a] font-mono">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <details className="mb-4 text-sm text-foreground/75">
              <summary className="cursor-pointer">Setup and costs</summary>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed">
                {items.map(id => {
                  const entry = index.get(id);
                  const pricing = entry?.flags
                    .filter(tag => ["Free", "Free tier", "Paid"].includes(tag))
                    .join(" / ");
                  return (
                    <li key={id}>
                      <Link className="underline" href={"/tool/" + id}>
                        {titleOf(id)}
                      </Link>{" "}
                      · {pricing || "Check provider terms"}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-xs">
                {plan.area === "Creative"
                  ? "Confirm asset rights, export formats and watermark limits."
                  : plan.id === "saas"
                    ? "Check billing fees, active user limits and database quotas. Configure test credentials before enabling payments."
                    : plan.id === "local"
                      ? "Check available memory and storage before downloading a model."
                      : "Check required accounts, usage limits and deployment costs before publishing."}
              </p>
            </details>
            <form
              className="border-t border-foreground/10 pt-4"
              onSubmit={e => {
                e.preventDefault();
                const path = create(name, plan.id, items, tasks);
                if (path) navigate(path);
              }}
            >
              <label className="text-xs text-foreground/70">
                Project name
                <input
                  className="lyra-field mt-2"
                  required
                  maxLength={90}
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </label>
              <button
                className="lyra-primary w-full mt-3"
                disabled={!name.trim()}
              >
                Create project stack
              </button>
            </form>
          </section>
        </div>
      </div>
      <SearchDock hideTrigger />
    </div>
  );
}
