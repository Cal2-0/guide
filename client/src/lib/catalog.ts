import { careerKeywords, careerTools } from "./careers";
import { tools, type Tool } from "./toolsData";
import Fuse from "fuse.js";

const githubResources: Tool[] = [
  [
    "app-ideas",
    "App Ideas",
    "Practice projects organized by difficulty, with user stories and bonus goals.",
    "florinpop17/app-ideas",
  ],
].map(([id, name, description, path]) => ({
  id,
  name,
  description,
  url: "https://github.com/" + path,
  category: "Learning & Roadmaps",
  subcategory: id === "app-ideas" ? "Project ideas" : "Careers",
  tags: ["GitHub"],
}));
const additions: Tool[] = [
  ...githubResources,
  ...careerTools,
  ...[
    [
      "jitter",
      "Jitter",
      "Animate product screens, typography and social ads in a browser.",
      "https://jitter.video/",
      "Motion & Animation",
    ],
    [
      "screenity",
      "Screenity",
      "Record a browser walkthrough, annotate it and edit the result for a product demo.",
      "https://screenity.io/",
      "Screen recording",
    ],
    [
      "remotion",
      "Remotion",
      "Build reusable video compositions in React and render variations from data.",
      "https://www.remotion.dev/",
      "Programmatic video",
    ],
    [
      "theatre-js",
      "Theatre.js",
      "Sequence interactive scenes and animate JavaScript properties on a visual timeline.",
      "https://www.theatrejs.com/",
      "Motion & Animation",
    ],
    [
      "easings",
      "Easings",
      "Preview easing curves and choose how a UI transition accelerates and settles.",
      "https://easings.net/",
      "Motion reference",
    ],
  ].map(([id, name, description, url, subcategory]) => ({
    id,
    name,
    description,
    url,
    subcategory,
    category: "Media & Creative",
    tags: [] as string[],
    createdAt: "2026-12-14T00:00:00.000Z",
  })),
  ...[
    [
      "deno",
      "Deno",
      "JavaScript and TypeScript runtime with built-in tooling.",
      "https://deno.com/",
      "Frontend Development",
      "Runtimes",
    ],
    [
      "trigger-dev",
      "Trigger.dev",
      "Background jobs and long-running tasks with retries and observability.",
      "https://trigger.dev/docs/introduction",
      "Backend Development",
      "Queues & Background Jobs",
    ],
    [
      "electric",
      "Electric",
      "Sync Postgres data to applications.",
      "https://electric.ax/",
      "Backend Development",
      "Realtime",
    ],
    [
      "fumadocs",
      "Fumadocs",
      "React framework for documentation sites.",
      "https://www.fumadocs.dev/",
      "Frontend Development",
      "Documentation",
    ],
    [
      "oxlint",
      "Oxlint",
      "JavaScript and TypeScript linter from Oxc.",
      "https://oxc.rs/docs/guide/usage/linter",
      "Developer Tools",
      "Linting & Formatting",
    ],
    [
      "lottielab",
      "Lottielab",
      "Browser-based Lottie animation editor for web and app assets.",
      "https://www.lottielab.com/",
      "Media & Creative",
      "Motion & Animation",
    ],
    [
      "opencode",
      "OpenCode",
      "Open-source coding agent for use with supported models and tools.",
      "https://opencode.ai/docs/",
      "Vibe Coding",
      "AI Coding Assistants",
    ],
  ].map(([id, name, description, url, category, subcategory]) => ({
    id,
    name,
    description,
    url,
    category,
    subcategory,
    tags: [] as string[],
  })),
];

const directoryGroups: Record<string, string[]> = {
  "Design & Creative": ["UI & UX Design", "Media & Creative"],
  "Frontend & Mobile": ["Frontend Development", "Mobile & Desktop"],
  "Backend & Data": ["Backend Development", "Data & Analytics", "Maps & Geo"],
  "AI & Agents": ["AI & LLM", "AI Knowledge", "Vibe Coding"],
  "Cloud & Operations": ["DevOps & Cloud", "Workflow Automation"],
  "Developer Workflow": [
    "Developer Tools",
    "Build Ecosystem",
    "Productivity",
    "Engineering Skills",
  ],
  Security: ["Security & OSINT"],
  "Learning & Careers": [
    "Learning & Roadmaps",
    "Project Inspiration & GitHub",
    "Resources & Free APIs",
  ],
  "Product & Growth": [
    "Ideas & Startup Discovery",
    "Startup & Growth",
    "Curated Stacks",
  ],
  "Open Source & Ecosystems": [
    "GitHub Radars",
    "Open Source & Alternatives",
    "Web3 Development",
    "Newly Added Tools",
  ],
};
export const directoryGroup = (category: string) =>
  Object.keys(directoryGroups).find(group =>
    directoryGroups[group].includes(category)
  ) || category;
export const types = [
  "All",
  "Tools",
  "Skills",
  "Repos",
  "Careers",
  "APIs",
  "Resources",
];
export const picks =
  "supabase next-js figma vercel postgresql docker react railway ollama sentry penpot mobbin land-book lucide magic-ui rive lottiefiles spline new-photopea framer-motion new-storybook new-msw playwright vitest new-base-ui new-tanstack-start new-react-native expo fastapi hono neon prisma better-auth clerk stripe resend new-inngest new-cloudflare-workers posthog umami plausible grafana new-opentelemetry lm-studio openrouter pgvector dify new-vercel-ai-sdk new-langfuse new-mastra new-ruff new-uv public-apis new-open-meteo new-free-for-dev build-your-own-x project-based-learning karan-projects awesome-self-hosted awesome-public-datasets radar-vercel-agent-skills radar-superpowers"
    .split(" ")
    .filter(id => !["land-book", "new-ruff"].includes(id));
const groups: Record<string, string> = {
  Go: "new-go",
  React:
    "remotion react next-js new-react-native new-react-router expo expo-router react-email react-hook-form react-spring framer-motion new-base-ui new-tanstack-start nativewind magic-ui",
  Node: "node-js express new-fastify prisma drizzle-orm next-js",
  Python:
    "fastapi django new-flask new-uv new-ruff new-sqlalchemy new-real-python new-pydantic",
  Rust: "new-rust new-rust-book new-tauri new-ripgrep",
  TypeScript:
    "new-trpc new-tsx new-total-typescript hono next-js new-tanstack-start",
  "Self-hosted":
    "umami plausible posthog supabase penpot grafana n8n open-webui dify coolify",
  Local: "ollama lm-studio llama-cpp docker-desktop new-ffmpeg new-uv new-ruff",
  Cloud: "vercel railway neon supabase firebase sentry new-cloudflare-workers",
  "Free tier": "supabase vercel neon figma sentry",
};
const keywords: Record<string, string> = {
  "local llm local ai run models offline":
    "ollama lm-studio llama-cpp open-webui",
  "self hosted analytics open source analytics web analytics":
    "umami plausible posthog",
  "auth authentication login sign in": "clerk better-auth auth0",
  "db database postgres postgresql": "postgresql neon supabase",
  "free api project weather forecast":
    "new-open-meteo openweather-api public-apis",
  "api mocking mock service worker": "new-msw",
  "project ideas portfolio weekend projects":
    "app-ideas karan-projects project-based-learning build-your-own-x",
  "student opportunities": "summer-internships india-internships",
  "background jobs durable queues": "new-inngest temporal trigger-dev",
  "react animation motion": "framer-motion react-spring",
  "next js nextjs": "next-js",
  golang: "new-go",
  "product demo video screen recording walkthrough": "screenity remotion",
  "motion design animation social ads promo reel": "jitter remotion lottielab",
  "interactive animation timeline easing curves transitions":
    "theatre-js easings",
  "creative ad design": "figma penpot new-photopea rive",
};
export const facets: Record<string, string[]> = {
  Pricing: ["Free", "Free tier", "Paid"],
  License: ["OSS"],
  Deployment: ["Self-hosted", "Cloud", "Local"],
  Ecosystem: ["React", "Node", "Python", "Rust", "Go", "TypeScript"],
  Features: ["AI", "CLI", "API"],
};
function kind(t: Tool) {
  if (t.id === "easings") return "Resources";
  if (t.category === "Engineering Skills") return "Skills";
  if (
    t.category === "GitHub Radars" ||
    t.tags.includes("GitHub") ||
    t.id.startsWith("awesome-") ||
    ["build-your-own-x", "project-based-learning", "karan-projects"].includes(
      t.id
    )
  )
    return "Repos";
  if (
    ["Free & Public APIs", "Free API Providers"].includes(
      t.subcategory || ""
    ) ||
    ["new-open-meteo", "public-apis", "rapidapi-hub"].includes(t.id)
  )
    return "APIs";
  if (
    [
      "Learning & Roadmaps",
      "Project Inspiration & GitHub",
      "Resources & Free APIs",
      "AI Knowledge",
      "Curated Stacks",
    ].includes(t.category)
  )
    return "Resources";
  return "Tools";
}
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const catalog = [...tools, ...additions]
  .map(t => {
    const type = kind(t);
    const rank = picks.indexOf(t.id);
    const aliases = Object.keys(keywords).filter(k =>
      keywords[k].split(" ").includes(t.id)
    );
    const flags = Object.keys(groups).filter(k =>
      groups[k].split(" ").includes(t.id)
    );
    for (const tag of t.tags) {
      if (
        tag === "AI" &&
        !/AI|LLM|Vibe Coding/.test(t.category) &&
        !/\b(ai|llm|gpt)\b/i.test(t.description)
      )
        continue;
      flags.push(tag === "Freemium" ? "Free tier" : tag);
    }
    if (type === "APIs" || /\bapi\b/i.test(t.description)) flags.push("API");
    if (/self[- ]host/i.test(t.description)) flags.push("Self-hosted");
    if (t.category === "AI & LLM") flags.push("AI");
    const description =
      type === "Skills"
        ? t.description
            .split(/Use whenever|Use when|\.\.\./)[0]
            .replace(/,?\s+$/, "")
        : t.description;
    return {
      ...t,
      description,
      type,
      flags,
      aliases,
      rank: rank < 0 ? 999 : rank,
      search: normalize(
        [
          t.name,
          t.id,
          t.subcategory,
          t.category,
          description,
          careerKeywords.get(t.id),
          ...aliases,
          ...flags,
        ].join(" ")
      ),
    };
  })
  .sort((a, b) => a.rank - b.rank);
export type Entry = (typeof catalog)[number];
export const index = new Map(catalog.map(t => [t.id, t]));
export const titleOf = (id: string) => index.get(id)?.name || id;
const fuzzy = new Fuse(catalog, { keys: ["name"], threshold: 0.26 });
export function search(query: string) {
  const q = normalize(query);
  if (!q) return catalog;
  const words = q.split(" ");
  const hits = catalog.filter(t =>
    words.every(w =>
      w.length <= 2 ? t.search.split(" ").includes(w) : t.search.includes(w)
    )
  );
  function score(t: Entry) {
    const name = normalize(t.name);
    if (name === q) return 0;
    if (t.aliases.some(a => a.includes(q))) return 1;
    if (name.startsWith(q)) return 2;
    if (name.includes(q)) return 3;
    return 4;
  }
  return hits.length
    ? hits.sort((a, b) => score(a) - score(b))
    : fuzzy.search(q).map(r => r.item);
}
