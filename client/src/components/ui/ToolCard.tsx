import { pulse, reactToTap } from "@/lib/feedback";
import brands from "@/lib/brands.json";
import { useWorkspace, save, update } from "@/lib/workspace";
import { ArrowUpRight, Heart, Bookmark } from "lucide-react";
import { Link } from "wouter";
import { Tool } from "@/lib/toolsData";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: Tool;
  className?: string;
}

export function ToolCard({ tool, className }: ToolCardProps) {
  const { saved, likes } = useWorkspace();
  const isSaved = saved.includes(tool.id);
  const isLiked = likes.includes(tool.id);
  const toggleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (save(tool.id, !isSaved)) reactToTap(e.currentTarget);
  };
  const toggleLike = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = update(d => {
      d.likes = d.likes.includes(tool.id)
        ? d.likes.filter(i => i !== tool.id)
        : [...d.likes, tool.id];
    });
    if (ok) {
      pulse();
      reactToTap(e.currentTarget);
    }
  };
  const handleVisitSite = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(tool.url, "_blank", "noopener,noreferrer");
  };

  let hostname = "";
  try {
    hostname = new URL(tool.url).hostname.replace("www.", "");
  } catch (e) {
    hostname = "Lyra playbook";
  }

  // Determine the primary pricing tag for the top-right badge
  const brand = tool.id.replace(/^(new|radar)-/, "").replaceAll("-", "");
  const pricingTag = tool.tags.find(t =>
    ["Free", "OSS", "Free tier", "Paid"].includes(t)
  );

  return (
    <article
      className={cn(
        "group relative flex flex-col h-full min-h-0 sm:min-h-[210px] rounded-[18px] sm:rounded-[22px] p-[1px] overflow-hidden",
        "transition-all duration-500 ease-out",
        "hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(232,112,42,0.15)]",
        className
      )}
    >
      {/* Animated Gradient Border */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5 group-hover:from-[#e8702a]/60 group-hover:via-white/10 group-hover:to-[#e8702a]/30 transition-all duration-700 opacity-60 group-hover:opacity-100" />

      {/* Inner Card */}
      <div className="relative flex flex-col h-full bg-card/95 backdrop-blur-xl rounded-[17px] sm:rounded-[21px] p-3.5 sm:p-6 transition-colors duration-500">
        {/* Top bar: Icon & Actions */}
        <div className="flex items-start justify-between mb-3 sm:mb-5 gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            {/* Sleek, responsive app icon */}
            <div className="relative flex shrink-0 w-8 h-8 sm:w-11 sm:h-11 rounded-[9px] sm:rounded-[14px] bg-gradient-to-br from-white/10 to-white/5 border border-white/10 items-center justify-center shadow-inner group-hover:scale-105 group-hover:border-[#e8702a]/40 transition-all duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-[#e8702a]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              {brands.includes(brand) ? (
                <svg
                  aria-hidden="true"
                  className="w-5 h-5 sm:w-6 sm:h-6 dark:brightness-150"
                >
                  <use href={"/brands.svg#" + brand} />
                </svg>
              ) : tool.icon ? (
                <span className="relative z-10 text-sm sm:text-2xl drop-shadow-md">
                  {tool.icon}
                </span>
              ) : (
                <span className="relative z-10 text-white/90 font-bold text-xs sm:text-lg uppercase tracking-wider drop-shadow-md">
                  {tool.name.charAt(0)}
                </span>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <h3 className="font-semibold text-white text-[14px] sm:text-[18px] tracking-tight line-clamp-2 break-words transition-colors">
                <Link
                  href={`/tool/${tool.id}`}
                  className="after:absolute after:inset-0"
                >
                  {tool.name}
                </Link>
              </h3>
              <span className="text-[11px] sm:text-[13px] text-white/60 truncate">
                {hostname}
              </span>
            </div>
          </div>

          <div className="lyra-actions relative z-10 flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Compact pricing badge inline with actions */}
            {pricingTag && (
              <span
                className={cn(
                  "inline-flex items-center px-1.5 py-0.5 sm:px-2 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wider uppercase border mr-0.5",
                  pricingTag === "Free"
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                    : pricingTag === "OSS"
                      ? "bg-blue-500/15 text-blue-400 border-blue-500/25"
                      : pricingTag === "Free tier"
                        ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/25"
                        : "bg-amber-500/15 text-amber-400 border-amber-500/25"
                )}
              >
                {pricingTag}
              </span>
            )}

            {/* Like Button */}
            <button
              onClick={toggleLike}
              aria-pressed={isLiked}
              aria-label={"Like " + tool.name}
              className={cn(
                "p-1.5 rounded-full transition-all duration-300 shrink-0",
                isLiked
                  ? "text-rose-400 bg-rose-500/15 border border-rose-500/30"
                  : "text-white/70 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10"
              )}
              title={isLiked ? "Unlike" : "Like"}
            >
              <Heart
                className={cn(
                  "w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform",
                  isLiked && "fill-current scale-110"
                )}
              />
            </button>

            {/* Private Save Button */}
            <button
              onClick={toggleSave}
              aria-pressed={isSaved}
              aria-label={"Save " + tool.name}
              className={cn(
                "p-1.5 rounded-full transition-all duration-300 shrink-0",
                isSaved
                  ? "text-[#e8702a] bg-[#e8702a]/15 border border-[#e8702a]/30"
                  : "text-white/70 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10"
              )}
              title={isSaved ? "Remove from My Stack" : "Save to My Stack"}
            >
              <Bookmark
                className={cn(
                  "w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform",
                  isSaved && "fill-current"
                )}
              />
            </button>

            {!tool.url.startsWith("/") && (
              <button
                onClick={handleVisitSite}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 opacity-90 sm:opacity-0 sm:-translate-x-2 transition-all duration-300 sm:duration-500 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-white group-hover:bg-white/15 group-hover:border-white/30"
                title="Visit site"
              >
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            )}
          </div>
        </div>

        {pricingTag && <span className="lyra-mobile-price">{pricingTag}</span>}
        {/* Description */}
        <p className="text-white/75 group-hover:text-white/95 text-[13px] sm:text-[15px] leading-relaxed mb-3 sm:mb-6 line-clamp-2 sm:line-clamp-none flex-grow transition-colors duration-300">
          {tool.description}
        </p>

        {/* Tags */}
        {tool.tags && tool.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-auto">
            {tool.tags
              .filter(t => t !== pricingTag)
              .slice(0, 3)
              .map(tag => (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase transition-colors duration-300 border border-transparent",
                    tag === "Free"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : tag === "OSS"
                        ? "bg-blue-500/10 text-blue-400"
                        : tag === "Paid"
                          ? "bg-amber-500/10 text-amber-400"
                          : tag === "Free tier"
                            ? "bg-cyan-500/10 text-cyan-400"
                            : "bg-white/[0.08] text-white/75 group-hover:text-white/95"
                  )}
                >
                  {tag}
                </span>
              ))}
            {tool.tags.filter(t => t !== pricingTag).length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.08] text-white/75 text-[10px] sm:text-[11px] font-medium tracking-wide border border-transparent">
                +{tool.tags.filter(t => t !== pricingTag).length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
