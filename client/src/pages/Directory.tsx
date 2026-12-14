import {
  careerRegions,
  careerGoals,
  companies,
  archive,
  careerKeywords,
} from "@/lib/careers";
import { Link } from "wouter";
import { useState, useMemo, useEffect } from "react";
import { SearchDock } from "@/components/ui/SearchDock";
import { ToolCard } from "@/components/ui/ToolCard";
import { catalog as tools } from "@/lib/catalog";
import {
  Search,
  SlidersHorizontal,
  ArrowUp,
  X,
  Sparkles,
  RotateCcw,
  Flame,
  Clock,
} from "lucide-react";
import { types, facets, directoryGroup, search } from "@/lib/catalog";
import { useSearch, useLocation } from "wouter";
import { usePageTitle } from "@/hooks/usePageTitle";

export function Directory() {
  usePageTitle(`Directory — ${tools.length}+ Builder Tools`);
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);

  const type = params.get("type") || "All";
  const careers = type === "Careers";
  const region = careers ? params.get("region") || "" : "";
  const goal = careers ? params.get("goal") || "" : "";
  const [open, setOpen] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const initialCategory = params.get("category") || "All";
  const initialTags = params.get("tags")?.split(",").filter(Boolean) || [];
  const initialSort =
    (params.get("sort") as "featured" | "newest") || "featured";
  const initialSearch = params.get("q") || "";

  const [activeCategory, setActiveCategoryState] =
    useState<string>(initialCategory);
  const [selectedTags, setSelectedTagsState] = useState<string[]>(initialTags);
  const [sortBy, setSortByState] = useState<"featured" | "newest">(initialSort);
  const [searchQuery, setSearchQueryState] = useState(initialSearch);
  const [showBackToTop, setShowBackToTop] = useState(false);
  // Progressive rendering for mobile performance & smooth scrolling with 1,100+ tools
  const INITIAL_DISPLAY_COUNT = 36;
  const [displayCount, setDisplayCount] = useState(INITIAL_DISPLAY_COUNT);

  // Reset display count when active filters or search query change
  useEffect(() => {
    setDisplayCount(INITIAL_DISPLAY_COUNT);
  }, [activeCategory, selectedTags, sortBy, searchQuery]);

  // Centralized URL sync helper
  const updateUrl = (
    category: string,
    tags: string[],
    sort: string,
    q: string,
    kind = type,
    place = region,
    purpose = goal
  ) => {
    const newParams = new URLSearchParams();
    if (kind === "Careers") {
      if (place && purpose !== "Company DSA") newParams.set("region", place);
      if (purpose) newParams.set("goal", purpose);
    }
    if (kind !== "All") newParams.set("type", kind);
    if (category !== "All") newParams.set("category", category);
    if (tags.length > 0) newParams.set("tags", tags.join(","));
    if (sort !== "featured") newParams.set("sort", sort);
    if (q) newParams.set("q", q);
    const query = newParams.toString();
    const newUrl = `/directory${query ? `?${query}` : ""}`;
    setLocation(newUrl, { replace: true });
  };

  const setActiveCategory = (cat: string) => {
    setActiveCategoryState(cat);
    updateUrl(cat, selectedTags, sortBy, searchQuery);
  };

  const toggleTag = (tag: string) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    setSelectedTagsState(next);
    updateUrl(activeCategory, next, sortBy, searchQuery);
  };

  const removeTag = (tag: string) => {
    const next = selectedTags.filter(t => t !== tag);
    setSelectedTagsState(next);
    updateUrl(activeCategory, next, sortBy, searchQuery);
  };

  const setSortBy = (sort: "featured" | "newest") => {
    setSortByState(sort);
    updateUrl(activeCategory, selectedTags, sort, searchQuery);
  };

  const handleSearchChange = (q: string) => {
    setSearchQueryState(q);
    updateUrl(activeCategory, selectedTags, sortBy, q);
  };

  // Sync state if user navigates back/forward or if route query string changes
  useEffect(() => {
    const currentParams = new URLSearchParams(
      searchString || window.location.search
    );
    setActiveCategoryState(currentParams.get("category") || "All");
    setSelectedTagsState(
      currentParams.get("tags")?.split(",").filter(Boolean) || []
    );
    setSortByState(
      (currentParams.get("sort") as "featured" | "newest") || "featured"
    );
    setSearchQueryState(currentParams.get("q") || "");
  }, [searchString]);

  useEffect(() => {
    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      setActiveCategoryState(currentParams.get("category") || "All");
      setSelectedTagsState(
        currentParams.get("tags")?.split(",").filter(Boolean) || []
      );
      setSortByState(
        (currentParams.get("sort") as "featured" | "newest") || "featured"
      );
      setSearchQueryState(currentParams.get("q") || "");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Back to top scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll to top when category changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeCategory]);

  // Unique categories list with count
  const categoriesWithCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tools.forEach(t => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    const sortedCats = Object.keys(counts).sort();
    return [
      { name: "All", count: tools.length },
      ...sortedCats.map(cat => ({ name: cat, count: counts[cat] })),
    ];
  }, []);

  // Fuse search index
  const filteredTools = useMemo(() => {
    let result = search(searchQuery).filter(
      t =>
        (careers
          ? careerKeywords.has(t.id) &&
            (!region || t.tags.includes(region)) &&
            (!goal || t.tags.includes(goal))
          : type === "All" || t.type === type) &&
        (activeCategory === "All" ||
          t.category === activeCategory ||
          directoryGroup(t.category) === activeCategory) &&
        Object.values(facets).every(group => {
          const chosen = group.filter(tag => selectedTags.includes(tag));
          return !chosen.length || chosen.some(tag => t.flags.includes(tag));
        }) &&
        selectedTags
          .filter(tag => !Object.values(facets).flat().includes(tag))
          .every(tag => t.flags.includes(tag))
    );
    // "featured" keeps the curated order
    if (sortBy === "newest") {
      result = [...result].sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    }

    return result;
  }, [activeCategory, selectedTags, sortBy, searchQuery, type, region, goal]);

  // Sliced tools for high-performance rendering
  const visibleTools = useMemo(() => {
    return filteredTools.slice(0, displayCount);
  }, [filteredTools, displayCount]);

  const clearAllFilters = () => {
    setActiveCategoryState("All");
    setSelectedTagsState([]);
    setSortByState("featured");
    setSearchQueryState("");
    updateUrl("All", [], "featured", "", "All");
  };

  const hasActiveFilters =
    type !== "All" ||
    activeCategory !== "All" ||
    selectedTags.length > 0 ||
    searchQuery !== "";

  return (
    <div className="min-h-screen bg-transparent pt-20 md:pt-28 pb-32">
      <div className="container max-w-[1440px] px-4 sm:px-6">
        {/* Page Title & Search Bar Header */}
        <div className="mb-3 md:mb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-3 md:mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#e8702a] mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                The Universal Directory
              </div>
              <h1 className="text-white text-3xl sm:text-5xl font-playfair italic tracking-tight">
                {type === "All" ? "All Tools" : type}.{" "}
                <span className="hidden md:inline font-sans not-italic font-light text-white/75">
                  Explore by purpose.
                </span>
              </h1>
            </div>

            {/* Sort Controls */}
            <div className="hidden md:flex items-center gap-2 self-start md:self-auto">
              <span className="text-xs text-white/80 font-medium">
                Sort by:
              </span>
              <div className="inline-flex p-1 rounded-full bg-white/[0.08] border border-white/15">
                <button
                  onClick={() => setSortBy("featured")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    sortBy === "featured"
                      ? "bg-white/20 text-white shadow-sm font-semibold"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Flame className="w-3 h-3 text-[#e8702a]" />
                  Featured
                </button>
                <button
                  onClick={() => setSortBy("newest")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    sortBy === "newest"
                      ? "bg-white/20 text-white shadow-sm font-semibold"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  Newest
                </button>
              </div>
            </div>
          </div>

          {/* Search Input Bar */}
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none text-white/70">
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <input
              type="text"
              aria-label="Search catalog"
              value={searchQuery}
              onChange={e => handleSearchChange(e.target.value)}
              placeholder={`Search ${tools.length} tools, skills, repos…`}
              className="w-full h-12 sm:h-14 pl-11 sm:pl-14 pr-10 sm:pr-12 bg-white/[0.08] backdrop-blur-md border border-white/20 rounded-xl sm:rounded-2xl text-white text-sm sm:text-base placeholder:text-white/60 focus:outline-none focus:border-[#e8702a]/70 focus:bg-white/[0.12] transition-all shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchChange("")}
                className="absolute inset-y-0 right-0 pr-3.5 sm:pr-4 flex items-center text-white/70 hover:text-white transition-colors"
                aria-label="Clear search"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="lyra-line mb-2">
          {types.map(t => (
            <button
              className="lyra-pill"
              aria-pressed={type === t}
              key={t}
              onClick={() =>
                t === "Careers"
                  ? updateUrl("All", [], sortBy, searchQuery, t)
                  : updateUrl(
                      activeCategory,
                      selectedTags,
                      sortBy,
                      searchQuery,
                      t
                    )
              }
            >
              {t}
            </button>
          ))}
        </div>
        {careers && (
          <section className="mb-4 space-y-2" aria-label="Career collections">
            <div className="flex flex-wrap gap-2">
              {careerGoals.map(g => (
                <button
                  key={g}
                  className="lyra-pill"
                  aria-pressed={goal === g}
                  onClick={() =>
                    updateUrl(
                      "All",
                      [],
                      sortBy,
                      searchQuery,
                      type,
                      region,
                      goal === g ? "" : g
                    )
                  }
                >
                  {g}
                </button>
              ))}
            </div>
            {goal !== "Company DSA" && (
              <div className="flex flex-wrap gap-2">
                {careerRegions.map(r => (
                  <button
                    key={r}
                    className="lyra-pill"
                    aria-pressed={region === r}
                    onClick={() =>
                      updateUrl(
                        "All",
                        [],
                        sortBy,
                        searchQuery,
                        type,
                        region === r ? "" : r,
                        goal
                      )
                    }
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
            {goal === "Company DSA" ? (
              <>
                <p className="text-sm text-foreground/75">
                  Reported questions · July 2026 snapshot. Open a company CSV on
                  GitHub.
                </p>
                <div className="lyra-line">
                  {companies.map(c => (
                    <a
                      className="lyra-pill"
                      key={c}
                      href={
                        archive + "/blob/master/" + c.toLowerCase() + "/all.csv"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {c} ↗
                    </a>
                  ))}
                </div>
                <Link
                  className="inline-block text-sm text-[#e8702a] hover:underline"
                  href="/blueprints/interview-prep"
                >
                  Start a one-week practice plan →
                </Link>
              </>
            ) : (
              <p className="text-sm text-foreground/75">
                GitHub trackers · Check dates, location and eligibility on the
                employer’s site. Remote roles may be country-specific.
              </p>
            )}
          </section>
        )}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <button
            className={careers ? "!hidden" : "lyra-pill"}
            hidden={careers}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
          >
            <SlidersHorizontal size={14} /> Filters {selectedTags.length || ""}
          </button>
          <button
            className="lyra-pill md:!hidden"
            onClick={() =>
              setSortBy(sortBy === "featured" ? "newest" : "featured")
            }
          >
            {sortBy === "featured" ? "Featured" : "Newest"} ↕
          </button>
          <button
            className="lyra-pill"
            aria-pressed={comparing}
            onClick={() => setComparing(!comparing)}
          >
            Compare {compare.length || ""}
          </button>
          <span
            className="ml-auto text-xs text-foreground/75"
            aria-live="polite"
          >
            {filteredTools.length} results
          </span>
        </div>
        {open && !careers && (
          <div className="lyra-panel mb-4 space-y-4">
            <label>
              Browse area{" "}
              <select
                value={activeCategory}
                onChange={e => setActiveCategory(e.target.value)}
              >
                <option>All</option>
                {Array.from(
                  new Set(tools.map(t => directoryGroup(t.category)))
                ).map(a => (
                  <optgroup key={a} label={a}>
                    <option value={a}>All {a}</option>
                    {categoriesWithCounts
                      .filter(c => directoryGroup(c.name) === a)
                      .map(c => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.count})
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {Object.entries(facets).map(([key, values]) => (
              <div key={key} className="flex flex-wrap items-center gap-2">
                <strong className="text-xs w-24">{key}</strong>
                {values.map(v => (
                  <button
                    className="lyra-pill"
                    aria-pressed={selectedTags.includes(v)}
                    key={v}
                    onClick={() => toggleTag(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ))}
            <button className="lyra-pill" onClick={() => setOpen(false)}>
              Show {filteredTools.length} results
            </button>
          </div>
        )}
        {comparing && (
          <div className="lyra-panel mb-4">
            <p className="text-sm mb-2">
              Select up to three entries to compare.
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              {compare
                .map(id => tools.find(t => t.id === id)!)
                .map(t => (
                  <div key={t.id}>
                    <button
                      className="lyra-pill"
                      onClick={() =>
                        setCompare(compare.filter(i => i !== t.id))
                      }
                    >
                      {t.name} ×
                    </button>
                    <p className="text-sm my-2">{t.description}</p>
                    {Object.entries(facets).map(([k, v]) => (
                      <p key={k} className="text-xs text-foreground/70">
                        {k} ·{" "}
                        {v.filter(f => t.flags.includes(f)).join(", ") ||
                          "Unlisted"}
                      </p>
                    ))}
                  </div>
                ))}
            </div>
          </div>
        )}
        {/* Active Filters Ribbon & Results Count */}
        <div className={hasActiveFilters ? "mb-4" : "mb-0"}>
          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <>
                <span className="text-foreground/30">•</span>
                {activeCategory !== "All" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[#e8702a]/15 text-[#e8702a] border border-[#e8702a]/30 font-medium">
                    Category: {activeCategory}
                    <button
                      onClick={() => setActiveCategory("All")}
                      className="hover:text-white"
                      aria-label="Remove category filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedTags.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-white/10 text-white border border-white/15 font-medium"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="hover:text-red-400"
                      aria-label={`Remove ${tag} filter`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-white/10 text-white border border-white/15 font-medium">
                    Search: "{searchQuery}"
                    <button
                      onClick={() => handleSearchChange("")}
                      className="hover:text-red-400"
                      aria-label="Clear search filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-[#e8702a] hover:underline flex items-center gap-1 ml-2 font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset all
                </button>
              </>
            )}
          </div>
        </div>

        {/* 3-Column Responsive ToolCard Grid */}
        {filteredTools.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7 animate-[heroFadeUp_0.4s_ease-out]">
              {visibleTools.map(tool => (
                <div key={tool.id} className="flex flex-col gap-2">
                  {comparing && (
                    <button
                      className="lyra-pill self-start"
                      aria-pressed={compare.includes(tool.id)}
                      disabled={
                        compare.length >= 3 && !compare.includes(tool.id)
                      }
                      onClick={() =>
                        setCompare(
                          compare.includes(tool.id)
                            ? compare.filter(i => i !== tool.id)
                            : [...compare, tool.id]
                        )
                      }
                    >
                      Compare {tool.name}
                    </button>
                  )}
                  <ToolCard tool={tool} className="flex-1" />
                </div>
              ))}
            </div>

            {/* Progressive Loading Controls for 1,100+ Tools */}
            {filteredTools.length > displayCount && (
              <div className="flex flex-col items-center justify-center mt-12 sm:mt-16 gap-3 pb-8">
                <button
                  onClick={() =>
                    setDisplayCount(prev =>
                      Math.min(prev + 36, filteredTools.length)
                    )
                  }
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/20 text-white font-medium text-sm transition-all duration-300 shadow-xl hover:border-[#e8702a]/60 hover:shadow-[0_0_25px_rgba(232,112,42,0.25)] active:scale-95"
                >
                  <Sparkles className="w-4 h-4 text-[#e8702a]" />
                  <span>Load More Tools</span>
                  <span className="text-xs text-white/60 font-mono">
                    ({visibleTools.length} of {filteredTools.length})
                  </span>
                </button>
                <button
                  onClick={() => setDisplayCount(filteredTools.length)}
                  className="text-xs text-white/50 hover:text-white transition-colors underline underline-offset-4"
                >
                  Show all {filteredTools.length} tools
                </button>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-28 text-center border border-dashed border-white/10 rounded-3xl bg-surface/50 p-8">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-foreground/40 mb-5">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-white text-xl font-semibold mb-2">
              No tools match your criteria
            </h3>
            <p className="text-text-secondary text-sm max-w-md mx-auto mb-6">
              Try broadening your category selection or clearing some of the
              active filter tags.
            </p>
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#e8702a] hover:bg-[#d2611f] text-white text-sm font-semibold transition-all shadow-[0_0_20px_rgba(232,112,42,0.3)]"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Back to top floating pill */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-24 md:bottom-8 right-8 z-50 p-3 rounded-full bg-surface/90 border border-white/20 text-white shadow-2xl backdrop-blur-md hover:scale-110 active:scale-95 transition-all"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      <SearchDock hideTrigger={true} />
    </div>
  );
}

export default Directory;
