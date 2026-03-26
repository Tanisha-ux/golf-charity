// src/services/authService.ts
import { supabase } from "./supabaseClient";
import { v4 as uuidv4 } from "uuid";

const MOCK_DELAY = 800;
const delay = (ms = MOCK_DELAY) => new Promise((r) => setTimeout(r, ms));
const STORAGE_KEY = "mockUsers";

// ── Types ───────────────────────────────────────────────
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  charityId: string;
  contributionPercent: number;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  charityId: string;
  contributionPercent: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name?: string;
  charityId?: string;
  contributionPercent?: number;
  avatarUrl?: string;
}

// ── Mock session (in-memory) ─────────────────────────────
interface MockSession extends AuthSession {
  password: string; // store password internally for mock login
}

let _mockSession: MockSession | null = null;

// ── Load users from localStorage or use default demo users ──
let _mockUsers: { [email: string]: { user: AuthUser; password: string } } =
  JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || {
    "demo@givewell.com": {
      user: {
        id: uuidv4(),
        name: "Demo User",
        email: "demo@givewell.com",
        role: "user",
        charityId: "charity-1",
        contributionPercent: 20,
        createdAt: new Date().toISOString(),
      },
      password: "password",
    },
    "admin@givewell.com": {
      user: {
        id: uuidv4(),
        name: "Admin User",
        email: "admin@givewell.com",
        role: "admin",
        charityId: "charity-0",
        contributionPercent: 0,
        createdAt: new Date().toISOString(),
      },
      password: "password",
    },
  };

// ── Persist users to localStorage ─────────────────────────
function saveUsers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(_mockUsers));
}

// ── Build a session ───────────────────────────────
function buildMockSession(user: AuthUser, password: string): MockSession {
  const exp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  return { user, token: `mock-jwt-${uuidv4()}`, expiresAt: exp, password };
}

// ── signup ─────────────────────────────────────────────
export async function signup(payload: SignupPayload): Promise<MockSession> {
  await delay();

  

  if (_mockUsers[payload.email]) throw new Error("Email exists.");
  if (payload.password.length < 8) throw new Error("Password too short.");

  const user: AuthUser = {
    id: uuidv4(),
    name: payload.name,
    email: payload.email,
    role: "user",
    charityId: payload.charityId,
    contributionPercent: payload.contributionPercent,
    createdAt: new Date().toISOString(),
  };

  _mockUsers[payload.email] = { user, password: payload.password };
  saveUsers();

  const { data, error }=await supabase.from("profiles").insert([
  {
    id: user.id,
    email: user.email,
    name: user.name,
    charity_id: user.charityId,
    contribution_percent: user.contributionPercent
  }
  ]);

  console.log("PROFILE INSERT ERROR:", error);

  _mockSession = buildMockSession(user, payload.password);
  return _mockSession;
}

// ── login ──────────────────────────────────────────────
export async function login(payload: LoginPayload): Promise<MockSession> {
  await delay();

  const entry = _mockUsers[payload.email];
  if (!entry || entry.password !== payload.password) {
    throw new Error("Invalid email or password. Please try again.");
  }

  _mockSession = buildMockSession(entry.user, entry.password);
  const { data,error } = await supabase
  .from("profiles")
  .select("id")
  .eq("id", entry.user.id)
  .maybeSingle();

  if (error || !data) {
  await supabase.from("profiles").insert([
    {
      id: entry.user.id,
      email: entry.user.email,
      name: entry.user.name,
      charity_id: entry.user.charityId,
      contribution_percent: entry.user.contributionPercent
    }
  ]);
  }
  return _mockSession;
}

// ── logout ─────────────────────────────────────────────
export async function logout(): Promise<void> {
  await delay(200);
  _mockSession = null;
}

// ── getCurrentUser ────────────────────────────────────
export async function getCurrentUser(): Promise<AuthUser | null> {
  await delay(150);
  return _mockSession?.user ?? null;
}

// ── getSession ────────────────────────────────────────
export async function getSession(): Promise<AuthSession | null> {
  await delay(150);
  if (!_mockSession) return null;
  const { password, ...safeSession } = _mockSession;
  return safeSession;
}

// ── updateProfile ─────────────────────────────────────

export async function updateProfile(
  userId: string,
  payload: UpdateProfilePayload
): Promise<AuthUser> {
  await delay();
  if (!_mockSession) throw new Error("Not authenticated.");

  // ✅ Update local session
  _mockSession.user = { ..._mockSession.user, ...payload };

  // ✅ Update localStorage
  _mockUsers[_mockSession.user.email].user = _mockSession.user;
  saveUsers();

  // 🔥 Prepare DB update object
  const updateData: any = {};

  if (payload.name !== undefined) {
    updateData.name = payload.name;
  }

  if (payload.charityId !== undefined) {
    updateData.charity_id = payload.charityId;
  }

  if (payload.contributionPercent !== undefined) {
    updateData.contribution_percent = payload.contributionPercent;
  }

  // 🔥 Update Supabase
  const { error } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", userId);

  if (error) {
    console.error("Profile update error:", error.message);
  }

  return _mockSession.user;
}



// export async function updateProfile(userId: string, payload: UpdateProfilePayload): Promise<AuthUser> {
//   await delay();
//   if (!_mockSession) throw new Error("Not authenticated.");

//   _mockSession.user = { ..._mockSession.user, ...payload };

  
//   _mockUsers[_mockSession.user.email].user = _mockSession.user;
//   saveUsers();

//   return _mockSession.user;
// }

// ── sendPasswordReset ────────────────────────────────
export async function sendPasswordReset(email: string): Promise<void> {
  await delay();
  if (!email.includes("@")) throw new Error("Please enter a valid email address.");
}

// ── changePassword ────────────────────────────────────
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await delay();
  if (!_mockSession) throw new Error("Not authenticated.");
  if (_mockSession.password !== currentPassword) throw new Error("Current password is incorrect.");
  if (newPassword.length < 8) throw new Error("New password must be at least 8 characters.");

  _mockSession.password = newPassword;
  _mockUsers[_mockSession.user.email].password = newPassword;
  saveUsers();
}