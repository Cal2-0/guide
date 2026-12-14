import { pulse } from "@/lib/feedback";
import { useState, type ReactNode } from "react";
import { Link, useSearch, useLocation } from "wouter";
import { toast } from "sonner";
import { RolePicker } from "./ui/RolePicker";
import { titleOf } from "@/lib/catalog";
import { impact } from "@/lib/plans";
import {
  useWorkspace,
  patch,
  create,
  download,
  markdown,
  downloadCard,
  parseBackup,
  update,
  type Project,
} from "@/lib/workspace";

export function Projects({ children }: { children: ReactNode }) {
  const data = useWorkspace();
  const id = new URLSearchParams(useSearch()).get("project");
  const project = data.projects.find(p => p.id === id);
  const [, go] = useLocation();
  const [adding, setAdding] = useState(false);
  async function restore(file: File) {
    try {
      if (file.size > 2000000) throw Error();
      const imported = parseBackup(await file.text());
      if (
        !confirm(
          "Merge " +
            imported.projects.length +
            " projects, " +
            imported.saved.length +
            " saves and " +
            imported.likes.length +
            " likes? Matching project IDs will be kept as separate copies."
        )
      )
        return;
      if (
        update(d => {
          d.saved = Array.from(new Set([...d.saved, ...imported.saved]));
          d.likes = Array.from(new Set([...d.likes, ...imported.likes]));
          for (const p of imported.projects) {
            if (d.projects.some(old => old.id === p.id)) {
              p.id = crypto.randomUUID();
              p.name += " (restored)";
            }
            d.projects.push(p);
          }
        })
      )
        toast.success("Backup restored");
    } catch {
      toast.error("Choose a valid Lyra JSON backup under 2 MB.");
    }
  }
  return (
    <>
      <div className="flex flex-wrap gap-2 mb-5 items-center">
        <select
          className="lyra-pill max-w-full"
          aria-label="Active project"
          value={project?.id || ""}
          onChange={e =>
            go(
              e.target.value
                ? "/stack?project=" + encodeURIComponent(e.target.value)
                : "/stack"
            )
          }
        >
          <option value="">Saved library</option>
          {data.projects.map(p => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="lyra-pill" onClick={() => setAdding(!adding)}>
          + New project
        </button>
        <Link className="lyra-pill" href="/blueprints">
          Explore blueprints
        </Link>
        <details className="relative">
          <summary className="lyra-pill cursor-pointer">Backup</summary>
          <div className="lyra-panel mt-2 space-y-2">
            <p className="text-xs">
              Saved on this device. Backup includes notes.
            </p>
            <button
              className="lyra-pill"
              onClick={() =>
                download(
                  "lyra-backup.json",
                  JSON.stringify(data),
                  "application/json"
                )
              }
            >
              Download backup
            </button>
            <label className="block text-sm">
              Restore JSON
              <input
                className="block text-xs max-w-full"
                type="file"
                accept=".json"
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) void restore(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </details>
      </div>
      {adding && (
        <form
          className="flex gap-2 mb-4"
          onSubmit={e => {
            e.preventDefault();
            const path = create(
              String(new FormData(e.currentTarget).get("title"))
            );
            if (path) {
              setAdding(false);
              go(path);
            }
          }}
        >
          <input
            className="lyra-field"
            name="title"
            required
            maxLength={90}
            placeholder="Project name"
            aria-label="Project name"
          />
          <button className="lyra-primary">Create</button>
        </form>
      )}
      {project ? <ProjectView key={project.id} p={project} /> : children}
    </>
  );
}

function ProjectView({ p }: { p: Project }) {
  const { saved, likes } = useWorkspace();
  const [, go] = useLocation();
  const available = Array.from(new Set([...saved, ...likes])).filter(
    id => !p.items.includes(id)
  );
  const [undo, setUndo] = useState<Pick<Project, "items" | "tasks" | "done">>();
  const edit = (changes: Partial<Project>) => patch(p.id, changes);
  const done = p.done.length;
  return (
    <div className="grid md:grid-cols-2 items-start gap-5">
      <section className="lyra-panel">
        <p className="text-xs uppercase tracking-widest text-[#e8702a] mb-2">
          Project stack
        </p>
        <h2 className="text-3xl font-playfair italic break-words">{p.name}</h2>
        {undo && (
          <button
            className="lyra-pill mt-3"
            onClick={() => {
              edit(undo);
              setUndo(undefined);
            }}
          >
            Undo swap
          </button>
        )}
        {p.items.map((id, i) => (
          <div key={id}>
            <RolePicker
              id={id}
              items={p.items}
              recipe={p.recipe}
              onSwap={next => {
                setUndo({ items: p.items, tasks: p.tasks, done: p.done });
                edit({
                  items: p.items.map((v, n) => (i === n ? next : v)),
                  tasks: [
                    ...p.tasks,
                    "Review " + titleOf(next) + " · " + impact(id, next),
                  ],
                });
              }}
            />
            <button
              className="text-xs text-foreground/65 hover:underline"
              onClick={() => {
                if (confirm("Remove " + titleOf(id) + " from this project?")) {
                  setUndo(undefined);
                  edit({ items: p.items.filter(v => v !== id) });
                }
              }}
            >
              Remove from project
            </button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2 mt-5">
          {available.length > 0 && (
            <select
              className="lyra-pill max-w-full"
              aria-label="Add from library"
              value=""
              onChange={e => {
                setUndo(undefined);
                edit({ items: [...p.items, e.target.value] });
              }}
            >
              <option disabled value="">
                Add from library
              </option>
              {available.map(id => (
                <option key={id} value={id}>
                  {titleOf(id)}
                </option>
              ))}
            </select>
          )}
          <Link className="lyra-pill" href="/directory">
            Discover tools
          </Link>
        </div>
      </section>
      <section className="lyra-panel space-y-4">
        <h2 className="font-semibold text-xl">
          Checklist · {done}/{p.tasks.length}
        </h2>
        {p.tasks.length > 0 && (
          <progress
            className="w-full h-1.5 accent-[#e8702a]"
            value={done}
            max={p.tasks.length}
          />
        )}
        {p.tasks.map((task, i) => (
          <label
            key={i}
            className="flex items-start gap-3 text-sm cursor-pointer min-h-8"
          >
            <input
              type="checkbox"
              className="lyra-check accent-[#e8702a]"
              checked={p.done.includes(i)}
              onChange={e => {
                setUndo(undefined);
                const ok = edit({
                  done: e.target.checked
                    ? [...p.done, i]
                    : p.done.filter(n => n !== i),
                });
                if (ok && e.target.checked) {
                  const finished = done + 1 === p.tasks.length;
                  pulse(finished);
                  if (finished) toast.success("All steps complete · " + p.name);
                }
              }}
            />
            <span
              className={p.done.includes(i) ? "line-through opacity-70" : ""}
            >
              {task}
            </span>
          </label>
        ))}
        <form
          className="flex gap-2"
          onSubmit={e => {
            e.preventDefault();
            const task = String(
              new FormData(e.currentTarget).get("task")
            ).trim();
            if (task) {
              setUndo(undefined);
              edit({ tasks: [...p.tasks, task] });
              e.currentTarget.reset();
            }
          }}
        >
          <input
            className="lyra-field"
            name="task"
            aria-label="New task"
            placeholder="New task"
            required
            maxLength={240}
          />
          <button className="lyra-pill">Add</button>
        </form>
        <label className="block text-sm">
          Notes
          <textarea
            rows={4}
            className="lyra-field mt-2"
            value={p.notes}
            onChange={e => edit({ notes: e.target.value })}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="lyra-pill" onClick={() => downloadCard(p)}>
            PNG card
          </button>
          <button
            className="lyra-pill"
            onClick={() => download("project.md", markdown(p))}
          >
            Markdown
          </button>
          <button
            className="lyra-pill"
            onClick={() => {
              if (
                confirm(
                  "Delete " +
                    p.name +
                    " and its notes? Your library stays saved."
                ) &&
                update(d => {
                  d.projects = d.projects.filter(t => t.id !== p.id);
                })
              )
                go("/stack");
            }}
          >
            Delete project
          </button>
        </div>
      </section>
    </div>
  );
}
