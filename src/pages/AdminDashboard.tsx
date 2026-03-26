import { useState } from "react";
import {
  Users, Target, CreditCard, Ticket, Heart, Trophy, BarChart3,
  ChevronRight, Edit2, Trash2, Plus, Check, X, Play, Eye,
  DollarSign, TrendingUp, AlertCircle, CheckCircle2, Clock,
  Shuffle, Cpu, Radio, Send, ShieldCheck, FileText,
} from "lucide-react";
import DashboardCard from "../components/DashboardCard";
import Modal from "../components/Modal";
import { formatDate, formatCurrency } from "../utils/formatters";

// ── Types ──────────────────────────────────────────────────────────────────

interface User {
  id: string; name: string; email: string; role: "user" | "admin";
  subscription: "active" | "inactive"; joinDate: string;
  charityId: string; contributionPercent: number;
}
interface Score { id: string; userId: string; score: number; date: string; }
interface Charity { id: string; name: string; description: string; category: string; membersCount: number; }
interface DrawResult {
  id: string; winnerName: string; winnerEmail: string; prize: number;
  drawType: "random" | "algorithm"; date: string; published: boolean; simulation: boolean;
}
interface Submission {
  id: string; userId: string; userName: string; userEmail: string;
  prize: number; date: string; status: "pending" | "approved" | "rejected"; payout: "unpaid" | "paid";
}

// ── Mock Data ──────────────────────────────────────────────────────────────

const INITIAL_USERS: User[] = [
  { id: "u1", name: "Sarah Mitchell", email: "sarah@example.com", role: "user", subscription: "active", joinDate: "2023-04-10", charityId: "c1", contributionPercent: 25 },
  { id: "u2", name: "James O'Brien", email: "james@example.com", role: "user", subscription: "active", joinDate: "2022-11-05", charityId: "c2", contributionPercent: 30 },
  { id: "u3", name: "Priya Sharma", email: "priya@example.com", role: "user", subscription: "inactive", joinDate: "2024-01-20", charityId: "c1", contributionPercent: 20 },
  { id: "u4", name: "Tom Hughes", email: "tom@example.com", role: "user", subscription: "active", joinDate: "2023-08-14", charityId: "c3", contributionPercent: 15 },
  { id: "u5", name: "Linda Park", email: "linda@example.com", role: "admin", subscription: "active", joinDate: "2022-06-01", charityId: "c2", contributionPercent: 50 },
];

const INITIAL_SCORES: Score[] = [
  { id: "s1", userId: "u1", score: 18, date: "2026-03-20" },
  { id: "s2", userId: "u1", score: 22, date: "2026-03-15" },
  { id: "s3", userId: "u2", score: 14, date: "2026-03-19" },
  { id: "s4", userId: "u2", score: 31, date: "2026-03-12" },
  { id: "s5", userId: "u3", score: 27, date: "2026-03-18" },
  { id: "s6", userId: "u4", score: 9, date: "2026-03-21" },
  { id: "s7", userId: "u4", score: 11, date: "2026-03-16" },
];

const INITIAL_CHARITIES: Charity[] = [
  { id: "c1", name: "Clean Water Initiative", description: "Providing clean water to communities in need.", category: "Environment", membersCount: 6200 },
  { id: "c2", name: "Education for All", description: "Building schools in underserved regions.", category: "Education", membersCount: 4800 },
  { id: "c3", name: "Hunger Relief Network", description: "Fighting food insecurity worldwide.", category: "Humanitarian", membersCount: 3100 },
];

const INITIAL_SUBMISSIONS: Submission[] = [
  { id: "sub1", userId: "u1", userName: "Sarah Mitchell", userEmail: "sarah@example.com", prize: 500, date: "2026-03-31", status: "pending", payout: "unpaid" },
  { id: "sub2", userId: "u2", userName: "James O'Brien", userEmail: "james@example.com", prize: 250, date: "2026-02-28", status: "approved", payout: "paid" },
  { id: "sub3", userId: "u4", userName: "Tom Hughes", userEmail: "tom@example.com", prize: 100, date: "2026-01-31", status: "approved", payout: "unpaid" },
];

const DRAW_HISTORY: DrawResult[] = [
  { id: "d1", winnerName: "James O'Brien", winnerEmail: "james@example.com", prize: 500, drawType: "algorithm", date: "2026-03-01", published: true, simulation: false },
  { id: "d2", winnerName: "Sarah Mitchell", winnerEmail: "sarah@example.com", prize: 250, drawType: "random", date: "2026-02-01", published: true, simulation: false },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function Badge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    inactive: "bg-red-50 text-red-700 border-red-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    paid: "bg-blue-50 text-blue-700 border-blue-200",
    unpaid: "bg-gray-50 text-gray-500 border-gray-200",
    admin: "bg-sky-50 text-sky-700 border-sky-200",
    user: "bg-gray-50 text-gray-600 border-gray-200",
    random: "bg-blue-50 text-blue-700 border-purple-200",
    algorithm: "bg-blue-50 text-blue-700 border-blue-200",
  };
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${map[status] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {status}
    </span>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 text-sm text-gray-700 ${className}`}>{children}</td>;
}

function IconBtn({ icon: Icon, label, onClick, variant = "default" }: { icon: React.ElementType; label: string; onClick: () => void; variant?: "default" | "danger" | "success" }) {
  const cls = { default: "text-gray-400 hover:text-sky-600 hover:bg-sky-50", danger: "text-gray-400 hover:text-red-500 hover:bg-red-50", success: "text-gray-400 hover:text-emerald-600 hover:bg-emerald-50" };
  return (
    <button onClick={onClick} title={label} className={`p-1.5 rounded-lg transition-colors ${cls[variant]}`}>
      <Icon className="w-4 h-4" />
    </button>
  );
}

const NAV = [
  { id: "users", label: "User Management", icon: Users },
  { id: "scores", label: "Score Management", icon: Target },
  { id: "subscriptions", label: "Subscriptions", icon: CreditCard },
  { id: "draw", label: "Draw System", icon: Ticket },
  { id: "charities", label: "Charity Management", icon: Heart },
  { id: "verification", label: "Winner Verification", icon: ShieldCheck },
  { id: "reports", label: "Reports", icon: BarChart3 },
];

// ── Main Component ─────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [tab, setTab] = useState("users");

  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [scores, setScores] = useState<Score[]>(INITIAL_SCORES);
  const [charities, setCharities] = useState<Charity[]>(INITIAL_CHARITIES);
  const [submissions, setSubmissions] = useState<Submission[]>(INITIAL_SUBMISSIONS);
  const [drawHistory, setDrawHistory] = useState<DrawResult[]>(DRAW_HISTORY);

  // Modals
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editScore, setEditScore] = useState<Score | null>(null);
  const [editCharity, setEditCharity] = useState<Charity | null>(null);
  const [charityModal, setCharityModal] = useState(false);
  const [drawModal, setDrawModal] = useState(false);
  const [drawResultModal, setDrawResultModal] = useState<DrawResult | null>(null);

  // Draw state
  const [drawType, setDrawType] = useState<"random" | "algorithm">("random");
  const [simulationMode, setSimulationMode] = useState(false);
  const [isRunningDraw, setIsRunningDraw] = useState(false);
  const [pendingDraw, setPendingDraw] = useState<DrawResult | null>(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const getUserName = (id: string) => users.find((u) => u.id === id)?.name ?? "Unknown";
  const getCharityName = (id: string) => charities.find((c) => c.id === id)?.name ?? "—";

  const activeUsers = users.filter((u) => u.subscription === "active");
  const totalPrize = submissions.reduce((a, b) => a + b.prize, 0);
  const totalCharity = users.reduce((a, u) => {
    const plan = u.subscription === "active" ? 19 : 0;
    return a + (plan * u.contributionPercent) / 100;
  }, 0);

  // ── Draw ─────────────────────────────────────────────────────────────────

  const runDraw = async () => {
    setIsRunningDraw(true);
    await new Promise((r) => setTimeout(r, 1800));

    let winner: User;
    const eligible = activeUsers;
    if (eligible.length === 0) { setIsRunningDraw(false); return; }

    if (drawType === "random") {
      winner = eligible[Math.floor(Math.random() * eligible.length)];
    } else {
      const userScoreCounts = eligible.map((u) => ({
        user: u,
        weight: scores.filter((s) => s.userId === u.id).length || 1,
      }));
      const total = userScoreCounts.reduce((a, b) => a + b.weight, 0);
      let rnd = Math.random() * total;
      winner = userScoreCounts.find((u) => { rnd -= u.weight; return rnd <= 0; })!.user ?? eligible[0];
    }

    const result: DrawResult = {
      id: `d${Date.now()}`,
      winnerName: winner.name,
      winnerEmail: winner.email,
      prize: 500,
      drawType,
      date: new Date().toISOString().split("T")[0],
      published: false,
      simulation: simulationMode,
    };

    setPendingDraw(result);
    setIsRunningDraw(false);
    setDrawModal(false);
    setDrawResultModal(result);
  };

  const publishDraw = (draw: DrawResult) => {
    const published = { ...draw, published: true };
    setDrawHistory((prev) => [published, ...prev]);
    setPendingDraw(null);
    setDrawResultModal(null);
    if (!draw.simulation) {
      setSubmissions((prev) => [{
        id: `sub${Date.now()}`, userId: "u1",
        userName: draw.winnerName, userEmail: draw.winnerEmail,
        prize: draw.prize, date: draw.date, status: "pending", payout: "unpaid",
      }, ...prev]);
    }
  };

  // ── Edit helpers ─────────────────────────────────────────────────────────

  const saveUser = (u: User) => { setUsers((p) => p.map((x) => x.id === u.id ? u : x)); setEditUser(null); };
  const saveScore = (s: Score) => { setScores((p) => p.map((x) => x.id === s.id ? s : x)); setEditScore(null); };
  const saveCharity = (c: Charity) => {
    if (charities.find((x) => x.id === c.id)) setCharities((p) => p.map((x) => x.id === c.id ? c : x));
    else setCharities((p) => [...p, { ...c, id: `c${Date.now()}`, membersCount: 0 }]);
    setEditCharity(null); setCharityModal(false);
  };
  const deleteCharity = (id: string) => setCharities((p) => p.filter((c) => c.id !== id));

  const updateSubmission = (id: string, patch: Partial<Submission>) => {
    setSubmissions((p) => p.map((s) => s.id === id ? { ...s, ...patch } : s));
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-100 flex-shrink-0 hidden md:flex flex-col py-6">
        <div className="px-5 mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Admin Panel</span>
        </div>
        <nav className="flex-1 space-y-0.5 px-3">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                tab === id ? "bg-sky-50 text-sky-700" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
              {tab === id && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile tab bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40 flex overflow-x-auto">
        {NAV.map(({ id, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-3 text-xs transition-colors ${tab === id ? "text-sky-600" : "text-gray-400"}`}>
            <Icon className="w-5 h-5" />
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-8 pb-24 md:pb-8 overflow-x-hidden">

        {/* ── USER MANAGEMENT ── */}
        {tab === "users" && (
          <div>
            <SectionHeader title="User Management" subtitle={`${users.length} users registered`} />
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr><Th>User</Th><Th>Role</Th><Th>Subscription</Th><Th>Charity</Th><Th>Contribution</Th><Th>Joined</Th><Th>Actions</Th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50/60 transition-colors">
                        <Td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 font-bold text-xs flex items-center justify-center flex-shrink-0">
                              {u.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                              <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                          </div>
                        </Td>
                        <Td><Badge status={u.role} /></Td>
                        <Td><Badge status={u.subscription} /></Td>
                        <Td className="max-w-[120px] truncate">{getCharityName(u.charityId)}</Td>
                        <Td><span className="font-semibold text-sky-600">{u.contributionPercent}%</span></Td>
                        <Td>{formatDate(u.joinDate)}</Td>
                        <Td>
                          <div className="flex items-center gap-1">
                            <IconBtn icon={Edit2} label="Edit" onClick={() => setEditUser({ ...u })} />
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── SCORE MANAGEMENT ── */}
        {tab === "scores" && (
          <div>
            <SectionHeader title="Score Management" subtitle={`${scores.length} scores recorded across ${users.length} users`} />
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr><Th>User</Th><Th>Score</Th><Th>Date Played</Th><Th>Bar</Th><Th>Actions</Th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {scores.sort((a, b) => b.date.localeCompare(a.date)).map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                        <Td>
                          <p className="font-semibold text-gray-900">{getUserName(s.userId)}</p>
                        </Td>
                        <Td>
                          <span className="font-bold text-gray-900">{s.score}</span>
                          <span className="text-gray-400 text-xs"> / 45</span>
                        </Td>
                        <Td>{formatDate(s.date)}</Td>
                        <Td className="w-40">
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${s.score <= 15 ? "bg-emerald-400" : s.score <= 30 ? "bg-amber-400" : "bg-rose-400"}`}
                              style={{ width: `${(s.score / 45) * 100}%` }}
                            />
                          </div>
                        </Td>
                        <Td>
                          <div className="flex items-center gap-1">
                            <IconBtn icon={Edit2} label="Edit" onClick={() => setEditScore({ ...s })} />
                            <IconBtn icon={Trash2} label="Delete" variant="danger" onClick={() => setScores((p) => p.filter((x) => x.id !== s.id))} />
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── SUBSCRIPTIONS ── */}
        {tab === "subscriptions" && (
          <div>
            <SectionHeader title="Subscription Management" subtitle={`${activeUsers.length} of ${users.length} users active`} />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              {[
                { label: "Active", value: activeUsers.length, color: "text-emerald-600" },
                { label: "Inactive", value: users.filter((u) => u.subscription === "inactive").length, color: "text-red-500" },
                { label: "MRR", value: formatCurrency(activeUsers.length * 19), color: "text-sky-600" },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
                  <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr><Th>User</Th><Th>Plan</Th><Th>Status</Th><Th>Monthly Value</Th><Th>Charity %</Th><Th>Charity</Th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50/60 transition-colors">
                        <Td>
                          <p className="font-semibold text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </Td>
                        <Td>Eagle — $19/mo</Td>
                        <Td><Badge status={u.subscription} /></Td>
                        <Td className="font-semibold">{u.subscription === "active" ? formatCurrency(19) : "—"}</Td>
                        <Td><span className="text-sky-600 font-semibold">{u.contributionPercent}%</span></Td>
                        <Td className="max-w-[160px] truncate">{getCharityName(u.charityId)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── DRAW SYSTEM ── */}
        {tab === "draw" && (
          <div>
            <SectionHeader title="Draw System" subtitle="Run draws and manage results">
              <button
                onClick={() => setDrawModal(true)}
                className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-sky-700 transition-colors shadow-sm"
              >
                <Play className="w-4 h-4" /> Run Draw
              </button>
            </SectionHeader>

            {pendingDraw && !pendingDraw.published && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-5 flex items-start gap-4">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-amber-800">Unpublished draw result</p>
                  <p className="text-xs text-amber-600 mt-0.5">
                    Winner: <strong>{pendingDraw.winnerName}</strong> · Prize: {formatCurrency(pendingDraw.prize)}
                    {pendingDraw.simulation && " · Simulation mode — not published to users"}
                  </p>
                </div>
                <button onClick={() => setDrawResultModal(pendingDraw)} className="text-xs font-semibold text-amber-700 border border-amber-300 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors">
                  Review & Publish
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-50">
                <p className="text-sm font-semibold text-gray-700">Draw History</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr><Th>Date</Th><Th>Winner</Th><Th>Prize</Th><Th>Type</Th><Th>Mode</Th><Th>Status</Th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {drawHistory.map((d) => (
                      <tr key={d.id} className="hover:bg-gray-50/60">
                        <Td>{formatDate(d.date)}</Td>
                        <Td>
                          <p className="font-semibold text-gray-900">{d.winnerName}</p>
                          <p className="text-xs text-gray-400">{d.winnerEmail}</p>
                        </Td>
                        <Td><span className="font-bold text-emerald-600">{formatCurrency(d.prize)}</span></Td>
                        <Td><Badge status={d.drawType} /></Td>
                        <Td><span className={`text-xs font-medium ${d.simulation ? "text-amber-600" : "text-gray-500"}`}>{d.simulation ? "Simulation" : "Live"}</span></Td>
                        <Td>{d.published ? <Badge status="approved" /> : <Badge status="pending" />}</Td>
                      </tr>
                    ))}
                    {drawHistory.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-10 text-gray-400 text-sm">No draws have been run yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── CHARITY MANAGEMENT ── */}
        {tab === "charities" && (
          <div>
            <SectionHeader title="Charity Management" subtitle={`${charities.length} charities registered`}>
              <button
                onClick={() => { setEditCharity({ id: "", name: "", description: "", category: "", membersCount: 0 }); setCharityModal(true); }}
                className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-sky-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Charity
              </button>
            </SectionHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {charities.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{c.name}</p>
                      <span className="text-xs text-sky-600 font-medium bg-sky-50 px-2 py-0.5 rounded-full">{c.category}</span>
                    </div>
                    <div className="flex gap-1">
                      <IconBtn icon={Edit2} label="Edit" onClick={() => { setEditCharity({ ...c }); setCharityModal(true); }} />
                      <IconBtn icon={Trash2} label="Delete" variant="danger" onClick={() => deleteCharity(c.id)} />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed mb-3">{c.description}</p>
                  <p className="text-xs text-gray-400">{c.membersCount.toLocaleString()} subscribers</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── WINNER VERIFICATION ── */}
        {tab === "verification" && (
          <div>
            <SectionHeader title="Winner Verification" subtitle={`${submissions.filter((s) => s.status === "pending").length} pending review`} />
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr><Th>Winner</Th><Th>Prize</Th><Th>Date</Th><Th>Status</Th><Th>Payout</Th><Th>Actions</Th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {submissions.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                        <Td>
                          <p className="font-semibold text-gray-900">{s.userName}</p>
                          <p className="text-xs text-gray-400">{s.userEmail}</p>
                        </Td>
                        <Td><span className="font-bold text-emerald-600">{formatCurrency(s.prize)}</span></Td>
                        <Td>{formatDate(s.date)}</Td>
                        <Td><Badge status={s.status} /></Td>
                        <Td><Badge status={s.payout} /></Td>
                        <Td>
                          <div className="flex items-center gap-1">
                            {s.status === "pending" && (
                              <>
                                <IconBtn icon={Check} label="Approve" variant="success" onClick={() => updateSubmission(s.id, { status: "approved" })} />
                                <IconBtn icon={X} label="Reject" variant="danger" onClick={() => updateSubmission(s.id, { status: "rejected" })} />
                              </>
                            )}
                            {s.status === "approved" && s.payout === "unpaid" && (
                              <button
                                onClick={() => updateSubmission(s.id, { payout: "paid" })}
                                className="flex items-center gap-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
                              >
                                <DollarSign className="w-3 h-3" /> Mark Paid
                              </button>
                            )}
                            {s.status === "rejected" && <span className="text-xs text-gray-400">No action</span>}
                            {s.status === "approved" && s.payout === "paid" && <span className="text-xs text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Done</span>}
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── REPORTS ── */}
        {tab === "reports" && (
          <div>
            <SectionHeader title="Reports" subtitle="Platform-wide statistics" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Total Users", value: users.length.toString(), icon: Users, color: "text-sky-600", bg: "bg-sky-50" },
                { label: "Active Subscribers", value: activeUsers.length.toString(), icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
                { label: "Total Prize Pool", value: formatCurrency(totalPrize), icon: Trophy, color: "text-amber-600", bg: "bg-amber-50" },
                { label: "Charity MRR", value: formatCurrency(totalCharity), icon: Heart, color: "text-rose-600", bg: "bg-rose-50" },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
                    <s.icon className={`w-4 h-4 ${s.color}`} />
                  </div>
                  <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <DashboardCard title="Charity Contributions" icon={<Heart className="w-4 h-4" />}>
                <div className="space-y-3">
                  {charities.map((c) => {
                    const total = users.filter((u) => u.charityId === c.id && u.subscription === "active")
                      .reduce((a, u) => a + (19 * u.contributionPercent) / 100, 0);
                    const max = Math.max(...charities.map((ch) =>
                      users.filter((u) => u.charityId === ch.id && u.subscription === "active")
                        .reduce((a, u) => a + (19 * u.contributionPercent) / 100, 0)
                    ), 1);
                    return (
                      <div key={c.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">{c.name}</span>
                          <span className="font-bold text-sky-600">{formatCurrency(total)}/mo</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-sky-400 h-2 rounded-full" style={{ width: `${(total / max) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </DashboardCard>

              <DashboardCard title="Draw Statistics" icon={<Ticket className="w-4 h-4" />}>
                <div className="space-y-4">
                  {[
                    { label: "Total draws run", value: drawHistory.length, icon: Play },
                    { label: "Published draws", value: drawHistory.filter((d) => d.published).length, icon: Send },
                    { label: "Algorithm draws", value: drawHistory.filter((d) => d.drawType === "algorithm").length, icon: Cpu },
                    { label: "Random draws", value: drawHistory.filter((d) => d.drawType === "random").length, icon: Shuffle },
                    { label: "Total paid out", value: formatCurrency(submissions.filter((s) => s.payout === "paid").reduce((a, b) => a + b.prize, 0)), icon: DollarSign },
                    { label: "Pending payouts", value: submissions.filter((s) => s.status === "approved" && s.payout === "unpaid").length, icon: Clock },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <row.icon className="w-4 h-4 text-gray-400" />
                        {row.label}
                      </div>
                      <span className="text-sm font-bold text-gray-900">{row.value}</span>
                    </div>
                  ))}
                </div>
              </DashboardCard>

              <DashboardCard title="User Breakdown" icon={<TrendingUp className="w-4 h-4" />}>
                <div className="space-y-3">
                  {users.map((u) => {
                    const sc = scores.filter((s) => s.userId === u.id);
                    return (
                      <div key={u.id} className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {u.name[0]}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between text-xs mb-0.5">
                            <span className="font-medium text-gray-800">{u.name}</span>
                            <span className="text-gray-400">{sc.length} scores</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div className="bg-sky-400 h-1.5 rounded-full" style={{ width: `${(sc.length / 5) * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </DashboardCard>

              <DashboardCard title="Verification Summary" icon={<ShieldCheck className="w-4 h-4" />}>
                <div className="space-y-3">
                  {[
                    { label: "Pending review", value: submissions.filter((s) => s.status === "pending").length, color: "text-amber-600 bg-amber-50" },
                    { label: "Approved", value: submissions.filter((s) => s.status === "approved").length, color: "text-emerald-700 bg-emerald-50" },
                    { label: "Rejected", value: submissions.filter((s) => s.status === "rejected").length, color: "text-red-600 bg-red-50" },
                    { label: "Paid out", value: submissions.filter((s) => s.payout === "paid").length, color: "text-blue-700 bg-blue-50" },
                  ].map((r) => (
                    <div key={r.label} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{r.label}</span>
                      <span className={`text-sm font-bold px-3 py-1 rounded-lg ${r.color}`}>{r.value}</span>
                    </div>
                  ))}
                </div>
              </DashboardCard>
            </div>
          </div>
        )}
      </main>

      {/* ── MODALS ── */}

      {/* Edit User */}
      {editUser && (
        <Modal
          open={!!editUser}
          onClose={() => setEditUser(null)}
          title="Edit User"
          size="md"
          footer={
            <>
              <button onClick={() => setEditUser(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
              <button onClick={() => saveUser(editUser)} className="px-4 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700">Save changes</button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="Full name">
              <input value={editUser.name} onChange={(e) => setEditUser({ ...editUser, name: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Email">
              <input type="email" value={editUser.email} onChange={(e) => setEditUser({ ...editUser, email: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Role">
              <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value as User["role"] })} className={INPUT}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
            <Field label="Subscription">
              <select value={editUser.subscription} onChange={(e) => setEditUser({ ...editUser, subscription: e.target.value as User["subscription"] })} className={INPUT}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
            <Field label="Contribution %">
              <input type="number" min={10} max={100} value={editUser.contributionPercent} onChange={(e) => setEditUser({ ...editUser, contributionPercent: Number(e.target.value) })} className={INPUT} />
            </Field>
          </div>
        </Modal>
      )}

      {/* Edit Score */}
      {editScore && (
        <Modal
          open={!!editScore}
          onClose={() => setEditScore(null)}
          title="Edit Score"
          size="sm"
          footer={
            <>
              <button onClick={() => setEditScore(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
              <button onClick={() => saveScore(editScore)} className="px-4 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700">Save changes</button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="User"><p className="text-sm font-semibold text-gray-900 py-2">{getUserName(editScore.userId)}</p></Field>
            <Field label="Score (1–45)">
              <input type="number" min={1} max={45} value={editScore.score} onChange={(e) => setEditScore({ ...editScore, score: Number(e.target.value) })} className={INPUT} />
            </Field>
            <Field label="Date played">
              <input type="date" value={editScore.date} onChange={(e) => setEditScore({ ...editScore, date: e.target.value })} className={INPUT} />
            </Field>
          </div>
        </Modal>
      )}

      {/* Add / Edit Charity */}
      {charityModal && editCharity && (
        <Modal
          open={charityModal}
          onClose={() => { setCharityModal(false); setEditCharity(null); }}
          title={editCharity.id ? "Edit Charity" : "Add Charity"}
          size="md"
          footer={
            <>
              <button onClick={() => { setCharityModal(false); setEditCharity(null); }} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
              <button onClick={() => saveCharity(editCharity)} className="px-4 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700">{editCharity.id ? "Save changes" : "Add charity"}</button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="Charity name"><input value={editCharity.name} onChange={(e) => setEditCharity({ ...editCharity, name: e.target.value })} placeholder="e.g. Clean Water Initiative" className={INPUT} /></Field>
            <Field label="Category">
              <select value={editCharity.category} onChange={(e) => setEditCharity({ ...editCharity, category: e.target.value })} className={INPUT}>
                <option value="">Select category</option>
                {["Environment", "Education", "Humanitarian", "Health", "Community"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Description">
              <textarea value={editCharity.description} onChange={(e) => setEditCharity({ ...editCharity, description: e.target.value })} rows={3} placeholder="Describe what this charity does…" className={`${INPUT} resize-none`} />
            </Field>
          </div>
        </Modal>
      )}

      {/* Run Draw */}
      <Modal
        open={drawModal}
        onClose={() => setDrawModal(false)}
        title="Run Draw"
        size="md"
        footer={
          <>
            <button onClick={() => setDrawModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
            <button
              onClick={runDraw}
              disabled={isRunningDraw || activeUsers.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRunningDraw ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Running…</> : <><Play className="w-4 h-4" /> Run draw</>}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="bg-sky-50 rounded-xl p-4 text-sm text-sky-700">
            <span className="font-semibold">{activeUsers.length}</span> eligible users · Prize pool: <span className="font-semibold">$500</span>
          </div>

          <Field label="Draw type">
            <div className="grid grid-cols-2 gap-3">
              {([["random", Shuffle, "Random", "All eligible users have equal chance"], ["algorithm", Cpu, "Algorithm", "Weighted by number of scores submitted"]] as const).map(([val, Icon, label, desc]) => (
                <button
                  key={val}
                  onClick={() => setDrawType(val)}
                  className={`flex flex-col items-start gap-1.5 p-4 rounded-xl border-2 text-left transition-colors ${drawType === val ? "border-sky-500 bg-sky-50" : "border-gray-100 hover:border-gray-200"}`}
                >
                  <Icon className={`w-5 h-5 ${drawType === val ? "text-sky-600" : "text-gray-400"}`} />
                  <span className={`text-sm font-bold ${drawType === val ? "text-sky-700" : "text-gray-700"}`}>{label}</span>
                  <span className="text-xs text-gray-400 leading-snug">{desc}</span>
                </button>
              ))}
            </div>
          </Field>

          <div className={`flex items-center justify-between p-4 rounded-xl border transition-colors cursor-pointer ${simulationMode ? "border-amber-300 bg-amber-50" : "border-gray-100 hover:border-gray-200"}`}
            onClick={() => setSimulationMode(!simulationMode)}>
            <div className="flex items-center gap-3">
              <Radio className={`w-5 h-5 ${simulationMode ? "text-amber-600" : "text-gray-400"}`} />
              <div>
                <p className={`text-sm font-semibold ${simulationMode ? "text-amber-700" : "text-gray-700"}`}>Simulation mode</p>
                <p className="text-xs text-gray-400">Preview result without notifying winner or publishing</p>
              </div>
            </div>
            <div className={`w-10 h-5 rounded-full transition-colors relative ${simulationMode ? "bg-amber-500" : "bg-gray-200"}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${simulationMode ? "translate-x-5" : "translate-x-0.5"}`} />
            </div>
          </div>
        </div>
      </Modal>

      {/* Draw Result */}
      {drawResultModal && (
        <Modal
          open={!!drawResultModal}
          onClose={() => setDrawResultModal(null)}
          title={drawResultModal.simulation ? "Draw Simulation Result" : "Draw Result"}
          size="md"
          footer={
            <>
              <button onClick={() => setDrawResultModal(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Close</button>
              {!drawResultModal.published && (
                <button
                  onClick={() => publishDraw(drawResultModal)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700"
                >
                  <Send className="w-4 h-4" /> {drawResultModal.simulation ? "Publish as live draw" : "Publish result"}
                </button>
              )}
            </>
          }
        >
          <div className="text-center py-4">
            {drawResultModal.simulation && (
              <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                <Radio className="w-3 h-3" /> Simulation — not published
              </div>
            )}
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-9 h-9 text-emerald-600" />
            </div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Winner</p>
            <p className="text-2xl font-extrabold text-gray-900 mb-1">{drawResultModal.winnerName}</p>
            <p className="text-sm text-gray-400 mb-4">{drawResultModal.winnerEmail}</p>
            <p className="text-3xl font-extrabold text-emerald-600 mb-2">{formatCurrency(drawResultModal.prize)}</p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <Badge status={drawResultModal.drawType} />
              <span className="text-xs text-gray-400">draw · {formatDate(drawResultModal.date)}</span>
            </div>
            {!drawResultModal.published && (
              <p className="text-xs text-gray-400 mt-4 border-t border-gray-100 pt-4">
                {drawResultModal.simulation
                  ? "This is a simulation. Click 'Publish as live draw' to make it official."
                  : "Click 'Publish result' to notify the winner and record this draw."}
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Small helpers ──────────────────────────────────────────────────────────

const INPUT = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition bg-white";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function SectionHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
