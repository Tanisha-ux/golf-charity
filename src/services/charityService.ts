// ─────────────────────────────────────────────────────────────────────────────
// charityService.ts  — Mock implementation
//
// HOW TO REPLACE WITH SUPABASE:
//   Assumes two tables:
//     charities: id, name, description, long_description, category, raised,
//                goal, founded, location, members_count, featured, gradient, accent_color
//     charity_events: id, charity_id FK, title, date, location, description, type
//
//   Replace each function body with the commented Supabase call below it.
// ─────────────────────────────────────────────────────────────────────────────

// import { supabase } from "../lib/supabase";

const MOCK_DELAY = 500;
const delay = (ms = MOCK_DELAY) => new Promise((r) => setTimeout(r, ms));

// ── Types ──────────────────────────────────────────────────────────────────

export interface CharityEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  type: "fundraiser" | "awareness" | "volunteer";
}

export interface ImpactStat {
  label: string;
  value: string;
  icon: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  category: string;
  raised: number;
  goal: number;
  founded: number;
  location: string;
  membersCount: number;
  featured?: boolean;
  events: CharityEvent[];
  impact: ImpactStat[];
  gradient: string;
  accentColor: string;
}

export interface CreateCharityPayload {
  name: string;
  description: string;
  longDescription?: string;
  category: string;
  goal: number;
  location: string;
  founded: number;
}

export interface UpdateCharityPayload extends Partial<CreateCharityPayload> {
  raised?: number;
  featured?: boolean;
}

export const CATEGORIES = ["All", "Environment", "Education", "Humanitarian", "Health"];

// ── Static mock data ────────────────────────────────────────────────────────

const _charities: Charity[] = [
  {
    id: "1",
    name: "Clean Water Initiative",
    description: "Providing clean drinking water to communities in need across the globe.",
    longDescription:
      "Access to clean water is a basic human right, yet millions of people still lack it. The Clean Water Initiative works directly with communities in Sub-Saharan Africa, South Asia, and Latin America to drill wells, build filtration systems, and train local engineers to maintain them. Since 2010, we have transformed the daily lives of over 600,000 people. Every dollar you contribute goes straight to infrastructure, with 94% of funds reaching communities directly. Our engineering teams partner with local governments to ensure long-term sustainability, making sure that the water keeps flowing for generations to come.",
    category: "Environment",
    raised: 45000,
    goal: 100000,
    founded: 2010,
    location: "Nairobi, Kenya",
    membersCount: 6200,
    featured: true,
    gradient: "from-blue-500 via-cyan-400 to-teal-400",
    accentColor: "blue",
    impact: [
      { label: "Wells built", value: "1,240", icon: "💧" },
      { label: "People served", value: "620K+", icon: "👥" },
      { label: "Countries", value: "14", icon: "🌍" },
      { label: "Water access rate", value: "94%", icon: "📈" },
    ],
    events: [
      { id: "e1", title: "World Water Day Run", date: "2026-03-22", location: "Dublin, Ireland", description: "A 5K charity run to raise awareness for global water access issues.", type: "fundraiser" },
      { id: "e2", title: "Community Build Day", date: "2026-04-15", location: "Mombasa, Kenya", description: "Volunteer alongside our engineers to install a new filtration system.", type: "volunteer" },
      { id: "e3", title: "Annual Gala Dinner", date: "2026-05-10", location: "London, UK", description: "Our flagship fundraising dinner celebrating a decade of impact.", type: "fundraiser" },
    ],
  },
  {
    id: "2",
    name: "Education for All",
    description: "Building schools and providing educational resources in underserved regions.",
    longDescription:
      "Education is the most powerful tool we have to break the cycle of poverty. Education for All builds fully equipped schools, trains teachers, provides scholarships, and supplies learning materials to children in regions where formal education was previously out of reach. We operate across 22 countries in Africa, Southeast Asia, and Central America. Beyond brick-and-mortar classrooms, we invest in digital learning hubs so students can access the world's knowledge even in remote areas.",
    category: "Education",
    raised: 82000,
    goal: 150000,
    founded: 2008,
    location: "Kampala, Uganda",
    membersCount: 4800,
    gradient: "from-blue-500 via-blue-400 to-sky-400",
    accentColor: "violet",
    impact: [
      { label: "Schools built", value: "340", icon: "🏫" },
      { label: "Students enrolled", value: "98K+", icon: "📚" },
      { label: "Teachers trained", value: "4,200", icon: "🎓" },
      { label: "Graduation rate", value: "87%", icon: "🏆" },
    ],
    events: [
      { id: "e4", title: "Read-a-thon 2026", date: "2026-04-05", location: "Online & Worldwide", description: "Pledge-based reading marathon where participants collect sponsorships.", type: "fundraiser" },
      { id: "e5", title: "Teacher Training Workshop", date: "2026-04-28", location: "Kampala, Uganda", description: "Intensive 3-day workshop equipping 200 educators with modern techniques.", type: "volunteer" },
      { id: "e6", title: "Graduation Ceremony 2026", date: "2026-06-20", location: "Kampala, Uganda", description: "Celebrate 1,200 students completing our scholarship program.", type: "awareness" },
    ],
  },
  {
    id: "3",
    name: "Hunger Relief Fund",
    description: "Fighting food insecurity by supporting local food banks and meal programs.",
    longDescription:
      "Hunger is a solvable problem. The Hunger Relief Fund partners with local food banks, community kitchens, and agricultural cooperatives to address food insecurity at its root. We do not just distribute food — we invest in sustainable agriculture, teach communities to grow their own produce, and lobby for policy changes that make nutritious food affordable and accessible. In 2025 alone, we distributed 12 million meals across 18 countries.",
    category: "Humanitarian",
    raised: 30000,
    goal: 75000,
    founded: 2014,
    location: "Chicago, USA",
    membersCount: 3100,
    gradient: "from-orange-400 via-amber-400 to-yellow-300",
    accentColor: "orange",
    impact: [
      { label: "Meals distributed", value: "12M+", icon: "🍽️" },
      { label: "Food banks", value: "890", icon: "🏪" },
      { label: "Families helped", value: "2.3M", icon: "👨‍👩‍👧" },
      { label: "Community gardens", value: "320", icon: "🌱" },
    ],
    events: [
      { id: "e7", title: "Food Drive Weekend", date: "2026-04-12", location: "Chicago, USA", description: "City-wide food collection weekend at 50+ collection points.", type: "volunteer" },
      { id: "e8", title: "Hunger Awareness Walk", date: "2026-05-02", location: "New York, USA", description: "10K walk through Central Park raising funds and awareness.", type: "awareness" },
    ],
  },
  {
    id: "4",
    name: "Wildlife Conservation",
    description: "Protecting endangered species and preserving natural habitats worldwide.",
    longDescription:
      "Wildlife Conservation fights on the front lines to protect the planet's most vulnerable species. Our rangers patrol against poaching, our scientists monitor populations, and our education teams work with local communities to make conservation a shared value. We have helped bring the mountain gorilla, snow leopard, and Amur tiger back from the brink of extinction through sustained, science-led efforts.",
    category: "Environment",
    raised: 60000,
    goal: 120000,
    founded: 2005,
    location: "Cape Town, South Africa",
    membersCount: 5500,
    gradient: "from-emerald-500 via-green-400 to-lime-400",
    accentColor: "emerald",
    impact: [
      { label: "Species protected", value: "180+", icon: "🦁" },
      { label: "Hectares preserved", value: "4.2M", icon: "🌿" },
      { label: "Rangers deployed", value: "2,100", icon: "🛡️" },
      { label: "Poaching reduction", value: "67%", icon: "📉" },
    ],
    events: [
      { id: "e9", title: "Wildlife Photography Auction", date: "2026-04-22", location: "Cape Town, South Africa", description: "Bid on stunning wildlife photography donated by award-winning photographers.", type: "fundraiser" },
      { id: "e10", title: "Ranger Training Camp", date: "2026-05-15", location: "Kruger, South Africa", description: "Two-week intensive training for 60 new anti-poaching rangers.", type: "volunteer" },
    ],
  },
  {
    id: "5",
    name: "Healthcare Access",
    description: "Delivering medical care to remote areas with limited healthcare infrastructure.",
    longDescription:
      "For over 500 million people, the nearest doctor is more than a day's journey away. Healthcare Access closes this gap by deploying mobile medical units, training community health workers, and establishing telemedicine networks in the world's most remote regions. From the mountains of Nepal to the plains of the Sahel, our teams provide vaccinations, maternal care, chronic disease management, and emergency surgery.",
    category: "Health",
    raised: 95000,
    goal: 200000,
    founded: 2012,
    location: "Geneva, Switzerland",
    membersCount: 7100,
    featured: true,
    gradient: "from-rose-500 via-pink-400 to-red-400",
    accentColor: "rose",
    impact: [
      { label: "Patients treated", value: "3.1M+", icon: "❤️‍🩹" },
      { label: "Health workers trained", value: "18K", icon: "👩‍⚕️" },
      { label: "Mobile clinics", value: "430", icon: "🚑" },
      { label: "Vaccination rate", value: "91%", icon: "💉" },
    ],
    events: [
      { id: "e12", title: "Health Heroes Gala", date: "2026-04-18", location: "Geneva, Switzerland", description: "Black-tie fundraiser honouring exceptional community health workers.", type: "fundraiser" },
      { id: "e13", title: "Volunteer Medic Programme", date: "2026-06-01", location: "Nepal", description: "Two-week medical volunteer placement in rural health clinics.", type: "volunteer" },
    ],
  },
  {
    id: "6",
    name: "Disaster Relief Network",
    description: "Rapid response aid and long-term recovery support for disaster-affected communities.",
    longDescription:
      "When disaster strikes — earthquake, flood, hurricane, or wildfire — the Disaster Relief Network is on the ground within 72 hours. We provide emergency shelter, clean water, food rations, and medical care to survivors in the critical first days. Our long-term recovery teams stay for months and years afterward, helping communities rebuild homes, schools, and livelihoods. We have responded to over 150 major disasters in 60 countries.",
    category: "Humanitarian",
    raised: 110000,
    goal: 250000,
    founded: 2002,
    location: "Brussels, Belgium",
    membersCount: 9200,
    gradient: "from-sky-500 via-blue-400 to-sky-400",
    accentColor: "sky",
    impact: [
      { label: "Disasters responded", value: "150+", icon: "🚨" },
      { label: "People sheltered", value: "5.8M", icon: "🏠" },
      { label: "Countries served", value: "60", icon: "🌐" },
      { label: "Response time", value: "<72h", icon: "⚡" },
    ],
    events: [
      { id: "e14", title: "Emergency Response Training", date: "2026-04-08", location: "Brussels, Belgium", description: "Free public training in first aid and disaster preparedness.", type: "volunteer" },
      { id: "e15", title: "Resilience Run 2026", date: "2026-05-24", location: "Amsterdam, Netherlands", description: "Half-marathon with all entry fees funding disaster preparedness programmes.", type: "fundraiser" },
    ],
  },
];

// ── getCharities ───────────────────────────────────────────────────────────

export async function getCharities(filters?: { category?: string; search?: string }): Promise<Charity[]> {
  await delay();

  // — Supabase replacement —
  // let query = supabase.from("charities").select("*, charity_events(*)");
  // if (filters?.category && filters.category !== "All")
  //   query = query.eq("category", filters.category);
  // if (filters?.search)
  //   query = query.ilike("name", `%${filters.search}%`);
  // const { data, error } = await query.order("members_count", { ascending: false });
  // if (error) throw new Error(error.message);
  // return data;

  let results = [..._charities];
  if (filters?.category && filters.category !== "All") {
    results = results.filter((c) => c.category === filters.category);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }
  return results;
}

// ── getCharityById ─────────────────────────────────────────────────────────

export async function getCharityById(id: string): Promise<Charity | null> {
  await delay(300);

  // — Supabase replacement —
  // const { data, error } = await supabase
  //   .from("charities")
  //   .select("*, charity_events(*)")
  //   .eq("id", id)
  //   .maybeSingle();
  // if (error) throw new Error(error.message);
  // return data;

  return _charities.find((c) => c.id === id) ?? null;
}

// ── getFeaturedCharities ───────────────────────────────────────────────────

export async function getFeaturedCharities(): Promise<Charity[]> {
  await delay(300);

  // — Supabase replacement —
  // const { data, error } = await supabase
  //   .from("charities")
  //   .select("*, charity_events(*)")
  //   .eq("featured", true)
  //   .order("members_count", { ascending: false });
  // if (error) throw new Error(error.message);
  // return data;

  return _charities.filter((c) => c.featured);
}

// ── getCharityEvents ───────────────────────────────────────────────────────

export async function getCharityEvents(charityId: string): Promise<CharityEvent[]> {
  await delay(300);

  // — Supabase replacement —
  // const { data, error } = await supabase
  //   .from("charity_events")
  //   .select("*")
  //   .eq("charity_id", charityId)
  //   .order("date", { ascending: true });
  // if (error) throw new Error(error.message);
  // return data;

  const charity = _charities.find((c) => c.id === charityId);
  return charity?.events ?? [];
}

// ── createCharity (admin) ──────────────────────────────────────────────────

export async function createCharity(payload: CreateCharityPayload): Promise<Charity> {
  await delay();

  // — Supabase replacement —
  // const { data, error } = await supabase
  //   .from("charities")
  //   .insert({ ...payload, raised: 0, members_count: 0 })
  //   .select()
  //   .single();
  // if (error) throw new Error(error.message);
  // return data;

  if (!payload.name.trim()) throw new Error("Charity name is required.");
  if (payload.goal <= 0) throw new Error("Goal must be greater than zero.");

  const newCharity: Charity = {
    id: crypto.randomUUID(),
    name: payload.name,
    description: payload.description,
    longDescription: payload.longDescription ?? payload.description,
    category: payload.category,
    raised: 0,
    goal: payload.goal,
    founded: payload.founded,
    location: payload.location,
    membersCount: 0,
    featured: false,
    events: [],
    impact: [],
    gradient: "from-sky-400 via-blue-400 to-purple-400",
    accentColor: "violet",
  };

  _charities.push(newCharity);
  return newCharity;
}

// ── updateCharity (admin) ──────────────────────────────────────────────────

export async function updateCharity(id: string, payload: UpdateCharityPayload): Promise<Charity> {
  await delay();

  // — Supabase replacement —
  // const { data, error } = await supabase
  //   .from("charities")
  //   .update(payload)
  //   .eq("id", id)
  //   .select()
  //   .single();
  // if (error) throw new Error(error.message);
  // return data;

  const charity = _charities.find((c) => c.id === id);
  if (!charity) throw new Error("Charity not found.");
  Object.assign(charity, payload);
  return charity;
}

// ── deleteCharity (admin) ──────────────────────────────────────────────────

export async function deleteCharity(id: string): Promise<void> {
  await delay();

  // — Supabase replacement —
  // const { error } = await supabase.from("charities").delete().eq("id", id);
  // if (error) throw new Error(error.message);

  const idx = _charities.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Charity not found.");
  _charities.splice(idx, 1);
}

// ── Synchronous helpers (kept for backwards-compat with existing page imports)

export const MOCK_CHARITIES = _charities;

export function getCharityByIdSync(id: string): Charity | undefined {
  return _charities.find((c) => c.id === id);
}
