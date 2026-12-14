import { isIP } from "node:net";
import { catalog, index, picks } from "../client/src/lib/catalog.ts";
import { plans, swaps } from "../client/src/lib/plans.ts";

const failures = [];
const seen = new Set();
for (const entry of catalog) {
  if (seen.has(entry.id)) failures.push("Duplicate ID: " + entry.id);
  seen.add(entry.id);
  if (entry.type === "Skills") {
    if (
      !entry.skillSource ||
      !/^SKILL\/skills\/[a-z0-9/-]+\.md$/i.test(entry.skillSource.path)
    ) {
      failures.push("Missing skill provenance: " + entry.id);
    }
    if (entry.url === "/tool/" + entry.id && !entry.skillSource?.publicUrl)
      continue;
  }
  try {
    const url = new URL(entry.url);
    const host = url.hostname.replace(/\.$/, "");
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      !host.includes(".") ||
      isIP(host) ||
      host.startsWith("[") ||
      /\.(localhost|local|internal|test|invalid|example)$/i.test(host)
    ) {
      failures.push("Invalid public HTTPS destination: " + entry.id);
    }
  } catch {
    failures.push("Malformed destination: " + entry.id);
  }
}
for (const id of [
  ...picks,
  ...plans.flatMap(p => p.items),
  ...swaps.flatMap(s => s.slice(2)),
]) {
  if (!index.has(id)) failures.push("Missing entry: " + id);
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    "Validated " +
      seen.size +
      " catalog IDs and public HTTPS destinations, plus all pick, blueprint and swap references."
  );
}
