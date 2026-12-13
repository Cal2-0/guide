import { Link, useSearch } from "wouter";
import { useState } from "react";
import { Shuffle, ArrowUpRight } from "lucide-react";
import { plans } from "@/lib/plans";
import { index } from "@/lib/catalog";
import { Logo } from "@/components/Workbench";
import launch from "@/lib/launchpadData.json";
import { usePageTitle } from "@/hooks/usePageTitle";
export function Blueprints() {
  usePageTitle("Blueprints");
  const [area, setArea] = useState("");
  const [time, setTime] = useState("");
  const [known, setKnown] = useState("");
  const [seed, setSeed] = useState(0);
  const params = new URLSearchParams(useSearch());
  const weekend = params.has("weekend");
  const items = plans.filter(
    p =>
      (!area || p.area === area) &&
      (!time || p.time === time) &&
      (!known || p.items.includes(known)) &&
      (!weekend || p.time !== "Week")
  );
  const show = weekend && items.length ? [items[seed % items.length]] : items;
  return (
    <>
      <h1>{weekend ? "Weekend builder" : "Blueprints"}</h1>
      <div className="tabs">
        <Link
          href="/blueprints"
          aria-current={!weekend && !params.has("launch") ? "page" : undefined}
        >
          All plans
        </Link>
        <Link
          href="/blueprints?weekend=1"
          aria-current={weekend ? "page" : undefined}
        >
          Weekend builder
        </Link>
        <Link
          href="/blueprints?launch=1"
          aria-current={params.has("launch") ? "page" : undefined}
        >
          Launch checklist
        </Link>
      </div>
      {params.has("launch") ? (
        launch.map(s => (
          <details key={s.id}>
            <summary>
              {s.id} · {s.title}
            </summary>
            <p>{s.description?.replaceAll("*", "")}</p>
            {s.options?.map(o => (
              <section key={o.need}>
                <strong>{o.need}</strong>
                <p>
                  {o.startHere.replaceAll("*", "")}{" "}
                  {o.alternative?.replaceAll("*", "")}
                </p>
              </section>
            ))}
          </details>
        ))
      ) : (
        <>
          <div className="row wrap choices">
            <select
              aria-label="Interest"
              value={area}
              onChange={e => setArea(e.target.value)}
            >
              <option value="">All interests</option>
              {[...new Set(plans.map(p => p.area))].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              aria-label="Time available"
              value={time}
              onChange={e => setTime(e.target.value)}
            >
              <option value="">Any duration</option>
              {(weekend
                ? ["2 hours", "Weekend"]
                : ["2 hours", "Weekend", "Week"]
              ).map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              aria-label="Tool to keep"
              value={known}
              onChange={e => setKnown(e.target.value)}
            >
              <option value="">Build with what I know</option>
              {[...new Set(plans.flatMap(p => p.items))].sort().map(id => (
                <option value={id} key={id}>
                  {index.get(id)?.name}
                </option>
              ))}
            </select>
            {weekend && (
              <button
                disabled={items.length < 2}
                onClick={() => setSeed(seed + 1)}
              >
                <Shuffle />
                Another idea
              </button>
            )}
          </div>
          {!items.length && (
            <button
              onClick={() => {
                setArea("");
                setTime("");
                setKnown("");
              }}
            >
              No matches · Reset choices
            </button>
          )}
          <div className={weekend ? "narrow" : "grid plans"}>
            {show.map(p => (
              <Link
                className="panel plan"
                key={p.id}
                href={"/blueprints/" + p.id}
              >
                <div className="line">
                  <small>
                    {p.area} · {p.time}
                  </small>
                  <ArrowUpRight />
                </div>
                <h2>{p.title}</h2>
                <p>{p.tasks.at(-1)}</p>
                <div className="row">
                  {p.items
                    .slice(0, 4)
                    .map(
                      id =>
                        index.has(id) && <Logo key={id} item={index.get(id)!} />
                    )}
                  {p.items.length > 4 && "+" + (p.items.length - 4)}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
