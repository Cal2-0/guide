import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { titleOf } from "./catalog";
export type Project = {
  id: string;
  name: string;
  recipe: string;
  items: string[];
  tasks: string[];
  done: number[];
  notes: string;
  status: Record<string, string>;
};
type Data = {
  version: 1;
  saved: string[];
  likes: string[];
  projects: Project[];
};
const key = "lyra.workspace.v1";
const unique = (items: string[]) => Array.from(new Set(items));
function strings(data: unknown): data is string[] {
  return Array.isArray(data) && data.every(s => typeof s === "string");
}
export function parseBackup(text: string): Data {
  if (text.length > 2_000_000) throw Error("Backup exceeds 2 MB");
  const data = JSON.parse(text);
  if (data?.version === undefined && Array.isArray(data?.allTools))
    return parseBackup(
      JSON.stringify({
        version: 1,
        saved: data.allTools.map((t: { id: string }) => t.id),
        likes: [],
        projects: [],
      })
    );
  if (
    data?.version !== 1 ||
    !strings(data.saved) ||
    !strings(data.likes) ||
    !Array.isArray(data.projects)
  )
    throw Error("Unsupported backup");
  const ids = new Set();
  for (const p of data.projects) {
    if (
      !p ||
      typeof p.id !== "string" ||
      !p.id ||
      ids.has(p.id) ||
      typeof p.name !== "string" ||
      typeof p.recipe !== "string" ||
      typeof p.notes !== "string" ||
      !strings(p.items) ||
      !strings(p.tasks) ||
      !Array.isArray(p.done) ||
      !p.done.every(
        (n: number) => Number.isInteger(n) && n >= 0 && n < p.tasks.length
      ) ||
      !p.status ||
      typeof p.status !== "object" ||
      !strings(Object.values(p.status))
    )
      throw Error("Invalid project");
    ids.add(p.id);
  }
  return {
    version: 1,
    saved: unique(data.saved),
    likes: unique(data.likes),
    projects: data.projects.map(
      ({ id, name, recipe, items, tasks, done, notes, status }: Project) => ({
        id,
        name,
        recipe,
        items: unique(items),
        tasks,
        done: Array.from(new Set(done)),
        notes,
        status: Object.fromEntries(Object.entries(status)),
      })
    ),
  };
}
function read(): Data {
  const existing = localStorage.getItem(key);
  if (existing) return parseBackup(existing);
  const likes = JSON.parse(localStorage.getItem("my_stack_likes") || "[]");
  const saved = JSON.parse(localStorage.getItem("my_stack_saves") || "[]");
  if (!strings(likes) || !strings(saved)) throw Error();
  return {
    version: 1,
    saved: unique([...saved, ...likes]),
    likes,
    projects: [],
  };
}
let current: Data = { version: 1, saved: [], likes: [], projects: [] };
const listeners = new Set<() => void>();
function refresh() {
  try {
    current = read();
  } catch {
    toast.error("Browser storage unavailable. Check your browser settings.");
  }
  listeners.forEach(fn => fn());
}
refresh();
window.addEventListener("storage", e => {
  if (!e.key || e.key === key) refresh();
});
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function useWorkspace() {
  return useSyncExternalStore(subscribe, () => current);
}
export function update(change: (data: Data) => void) {
  try {
    const data = read();
    change(data);
    const serialized = JSON.stringify(data);
    parseBackup(serialized);
    localStorage.setItem(key, serialized);
    refresh();
    return true;
  } catch {
    toast.error("Could not save changes. Check browser storage.");
    return false;
  }
}
export function patch(id: string, change: Partial<Project>) {
  return update(data => {
    const p = data.projects.find(p => p.id === id);
    if (!p) throw Error();
    Object.assign(p, change);
  });
}
export function save(id: string, add: boolean, notify = true) {
  if (
    update(data => {
      data.saved = add
        ? unique([...data.saved, id])
        : data.saved.filter(x => x !== id);
    }) &&
    notify
  )
    toast(add ? "Saved to My Stack" : "Removed from Saved", {
      action: { label: "Undo", onClick: () => save(id, !add, false) },
    });
}
export function create(
  name: string,
  recipe = "",
  items: string[] = [],
  tasks: string[] = []
) {
  const p: Project = {
    id: crypto.randomUUID(),
    name: name.trim(),
    recipe,
    items,
    tasks,
    notes: "",
    done: [],
    status: {},
  };
  if (p.name && update(data => data.projects.unshift(p)))
    return "/stack?project=" + p.id;
  return "";
}
export function download(
  filename: string,
  text: string,
  type = "text/markdown"
) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function markdown(p: Project) {
  return [
    "# " + p.name,
    ...p.items.map(
      id => "- " + titleOf(id) + " · " + (p.status[id] || "Selected")
    ),
    "",
    ...p.tasks.map(
      (task, i) => "- [" + (p.done.includes(i) ? "x" : " ") + "] " + task
    ),
    "",
    p.notes,
  ].join("\n");
}

export function downloadCard(project: Project) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const background = ctx.createLinearGradient(0, 0, 1200, 630);
  background.addColorStop(0, "#171513");
  background.addColorStop(1, "#3c271e");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1200, 630);
  ctx.strokeStyle = "#b66f4b";
  ctx.strokeRect(38, 38, 1124, 554);
  ctx.fillStyle = "#ffab7b";
  ctx.font = "italic 32px Georgia";
  ctx.fillText("Lyra", 86, 118);
  ctx.fillStyle = "#f5eee5";
  ctx.font = "bold 61px Georgia";
  ctx.fillText(project.name, 86, 241, 1028);
  ctx.font = "26px system-ui";
  ctx.fillStyle = "#dccbbf";
  const labels = project.items.slice(0, 5).map(titleOf);
  if (project.items.length > labels.length)
    labels.push("+" + (project.items.length - labels.length));
  ctx.fillText(labels.join("  ·  "), 86, 316, 1028);
  ctx.fillText(
    project.done.length + " of " + project.tasks.length + " steps complete",
    86,
    495
  );
  ctx.fillStyle = "#744932";
  ctx.fillRect(86, 525, 1028, 8);
  ctx.fillStyle = "#ffab7b";
  ctx.fillRect(
    86,
    525,
    (1028 * project.done.length) / (project.tasks.length || 1),
    8
  );
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "lyra-project.png";
  link.click();
}
