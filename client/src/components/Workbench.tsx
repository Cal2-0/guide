import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Bookmark, Check, GitCompare, X } from "lucide-react";
import brands from "@/lib/brands.json";
import { type Entry } from "@/lib/catalog";
import { save, useWorkspace } from "@/lib/workspace";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={e => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <div className="line">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Logo({ item }: { item: Entry }) {
  const key = item.id.replace(/^(new|radar)-/, "").replaceAll("-", "");
  return (
    <span className="logo" aria-hidden>
      {brands.includes(key) ? (
        <svg>
          <use href={"/brands.svg#" + key} />
        </svg>
      ) : (
        item.name[0]
      )}
    </span>
  );
}
export function Save({ item }: { item: Entry }) {
  const active = useWorkspace().saved.includes(item.id);
  return (
    <button
      aria-label={(active ? "Unsave " : "Save ") + item.name}
      aria-pressed={active}
      className="icon bookmark"
      onClick={() => save(item.id, !active)}
    >
      <Bookmark fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({
  item,
  compare,
  selected,
}: {
  item: Entry;
  compare?: () => void;
  selected?: boolean;
}) {
  const price = item.flags.find(t =>
    ["Free", "Paid", "Free tier", "OSS"].includes(t)
  );
  return (
    <article className="tool">
      <div className="row">
        <Logo item={item} />
        <Link className="title" href={"/tool/" + item.id}>
          {item.name}
        </Link>
        <Save item={item} />
      </div>
      <p>{item.description}</p>
      <div className="row foot">
        {price && <span className="tag">{price}</span>}
        <small title={item.subcategory}>{item.type}</small>
        {compare && (
          <button
            className="icon"
            aria-label={"Compare " + item.name}
            aria-pressed={selected}
            onClick={compare}
          >
            {selected ? <Check /> : <GitCompare />}
          </button>
        )}
        {item.skillSource && !item.skillSource.publicUrl ? (
          <Link
            className="icon"
            aria-label={"View source for " + item.name}
            href={item.url}
          >
            <ArrowUpRight />
          </Link>
        ) : (
          <a
            className="icon"
            aria-label={"Visit " + item.name}
            href={item.url}
            target="_blank"
            rel="noreferrer"
          >
            <ArrowUpRight />
          </a>
        )}
      </div>
    </article>
  );
}
