import type { Tool } from "./toolsData";

export const companies = [
  "Google",
  "Amazon",
  "Microsoft",
  "Flipkart",
  "Adobe",
  "Meta",
  "Apple",
  "Uber",
  "Atlassian",
];
export const archive =
  "https://github.com/snehasishroy/leetcode-companywise-interview-questions";
export const careerRegions = ["India", "Abroad", "Remote"];
export const careerGoals = ["Internships", "New grad", "Jobs", "Company DSA"];

// Scope belongs to the source, not to every listing it contains.
const sources: [string, string, string, string, string[], string][] = [
  [
    "india-internships",
    "India Tech Internships",
    "Sarthzk/internship-tracker",
    "Find student tech roles in India, including remote India positions, collected from company career pages.",
    ["India", "Internships", "Remote"],
    "indian summer internship in india off campus students remote india",
  ],
  [
    "india-fresher-jobs",
    "Fresher Jobs & Internships India",
    "itjayesh/fresher-jobs-india",
    "Browse entry-level roles and internships for India, including remote openings. Listings go through NextKnock.",
    ["India", "New grad", "Internships", "Jobs", "Remote"],
    "indian freshers fresher jobs in india off campus placements new graduate hiring work from home",
  ],
  [
    "europe-tech-2027",
    "European Tech Opportunities 2027",
    "simonesiega/european-tech-opportunities-2027",
    "Explore European tech internships and graduate roles by country, company or job category.",
    ["Abroad", "Internships", "New grad", "Jobs"],
    "europe international overseas jobs abroad entry level",
  ],
  [
    "international-offseason",
    "International Off-Season Internships 2027",
    "notify-careers/off-season-2027-internships-international",
    "Look for spring, winter and fall internships or co-ops outside the US, including Canada, the UK and Europe.",
    ["Abroad", "Internships"],
    "international overseas internships abroad",
  ],
  [
    "remote-junior",
    "Remote Junior Jobs & Internships",
    "angelnikolov/remote-jobs/blob/main/JUNIOR.md",
    "Find remote junior developer jobs and internships. Check the country and working hours for each role.",
    ["Remote", "Internships", "Jobs"],
    "work from home remote internships entry level fresher jobs",
  ],
  [
    "remote-worldwide",
    "Worldwide Remote Developer Jobs",
    "angelnikolov/remote-jobs",
    "Browse developer openings listed as hiring worldwide, across experience levels. Confirm eligibility with the employer.",
    ["Remote", "Jobs"],
    "international global work from anywhere remote jobs",
  ],
  [
    "company-dsa",
    "Company-wise LeetCode Archive",
    archive.slice("https://github.com/".length),
    "July 2026 snapshot of reported interview questions by company, difficulty and frequency. Use it for practice, not predictions.",
    ["Company DSA"],
    "company wise dsa questions asked at companies previous coding interviews leetcode problems " +
      companies.join(" "),
  ],
  [
    "leetmap-pro",
    "LeetMap Pro",
    "saitarrun/LeetMap-Pro",
    "Explore company-wise LeetCode and SQL practice by frequency and recency. Community data, not official employer question banks.",
    ["Company DSA"],
    "company wise dsa questions asked at companies interview preparation Google Microsoft Amazon Adobe Flipkart",
  ],
  [
    "summer-internships",
    "Summer 2027 Internships",
    "SimplifyJobs/Summer2027-Internships",
    "Seasonal internship listings across software, data, product and hardware. Check location and work authorization.",
    ["Abroad", "Internships"],
    "USA US north america summer internships abroad international",
  ],
  [
    "new-grad",
    "New Grad Positions",
    "SimplifyJobs/New-Grad-Positions",
    "Entry-level software, product and quantitative roles. Check graduation windows and closed listings.",
    ["Abroad", "New grad", "Jobs"],
    "USA US north america international jobs abroad new graduate entry level",
  ],
];
export const careerKeywords = new Map(
  sources.map(([id, , , , , terms]) => [id, terms])
);
export const careerTools: Tool[] = sources.map(
  ([id, name, path, description, tags]) => ({
    id,
    name,
    description,
    url: "https://github.com/" + path,
    category: "Learning & Roadmaps",
    subcategory: "Careers",
    tags: [...tags, "GitHub"],
    ...(["summer-internships", "new-grad"].includes(id)
      ? {}
      : { createdAt: "2026-12-14T00:00:00.000Z" }),
  })
);
