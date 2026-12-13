import { useState, useMemo } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  Search,
  SlidersHorizontal,
  X,
  Shuffle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  catalog,
  directoryGroup,
  index,
  facets,
  types,
  search,
  type Entry,
} from "@/lib/catalog";
import { Card, Modal, Logo } from "@/components/Workbench";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useWorkspace } from "@/lib/workspace";

const collections: Record<string, string[]> = {
  "Lyra picks": catalog.filter(t => t.rank < 999).map(t => t.id),
  "Project ideas": [
    "app-ideas",
    "build-your-own-x",
    "karan-projects",
    "project-based-learning",
    "awesome-llm-apps",
  ],
  "Internships & careers": [
    "summer-internships",
    "new-grad",
    "coding-interview-university",
    "system-design-primer",
  ],
  "Free APIs": [
    "public-apis",
    "new-open-meteo",
    "openweather-api",
    "new-jsonplaceholder",
    "new-free-for-dev",
  ],
  "Creative studio": [
    "figma",
    "rive",
    "lottiefiles",
    "penpot",
    "new-photopea",
    "new-ffmpeg",
    "spline",
    "lottielab",
  ],
  "Agent skills": catalog
    .filter(
      t =>
        t.type === "Skills" ||
        (t.type === "Repos" && /skill|superpowers/i.test(t.name))
    )
    .map(t => t.id),
};
const categories = Array.from(
  new Set(catalog.map(t => directoryGroup(t.category)))
).sort();
export function Directory() {
  usePageTitle("Discover");
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const q = params.get("q") || "",
    type = params.get("type") || "All",
    category = params.get("category") || "All",
    sort = params.get("sort") || "featured",
    collection = params.get("collection") || "";
  const tags = params.get("tags")?.split(",").filter(Boolean) || [];
  const page = Math.max(1, Number.parseInt(params.get("page") || "1") || 1);
  const [sheet, setSheet] = useState(false);
  const [comparing, setComparing] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const workspace = useWorkspace();
  const project = workspace.projects.find(p => p.id === params.get("project"));
  function change(values: Record<string, string>, replace = false) {
    if (!values.page) params.delete("page");
    for (const [key, value] of Object.entries(values))
      if (value && value !== "All") params.set(key, value);
      else params.delete(key);
    navigate("/directory" + (params.size ? "?" + params : ""), { replace });
  }
  const matches = useMemo(() => search(q), [q]);
  const base = matches.filter(
    t =>
      (type === "All" || type === t.type) &&
      (category === "All" ||
        category === t.category ||
        category === directoryGroup(t.category)) &&
      (!collection || collections[collection]?.includes(t.id))
  );
  function filter(t: Entry, except = "") {
    return Object.entries(facets).every(
      ([key, options]) =>
        key === except ||
        !options.some(o => tags.includes(o)) ||
        options.some(o => tags.includes(o) && t.flags.includes(o))
    );
  }
  const results = base.filter(t => filter(t));
  if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "newest")
    results.sort((a, b) =>
      (b.createdAt || "").localeCompare(a.createdAt || "")
    );
  const toggle = (value: string) =>
    change({
      tags: (tags.includes(value)
        ? tags.filter(x => x !== value)
        : [...tags, value]
      ).join(","),
    });
  const reset = () =>
    change({ tags: "", category: "", collection: "", q: "", type: "" });
  const filters = (
    <>
      <div className="line">
        <strong>Filters</strong>
        <button className="quiet" onClick={reset}>
          Reset
        </button>
      </div>
      <label>
        Area
        <select
          value={category}
          onChange={e => change({ category: e.target.value })}
        >
          {[...new Set(["All", ...categories, category])].map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Collection
        <select
          value={collection}
          onChange={e => change({ collection: e.target.value })}
        >
          <option value="">All collections</option>
          {Object.keys(collections).map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {Object.entries(facets).map(([group, options]) => (
        <fieldset key={group}>
          <legend>{group}</legend>
          {options.map(o => {
            const count = base.filter(
              t => t.flags.includes(o) && filter(t, group)
            ).length;
            return (
              <label className="row" key={o}>
                <input
                  type="checkbox"
                  checked={tags.includes(o)}
                  disabled={!count && !tags.includes(o)}
                  onChange={() => toggle(o)}
                />
                {o === "OSS" ? "Open source" : o}
                <small>{count}</small>
              </label>
            );
          })}
        </fieldset>
      ))}
    </>
  );
  const active = !!(
    tags.length ||
    q ||
    category !== "All" ||
    collection ||
    type !== "All"
  );
  const last = Math.max(1, Math.ceil(results.length / 24));
  const current = Math.min(page, last);
  function turn(n: number) {
    change({ page: String(n) });
    window.scrollTo(0, 0);
  }
  return (
    <>
      <section className="hero">
        <h1>
          What are you <em>building?</em>
        </h1>
        <Link
          className="weekend"
          aria-label="Weekend builder"
          title="Weekend builder"
          href="/blueprints?weekend=1"
        >
          <Shuffle />
          <span>Weekend builder</span>
          <ArrowRight />
        </Link>
        <div className="search">
          <Search />
          <input
            type="search"
            aria-label="Search catalog"
            value={q}
            placeholder="Search tools, skills, repos and APIs…"
            onChange={e => change({ q: e.target.value }, true)}
          />
        </div>
      </section>
      <div className="tabs catalogTabs">
        {types.map(t => (
          <button
            key={t}
            aria-pressed={t === type}
            onClick={() =>
              change({ type: t, collection: "", category: "", tags: "" })
            }
          >
            {t}
          </button>
        ))}
      </div>
      {project && (
        <Link className="action" href={"/stack?project=" + project.id}>
          Return to {project.name} →
        </Link>
      )}
      <div className="browser">
        <aside>{filters}</aside>
        <section>
          <div className="line results">
            <h2 aria-live="polite">
              {active ? "Results" : "Catalog"} <small>{results.length}</small>
            </h2>
            <button className="mobile" onClick={() => setSheet(true)}>
              <SlidersHorizontal />
              Filters{tags.length ? " · " + tags.length : ""}
            </button>
            <select
              aria-label="Sort results"
              value={sort}
              onChange={e => change({ sort: e.target.value })}
            >
              <option value="featured">{q ? "Relevance" : "Featured"}</option>
              <option value="name">A–Z</option>
              <option value="newest">Date added</option>
            </select>
          </div>
          <div className="row wrap">
            {[...tags, category === "All" ? "" : category, collection]
              .filter(Boolean)
              .map(x => (
                <button
                  key={x}
                  onClick={() =>
                    x === category
                      ? change({ category: "" })
                      : x === collection
                        ? change({ collection: "" })
                        : toggle(x)
                  }
                >
                  {x}
                  <X />
                </button>
              ))}
          </div>
          {!results.length && (
            <div className="panel">
              <h2>No matches</h2>
              <button onClick={reset}>Clear search and filters</button>
            </div>
          )}
          <div className="grid">
            {results.slice((current - 1) * 24, current * 24).map(item => (
              <Card
                key={item.id}
                item={item}
                selected={comparing.includes(item.id)}
                compare={() => {
                  if (comparing.includes(item.id))
                    setComparing(comparing.filter(id => id !== item.id));
                  else if (comparing.length < 3)
                    setComparing([...comparing, item.id]);
                  else toast("Choose up to three entries");
                }}
              />
            ))}
          </div>
          {last > 1 && (
            <div className="line pager">
              <button
                disabled={current === 1}
                onClick={() => turn(current - 1)}
              >
                Previous
              </button>
              {current} / {last}
              <button
                disabled={current === last}
                onClick={() => turn(current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
      {sheet && (
        <Modal title="Refine results" close={() => setSheet(false)}>
          {filters}
          <button className="primary apply" onClick={() => setSheet(false)}>
            Show {results.length} results
          </button>
        </Modal>
      )}
      {comparing.length > 0 && (
        <div className="tray row">
          <button onClick={() => setComparing([])}>Clear</button>
          <button
            className="primary"
            disabled={comparing.length < 2}
            onClick={() => setCompareOpen(true)}
          >
            Compare ({comparing.length}/3)
          </button>
        </div>
      )}
      {compareOpen && (
        <Modal title="Compare choices" close={() => setCompareOpen(false)}>
          {comparing.map(id => {
            const t = index.get(id)!;
            return (
              <div key={id} className="panel">
                <div className="row">
                  <Logo item={t} />
                  <strong>{t.name}</strong>
                </div>
                <p>{t.description}</p>
                {Object.entries(facets).map(([label, options]) => (
                  <div key={label} className="line">
                    {label}
                    <small>
                      {options.filter(o => t.flags.includes(o)).join(", ") ||
                        "Unknown"}
                    </small>
                  </div>
                ))}
                <a
                  className="action"
                  href={t.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Check source ↗
                </a>
              </div>
            );
          })}
        </Modal>
      )}
    </>
  );
}
