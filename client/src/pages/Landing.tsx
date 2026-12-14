import {Link} from "wouter";
import {useWorkspace} from "@/lib/workspace";
import { Search, Sparkles } from "lucide-react";
import { CategoryCarousel } from "@/components/ui/CategoryCarousel";
import { SearchDock } from "@/components/ui/SearchDock";
import { catalog as tools } from "@/lib/catalog";
import { usePageTitle } from "@/hooks/usePageTitle";

// ─────────────────────────────────────────────
// Landing — Lyra V2 Clean & Elevated
// ─────────────────────────────────────────────
export default function Landing() {
  usePageTitle();
  const latest=useWorkspace().projects[0];

  return (
    <div className="relative min-h-screen tracking-[-0.02em] text-white overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex flex-col items-center justify-center pt-28 pb-16 px-4 sm:px-6">
        
        {/* Center Main Stage */}
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center my-auto">
          
          {/* Subtle Tagline Badge */}
          <div className="inline-flex items-center gap-2 mb-6 py-1.5 px-4 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-foreground/80 text-xs sm:text-sm font-medium animate-[heroFadeUp_0.8s_cubic-bezier(0.16,1,0.3,1)_forwards]">
            <Sparkles className="w-3.5 h-3.5 text-[#e8702a]" />
            <span>The Curated Developer Operating System</span>
          </div>

          {/* Heading */}
          <h1 className="text-white leading-[1.05] flex flex-col items-center mb-6">
            <span
              className="block font-light text-5xl sm:text-7xl md:text-8xl font-playfair italic tracking-tight"
            >
              Discover tools
            </span>
            <span
              className="block font-semibold text-5xl sm:text-7xl md:text-8xl -mt-2 sm:-mt-4 font-sans not-italic tracking-tighter"
            >
              that build the future
            </span>
          </h1>

          <p className="text-foreground/70 text-base sm:text-xl font-normal max-w-xl mx-auto tracking-normal leading-relaxed mb-10">
            A fast, honest catalog of <span className="text-white font-medium">{tools.length} tools and resources</span>, architectural recipes, and launch checklists. Zero fluff.
          </p>

          {/* Search Bar Accelerator */}
          <div className="w-full max-w-2xl mx-auto mb-12 sm:mb-14">
            <div className="relative group w-full">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-white/40 group-focus-within:text-[#e8702a] transition-colors">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                readOnly aria-label="Search Lyra" onKeyDown={e=>{if(e.key==="Enter")window.dispatchEvent(new Event("open-search"))}}
                onClick={() => window.dispatchEvent(new Event("open-search"))}
                placeholder="Search tools, skills, repos and APIs…"
                className="w-full h-14 sm:h-16 pl-14 sm:pl-16 pr-4 sm:pr-24 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-white text-sm sm:text-lg placeholder:text-white/40 focus:outline-none focus:border-[#e8702a]/60 focus:bg-white/10 transition-all duration-300 shadow-2xl cursor-pointer hover:bg-white/[0.08]"
              />
              <div className="absolute inset-y-0 right-0 pr-4 sm:pr-5 flex items-center pointer-events-none">
                <kbd className="hidden sm:inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-white/10 text-[10px] sm:text-xs font-mono text-white/60 border border-white/10">
                  <span>{typeof navigator !== 'undefined' && navigator.platform?.includes('Mac') ? '⌘' : 'Ctrl'}</span>K
                </kbd>
              </div>
            </div>
            {latest&&<Link className="inline-block mt-4 max-w-full truncate text-sm text-foreground/75 hover:text-[#e8702a]" href={"/stack?project="+encodeURIComponent(latest.id)}>Continue · {latest.name} →</Link>}
          </div>

          {/* Category Carousel Wheel */}
          <div className="w-full">
            <CategoryCarousel />
          </div>

        </div>

      </section>

      {/* Floating Search Dock Trigger */}
      <SearchDock hideTrigger={true} />
    </div>
  );
}
