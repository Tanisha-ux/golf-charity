import { useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import {
  Trophy, Ticket, Calendar, Users, TrendingUp, Star,
  ChevronRight, RefreshCw, Target, Award, Zap, DollarSign,
} from "lucide-react";
import DashboardCard from "../components/DashboardCard";
import { formatCurrency, formatDate } from "../utils/formatters";

// ── Types ──────────────────────────────────────────────────────────────────

interface DrawResult {
  id: string;
  date: string;
  numbers: number[];
  participants: number;
  jackpot: number;
  winners: { tier: 3 | 4 | 5; count: number; payout: number }[];
  rolled: boolean;
}

interface UserScore {
  score: number;
  date: string;
}

// ── Mock data ──────────────────────────────────────────────────────────────

const PRIZE_BREAKDOWN = [
  { tier: 5, label: "5 Matches", pct: 40, color: "#0ea5e9", description: "Jackpot winner" },
  { tier: 4, label: "4 Matches", pct: 35, color: "#3b82f6", description: "Second prize" },
  { tier: 3, label: "3 Matches", pct: 25, color: "#7dd3fc", description: "Third prize" },
];

const DRAWS: DrawResult[] = [
  {
    id: "d1",
    date: "2026-03-24",
    numbers: [7, 14, 22, 31, 38],
    participants: 284,
    jackpot: 14200,
    winners: [
      { tier: 5, count: 1, payout: 5680 },
      { tier: 4, count: 3, payout: 4970 },
      { tier: 3, count: 11, payout: 3550 },
    ],
    rolled: false,
  },
  {
    id: "d2",
    date: "2026-02-24",
    numbers: [3, 18, 24, 29, 42],
    participants: 261,
    jackpot: 13050,
    winners: [
      { tier: 5, count: 0, payout: 0 },
      { tier: 4, count: 2, payout: 4568 },
      { tier: 3, count: 9, payout: 3263 },
    ],
    rolled: true,
  },
  {
    id: "d3",
    date: "2026-01-24",
    numbers: [11, 17, 23, 36, 44],
    participants: 243,
    jackpot: 12150,
    winners: [
      { tier: 5, count: 2, payout: 4860 },
      { tier: 4, count: 5, payout: 4253 },
      { tier: 3, count: 14, payout: 3038 },
    ],
    rolled: false,
  },
  {
    id: "d4",
    date: "2025-12-24",
    numbers: [5, 12, 28, 33, 41],
    participants: 228,
    jackpot: 11400,
    winners: [
      { tier: 5, count: 1, payout: 4560 },
      { tier: 4, count: 4, payout: 3990 },
      { tier: 3, count: 8, payout: 2850 },
    ],
    rolled: false,
  },
  {
    id: "d5",
    date: "2025-11-24",
    numbers: [9, 16, 21, 35, 40],
    participants: 215,
    jackpot: 10750,
    winners: [
      { tier: 5, count: 0, payout: 0 },
      { tier: 4, count: 3, payout: 3763 },
      { tier: 3, count: 12, payout: 2688 },
    ],
    rolled: true,
  },
];

const USER_SCORES: UserScore[] = [
  { score: 22, date: "2026-03-20" },
  { score: 14, date: "2026-03-15" },
  { score: 31, date: "2026-03-08" },
  { score: 7, date: "2026-02-28" },
  { score: 19, date: "2026-02-20" },
];

const UPCOMING_DRAW = { date: "2026-04-24", jackpot: 15800 };

const ROLLOVER_DATA = [
  { month: "Nov '25", jackpot: 10750, rolled: true },
  { month: "Dec '25", jackpot: 11400, rolled: false },
  { month: "Jan '26", jackpot: 12150, rolled: false },
  { month: "Feb '26", jackpot: 13050, rolled: true },
  { month: "Mar '26", jackpot: 14200, rolled: false },
  { month: "Apr '26 (est.)", jackpot: 15800, rolled: false },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function countMatches(userScores: UserScore[], drawnNumbers: number[]) {
  return userScores.filter((s) => drawnNumbers.includes(s.score)).length;
}

function getPrizeTier(matches: number): 3 | 4 | 5 | null {
  if (matches >= 5) return 5;
  if (matches === 4) return 4;
  if (matches === 3) return 3;
  return null;
}

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// ── Number Ball ────────────────────────────────────────────────────────────

function NumberBall({
  n, matched, size = "md",
}: {
  n: number; matched?: boolean; size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-14 h-14 text-base",
  };
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-extrabold flex-shrink-0 transition-all duration-300 ${
        matched
          ? "bg-sky-600 text-white shadow-lg shadow-sky-200 scale-110 ring-2 ring-sky-300"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {n}
    </div>
  );
}

// ── Prize Tier Card ────────────────────────────────────────────────────────

function PrizeTierCard({
  tier, pct, label, description, color, current,
}: {
  tier: number; pct: number; label: string; description: string; color: string; current?: boolean;
}) {
  const icons: Record<number, React.ReactNode> = {
    5: <Trophy className="w-5 h-5" />,
    4: <Award className="w-5 h-5" />,
    3: <Star className="w-5 h-5" />,
  };
  return (
    <div
      className={`relative rounded-2xl border p-5 transition-all ${
        current
          ? "border-sky-300 bg-sky-50 shadow-md ring-2 ring-sky-200"
          : "border-gray-100 bg-white shadow-sm hover:shadow-md"
      }`}
    >
      {current && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-sky-600 text-white text-xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
          Your prize!
        </div>
      )}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}18`, color }}>
          {icons[tier]}
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">{label}</p>
          <p className="text-xs text-gray-400">{description}</p>
        </div>
      </div>
      <div className="flex items-end justify-between mb-2">
        <span className="text-2xl font-extrabold" style={{ color }}>{pct}%</span>
        <span className="text-xs text-gray-400">of prize pool</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className="h-2 rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

// ── Custom Tooltip ─────────────────────────────────────────────────────────

function CustomPieTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload: { color: string } }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3">
      <p className="text-sm font-bold text-gray-900">{payload[0].name}</p>
      <p className="text-lg font-extrabold" style={{ color: payload[0].payload.color }}>{payload[0].value}%</p>
    </div>
  );
}

function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-sm font-extrabold text-sky-600">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function Draws() {
  const [selectedDraw, setSelectedDraw] = useState<DrawResult>(DRAWS[0]);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const lastDraw = DRAWS[0];
  const userMatches = countMatches(USER_SCORES, selectedDraw.numbers);
  const userTier = getPrizeTier(userMatches);
  const matchedScores = USER_SCORES.filter((s) => selectedDraw.numbers.includes(s.score));
  const unmatchedScores = USER_SCORES.filter((s) => !selectedDraw.numbers.includes(s.score));

  const totalPayout = selectedDraw.winners.reduce((a, w) => a + w.payout, 0);
  const daysLeft = daysUntil(UPCOMING_DRAW.date);

  const pieData = PRIZE_BREAKDOWN.map((b) => ({ name: b.label, value: b.pct, color: b.color }));

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero Banner ── */}
      <div className="bg-gradient-to-br from-sky-700 via-sky-600 to-blue-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">

            {/* Next draw countdown */}
            <div>
              <p className="text-sky-200 text-sm font-semibold uppercase tracking-widest mb-2">Next draw</p>
              <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 flex items-baseline gap-3">
                {formatCurrency(UPCOMING_DRAW.jackpot)}
                <span className="text-xl text-sky-200 font-semibold">jackpot</span>
              </h1>
              <p className="text-sky-100 flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4" />
                {formatDate(UPCOMING_DRAW.date)} · in {daysLeft} days
              </p>
            </div>

            {/* Quick stats */}
            <div className="flex flex-wrap gap-4">
              {[
                { icon: <Users className="w-4 h-4" />, label: "Last participants", value: lastDraw.participants.toString() },
                { icon: <Ticket className="w-4 h-4" />, label: "Total draws", value: DRAWS.length.toString() },
                { icon: <RefreshCw className="w-4 h-4" />, label: "Rollovers", value: DRAWS.filter((d) => d.rolled).length.toString() },
                { icon: <TrendingUp className="w-4 h-4" />, label: "Total paid out", value: formatCurrency(DRAWS.reduce((a, d) => a + d.winners.reduce((b, w) => b + w.payout, 0), 0)) },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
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

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">

        {/* ── Row 1: Last draw + Your results ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Last Draw Results */}
          <DashboardCard
            title="Last Draw Results"
            icon={<Trophy className="w-4 h-4" />}
            action={
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {formatDate(lastDraw.date)}
              </span>
            }
          >
            <div className="flex justify-center gap-3 mb-6">
              {lastDraw.numbers.map((n) => (
                <NumberBall key={n} n={n} size="lg" />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {lastDraw.winners.map((w) => {
                const breakdown = PRIZE_BREAKDOWN.find((b) => b.tier === w.tier)!;
                return (
                  <div key={w.tier} className="bg-gray-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-400 mb-1">{breakdown.label}</p>
                    <p className="text-base font-extrabold text-gray-900">{w.count === 0 ? "—" : `×${w.count}`}</p>
                    <p className="text-xs font-semibold text-sky-600 mt-0.5">
                      {w.payout > 0 ? formatCurrency(w.payout) : "Rolled over"}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-sm bg-sky-50 rounded-xl px-4 py-3">
              <span className="flex items-center gap-1.5 text-gray-600">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                {lastDraw.participants} participants
              </span>
              <span className="flex items-center gap-1.5 font-bold text-sky-700">
                <DollarSign className="w-3.5 h-3.5" /> {formatCurrency(totalPayout)} total paid
              </span>
            </div>

            {lastDraw.rolled && (
              <div className="mt-3 flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                <RefreshCw className="w-3.5 h-3.5 flex-shrink-0" />
                No 5-match winner this draw — jackpot rolled over to next month
              </div>
            )}
          </DashboardCard>

          {/* Your Results */}
          <DashboardCard
            title="Your Match Results"
            icon={<Target className="w-4 h-4" />}
            action={
              <select
                value={selectedDraw.id}
                onChange={(e) => setSelectedDraw(DRAWS.find((d) => d.id === e.target.value) ?? DRAWS[0])}
                className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-sky-300 text-gray-600"
              >
                {DRAWS.map((d) => (
                  <option key={d.id} value={d.id}>{formatDate(d.date)}</option>
                ))}
              </select>
            }
          >
            {/* Match count badge */}
            <div className="text-center mb-5">
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-3 ${
                userTier === 5 ? "bg-sky-600 shadow-xl shadow-sky-200" :
                userTier === 4 ? "bg-blue-500 shadow-xl shadow-blue-200" :
                userTier === 3 ? "bg-blue-400 shadow-lg shadow-purple-200" :
                "bg-gray-100"
              }`}>
                <span className={`text-3xl font-extrabold ${userTier ? "text-white" : "text-gray-400"}`}>
                  {userMatches}
                </span>
              </div>
              <p className="text-sm font-bold text-gray-900">
                {userMatches === 0 ? "No matches" : `${userMatches} ${userMatches === 1 ? "match" : "matches"}`}
              </p>
              {userTier ? (
                <p className="text-xs text-sky-600 font-semibold mt-0.5">
                  {PRIZE_BREAKDOWN.find((b) => b.tier === userTier)?.label} Prize — {PRIZE_BREAKDOWN.find((b) => b.tier === userTier)?.pct}% of pool
                </p>
              ) : (
                <p className="text-xs text-gray-400 mt-0.5">No prize this draw. Keep playing!</p>
              )}
            </div>

            {/* Drawn numbers vs user scores */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Drawn numbers</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedDraw.numbers.map((n) => {
                  const isMatch = USER_SCORES.some((s) => s.score === n);
                  return <NumberBall key={n} n={n} matched={isMatch} size="md" />;
                })}
              </div>

              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Your scores</p>
              <div className="space-y-2">
                {matchedScores.map((s) => (
                  <div key={`m-${s.score}`} className="flex items-center gap-3 bg-sky-50 border border-sky-100 rounded-xl px-3 py-2">
                    <NumberBall n={s.score} matched size="sm" />
                    <div className="flex-1">
                      <span className="text-xs font-bold text-sky-700">Matched!</span>
                      <span className="text-xs text-gray-400 ml-2">{formatDate(s.date)}</span>
                    </div>
                    <Zap className="w-4 h-4 text-sky-500" />
                  </div>
                ))}
                {unmatchedScores.map((s) => (
                  <div key={`u-${s.score}`} className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2">
                    <NumberBall n={s.score} size="sm" />
                    <span className="text-xs text-gray-400 flex-1">{formatDate(s.date)}</span>
                  </div>
                ))}
              </div>
            </div>
          </DashboardCard>
        </div>

        {/* ── Row 2: Prize Breakdown ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Pie chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2.5 mb-6">
              <span className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600 flex-shrink-0">
                <Trophy className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-semibold text-gray-900">Prize Pool Breakdown</h2>
            </div>

            <div className="h-52 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="space-y-2">
              {PRIZE_BREAKDOWN.map((b) => (
                <div key={b.tier} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: b.color }} />
                    <span className="text-xs text-gray-600">{b.label}</span>
                  </div>
                  <span className="text-xs font-bold" style={{ color: b.color }}>{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tier cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PRIZE_BREAKDOWN.map((b) => (
              <PrizeTierCard
                key={b.tier}
                tier={b.tier}
                pct={b.pct}
                label={b.label}
                description={b.description}
                color={b.color}
                current={userTier === b.tier}
              />
            ))}

            {/* Jackpot rollover card */}
            <div className="sm:col-span-3 bg-gradient-to-br from-sky-600 to-blue-600 rounded-2xl p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <RefreshCw className="w-4 h-4 text-sky-200" />
                    <p className="text-sm font-bold text-sky-100">Jackpot Rollover</p>
                  </div>
                  <p className="text-3xl font-extrabold mb-1">{formatCurrency(UPCOMING_DRAW.jackpot)}</p>
                  <p className="text-sky-200 text-xs">Estimated prize pool for {formatDate(UPCOMING_DRAW.date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-sky-200 mb-1">Rollovers</p>
                  <p className="text-2xl font-extrabold">{DRAWS.filter((d) => d.rolled).length}</p>
                  <p className="text-xs text-sky-300">of {DRAWS.length} draws</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/15 flex items-center gap-2 text-xs text-sky-200">
                <Zap className="w-3.5 h-3.5" />
                Each rollover boosts the next jackpot — no 5-match winner means the pool grows!
              </div>
            </div>
          </div>
        </div>

        {/* ── Row 3: Jackpot chart + History table ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Jackpot Growth Chart */}
          <DashboardCard title="Jackpot Growth" icon={<TrendingUp className="w-4 h-4" />}>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ROLLOVER_DATA} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: "#9ca3af" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 10, fill: "#9ca3af" }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#f5f3ff" }} />
                  <Bar dataKey="jackpot" radius={[6, 6, 0, 0]} name="Jackpot">
                    {ROLLOVER_DATA.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          i === ROLLOVER_DATA.length - 1
                            ? "#7dd3fc"
                            : entry.rolled
                            ? "#e0e7ff"
                            : "#0ea5e9"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-5 mt-3 text-xs text-gray-400">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-sky-500" /> Won</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-sky-100" /> Rolled</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-400" /> Upcoming</span>
            </div>
          </DashboardCard>

          {/* Draw History Table */}
          <DashboardCard
            title="Draw History"
            icon={<Calendar className="w-4 h-4" />}
            action={
              <button
                onClick={() => setShowAllHistory(!showAllHistory)}
                className="text-xs text-sky-600 font-medium hover:underline flex items-center gap-1"
              >
                {showAllHistory ? "Show less" : "View all"} <ChevronRight className="w-3 h-3" />
              </button>
            }
          >
            <div className="space-y-2.5">
              {(showAllHistory ? DRAWS : DRAWS.slice(0, 3)).map((draw) => {
                const matches = countMatches(USER_SCORES, draw.numbers);
                const tier = getPrizeTier(matches);
                return (
                  <div
                    key={draw.id}
                    onClick={() => setSelectedDraw(draw)}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                      selectedDraw.id === draw.id
                        ? "bg-sky-50 ring-1 ring-sky-200"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    {/* Numbers mini */}
                    <div className="flex gap-1 flex-1 flex-wrap">
                      {draw.numbers.map((n) => {
                        const isMatch = USER_SCORES.some((s) => s.score === n);
                        return (
                          <span
                            key={n}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              isMatch ? "bg-sky-600 text-white" : "bg-white text-gray-500 border border-gray-200"
                            }`}
                          >
                            {n}
                          </span>
                        );
                      })}
                    </div>

                    {/* Date + match */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-gray-400">{formatDate(draw.date)}</p>
                      <p className={`text-xs font-bold mt-0.5 ${tier ? "text-sky-600" : "text-gray-400"}`}>
                        {matches > 0 ? `${matches} match${matches > 1 ? "es" : ""}` : "No match"}
                      </p>
                    </div>

                    {/* Jackpot + rollover */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-bold text-gray-900">{formatCurrency(draw.jackpot)}</p>
                      {draw.rolled ? (
                        <span className="text-xs text-amber-500 font-medium flex items-center gap-0.5 justify-end">
                          <RefreshCw className="w-2.5 h-2.5" /> Rolled
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-600 font-medium">Won</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </DashboardCard>
        </div>

        {/* ── Upcoming Draw CTA ── */}
        <div className="bg-gradient-to-br from-sky-600 via-sky-500 to-blue-500 rounded-2xl p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-sky-200 text-sm font-semibold uppercase tracking-wide mb-1">Next draw</p>
            <h2 className="text-2xl font-extrabold mb-1">{formatDate(UPCOMING_DRAW.date)}</h2>
            <p className="text-sky-100 text-sm">
              Jackpot: <span className="font-extrabold text-white">{formatCurrency(UPCOMING_DRAW.jackpot)}</span> · {daysLeft} days away
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl px-5 py-3 text-center">
              <p className="text-2xl font-extrabold">{daysLeft}</p>
              <p className="text-xs text-sky-200">days</p>
            </div>
            <button className="bg-white text-sky-700 font-bold px-6 py-3 rounded-xl hover:bg-sky-50 transition-colors text-sm">
              View my subscription
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
