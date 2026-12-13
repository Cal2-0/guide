import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { toast } from "sonner";
import { Bookmark, Check, FolderPlus } from "lucide-react";
import { Card, Modal } from "@/components/Workbench";
import { Choices } from "@/pages/BuildIntent";
import { index, titleOf } from "@/lib/catalog";
import { usePageTitle } from "@/hooks/usePageTitle";
import {
  create,
  download,
  markdown,
  downloadCard,
  parseBackup,
  patch,
  update,
  useWorkspace,
} from "@/lib/workspace";

export function MyStack() {
  usePageTitle("My Stack");
  const data = useWorkspace();
  const [, go] = useLocation();
  const id = new URLSearchParams(useSearch()).get("project");
  const project = data.projects.find(p => p.id === id);
  const [tab, setTab] = useState("Plan");
  const [newName, setNewName] = useState<string | null>(null);
  const [backup, setBackup] = useState<ReturnType<typeof parseBackup>>();
  const [confirm, setConfirm] = useState(false);
  const [savedQuery, setSavedQuery] = useState("");
  function openProject(path: string) {
    if (path) {
      setTab("Plan");
      go(path);
    }
  }
  return (
    <>
      <div className="line wrap">
        <h1>{project?.name || "My Stack"}</h1>
        <button className="primary" onClick={() => setNewName("")}>
          <FolderPlus />
          New project
        </button>
      </div>
      {project ? (
        <>
          <Link className="action" href="/stack">
            ← All projects
          </Link>
          <div className="tabs">
            {["Plan", "Tools", "Notes"].map(label => (
              <button
                key={label}
                aria-pressed={tab === label}
                onClick={() => setTab(label)}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === "Plan" && (
            <section className="panel">
              <h2>Checklist</h2>
              <progress
                aria-label="Project progress"
                value={project.done.length}
                max={project.tasks.length || 1}
              />
              <p>
                {project.done.length} of {project.tasks.length} complete
              </p>
              {project.tasks.map((task, i) => (
                <label key={i} className="row slot">
                  <input
                    type="checkbox"
                    checked={project.done.includes(i)}
                    onChange={e =>
                      patch(project.id, {
                        done: e.target.checked
                          ? [...project.done, i]
                          : project.done.filter(n => n !== i),
                      })
                    }
                  />
                  {task}
                </label>
              ))}
              {!project.tasks.length && (
                <Link href="/blueprints">Browse starting plans</Link>
              )}
            </section>
          )}
          {tab === "Tools" && (
            <section className="panel">
              <h2>Project tools</h2>
              <Choices
                items={project.items}
                change={(items, note) =>
                  patch(project.id, {
                    items,
                    tasks: project.tasks.includes(note)
                      ? project.tasks
                      : [...project.tasks, note],
                  })
                }
              />
              {project.items.map(tool => (
                <div className="line slot" key={tool}>
                  <span>{titleOf(tool)}</span>
                  <select
                    aria-label={"Status for " + titleOf(tool)}
                    value={project.status[tool] || "Selected"}
                    onChange={e =>
                      patch(project.id, {
                        status: { ...project.status, [tool]: e.target.value },
                      })
                    }
                  >
                    {["Considering", "Selected", "In use"].map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      if (
                        patch(project.id, {
                          items: project.items.filter(id => id !== tool),
                        })
                      )
                        toast("Removed from project", {
                          action: {
                            label: "Undo",
                            onClick: () =>
                              update(d => {
                                const p = d.projects.find(
                                  p => p.id === project.id
                                );
                                if (p && !p.items.includes(tool))
                                  p.items.push(tool);
                              }),
                          },
                        });
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <Link
                className="action"
                href={"/directory?project=" + project.id}
              >
                Find a tool →
              </Link>
            </section>
          )}
          {tab === "Notes" && (
            <section className="panel">
              <label>
                Project notes
                <textarea
                  rows={7}
                  value={project.notes}
                  onChange={e => patch(project.id, { notes: e.target.value })}
                />
              </label>
            </section>
          )}
          <section className="panel">
            <label>
              Project name
              <input
                key={project.name}
                defaultValue={project.name}
                maxLength={100}
                onBlur={e => {
                  const name = e.target.value.trim();
                  if (name) patch(project.id, { name });
                  else e.target.value = project.name;
                }}
              />
            </label>
            <div className="row wrap">
              <button
                onClick={() => download("lyra-project.md", markdown(project))}
              >
                Export Markdown
              </button>
              <button onClick={() => downloadCard(project)}>
                Download project card
              </button>
              <button onClick={() => setConfirm(true)}>Delete project</button>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="grid plans">
            {data.projects.map(p => (
              <Link
                className="panel plan"
                key={p.id}
                href={"/stack?project=" + p.id}
                onClick={() => setTab("Plan")}
              >
                <h2>{p.name}</h2>
                <p>
                  {p.tasks.find((_, i) => !p.done.includes(i)) ||
                    (p.tasks.length ? "Checklist complete" : "Open project")}
                </p>
                <small>
                  <Check /> {p.done.length}/{p.tasks.length} complete ·{" "}
                  {p.items.length} tools
                </small>
              </Link>
            ))}
          </section>
          {!data.projects.length && (
            <section className="panel">
              <h2>Start a project</h2>
              <Link className="action" href="/blueprints">
                Choose a blueprint →
              </Link>
            </section>
          )}
          <div className="line wrap">
            <h2>Saved</h2>
            <input
              type="search"
              aria-label="Search saved tools"
              placeholder="Search saved tools…"
              value={savedQuery}
              onChange={e => setSavedQuery(e.target.value)}
            />
          </div>
          <div className="grid">
            {data.saved
              .filter(id =>
                titleOf(id).toLowerCase().includes(savedQuery.toLowerCase())
              )
              .map(id => {
                const item = index.get(id);
                return item ? (
                  <Card key={id} item={item} />
                ) : (
                  <div key={id} className="panel">
                    {id}
                    <small> · Catalog entry unavailable</small>
                  </div>
                );
              })}
          </div>
          {!data.saved.length && (
            <Link className="action" href="/directory">
              <Bookmark />
              Find tools to save →
            </Link>
          )}
          {data.likes.length > 0 && (
            <details>
              <summary>Previous likes</summary>
              <ul>
                {data.likes.map(id => (
                  <li key={id}>{titleOf(id)}</li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
      <div className="row wrap panel">
        <small>Saved in this browser</small>
        <button
          onClick={() =>
            download(
              "lyra-backup.json",
              JSON.stringify(data, null, 2),
              "application/json"
            )
          }
        >
          Export backup
        </button>
        <label className="action">
          Import backup
          <input
            aria-label="Import backup"
            type="file"
            accept=".json,application/json"
            onChange={async e => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (file.size > 2_000_000) throw Error("Backup exceeds 2 MB");
                setBackup(parseBackup(await file.text()));
              } catch {
                toast.error("This file is not a valid Lyra backup.");
              }
            }}
          />
        </label>
      </div>
      {newName !== null && (
        <Modal title="New project" close={() => setNewName(null)}>
          <form
            onSubmit={e => {
              e.preventDefault();
              const path = create(newName);
              if (path) {
                setNewName(null);
                openProject(path);
              }
            }}
          >
            <label>
              Name
              <input
                autoFocus
                required
                maxLength={100}
                value={newName}
                onChange={e => setNewName(e.target.value)}
              />
            </label>
            <button className="primary">Create project</button>
          </form>
        </Modal>
      )}
      {backup && (
        <Modal title="Import preview" close={() => setBackup(undefined)}>
          <p>
            {backup.projects.length} projects and {backup.saved.length} saved
            entries. Existing projects with the same ID are kept.
          </p>
          <button
            className="primary"
            onClick={() => {
              if (
                update(d => {
                  d.saved = [...new Set([...d.saved, ...backup.saved])];
                  d.likes = [...new Set([...d.likes, ...backup.likes])];
                  d.projects.push(
                    ...backup.projects.filter(
                      p => !d.projects.some(x => x.id === p.id)
                    )
                  );
                })
              ) {
                setBackup(undefined);
                toast.success("Backup imported");
              }
            }}
          >
            Merge backup
          </button>
        </Modal>
      )}
      {confirm && project && (
        <Modal title="Delete project?" close={() => setConfirm(false)}>
          <p>{project.name} and its checklist and notes will be deleted.</p>
          <button
            onClick={() => {
              if (
                update(d => {
                  d.projects = d.projects.filter(p => p.id !== project.id);
                })
              ) {
                setConfirm(false);
                go("/stack");
              }
            }}
          >
            Delete {project.name}
          </button>
        </Modal>
      )}
    </>
  );
}
