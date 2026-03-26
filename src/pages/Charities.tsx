import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search, Users, TrendingUp, ArrowRight, Star, SlidersHorizontal, X,
} from "lucide-react";
import { MOCK_CHARITIES, CATEGORIES, type Charity } from "../services/charityService";
import { formatCurrency } from "../utils/formatters";
import { SkeletonGrid, ErrorState } from "../components/Skeleton";

// ── Accent map ─────────────────────────────────────────────────────────────

const ACCENT: Record<string, { badge: string; bar: string; text: string; hover: string }> = {
  blue:    { badge: "bg-blue-50 text-blue-700",     bar: "bg-blue-500",    text: "text-blue-600",    hover: "hover:ring-blue-200" },
  violet:  { badge: "bg-sky-50 text-sky-700",       bar: "bg-sky-500",     text: "text-sky-600",     hover: "hover:ring-sky-200" },
  orange:  { badge: "bg-orange-50 text-orange-700", bar: "bg-orange-400",  text: "text-orange-600",  hover: "hover:ring-orange-200" },
  emerald: { badge: "bg-emerald-50 text-emerald-700", bar: "bg-emerald-500", text: "text-emerald-600", hover: "hover:ring-emerald-200" },
  rose:    { badge: "bg-rose-50 text-rose-700",     bar: "bg-rose-500",    text: "text-rose-600",    hover: "hover:ring-rose-200" },
  sky:     { badge: "bg-sky-50 text-sky-700",       bar: "bg-sky-500",     text: "text-sky-600",     hover: "hover:ring-sky-200" },
};

function pct(raised: number, goal: number) {
  return Math.min(Math.round((raised / goal) * 100), 100);
}

// ── Charity Card ───────────────────────────────────────────────────────────

function CharityCard({ charity, index }: { charity: Charity; index: number }) {
  const acc = ACCENT[charity.accentColor] ?? ACCENT.blue;
  const progress = pct(charity.raised, charity.goal);

  return (
    <Link
      to={`/charities/${charity.id}`}
      className={`group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden ring-1 ring-transparent ${acc.hover} animate-fade-in`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className={`h-28 w-full bg-gradient-to-br ${charity.gradient} relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/5" />
        <div className="absolute bottom-3 left-4">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm bg-white/25 text-white`}>
            {charity.category}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-sm font-extrabold text-gray-900 leading-snug group-hover:text-sky-700 transition-colors">
            {charity.name}
          </h3>
          {charity.featured && (
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0 mt-0.5" />
          )}
        </div>
        <p className="text-xs text-gray-500 leading-relaxed mb-4 line-clamp-2">{charity.description}</p>

        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className={`font-bold ${acc.text}`}>{formatCurrency(charity.raised)} raised</span>
            <span className="text-gray-400 font-medium">{progress}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div className={`${acc.bar} h-1.5 rounded-full transition-all duration-700`} style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Users className="w-3.5 h-3.5" />
            {charity.membersCount.toLocaleString()} supporters
          </div>
          <span className={`text-xs font-bold ${acc.text} flex items-center gap-1 group-hover:gap-2 transition-all duration-200`}>
            View <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ── Featured Card ──────────────────────────────────────────────────────────

function FeaturedCard({ charity }: { charity: Charity }) {
  const acc = ACCENT[charity.accentColor] ?? ACCENT.blue;
  const progress = pct(charity.raised, charity.goal);

  return (
    <Link
      to={`/charities/${charity.id}`}
      className="group relative block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      <div className={`bg-gradient-to-br ${charity.gradient} px-6 pt-6 pb-12 text-white relative overflow-hidden`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(0,0,0,0.18),transparent)]" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <Star className="w-3 h-3 fill-white" /> Featured
            </span>
            <span className="bg-white/15 text-white/90 text-xs font-medium px-2.5 py-1 rounded-full">{charity.category}</span>
          </div>
          <h3 className="text-xl font-extrabold mb-1 leading-tight">{charity.name}</h3>
          <p className="text-white/80 text-sm leading-relaxed line-clamp-2">{charity.description}</p>
        </div>
      </div>

      <div className="px-6 pt-4 pb-5 -mt-4 bg-white rounded-t-2xl relative z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className={`font-bold ${acc.text}`}>{formatCurrency(charity.raised)} raised</span>
          <span className="text-gray-400">{progress}% of {formatCurrency(charity.goal)}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 mb-4 overflow-hidden">
          <div className={`${acc.bar} h-2 rounded-full transition-all duration-700`} style={{ width: `${progress}%` }} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Users className="w-3.5 h-3.5" /> {charity.membersCount.toLocaleString()} supporters
          </div>
          <span className={`text-xs font-bold ${acc.text} flex items-center gap-1 group-hover:gap-2 transition-all duration-200`}>
            View charity <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function Charities() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"raised" | "goal" | "members">("raised");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const featured = MOCK_CHARITIES.filter((c) => c.featured);
  const totalRaised = MOCK_CHARITIES.reduce((a, c) => a + c.raised, 0);
  const totalSupporters = MOCK_CHARITIES.reduce((a, c) => a + c.membersCount, 0);

  const filtered = useMemo(() => {
    return MOCK_CHARITIES.filter((c) => {
      const q = query.toLowerCase();
      const matchesQuery =
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchesCategory = activeCategory === "All" || c.category === activeCategory;
      return matchesQuery && matchesCategory;
    }).sort((a, b) => {
      if (sortBy === "raised") return b.raised - a.raised;
      if (sortBy === "goal") return b.goal - a.goal;
      return b.membersCount - a.membersCount;
    });
  }, [query, activeCategory, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Hero banner ── */}
      <div className="bg-gradient-to-br from-sky-600 via-sky-500 to-blue-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-sky-400/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-blue-700/20 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 animate-fade-in">
          <div className="max-w-2xl">
            <p className="text-sky-200 text-xs font-bold uppercase tracking-widest mb-3">Our charities</p>
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 leading-tight tracking-tight">
              Support causes that <span className="text-sky-200">matter</span>
            </h1>
            <p className="text-sky-100 text-lg leading-relaxed mb-8 max-w-xl">
              Every GiveWell subscription directs a share of your contribution to a verified charity of your choice.
            </p>
            <div className="flex flex-wrap gap-3">
              {[
                { icon: <TrendingUp className="w-4 h-4" />, label: "Total raised", value: formatCurrency(totalRaised) },
                { icon: <Users className="w-4 h-4" />, label: "Supporters", value: totalSupporters.toLocaleString() },
                { icon: <Star className="w-4 h-4" />, label: "Charities", value: MOCK_CHARITIES.length.toString() },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/10">
                  <span className="text-sky-200">{s.icon}</span>
                  <div>
                    <p className="text-xs text-sky-200">{s.label}</p>
                    <p className="text-sm font-bold">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Featured ── */}
        {featured.length > 0 && !isLoading && (
          <section className="mb-12 animate-fade-in">
            <div className="flex items-center gap-2 mb-5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <h2 className="text-lg font-extrabold text-gray-900">Featured charities</h2>
            </div>
            <div className={`grid gap-5 ${featured.length === 1 ? "grid-cols-1 max-w-md" : "grid-cols-1 sm:grid-cols-2"}`}>
              {featured.map((c) => <FeaturedCard key={c.id} charity={c} />)}
            </div>
          </section>
        )}

        {/* ── Search & Filters ── */}
        <section className="mb-8 animate-fade-in delay-100">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, cause, or location…"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition placeholder-gray-300"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 shadow-sm ${
                showFilters
                  ? "bg-sky-50 border-sky-200 text-sky-700 shadow-sky-100"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {sortBy !== "raised" && <span className="w-2 h-2 bg-sky-500 rounded-full" />}
            </button>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-2 mb-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 border ${
                  activeCategory === cat
                    ? "bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-200"
                    : "bg-white text-gray-500 border-gray-200 hover:border-sky-200 hover:text-sky-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {showFilters && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-4 animate-scale-in">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sort by</p>
              {([["raised", "Amount raised"], ["goal", "Goal size"], ["members", "Supporters"]] as const).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setSortBy(val)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                    sortBy === val
                      ? "bg-sky-50 text-sky-700 border-sky-200"
                      : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* ── Results ── */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-extrabold text-gray-900">All charities</h2>
            <p className="text-sm text-gray-400">
              {isLoading ? "Loading…" : `${filtered.length} ${filtered.length === 1 ? "result" : "results"}${activeCategory !== "All" ? ` in ${activeCategory}` : ""}`}
            </p>
          </div>

          {hasError ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <ErrorState
                title="Couldn't load charities"
                message="There was a problem fetching charity data. Please try again."
                onRetry={() => { setHasError(false); setIsLoading(true); setTimeout(() => setIsLoading(false), 600); }}
              />
            </div>
          ) : isLoading ? (
            <SkeletonGrid count={6} />
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-gray-700 font-bold text-base">No charities match your search</p>
              <p className="text-gray-400 text-sm mt-1 mb-4">Try a different keyword or category</p>
              <button
                onClick={() => { setQuery(""); setActiveCategory("All"); }}
                className="text-sm text-sky-600 hover:text-sky-700 font-semibold hover:underline transition-colors"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((c, i) => <CharityCard key={c.id} charity={c} index={i} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
