// drawService.ts

import { getScores } from "./scoreService";

const MOCK_DELAY = 600;
const delay = (ms = MOCK_DELAY) => new Promise((r) => setTimeout(r, ms));

// ── Types ──────────────────────────────────────────────────────────────────

export type DrawType = "random" | "algorithm";
export type WinnerStatus = "pending" | "approved" | "rejected";
export type PayoutStatus = "unpaid" | "paid";

export interface DrawWinner {
  tier: 3 | 4 | 5;
  userId: string;
  userName: string;
  prizeAmount: number;
  status: WinnerStatus;
  payoutStatus: PayoutStatus;
}

export interface Draw {
  id: string;
  date: string;
  numbers: number[];
  jackpot: number;
  participants: number;
  drawType: DrawType;
  simulation: boolean;
  published: boolean;
  winners: DrawWinner[];
  rolledOver: boolean;
  createdAt: string;
}

export interface RunDrawPayload {
  drawType: DrawType;
  simulation: boolean;
  prizePool: number;
}

export interface RunDrawResult {
  draw: Draw;
  userMatches: number;
  userTier: 3 | 4 | 5 | null;
}

// ── Prize breakdown ────────────────────────────────────────────────────────

export const PRIZE_TIERS: Record<3 | 4 | 5, { label: string; pct: number; description: string }> = {
  5: { label: "5 Matches", pct: 40, description: "Jackpot winner" },
  4: { label: "4 Matches", pct: 35, description: "Second prize" },
  3: { label: "3 Matches", pct: 25, description: "Third prize" },
};

// ── In-memory mock store ───────────────────────────────────────────────────

const _draws: Draw[] = [];

// ── Helper: get eligible users for draw ────────────────────────────────────

export interface EligibleUser {
  userId: string;
  userName: string;
  scoreCount: number;
}

export async function getEligibleUsers(users: { id: string; name: string }[]): Promise<EligibleUser[]> {
  const eligible: EligibleUser[] = [];
  for (const user of users) {
    const scores = await getScores(user.id);
    if (scores.length > 0) {
      eligible.push({ userId: user.id, userName: user.name, scoreCount: scores.length });
    }
  }
  return eligible;
}

// ── Draw functions ─────────────────────────────────────────────────────────

export async function getDraws(): Promise<Draw[]> {
  await delay();
  return [..._draws].filter(d => d.published).sort((a, b) => b.date.localeCompare(a.date));
}

export async function getLatestDraw(): Promise<Draw | null> {
  await delay(300);
  const published = _draws.filter(d => d.published).sort((a, b) => b.date.localeCompare(a.date));
  return published[0] ?? null;
}

export async function getDrawById(drawId: string): Promise<Draw | null> {
  await delay(300);
  return _draws.find(d => d.id === drawId) ?? null;
}

export async function getJackpotHistory(): Promise<{ month: string; jackpot: number; rolledOver: boolean }[]> {
  await delay(400);
  const formatter = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" });
  return [..._draws]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(d => ({ month: formatter.format(new Date(d.date)), jackpot: d.jackpot, rolledOver: d.rolledOver }));
}

export async function getUserDrawResults(userId: string): Promise<{ draw: Draw; tier: 3 | 4 | 5 | null; prizeAmount: number }[]> {
  await delay();
  const results: { draw: Draw; tier: 3 | 4 | 5 | null; prizeAmount: number }[] = [];
  for (const draw of _draws.filter(d => d.published)) {
    const win = draw.winners.find(w => w.userId === userId);
    results.push({ draw, tier: win?.tier ?? null, prizeAmount: win?.prizeAmount ?? 0 });
  }
  return results;
}

// ── Run draw (admin) ───────────────────────────────────────────────────────

export async function runDraw(
  payload: RunDrawPayload,
  eligibleUsers: EligibleUser[]
): Promise<Draw> {
  await delay(1800);

  if (eligibleUsers.length === 0) throw new Error("No eligible users to run a draw.");

  // Draw 5 unique numbers
  const pool = Array.from({ length: 45 }, (_, i) => i + 1);
  const numbers: number[] = [];
  while (numbers.length < 5) {
    const idx = Math.floor(Math.random() * pool.length);
    numbers.push(pool.splice(idx, 1)[0]);
  }
  numbers.sort((a, b) => a - b);

  // Select winner
  let winner: EligibleUser;
  if (payload.drawType === "algorithm") {
    const totalWeight = eligibleUsers.reduce((s, u) => s + Math.max(u.scoreCount, 1), 0);
    let rnd = Math.random() * totalWeight;
    winner = eligibleUsers.find(u => { rnd -= Math.max(u.scoreCount, 1); return rnd <= 0; }) ?? eligibleUsers[0];
  } else {
    winner = eligibleUsers[Math.floor(Math.random() * eligibleUsers.length)];
  }

  const jackpot5 = Math.round(payload.prizePool * PRIZE_TIERS[5].pct / 100);

  const newDraw: Draw = {
    id: crypto.randomUUID(),
    date: new Date().toISOString().split("T")[0],
    numbers,
    jackpot: payload.prizePool,
    participants: eligibleUsers.length,
    drawType: payload.drawType,
    simulation: payload.simulation,
    published: false,
    rolledOver: false,
    createdAt: new Date().toISOString(),
    winners: [{ tier: 5, userId: winner.userId, userName: winner.userName, prizeAmount: jackpot5, status: "pending", payoutStatus: "unpaid" }],
  };

  _draws.unshift(newDraw);
  return newDraw;
}

// ── Publish draw (admin) ───────────────────────────────────────────────────

export async function publishDraw(drawId: string): Promise<Draw> {
  await delay();
  const draw = _draws.find(d => d.id === drawId);
  if (!draw) throw new Error("Draw not found.");
  draw.published = true;
  return draw;
}

// ── Update winner status (admin) ───────────────────────────────────────────

export async function updateWinnerStatus(
  drawId: string,
  userId: string,
  patch: { status?: WinnerStatus; payoutStatus?: PayoutStatus }
): Promise<DrawWinner> {
  await delay();
  const draw = _draws.find(d => d.id === drawId);
  if (!draw) throw new Error("Draw not found.");
  const winner = draw.winners.find(w => w.userId === userId);
  if (!winner) throw new Error("Winner record not found.");
  Object.assign(winner, patch);
  return winner;
}

// ── Get upcoming draw ──────────────────────────────────────────────────────

export async function getUpcomingDraw(): Promise<{ date: string; estimatedJackpot: number }> {
  await delay(200);
  const latest = _draws.filter(d => d.published).sort((a, b) => b.date.localeCompare(a.date))[0];
  const lastDate = latest ? new Date(latest.date) : new Date();
  const nextDate = new Date(lastDate);
  nextDate.setMonth(nextDate.getMonth() + 1);

  return { date: nextDate.toISOString().split("T")[0], estimatedJackpot: (latest?.jackpot ?? 10000) + 1600 };
}

// const MOCK_DELAY = 600;
// const delay = (ms = MOCK_DELAY) => new Promise((r) => setTimeout(r, ms));



// export type DrawType = "random" | "algorithm";
// export type WinnerStatus = "pending" | "approved" | "rejected";
// export type PayoutStatus = "unpaid" | "paid";

// export interface DrawWinner {
//   tier: 3 | 4 | 5;
//   userId: string;
//   userName: string;
//   prizeAmount: number;
//   status: WinnerStatus;
//   payoutStatus: PayoutStatus;
// }

// export interface Draw {
//   id: string;
//   date: string;
//   numbers: number[];
//   jackpot: number;
//   participants: number;
//   drawType: DrawType;
//   simulation: boolean;
//   published: boolean;
//   winners: DrawWinner[];
//   rolledOver: boolean;
//   createdAt: string;
// }

// export interface RunDrawPayload {
//   drawType: DrawType;
//   simulation: boolean;
//   prizePool: number;
// }

// export interface RunDrawResult {
//   draw: Draw;
//   userMatches: number;
//   userTier: 3 | 4 | 5 | null;
// }



// export const PRIZE_TIERS: Record<3 | 4 | 5, { label: string; pct: number; description: string }> = {
//   5: { label: "5 Matches", pct: 40, description: "Jackpot winner" },
//   4: { label: "4 Matches", pct: 35, description: "Second prize" },
//   3: { label: "3 Matches", pct: 25, description: "Third prize" },
// };



// const _draws: Draw[] = [
//   {
//     id: "d1", date: "2026-03-24", numbers: [7, 14, 22, 31, 38],
//     jackpot: 14200, participants: 284, drawType: "algorithm",
//     simulation: false, published: true, rolledOver: false,
//     createdAt: "2026-03-24T20:00:00Z",
//     winners: [
//       { tier: 5, userId: "user-003", userName: "James O'Brien", prizeAmount: 5680, status: "approved", payoutStatus: "paid" },
//       { tier: 4, userId: "user-001", userName: "Sarah Mitchell", prizeAmount: 1657, status: "pending", payoutStatus: "unpaid" },
//     ],
//   },
//   {
//     id: "d2", date: "2026-02-24", numbers: [3, 18, 24, 29, 42],
//     jackpot: 13050, participants: 261, drawType: "random",
//     simulation: false, published: true, rolledOver: true,
//     createdAt: "2026-02-24T20:00:00Z",
//     winners: [
//       { tier: 4, userId: "user-002", userName: "Tom Hughes", prizeAmount: 4568, status: "approved", payoutStatus: "paid" },
//     ],
//   },
//   {
//     id: "d3", date: "2026-01-24", numbers: [11, 17, 23, 36, 44],
//     jackpot: 12150, participants: 243, drawType: "algorithm",
//     simulation: false, published: true, rolledOver: false,
//     createdAt: "2026-01-24T20:00:00Z",
//     winners: [
//       { tier: 5, userId: "user-004", userName: "Priya Sharma", prizeAmount: 4860, status: "approved", payoutStatus: "paid" },
//     ],
//   },
// ];


// export async function getDraws(): Promise<Draw[]> {
//   await delay();

  
  

//   return [..._draws]
//     .filter((d) => d.published)
//     .sort((a, b) => b.date.localeCompare(a.date));
// }



// export async function getLatestDraw(): Promise<Draw | null> {
//   await delay(300);

//   const published = _draws.filter((d) => d.published).sort((a, b) => b.date.localeCompare(a.date));
//   return published[0] ?? null;
// }



// export async function getDrawById(drawId: string): Promise<Draw | null> {
//   await delay(300);
//   return _draws.find((d) => d.id === drawId) ?? null;
// }



// export async function getJackpotHistory(): Promise<{ month: string; jackpot: number; rolledOver: boolean }[]> {
//   await delay(400);

//   const formatter = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" });
//   return [..._draws]
//     .sort((a, b) => a.date.localeCompare(b.date))
//     .map((d) => ({
//       month: formatter.format(new Date(d.date)),
//       jackpot: d.jackpot,
//       rolledOver: d.rolledOver,
//     }));
// }



// export async function getUserDrawResults(
//   userId: string
// ): Promise<{ draw: Draw; tier: 3 | 4 | 5 | null; prizeAmount: number }[]> {
//   await delay();


//   const results: { draw: Draw; tier: 3 | 4 | 5 | null; prizeAmount: number }[] = [];
//   for (const draw of _draws.filter((d) => d.published)) {
//     const win = draw.winners.find((w) => w.userId === userId);
//     results.push({ draw, tier: win?.tier ?? null, prizeAmount: win?.prizeAmount ?? 0 });
//   }
//   return results;
// }



// export async function runDraw(
//   payload: RunDrawPayload,
//   eligibleUsers: { userId: string; userName: string; scoreCount: number }[]
// ): Promise<Draw> {
//   await delay(1800);

//   if (eligibleUsers.length === 0) throw new Error("No eligible users to run a draw.");

  
//   const pool = Array.from({ length: 45 }, (_, i) => i + 1);
//   const numbers: number[] = [];
//   while (numbers.length < 5) {
//     const idx = Math.floor(Math.random() * pool.length);
//     numbers.push(pool.splice(idx, 1)[0]);
//   }
//   numbers.sort((a, b) => a - b);

  
//   let winner: (typeof eligibleUsers)[0];
//   if (payload.drawType === "algorithm") {
//     const totalWeight = eligibleUsers.reduce((s, u) => s + Math.max(u.scoreCount, 1), 0);
//     let rnd = Math.random() * totalWeight;
//     winner = eligibleUsers.find((u) => { rnd -= Math.max(u.scoreCount, 1); return rnd <= 0; }) ?? eligibleUsers[0];
//   } else {
//     winner = eligibleUsers[Math.floor(Math.random() * eligibleUsers.length)];
//   }

//   const jackpot5 = Math.round(payload.prizePool * PRIZE_TIERS[5].pct / 100);

//   const newDraw: Draw = {
//     id: crypto.randomUUID(),
//     date: new Date().toISOString().split("T")[0],
//     numbers,
//     jackpot: payload.prizePool,
//     participants: eligibleUsers.length,
//     drawType: payload.drawType,
//     simulation: payload.simulation,
//     published: false,
//     rolledOver: false,
//     createdAt: new Date().toISOString(),
//     winners: [
//       {
//         tier: 5,
//         userId: winner.userId,
//         userName: winner.userName,
//         prizeAmount: jackpot5,
//         status: "pending",
//         payoutStatus: "unpaid",
//       },
//     ],
//   };

//   _draws.unshift(newDraw);
//   return newDraw;
// }



// export async function publishDraw(drawId: string): Promise<Draw> {
//   await delay();

  

//   const draw = _draws.find((d) => d.id === drawId);
//   if (!draw) throw new Error("Draw not found.");
//   draw.published = true;
//   return draw;
// }



// export async function updateWinnerStatus(
//   drawId: string,
//   userId: string,
//   patch: { status?: WinnerStatus; payoutStatus?: PayoutStatus }
// ): Promise<DrawWinner> {
//   await delay();

//   const draw = _draws.find((d) => d.id === drawId);
//   if (!draw) throw new Error("Draw not found.");
//   const winner = draw.winners.find((w) => w.userId === userId);
//   if (!winner) throw new Error("Winner record not found.");
//   Object.assign(winner, patch);
//   return winner;
// }


// export async function getUpcomingDraw(): Promise<{ date: string; estimatedJackpot: number }> {
//   await delay(200);

//   const latest = _draws.filter((d) => d.published).sort((a, b) => b.date.localeCompare(a.date))[0];
//   const lastDate = latest ? new Date(latest.date) : new Date();
//   const nextDate = new Date(lastDate);
//   nextDate.setMonth(nextDate.getMonth() + 1);

//   return {
//     date: nextDate.toISOString().split("T")[0],
//     estimatedJackpot: (latest?.jackpot ?? 10000) + 1600,
//   };
// }
