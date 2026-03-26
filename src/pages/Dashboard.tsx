import { useState, useRef, useEffect } from "react";
import {
  CreditCard, Target, Heart, Ticket, Trophy, Upload, Plus, X,
  CheckCircle2, Clock, AlertCircle, CalendarDays, TrendingUp,
  FileCheck, Trash2, ImageIcon, Loader2,
} from "lucide-react";
import DashboardCard from "../components/DashboardCard";
import { SkeletonPage, ErrorState } from "../components/Skeleton";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { formatDate, formatCurrency } from "../utils/formatters";
import { MOCK_CHARITIES } from "../services/charityService";
import { useAuth } from "../context/AuthContext";

// ── Types ──────────────────────────────────────────────────────────────────

interface ScoreEntry {
  id: string;
  score: number;
  date: string;
  addedAt: string;
}

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

// ── Mock data ──────────────────────────────────────────────────────────────

const MAX_SCORES = 5;

const MOCK_SUBSCRIPTION = {
  status: "active" as "active" | "inactive",
  plan: "Eagle",
  price: "$19/mo",
  renewalDate: "2026-04-24",
  startedDate: "2025-04-24",
};

const MOCK_CHARITY = { charityId: "2", contributionPercent: 25 };

const MOCK_DRAWS = {
  entered: 14,
  upcoming: [
    { name: "April Monthly Draw", date: "2026-04-30", prize: "$500" },
    { name: "Q2 Grand Draw", date: "2026-06-15", prize: "$2,500" },
  ],
};

const MOCK_WINNINGS = {
  total: 350,
  entries: [
    { prize: "March Monthly Draw", amount: 250, status: "paid" as const, date: "2026-03-31" },
    { prize: "February Monthly Draw", amount: 100, status: "paid" as const, date: "2026-02-28" },
  ],
};

// ── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: "active" | "inactive" | "paid" | "pending" }) {
  const map = {
    active:   { label: "Active",   icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    inactive: { label: "Inactive", icon: AlertCircle,  cls: "bg-red-50 text-red-700 border-red-200" },
    paid:     { label: "Paid",     icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    pending:  { label: "Pending",  icon: Clock,        cls: "bg-amber-50 text-amber-700 border-amber-200" },
  };
  const { label, icon: Icon, cls } = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cls}`}>
      <Icon className="w-3 h-3" /> {label}
    </span>
  );
}

function ScoreBar({ score }: { score: number }) {
  const pct = (score / 45) * 100;
  const color = score <= 15 ? "bg-emerald-500" : score <= 30 ? "bg-amber-400" : "bg-rose-400";
  return (
    <div className="flex items-center gap-2 flex-1">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
        <div className={`${color} h-1.5 rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-12 text-right tabular-nums">{score} / 45</span>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function Dashboard() {
  const { user } = useAuth();

  // ── Simulated loading ──
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  // ── State ──
  const [scores, setScores] = useLocalStorage<ScoreEntry[]>("dashboard-scores", [
    { id: "s1", score: 18, date: "2026-03-20", addedAt: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: "s2", score: 22, date: "2026-03-15", addedAt: new Date(Date.now() - 9 * 86400000).toISOString() },
    { id: "s3", score: 15, date: "2026-03-08", addedAt: new Date(Date.now() - 16 * 86400000).toISOString() },
  ]);

  const [scoreInput, setScoreInput] = useState("");
  const [dateInput, setDateInput] = useState(new Date().toISOString().split("T")[0]);
  const [scoreError, setScoreError] = useState("");
  const [uploads, setUploads] = useLocalStorage<UploadedFile[]>("dashboard-uploads", []);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const charity = MOCK_CHARITIES.find((c) => c.id === MOCK_CHARITY.charityId);

  const validateAndAddScore = () => {
    const val = Number(scoreInput);
    if (!scoreInput.trim()) { setScoreError("Please enter a score."); return; }
    if (isNaN(val) || val < 1 || val > 45 || !Number.isInteger(val)) {
      setScoreError("Score must be a whole number between 1 and 45.");
      return;
    }
    if (!dateInput) { setScoreError("Please select a date."); return; }
    setScoreError("");
    const entry: ScoreEntry = {
      id: crypto.randomUUID(),
      score: val,
      date: dateInput,
      addedAt: new Date().toISOString(),
    };
    setScores((prev) => [entry, ...prev].slice(0, MAX_SCORES));
    setScoreInput("");
    setDateInput(new Date().toISOString().split("T")[0]);
  };

  const removeScore = (id: string) => setScores((prev) => prev.filter((s) => s.id !== id));

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newUploads: UploadedFile[] = Array.from(files).map((f) => ({
      name: f.name, size: f.size, type: f.type, uploadedAt: new Date().toISOString(),
    }));
    setUploads((prev) => [...newUploads, ...prev]);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  // ── Loading / error states ──
  if (isLoading) return <SkeletonPage />;

  if (hasError) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <ErrorState
        title="Couldn't load your dashboard"
        message="There was a problem fetching your data. Please try again."
        onRetry={() => { setHasError(false); setIsLoading(true); setTimeout(() => setIsLoading(false), 700); }}
      />
    </div>
  );

  // ── Render ──
  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Page header ── */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
            <div>
              <p className="text-xs font-semibold text-sky-500 uppercase tracking-widest mb-1">Member dashboard</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
              </h1>
              <p className="text-gray-400 text-sm mt-1">Manage your subscription, scores, and charitable impact</p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={MOCK_SUBSCRIPTION.status} />
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-gray-900">{MOCK_SUBSCRIPTION.plan} Plan</p>
                <p className="text-xs text-gray-400">{MOCK_SUBSCRIPTION.price}</p>
              </div>
            </div>
          </div>

          {/* Quick stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 animate-fade-in delay-100">
            {[
              { label: "Draws entered", value: MOCK_DRAWS.entered, color: "text-sky-600" },
              { label: "Total winnings", value: formatCurrency(MOCK_WINNINGS.total), color: "text-emerald-600" },
              { label: "Scores stored", value: `${scores.length}/${MAX_SCORES}`, color: "text-amber-600" },
              { label: "Contribution", value: `${MOCK_CHARITY.contributionPercent}%`, color: "text-blue-600" },
            ].map((stat) => (
              <div key={stat.label} className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                <p className={`text-lg font-extrabold ${stat.color} tabular-nums`}>{stat.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* ── Left column ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Subscription */}
            <div className="animate-fade-in delay-100">
              <DashboardCard
                title="Subscription"
                icon={<CreditCard className="w-4 h-4" />}
                action={<button className="text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline transition-colors">Manage</button>}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="flex-1 grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Plan</p>
                      <p className="text-sm font-bold text-gray-900">{MOCK_SUBSCRIPTION.plan}</p>
                      <p className="text-xs text-gray-400">{MOCK_SUBSCRIPTION.price}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Renewal</p>
                      <p className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-sky-400" />
                        {formatDate(MOCK_SUBSCRIPTION.renewalDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Member since</p>
                      <p className="text-sm font-semibold text-gray-900">{formatDate(MOCK_SUBSCRIPTION.startedDate)}</p>
                    </div>
                  </div>
                  <StatusBadge status={MOCK_SUBSCRIPTION.status} />
                </div>
                {MOCK_SUBSCRIPTION.status === "inactive" && (
                  <div className="mt-4 bg-red-50 border border-red-100 rounded-xl p-3 flex items-center gap-2 text-sm text-red-700">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    Your subscription is inactive. Reactivate to keep entering draws.
                  </div>
                )}
              </DashboardCard>
            </div>

            {/* Score Management */}
            <div className="animate-fade-in delay-150">
              <DashboardCard
                title="Score Management"
                icon={<Target className="w-4 h-4" />}
                action={
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${scores.length >= MAX_SCORES ? "bg-amber-50 text-amber-600" : "text-gray-400"}`}>
                    {scores.length}/{MAX_SCORES} stored
                  </span>
                }
              >
                {/* Add score form */}
                <div className="bg-sky-50/60 border border-sky-100 rounded-xl p-4 mb-5">
                  <p className="text-xs font-bold text-sky-700 uppercase tracking-widest mb-3">Add new score</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1.5 font-medium">Score (1–45)</label>
                      <input
                        type="number" min={1} max={45} step={1}
                        value={scoreInput}
                        onChange={(e) => { setScoreInput(e.target.value); setScoreError(""); }}
                        onKeyDown={(e) => e.key === "Enter" && validateAndAddScore()}
                        placeholder="e.g. 18"
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition placeholder-gray-300"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1.5 font-medium">Date played</label>
                      <input
                        type="date" value={dateInput}
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) => { setDateInput(e.target.value); setScoreError(""); }}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={validateAndAddScore}
                        disabled={scores.length >= MAX_SCORES}
                        className="w-full sm:w-auto flex items-center gap-1.5 bg-sky-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-sky-700 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm shadow-sky-200 hover:shadow-md hover:shadow-sky-200 hover:-translate-y-px"
                      >
                        <Plus className="w-4 h-4" /> Add
                      </button>
                    </div>
                  </div>
                  {scoreError && (
                    <p className="mt-2.5 text-xs text-red-500 flex items-center gap-1 bg-red-50 rounded-lg px-3 py-2">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {scoreError}
                    </p>
                  )}
                  {scores.length >= MAX_SCORES && !scoreError && (
                    <p className="mt-2.5 text-xs text-amber-600 flex items-center gap-1 bg-amber-50 rounded-lg px-3 py-2">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> Maximum 5 scores stored. Remove one to add more.
                    </p>
                  )}
                </div>

                {scores.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Target className="w-6 h-6 text-gray-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">No scores recorded yet</p>
                    <p className="text-xs text-gray-400 mt-1">Add your first score above to get started.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {scores.map((entry, i) => (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl px-4 py-3 group hover:border-sky-100 hover:shadow-sm transition-all duration-200"
                        style={{ animationDelay: `${i * 50}ms` }}
                      >
                        <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 text-xs font-bold flex items-center justify-center flex-shrink-0 border border-sky-100">
                          {i + 1}
                        </div>
                        <div className="flex-shrink-0 w-24">
                          <p className="text-sm font-bold text-gray-900 tabular-nums">{entry.score} pts</p>
                          <p className="text-xs text-gray-400">{formatDate(entry.date)}</p>
                        </div>
                        <ScoreBar score={entry.score} />
                        <button
                          onClick={() => removeScore(entry.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-300 hover:text-red-400 rounded-lg hover:bg-red-50 transition-all flex-shrink-0"
                          title="Remove score"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </DashboardCard>
            </div>

            {/* Proof Upload */}
            <div className="animate-fade-in delay-200">
              <DashboardCard
                title="Proof of Play"
                icon={<FileCheck className="w-4 h-4" />}
                action={
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Upload
                  </button>
                }
              >
                <input
                  ref={fileInputRef} type="file" multiple accept="image/*,.pdf" className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 mb-4 ${
                    isDragging
                      ? "border-sky-400 bg-sky-50 scale-[1.01]"
                      : "border-gray-200 hover:border-sky-200 hover:bg-sky-50/40"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center transition-colors ${isDragging ? "bg-sky-100" : "bg-gray-50"}`}>
                    <Upload className={`w-5 h-5 transition-colors ${isDragging ? "text-sky-500" : "text-gray-300"}`} />
                  </div>
                  <p className="text-sm font-semibold text-gray-600">
                    {isDragging ? "Drop to upload" : <>Drop files here or <span className="text-sky-600">browse</span></>}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF — up to 10 MB each</p>
                </div>

                {uploads.length > 0 ? (
                  <div className="space-y-2">
                    {uploads.map((file, i) => (
                      <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5 group border border-gray-100 hover:border-sky-100 transition-colors">
                        <div className="w-8 h-8 bg-white border border-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <ImageIcon className="w-4 h-4 text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
                          <p className="text-xs text-gray-400">{formatBytes(file.size)} · {formatDate(file.uploadedAt)}</p>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <button
                          onClick={() => setUploads((prev) => prev.filter((_, idx) => idx !== i))}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 rounded transition-all"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-xs text-gray-400 py-2">No files uploaded yet.</p>
                )}
              </DashboardCard>
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div className="space-y-5">

            {/* Charity */}
            <div className="animate-fade-in delay-100">
              <DashboardCard
                title="My Charity"
                icon={<Heart className="w-4 h-4" />}
                action={<button className="text-xs font-medium text-sky-600 hover:underline transition-colors">Change</button>}
              >
                {charity ? (
                  <div>
                    <div className="bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-100 rounded-xl p-4 mb-4">
                      <p className="text-sm font-bold text-gray-900 mb-1">{charity.name}</p>
                      <p className="text-xs text-gray-500 leading-relaxed">{charity.description}</p>
                    </div>
                    <div className="space-y-3.5">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-gray-500">Your contribution</span>
                          <span className="text-xs font-bold text-sky-600">{MOCK_CHARITY.contributionPercent}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-sky-400 to-blue-500 h-2 rounded-full transition-all duration-700"
                            style={{ width: `${MOCK_CHARITY.contributionPercent}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs py-1 border-t border-gray-50">
                        <span className="text-gray-500">Monthly donation</span>
                        <span className="font-bold text-gray-900">{formatCurrency((19 * MOCK_CHARITY.contributionPercent) / 100)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Total donated</span>
                        <span className="font-bold text-emerald-600">{formatCurrency(57)}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-6">No charity selected.</p>
                )}
              </DashboardCard>
            </div>

            {/* Participation */}
            <div className="animate-fade-in delay-150">
              <DashboardCard title="Participation" icon={<Ticket className="w-4 h-4" />}>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 text-center">
                    <p className="text-2xl font-extrabold text-sky-700 tabular-nums">{MOCK_DRAWS.entered}</p>
                    <p className="text-xs text-sky-500 mt-0.5">Draws entered</p>
                  </div>
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                    <p className="text-2xl font-extrabold text-gray-800 tabular-nums">{MOCK_DRAWS.upcoming.length}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Upcoming</p>
                  </div>
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Upcoming draws</p>
                <div className="space-y-2">
                  {MOCK_DRAWS.upcoming.map((draw) => (
                    <div key={draw.name} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 hover:border-sky-100 transition-colors">
                      <div>
                        <p className="text-xs font-bold text-gray-800">{draw.name}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <CalendarDays className="w-3 h-3" /> {formatDate(draw.date)}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-lg">
                        {draw.prize}
                      </span>
                    </div>
                  ))}
                </div>
              </DashboardCard>
            </div>

            {/* Winnings */}
            <div className="animate-fade-in delay-200">
              <DashboardCard title="Winnings" icon={<Trophy className="w-4 h-4" />}>
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-xl p-4 mb-4 flex items-center gap-3">
                  <div>
                    <p className="text-xs text-amber-600 font-semibold mb-0.5">Total winnings</p>
                    <p className="text-2xl font-extrabold text-amber-700 tabular-nums">{formatCurrency(MOCK_WINNINGS.total)}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-amber-300 ml-auto" />
                </div>
                <div className="space-y-2.5">
                  {MOCK_WINNINGS.entries.map((entry) => (
                    <div key={entry.prize} className="flex items-center gap-3 py-1.5 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-800 truncate">{entry.prize}</p>
                        <p className="text-xs text-gray-400">{formatDate(entry.date)}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-800 tabular-nums">{formatCurrency(entry.amount)}</span>
                      <StatusBadge status={entry.status} />
                    </div>
                  ))}
                </div>
              </DashboardCard>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
