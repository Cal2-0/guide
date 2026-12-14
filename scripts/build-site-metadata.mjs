import fs from "node:fs";
import { catalog } from "../client/src/lib/catalog.ts";
import { plans } from "../client/src/lib/plans.ts";

const output = new URL("../dist/public/", import.meta.url);
const origin = "https://thelyraapp.netlify.app";
const routes = [
  "/directory",
  "/blueprints",
  ...plans.map(plan => "/blueprints/" + encodeURIComponent(plan.id)),
  ...catalog.map(entry => "/tool/" + encodeURIComponent(entry.id)),
];
const entries = routes.map(
  route => "  <url><loc>" + origin + route + "</loc></url>"
);
fs.writeFileSync(
  new URL("sitemap.xml", output),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n")
);
fs.copyFileSync(new URL("index.html", output), new URL("404.html", output));
