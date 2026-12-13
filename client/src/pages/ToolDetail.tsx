import { Link, useRoute } from "wouter";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { catalog, index } from "@/lib/catalog";
import { related, swaps } from "@/lib/plans";
import { Card, Logo, Save } from "@/components/Workbench";
import { patch, useWorkspace } from "@/lib/workspace";
import { usePageTitle } from "@/hooks/usePageTitle";
export function ToolDetail() {
  const [, params] = useRoute("/tool/:id");
  const t = index.get(params?.id || "");
  const { projects } = useWorkspace();
  usePageTitle(t?.name || "Entry unavailable");
  if (!t)
    return <Link href="/directory">Entry unavailable · Browse Discover</Link>;
  const peers = swaps.find(g => g.slice(2).includes(t.id))?.slice(2);
  const alternatives = catalog
    .filter(
      x =>
        x.id !== t.id &&
        (peers
          ? peers.includes(x.id)
          : x.subcategory === t.subcategory &&
            x.category === t.category &&
            x.subcategory !== "Ranked Developer Tools")
    )
    .slice(0, 3);
  return (
    <>
      <div className="narrow">
        <Link className="action" href="/directory">
          <ArrowLeft />
          Discover
        </Link>
        <div className="panel">
          <div className="line">
            <Logo item={t} />
            <Save item={t} />
          </div>
          <h1>{t.name}</h1>
          <small>
            {t.category} · {t.type}
          </small>
          <p>{t.description}</p>
          <div className="row wrap">
            {[...new Set(t.flags)].map(f => (
              <span className="tag" key={f}>
                {f}
              </span>
            ))}
          </div>
          {t.skillSource ? (
            <section className="panel" aria-label="Skill source">
              <h2>Skill source</h2>
              <p>
                Workspace file <code>{t.skillSource.path}</code>
              </p>
              {t.skillSource.publicUrl ? (
                <a
                  className="action"
                  href={t.skillSource.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Read the source file <ArrowUpRight />
                </a>
              ) : (
                <p>This Lyra playbook is documented in the workspace.</p>
              )}
              {t.skillSource.relatedUrl && (
                <a
                  className="action"
                  href={t.skillSource.relatedUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Read the related Superpowers skill <ArrowUpRight />
                </a>
              )}
            </section>
          ) : (
            <a
              className="primary action"
              href={t.url}
              target="_blank"
              rel="noreferrer"
            >
              Open {new URL(t.url).hostname}
              <ArrowUpRight />
            </a>
          )}
          {projects.map(p => (
            <div className="line slot" key={p.id}>
              <Link href={"/stack?project=" + p.id}>{p.name}</Link>
              <button
                disabled={p.items.includes(t.id)}
                onClick={() => patch(p.id, { items: [...p.items, t.id] })}
              >
                {p.items.includes(t.id) ? "Added" : "Add to project"}
              </button>
            </div>
          ))}
          {related(t.id).map(p => (
            <Link key={p.id} className="action" href={"/blueprints/" + p.id}>
              {p.title} blueprint →
            </Link>
          ))}
        </div>
      </div>
      {alternatives.length > 0 && (
        <>
          <h2>Related choices</h2>
          <div className="grid">
            {alternatives.map(item => (
              <Card item={item} key={item.id} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
