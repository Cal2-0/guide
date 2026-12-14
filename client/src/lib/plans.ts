import { originalRecipes } from "./recipes";
import { index, titleOf } from "./catalog";
export type Plan = {
  id: string;
  title: string;
  area: string;
  time: string;
  items: string[];
  tasks: string[];
};
const plans: Plan[] = [];
function add(
  id: string,
  title: string,
  area: string,
  time: string,
  items: string,
  tasks: string
) {
  plans.push({
    id,
    title,
    area,
    time,
    items: items.split(" "),
    tasks: tasks.split("|"),
  });
}
add(
  "weather",
  "Weather dashboard",
  "Frontend",
  "Weekend",
  "react new-open-meteo chart-js vercel",
  "Choose a city and map the forecast fields|Draw a seven-day temperature chart|Handle empty and failed requests|Publish the dashboard with attribution"
);
add(
  "api",
  "Production API",
  "Backend",
  "Week",
  "fastapi postgresql new-openapi sentry railway",
  "Define the request and response schema|Migrate a test database|Test validation and error responses|Deploy a health check and rehearse rollback"
);
add(
  "campaign",
  "Creative campaign",
  "Creative",
  "Weekend",
  "figma rive new-ffmpeg framer",
  "Write a brief for one audience|Create square, portrait and vertical versions|Check media rights and mobile legibility|Publish the landing page and record a tracking link"
);
add(
  "portfolio",
  "Internship portfolio",
  "Frontend",
  "Weekend",
  "app-ideas react vercel summer-internships",
  "Pick a brief and finish one feature|Publish the demo|Write a case study|Shortlist eligible roles"
);
add(
  "gallery",
  "Photo gallery",
  "Frontend",
  "2 hours",
  "react unsplash vite",
  "Pick a photo collection and check rights|Build a fluid grid|Test alt text and loading"
);
add(
  "poster",
  "Event poster",
  "Creative",
  "2 hours",
  "figma lucide",
  "Set the date and hierarchy|Check contrast at phone size|Export a shareable poster"
);
add(
  "mock",
  "Mock a storefront",
  "Backend",
  "2 hours",
  "new-msw new-jsonplaceholder",
  "Describe one product response|Mock a successful request|Simulate a missing product"
);
add(
  "motion",
  "Animated hero",
  "Creative",
  "Weekend",
  "figma framer-motion react",
  "Storyboard a hero|Implement the entrance and reduced motion|Measure layout shift on a phone"
);
add(
  "library",
  "Component library",
  "Frontend",
  "Week",
  "new-storybook react playwright",
  "Define spacing and colors|Document component states|Run keyboard and visual checks"
);
add(
  "jobs",
  "Background worker",
  "Backend",
  "Weekend",
  "new-inngest node-js sentry",
  "Define a job payload|Deduplicate retries|Test timeout recovery"
);
add(
  "local",
  "Local AI notebook",
  "AI",
  "Weekend",
  "ollama open-webui",
  "Choose a model for your hardware|Connect the local interface|Evaluate ten representative prompts"
);
add(
  "eval",
  "Prompt comparison",
  "AI",
  "2 hours",
  "openrouter new-langfuse",
  "Prepare five examples|Compare two prompts|Record quality and cost"
);
add(
  "docs",
  "Documentation site",
  "Frontend",
  "Weekend",
  "new-starlight new-github vercel",
  "Outline a tutorial|Publish a working code sample|Check links and navigation"
);
add(
  "analytics",
  "Product analytics",
  "Backend",
  "Weekend",
  "umami docker postgresql",
  "Define one conversion|Deploy a test instance|Verify the event in a dashboard"
);
add(
  "demo-reel",
  "Product demo reel",
  "Creative",
  "Weekend",
  "screenity jitter remotion react",
  "Write a 20-second script around one feature|Record a clean walkthrough with sample data|Animate the opening title and end card|Assemble the clips in a React composition and export a captioned version|Check the silent version at phone size"
);
add(
  "motion-study",
  "Interactive motion study",
  "Frontend",
  "2 hours",
  "theatre-js easings vite",
  "Set up a Vite page with one interactive element|Create two timeline poses and compare easing curves|Connect a keyboard-accessible replay button|Test a static reduced-motion version and publish the demo"
);
add(
  "interview-prep",
  "Company DSA practice",
  "Careers",
  "Week",
  "company-dsa leetmap-pro leetcode neetcode",
  "Pick a target company and note the source date|Choose five problems from two patterns at your level|Solve each without hints and record time and space complexity|Review mistakes and retry missed problems after two days|Run a timed mock interview with one unseen problem"
);
const steps: Record<string, string> = {
  website:
    "Sketch the page hierarchy|Build the hero and signup form|Test accessibility and publish",
  ai: "Write example questions|Connect one provider|Evaluate responses and cost",
  saas: "Define the subscription offer|Connect sign-in and data storage|Test a payment in sandbox|Deploy and verify onboarding",
  mobile:
    "Build the first screen|Connect navigation and storage|Test on a device|Prepare a release build",
  backend:
    "Choose a data service|Define a schema and access rules|Test an API request",
  osint:
    "Define consent and scope|Document data provenance|Review retention and privacy",
};
for (const [id, r] of Object.entries(originalRecipes))
  add(
    id,
    r.title.replace(/^Build an? /, ""),
    (
      { website: "Frontend", ai: "AI", backend: "Backend" } as Record<
        string,
        string
      >
    )[id] || "Full stack",
    "Week",
    r.tools.map(t => t.id).join(" "),
    steps[id]
  );
export { plans };
export const swaps = [
  [
    "Forecast",
    "Recheck response fields, usage limits and API key handling.",
    "new-open-meteo",
    "openweather-api",
  ],
  [
    "Interface",
    "Rebuild components and review the build configuration.",
    "react",
    "vue-js",
    "svelte",
  ],
  [
    "Design",
    "Review font availability, source file support and exports.",
    "figma",
    "penpot",
    "new-photopea",
  ],
  [
    "Charts",
    "Update chart props and tooltip behavior.",
    "chart-js",
    "apache-echarts",
  ],
  [
    "Hosting",
    "Recheck environment variables and deployment commands.",
    "vercel",
    "railway",
  ],
  [
    "API framework",
    "Review runtime, middleware and validation tests.",
    "fastapi",
    "hono",
    "express",
  ],
  [
    "Database",
    "Check connection strings, migrations, authentication and storage dependencies.",
    "supabase",
    "neon",
    "postgresql",
  ],
  [
    "Inference",
    "Review model identifiers, limits and pricing.",
    "groq",
    "openrouter",
  ],
  [
    "Local inference",
    "Recheck the local server address and supported models.",
    "ollama",
    "lm-studio",
  ],
  [
    "Analytics",
    "Review tracking scripts, hosting and retention.",
    "plausible",
    "umami",
    "posthog",
  ],
];
const roleLabels = new Map(
  Object.entries({
    "next-js": "Frontend",
    clerk: "Authentication",
    stripe: "Payments",
    resend: "Email",
    cloudflare: "Edge network",
    sentry: "Monitoring",
    "new-openapi": "API contract",
    "summer-internships": "Job listings",
    "app-ideas": "Project brief",
    rive: "Animation",
    "new-ffmpeg": "Media export",
    framer: "Landing page",
  })
);
export function role(id: string) {
  if (roleLabels.has(id)) return roleLabels.get(id)!;
  return (
    swaps.find(s => s.slice(2).includes(id))?.[0] ||
    index.get(id)?.subcategory ||
    titleOf(id)
  );
}
export const related = (id: string) => plans.filter(p => p.items.includes(id));

export const outcomes: Record<string, string> = {
  "interview-prep":
    "Make a practice shortlist and finish a timed mock interview for your target company.",
  "demo-reel":
    "Create a captioned 20-second product video from a screen recording.",
  "motion-study":
    "Publish a replayable animation with a reduced-motion alternative.",
  weather:
    "Build a seven-day forecast with a city picker and a responsive chart.",
  api: "Ship a monitored API with request validation and a tested rollback.",
  campaign: "Turn a brief into three ad formats and a landing page.",
  portfolio: "Publish a working demo and a case study for your applications.",
  gallery: "Create a responsive photo grid with accessible captions.",
  poster: "Design a shareable event poster that works on a phone.",
  mock: "Test a storefront against successful and missing product responses.",
  motion: "Animate a hero section with an accessible reduced-motion version.",
  library: "Document reusable components and test keyboard interactions.",
  jobs: "Run background work with retry and timeout handling.",
  local: "Run a model locally and test its answers in a browser.",
  eval: "Compare quality and cost across two versions of a prompt.",
  docs: "Publish a tutorial with runnable examples.",
  analytics: "Track a conversion in your own analytics dashboard.",
};
export function alternatives(id: string, items: string[], recipe: string) {
  const group = swaps.find(s => s.slice(2).includes(id));
  if (!group) return [];
  if (
    group[0] === "Interface" &&
    ["motion", "library", "demo-reel"].includes(recipe)
  )
    return [];
  return group
    .slice(2)
    .filter(candidate => !items.includes(candidate) && index.has(candidate));
}
export function impact(id: string, next: string) {
  if (id === "supabase" && next === "neon")
    return "Update the Postgres connection and migrations. Replace any Supabase Storage, Auth or realtime clients you use. Keep independent sign-in and billing integrations.";
  if (id === "fastapi" || next === "fastapi")
    return "Review the runtime change, port request validation and rerun contract tests before deploying.";
  return (
    swaps.find(s => s.slice(2).includes(id))?.[1] ||
    "Review project integration."
  );
}
