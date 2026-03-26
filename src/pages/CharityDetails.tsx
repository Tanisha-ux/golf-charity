import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Heart, Share2, MapPin, Calendar, Users,
  TrendingUp, ExternalLink, Star, Ticket,
} from "lucide-react";
import { getCharityByIdSync as getCharityById } from "../services/charityService";
import { formatDate, formatCurrency } from "../utils/formatters";

const ACCENT: Record<string, { bar: string; text: string; badge: string; btn: string; lightBg: string; eventBadge: Record<string, string> }> = {
  blue:    { bar: "bg-blue-500",    text: "text-blue-600",    badge: "bg-blue-50 text-blue-700",    btn: "bg-blue-600 hover:bg-blue-700", lightBg: "bg-blue-50",    eventBadge: { fundraiser: "bg-blue-50 text-blue-700", awareness: "bg-sky-50 text-sky-700", volunteer: "bg-sky-50 text-sky-700" } },
  violet:  { bar: "bg-blue-500",  text: "text-blue-600",  badge: "bg-blue-50 text-blue-700",  btn: "bg-blue-600 hover:bg-blue-700", lightBg: "bg-blue-50",  eventBadge: { fundraiser: "bg-blue-50 text-blue-700", awareness: "bg-blue-50 text-blue-700", volunteer: "bg-sky-50 text-sky-700" } },
  orange:  { bar: "bg-orange-400",  text: "text-orange-600",  badge: "bg-orange-50 text-orange-700",  btn: "bg-orange-500 hover:bg-orange-600", lightBg: "bg-orange-50",  eventBadge: { fundraiser: "bg-orange-50 text-orange-700", awareness: "bg-amber-50 text-amber-700", volunteer: "bg-yellow-50 text-yellow-700" } },
  emerald: { bar: "bg-emerald-500", text: "text-emerald-600", badge: "bg-emerald-50 text-emerald-700", btn: "bg-emerald-600 hover:bg-emerald-700", lightBg: "bg-emerald-50", eventBadge: { fundraiser: "bg-emerald-50 text-emerald-700", awareness: "bg-teal-50 text-teal-700", volunteer: "bg-green-50 text-green-700" } },
  rose:    { bar: "bg-rose-500",    text: "text-rose-600",    badge: "bg-rose-50 text-rose-700",    btn: "bg-rose-600 hover:bg-rose-700", lightBg: "bg-rose-50",    eventBadge: { fundraiser: "bg-rose-50 text-rose-700", awareness: "bg-pink-50 text-pink-700", volunteer: "bg-red-50 text-red-700" } },
  sky:     { bar: "bg-sky-500",     text: "text-sky-600",     badge: "bg-sky-50 text-sky-700",     btn: "bg-sky-600 hover:bg-sky-700", lightBg: "bg-sky-50",     eventBadge: { fundraiser: "bg-sky-50 text-sky-700", awareness: "bg-blue-50 text-blue-700", volunteer: "bg-sky-50 text-sky-700" } },
};

const EVENT_LABELS: Record<string, string> = {
  fundraiser: "💰 Fundraiser",
  awareness: "📢 Awareness",
  volunteer: "🤝 Volunteer",
};

// Gallery placeholder tiles — coloured bands derived from the charity gradient
function GalleryTile({ gradient, label }: { gradient: string; label: string }) {
  return (
    <div className={`relative rounded-xl overflow-hidden aspect-video bg-gradient-to-br ${gradient} shadow-sm`}>
      <div className="absolute inset-0 bg-black/10" />
      <div className="absolute bottom-2 left-3">
        <span className="text-white/80 text-xs font-medium bg-black/20 backdrop-blur-sm px-2 py-1 rounded-md">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function CharityDetails() {
  const { id } = useParams<{ id: string }>();
  const charity = id ? getCharityById(id) : undefined;

  if (!charity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">Charity not found.</p>
          <Link to="/charities" className="text-sky-600 hover:underline text-sm font-medium">
            Back to Charities
          </Link>
        </div>
      </div>
    );
  }

  const acc = ACCENT[charity.accentColor] ?? ACCENT.blue;
  const progress = Math.min(Math.round((charity.raised / charity.goal) * 100), 100);

  const galleryTiles = [
    { label: "Community outreach" },
    { label: "Field operations" },
    { label: "Team at work" },
    { label: "Impact on the ground" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero ── */}
      <div className={`bg-gradient-to-br ${charity.gradient} text-white relative overflow-hidden`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,0,0,0.2),transparent)]" />
        <div className="max-w-5xl mx-auto px-4 pt-8 pb-16 relative z-10">
          <Link
            to="/charities"
            className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Charities
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {charity.category}
                </span>
                {charity.featured && (
                  <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                    <Star className="w-3 h-3 fill-white" /> Featured
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold mb-2 leading-tight">{charity.name}</h1>
              <p className="text-white/80 text-base leading-relaxed max-w-xl">{charity.description}</p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button className="p-2.5 rounded-xl bg-white/15 backdrop-blur-sm hover:bg-white/25 text-white transition-colors" title="Share">
                <Share2 className="w-4 h-4" />
              </button>
              <button className="p-2.5 rounded-xl bg-white/15 backdrop-blur-sm hover:bg-white/25 text-white transition-colors" title="Save">
                <Heart className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap gap-4 mt-5 text-sm text-white/80">
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{charity.location}</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Founded {charity.founded}</span>
            <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{charity.membersCount.toLocaleString()} supporters</span>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="max-w-5xl mx-auto px-4 -mt-8 pb-16">

        {/* Fundraising card — overlaps hero */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-4">
            <div>
              <p className="text-3xl font-extrabold text-gray-900">{formatCurrency(charity.raised)}</p>
              <p className="text-sm text-gray-500 mt-0.5">raised of {formatCurrency(charity.goal)} goal</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className={`text-2xl font-extrabold ${acc.text}`}>{progress}%</p>
                <p className="text-xs text-gray-400">funded</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <TrendingUp className={`w-5 h-5 ${acc.text}`} />
              </div>
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 mb-6">
            <div
              className={`${acc.bar} h-3 rounded-full transition-all duration-700`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              className={`flex-1 ${acc.btn} text-white py-3.5 rounded-xl font-bold transition-colors shadow-sm flex items-center justify-center gap-2`}
            >
              <Ticket className="w-4 h-4" /> Support via GiveWell
            </button>
            <button className="flex items-center justify-center gap-2 border border-gray-200 text-gray-700 px-5 py-3.5 rounded-xl font-medium hover:bg-gray-50 transition-colors">
              <ExternalLink className="w-4 h-4" /> Visit website
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left col ── */}
          <div className="lg:col-span-2 space-y-8">

            {/* About */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4">About {charity.name}</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <p className="text-gray-600 text-sm leading-relaxed">{charity.longDescription}</p>
              </div>
            </section>

            {/* Gallery */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Gallery</h2>
              <div className="grid grid-cols-2 gap-3">
                {galleryTiles.map((tile, i) => (
                  <GalleryTile key={i} gradient={charity.gradient} label={tile.label} />
                ))}
              </div>
            </section>

            {/* Events */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Upcoming events</h2>
              {charity.events.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-400 text-sm">
                  No upcoming events.
                </div>
              ) : (
                <div className="space-y-4">
                  {charity.events.map((event) => (
                    <div
                      key={event.id}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-sm font-bold text-gray-900">{event.title}</h3>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${acc.eventBadge[event.type]}`}>
                              {EVENT_LABELS[event.type]}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(event.date)}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.location}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{event.description}</p>
                      <button
                        className={`mt-3 text-xs font-semibold ${acc.text} hover:underline flex items-center gap-1`}
                      >
                        Register interest <ArrowLeft className="w-3 h-3 rotate-180" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* ── Right sidebar ── */}
          <div className="space-y-6">

            {/* Impact stats */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Our impact</h3>
              <div className="grid grid-cols-2 gap-3">
                {charity.impact.map((stat) => (
                  <div key={stat.label} className={`${acc.lightBg} rounded-xl p-3 text-center`}>
                    <p className="text-xl mb-0.5">{stat.icon}</p>
                    <p className={`text-lg font-extrabold ${acc.text}`}>{stat.value}</p>
                    <p className="text-xs text-gray-500 leading-tight mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick facts */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Quick facts</h3>
              <div className="space-y-3">
                {[
                  { label: "Category", value: charity.category },
                  { label: "Founded", value: charity.founded.toString() },
                  { label: "Headquarters", value: charity.location },
                  { label: "Supporters", value: charity.membersCount.toLocaleString() },
                  { label: "Upcoming events", value: charity.events.length.toString() },
                ].map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-400">{f.label}</span>
                    <span className="text-xs font-semibold text-gray-900 text-right">{f.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Subscribe CTA */}
            <div className={`bg-gradient-to-br ${charity.gradient} rounded-2xl p-5 text-white text-center`}>
              <Ticket className="w-7 h-7 mx-auto mb-2 opacity-80" />
              <p className="font-bold text-sm mb-1">Support this charity</p>
              <p className="text-white/70 text-xs leading-snug mb-4">
                Join GiveWell and direct part of your subscription to {charity.name}.
              </p>
              <Link
                to="/signup"
                className="block w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
