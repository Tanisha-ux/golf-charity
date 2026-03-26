// scoreService.ts — LocalStorage-based

const MOCK_DELAY = 500;
const delay = (ms = MOCK_DELAY) => new Promise((r) => setTimeout(r, ms));

const MAX_SCORES_PER_USER = 5;

// ── Types ────────────────────────────────────────────────────────────────
export interface Score {
  id: string;
  userId: string;
  score: number;
  played_at: string;
  created_at: string;
}

export interface AddScorePayload {
  userId: string;
  score: number;
  date: string;
}

// ── LocalStorage Helpers ─────────────────────────────────────────────────
const getStoredScores = (): Score[] => {
  const raw = localStorage.getItem("scores");
  return raw ? JSON.parse(raw) : [];
};

let _scores: Score[] = getStoredScores();

const saveScores = () => {
  localStorage.setItem("scores", JSON.stringify(_scores));
};

// ── Score Service Functions ──────────────────────────────────────────────
export async function getScores(userId: string): Promise<Score[]> {
  await delay();
  return _scores
    .filter(s => s.userId === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, MAX_SCORES_PER_USER);
}

export async function addScore(payload: AddScorePayload): Promise<Score> {
  await delay();

  if (!Number.isInteger(payload.score) || payload.score < 1 || payload.score > 45) {
    throw new Error("Score must be between 1 and 45.");
  }
  if (!payload.date) throw new Error("A date is required.");

  const newScore: Score = {
    id: crypto.randomUUID(),
    userId: payload.userId,
    score: payload.score,
    played_at: payload.date,
    created_at: new Date().toISOString(),
  };

  _scores.push(newScore);

  // Keep only last 5 scores
  const userScores = _scores
    .filter(s => s.userId === payload.userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  if (userScores.length > MAX_SCORES_PER_USER) {
    const toRemove = userScores.slice(MAX_SCORES_PER_USER).map(s => s.id);
    _scores = _scores.filter(s => !toRemove.includes(s.id));
  }

  saveScores();
  return newScore;
}

export async function deleteScore(scoreId: string, userId: string): Promise<void> {
  await delay();
  const idx = _scores.findIndex(s => s.id === scoreId && s.userId === userId);
  if (idx === -1) throw new Error("Score not found or access denied.");
  _scores.splice(idx, 1);
  saveScores();
}

export async function updateScore(
  scoreId: string,
  userId: string,
  patch: { score?: number; date?: string }
): Promise<Score> {
  await delay();
  const record = _scores.find(s => s.id === scoreId && s.userId === userId);
  if (!record) throw new Error("Score not found or access denied.");

  if (patch.score !== undefined) {
    if (!Number.isInteger(patch.score) || patch.score < 1 || patch.score > 45) {
      throw new Error("Score must be between 1 and 45.");
    }
    record.score = patch.score;
  }
  if (patch.date) record.played_at = patch.date;

  saveScores();
  return record;
}

export async function getAllScores(): Promise<Score[]> {
  await delay();
  return [..._scores].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getUserScoresForDraw(
  userId: string,
  drawnNumbers: number[]
): Promise<{ score: Score; matched: boolean }[]> {
  await delay();
  const scores = await getScores(userId);
  return scores.map(s => ({ score: s, matched: drawnNumbers.includes(s.score) }));
}
