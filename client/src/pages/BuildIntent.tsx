import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowLeftRight } from "lucide-react";
import { plans, role, swaps } from "@/lib/plans";
import { index, titleOf } from "@/lib/catalog";
import { create } from "@/lib/workspace";
import { Logo, Modal } from "@/components/Workbench";
import { usePageTitle } from "@/hooks/usePageTitle";
export function Choices({
  items,
  change,
}: {
  items: string[];
  change: (items: string[], note: string) => void;
}) {
  const [swap, setSwap] = useState("");
  const group = swaps.find(g => g.slice(2).includes(swap));
  return (
    <>
      {items.map(id => {
        const t = index.get(id);
        return (
          <div className="row slot" key={id}>
            {t && <Logo item={t} />}
            <div className="grow">
              <small>{role(id)}</small>
              <br />
              <Link href={"/tool/" + id}>{titleOf(id)}</Link>
            </div>
            {swaps.some(
              g =>
                g.slice(2).includes(id) &&
                g.slice(2).some(x => !items.includes(x))
            ) && (
              <button onClick={() => setSwap(id)}>
                <ArrowLeftRight />
                Swap
              </button>
            )}
          </div>
        );
      })}
      {group && (
        <Modal title={"Replace " + titleOf(swap)} close={() => setSwap("")}>
          <p>{group[1]}</p>
          {group
            .slice(2)
            .filter(id => !items.includes(id))
            .map(id => (
              <div className="panel" key={id}>
                <strong>{titleOf(id)}</strong>
                <p>{index.get(id)?.description}</p>
                <button
                  onClick={() => {
                    change(
                      items.map(x => (x === swap ? id : x)),
                      group[1]
                    );
                    setSwap("");
                  }}
                >
                  Use {titleOf(id)}
                </button>
              </div>
            ))}
        </Modal>
      )}
    </>
  );
}
export function BuildIntent({ params }: { params?: { intent?: string } }) {
  const p = plans.find(p => p.id === params?.intent);
  usePageTitle(p?.title || "Plan unavailable");
  const [, go] = useLocation();
  const [items, setItems] = useState(p?.items || []);
  const [name, setName] = useState(p?.title || "");
  const [notes, setNotes] = useState<string[]>([]);
  if (!p)
    return <Link href="/blueprints">Plan unavailable · Browse blueprints</Link>;
  return (
    <div className="narrow">
      <Link className="action" href="/blueprints">
        <ArrowLeft />
        Blueprints
      </Link>
      <h1>{p.title}</h1>
      <p>
        {p.area} · {p.time}
      </p>
      <section className="panel">
        <h2>Choose your stack</h2>
        <Choices
          items={items}
          change={(next, note) => {
            setItems(next);
            setNotes([...new Set([...notes, note])]);
          }}
        />
        {items !== p.items && (
          <button
            onClick={() => {
              setItems(p.items);
              setNotes([]);
            }}
          >
            Reset choices
          </button>
        )}
      </section>
      <section className="panel">
        <h2>Project checklist</h2>
        <ol>
          {[...p.tasks, ...notes].map(s => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <form
          onSubmit={e => {
            e.preventDefault();
            const path = create(name, p.id, items, [...p.tasks, ...notes]);
            if (path) go(path);
          }}
        >
          <label>
            Project name
            <input
              required
              maxLength={100}
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>
          <button className="primary" disabled={!name.trim()}>
            Create project stack
          </button>
        </form>
      </section>
    </div>
  );
}
