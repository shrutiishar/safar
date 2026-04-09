// ─── CONFIG ──────────────────────────────────────────────────────────────────
const CLAUDE_MODEL = "claude-sonnet-4-20250514";

// ─── STATE ───────────────────────────────────────────────────────────────────
const app = document.getElementById("app");

const state = {
  currentView: "auth",        // auth | onboarding | recommendations | app
  authMode: "login",
  appPage: "dashboard",       // dashboard | matches | groups | trips | itinerary | profile
  selectedPreferences: [],
  selectedInterests: [],
  currentGroupId: null,
  moodData: [3, 4, 4, 5, 3, 4, 5],
  currentUserId: "user-traveler",
  users: [],
  tripFilter: "all",
  itinerary: null,
  itineraryLoading: false,
  user: {
    id: "user-traveler",
    name: "Traveler",
    email: "",
    age: "",
    location: "",
    budget: "",
    travelStyle: "Adventure",
    preferences: [],
    interests: [],
    bio: ""
  }
};

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const interestPool = ["Hiking", "Food Trails", "Photography", "Culture", "Road Trips", "Meditation", "Surfing", "Night Markets"];
const recommendationPool = ["Trekking", "Beaches", "Mountains", "City Exploration", "Camping", "Cultural Sites", "Desert Trips", "Island Hopping"];

const matches = [
  { name: "Shruti Sharma", compatibility: 95, interests: ["Hiking", "Photography", "Culture"], location: "Delhi", travelStyle: "Adventure" },
  { name: "Pratham Krishna", compatibility: 92, interests: ["Food Trails", "Road Trips", "Night Markets"], location: "Mumbai", travelStyle: "Backpacker" },
  { name: "Aditya Singh", compatibility: 90, interests: ["Meditation", "Culture", "Backpacking"], location: "Jaipur", travelStyle: "Relaxing" },
  { name: "Ram Singh", compatibility: 88, interests: ["Surfing", "Adventure", "Photography"], location: "Goa", travelStyle: "Adventure" },
  { name: "Sneha Panwar", compatibility: 86, interests: ["Relaxing", "Food Trails", "Meditation"], location: "Bangalore", travelStyle: "Luxury" },
  { name: "Aditya Bist", compatibility: 84, interests: ["Road Trips", "Culture", "Hiking"], location: "Dehradun", travelStyle: "Adventure" }
];

const groups = [
  {
    id: "grp-himalaya", name: "Himalaya Trek Circle", focus: ["Trekking", "Mountains", "Camping"],
    adminId: "user-rayan", members: ["user-rayan", "user-mina", "user-jules"], pendingRequests: [],
    messages: [
      { userId: "user-rayan", text: "Welcome trekkers. Share your prep checklist before Friday.", time: "09:10" },
      { userId: "user-mina", text: "I can bring an extra first-aid kit.", time: "09:22" }
    ]
  },
  {
    id: "grp-coastal", name: "Coastal Calm Travelers", focus: ["Beaches", "Island Hopping", "Meditation"],
    adminId: "user-lina", members: ["user-lina", "user-omar", "user-arianna"], pendingRequests: ["user-noah"],
    messages: [{ userId: "user-lina", text: "Sunrise meditation starts at 6:15 near the east pier.", time: "07:45" }]
  },
  {
    id: "grp-urban", name: "Urban Culture Squad", focus: ["City Exploration", "Cultural Sites", "Food Trails"],
    adminId: "user-samira", members: ["user-samira", "user-leena", "user-omar"], pendingRequests: [],
    messages: [{ userId: "user-samira", text: "Drop one hidden food spot you want to try this weekend.", time: "10:08" }]
  }
];

// ─── POOL TRIPS DATA ──────────────────────────────────────────────────────────
const poolTrips = [
  {
    id: "trip-1", from: "Dehradun", to: "Rishikesh", date: "2026-03-28", seats: 4, filled: 2,
    type: "adventure", budget: 800, perSeat: 200, duration: "2 days",
    description: "Weekend white-water rafting and yoga by the Ganges. All equipment included.",
    host: "user-rayan", tags: ["Rafting", "Yoga", "Mountains"]
  },
  {
    id: "trip-2", from: "Delhi", to: "Manali", date: "2026-04-05", seats: 6, filled: 4,
    type: "mountains", budget: 4800, perSeat: 800, duration: "5 days",
    description: "Rohtang Pass and Solang Valley. Shared taxi + hotel split. Adventure seekers preferred.",
    host: "user-mina", tags: ["Snow", "Road Trip", "Mountains"]
  },
  {
    id: "trip-3", from: "Mumbai", to: "Goa", date: "2026-04-12", seats: 5, filled: 1,
    type: "beach", budget: 3000, perSeat: 600, duration: "4 days",
    description: "North Goa beaches, seafood trail, and sunset cruises. Party-friendly group.",
    host: "user-lina", tags: ["Beach", "Food", "Nightlife"]
  },
  {
    id: "trip-4", from: "Jaipur", to: "Udaipur", date: "2026-04-18", seats: 4, filled: 2,
    type: "culture", budget: 2400, perSeat: 600, duration: "3 days",
    description: "Royal Rajasthan heritage trail. Palace visits, local cuisine, and folk music evenings.",
    host: "user-samira", tags: ["Culture", "Heritage", "Food"]
  },
  {
    id: "trip-5", from: "Bangalore", to: "Coorg", date: "2026-04-22", seats: 6, filled: 5,
    type: "nature", budget: 1800, perSeat: 300, duration: "2 days",
    description: "Coffee plantation tours and waterfall treks. Perfect for a quick nature reset.",
    host: "user-jules", tags: ["Nature", "Trekking", "Relaxing"]
  }
];

const seedUsers = [
  { id: "user-rayan", name: "Rayan Malik", email: "rayan@safar.app", rating: 4.9, bio: "Certified mountain guide with 8 years leading mindful trekking groups.", reviews: ["Very supportive during difficult climbs.", "Balanced adventure with rest time."] },
  { id: "user-lina", name: "Lina Farouk", email: "lina@safar.app", rating: 4.7, bio: "Specializes in slow travel, coastal retreats.", reviews: ["The beach wellness routine was amazing.", "Great host with practical travel tips."] },
  { id: "user-samira", name: "Samira Nadeem", email: "samira@safar.app", rating: 4.8, bio: "Curates city experiences around local culture and food.", reviews: ["Well-organized city plan with hidden gems."] },
  { id: "user-leena", name: "Leena Foster", email: "leena@safar.app", rating: 4.6, bio: "Photographer and culture-first traveler.", reviews: [] },
  { id: "user-omar", name: "Omar Rahim", email: "omar@safar.app", rating: 4.5, bio: "Road trip planner and food explorer.", reviews: [] },
  { id: "user-mina", name: "Mina Choi", email: "mina@safar.app", rating: 4.4, bio: "Meditation coach and mountain hiker.", reviews: [] },
  { id: "user-jules", name: "Jules Chen", email: "jules@safar.app", rating: 4.4, bio: "Backpacker focused on local experiences.", reviews: [] },
  { id: "user-noah", name: "Noah Voss", email: "noah@safar.app", rating: 4.3, bio: "Surfer and urban adventure enthusiast.", reviews: [] },
  { id: "user-arianna", name: "Arianna Diaz", email: "arianna@safar.app", rating: 4.3, bio: "Wellness-focused slow traveler.", reviews: [] }
];

const storedUsers = localStorage.getItem("safar_users");
if (storedUsers) {
  try { state.users = JSON.parse(storedUsers); } catch(e) {}
} else {
  state.users = [...seedUsers];
  localStorage.setItem("safar_users", JSON.stringify(state.users));
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function createId(prefix) { return `${prefix}-${Math.random().toString(36).slice(2, 8)}`; }
function getUserById(id) { return state.users.find(u => u.id === id); }
function getCurrentGroup() { return groups.find(g => g.id === state.currentGroupId) || null; }
function getJoinState(group) {
  const isAdmin = group.adminId === state.currentUserId;
  const isMember = group.members.includes(state.currentUserId) || isAdmin;
  const isPending = group.pendingRequests.includes(state.currentUserId);
  return { isAdmin, isMember, isPending };
}
function escapeHtml(v) {
  return String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
}
function ensureCurrentUserRecord() {
  const existing = getUserById(state.currentUserId);
  if (!existing) {
    state.users.push({ id: state.currentUserId, name: state.user.name, email: state.user.email, rating: 5, bio: state.user.bio || "New SAFAR traveler.", reviews: [] });
    localStorage.setItem("safar_users", JSON.stringify(state.users));
    return;
  }
  existing.name = state.user.name;
  existing.email = state.user.email;
  if (state.user.bio) existing.bio = state.user.bio;
  localStorage.setItem("safar_users", JSON.stringify(state.users));
}

function showToast(msg) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 220); }, 2800);
}

function navButton(page, label) {
  return `<button class="nav-btn ${state.appPage === page ? "active" : ""}" data-page="${page}">${label}</button>`;
}

// ─── AUTH TEMPLATE ────────────────────────────────────────────────────────────
function authTemplate() {
  const login = state.authMode === "login";
  return `
    <section class="auth-shell">
      <aside class="auth-visual">
        <div class="visual-copy">
          <h1>Explore the world with the right people.</h1>
          <p>SAFAR connects you with compatible travel companions, shared trips, and AI-powered itineraries tailored to your budget.</p>
        </div>
      </aside>
      <main class="auth-panel">
        <div class="auth-card">
          <span class="brand-chip">✈ SAFAR</span>
          <h2 class="auth-title">${login ? "Welcome back" : "Create your account"}</h2>
          <p class="auth-subtitle">${login ? "Sign in to your travel home." : "Join thousands of smart travelers."}</p>
          <form id="auth-form" class="form-stack">
            ${!login ? `<label>Name<input type="text" name="name" placeholder="Your full name" required /></label>` : ""}
            <label>Email<input type="email" name="email" placeholder="you@example.com" required /></label>
            <label>Password<input type="password" name="password" placeholder="••••••••" required /></label>
            ${!login ? `<label>Confirm Password<input type="password" name="confirmPassword" placeholder="••••••••" required /></label>` : ""}
            <button class="primary-btn" type="submit" style="width:100%">${login ? "Login" : "Sign up"}</button>
          </form>
          <div class="inline-switch">
            ${login ? "New to SAFAR?" : "Already have an account?"}
            <button id="toggle-auth" type="button">${login ? "Create one" : "Login"}</button>
          </div>
        </div>
      </main>
    </section>`;
}

// ─── RECOMMENDATIONS TEMPLATE ─────────────────────────────────────────────────
function recommendationsTemplate() {
  const sel = new Set(state.selectedPreferences);
  const tags = recommendationPool.map(item => `<button type="button" class="toggle-tag ${sel.has(item) ? "selected" : ""}" data-preference="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("");
  return `
    <section class="auth-shell">
      <aside class="auth-visual">
        <div class="visual-copy"><h1>Pick your first travel preferences.</h1><p>This seeds your AI recommendation engine for smarter matches and group suggestions.</p></div>
      </aside>
      <main class="auth-panel">
        <div class="auth-card">
          <span class="brand-chip">Step 1 of 2</span>
          <h2 class="auth-title">Travel Preferences</h2>
          <p class="auth-subtitle">Select at least one style you love.</p>
          <form id="recommendations-form" class="form-stack">
            <div><label>Choose your preferences</label><div class="tags-row">${tags}</div></div>
            <button class="primary-btn" type="submit" style="width:100%">Continue →</button>
          </form>
        </div>
      </main>
    </section>`;
}

// ─── ONBOARDING TEMPLATE ──────────────────────────────────────────────────────
function onboardingTemplate() {
  const sel = new Set(state.selectedInterests);
  const tags = interestPool.map(item => `<button type="button" class="toggle-tag ${sel.has(item) ? "selected" : ""}" data-interest="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("");
  return `
    <section class="auth-shell">
      <aside class="auth-visual">
        <div class="visual-copy"><h1>Build your traveler profile.</h1><p>Your profile powers our AI to suggest compatible companions, pool trips, and budget itineraries.</p></div>
      </aside>
      <main class="auth-panel">
        <div class="auth-card">
          <span class="brand-chip">Step 2 of 2</span>
          <h2 class="auth-title">Onboarding</h2>
          <p class="auth-subtitle">Help us know you better.</p>
          <form id="onboarding-form" class="form-stack">
            <div class="two-col" style="display:grid;grid-template-columns:1fr 1fr;gap:0.7rem">
              <label>Age<input type="number" name="age" min="18" max="100" required value="${escapeHtml(state.user.age)}" /></label>
              <label>Budget (₹/trip)<input type="number" name="budget" min="500" placeholder="e.g. 5000" value="${escapeHtml(state.user.budget)}" /></label>
            </div>
            <label>Location<input type="text" name="location" placeholder="City, Country" required value="${escapeHtml(state.user.location)}" /></label>
            <label>Travel Style
              <select name="travelStyle" required>
                ${["Backpacker","Luxury","Adventure","Relaxing"].map(s => `<option ${state.user.travelStyle===s?"selected":""}>${s}</option>`).join("")}
              </select>
            </label>
            <div><label>Interests / Hobbies</label><div class="tags-row">${tags}</div></div>
            <label>Short Bio<textarea name="bio" placeholder="Share your vibe, favorite destinations...">${escapeHtml(state.user.bio)}</textarea></label>
            <button class="primary-btn" type="submit" style="width:100%">Save Profile & Enter SAFAR →</button>
          </form>
        </div>
      </main>
    </section>`;
}

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
function dashboardPageTemplate() {
  const upcomingTrip = poolTrips.find(t => t.filled < t.seats);
  return `
    <section class="page">
      <header class="welcome">
        <div><h2>Hello, ${escapeHtml(state.user.name)} ✈</h2><small>Your AI travel companion is ready.</small></div>
        <span class="pill">Style: ${escapeHtml(state.user.travelStyle || "Not set")}</span>
      </header>

      <div class="dashboard-grid">
        <article class="card">
          <h3>Daily Journal</h3>
          <p>How are you feeling about your next trip?</p>
          <form id="journal-form" class="form-stack" style="margin-top:0.7rem">
            <label>Today's reflection<textarea name="journal" placeholder="I feel excited about exploring mountain trails this week..." required></textarea></label>
            <button class="primary-btn" type="submit">Save Entry</button>
          </form>
        </article>

        <article class="card">
          <h3>Mood Trends</h3>
          <p>Weekly snapshot from your entries.</p>
          <div class="chart-wrap">
            <svg id="mood-svg" viewBox="0 0 320 190" role="img" aria-label="Mood trend chart"></svg>
            <div class="axis-labels"><span>Last 7 days</span><span>Scale 1–5</span></div>
          </div>
        </article>
      </div>

      ${upcomingTrip ? `
      <div style="margin-top:1rem">
        <div class="card" style="border-color:#88bfd8;background:linear-gradient(135deg,#f0f9ff,#f0fff8)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;flex-wrap:wrap">
            <div>
              <span class="ai-badge">🤖 AI Pick for You</span>
              <h3 style="margin-top:0.4rem">${escapeHtml(upcomingTrip.from)} → ${escapeHtml(upcomingTrip.to)}</h3>
              <p style="margin-top:0.2rem">${escapeHtml(upcomingTrip.description)}</p>
              <div class="tags-row" style="margin-top:0.5rem">${upcomingTrip.tags.map(t=>`<span class="interest">${escapeHtml(t)}</span>`).join("")}</div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <span class="pill gold">₹${upcomingTrip.perSeat}/seat</span><br>
              <small style="color:var(--ink-soft)">${upcomingTrip.seats - upcomingTrip.filled} seats left</small>
            </div>
          </div>
          <div style="margin-top:0.8rem;display:flex;gap:0.5rem">
            <button class="primary-btn" onclick="goToPage('trips')" style="padding:0.6rem 1rem;font-size:0.84rem">View Pool Trips</button>
            <button class="secondary-btn" onclick="goToPage('itinerary')" style="padding:0.6rem 1rem;font-size:0.84rem">Plan AI Itinerary</button>
          </div>
        </div>
      </div>` : ""}
    </section>`;
}

// ─── MATCHES PAGE ─────────────────────────────────────────────────────────────
function matchesPageTemplate() {
  const cards = matches.map(m => {
    const initials = m.name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
    const interests = m.interests.map(i => `<span class="interest">${escapeHtml(i)}</span>`).join("");
    return `
      <article class="match-card">
        <div class="avatar" aria-hidden="true">${initials}</div>
        <h3>${escapeHtml(m.name)}</h3>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap">
          <span class="pill">${m.compatibility}% Match</span>
          <span class="pill green">${escapeHtml(m.travelStyle)}</span>
        </div>
        <small style="color:var(--ink-soft)">📍 ${escapeHtml(m.location)}</small>
        <div class="interests">${interests}</div>
        <button class="secondary-btn connect-btn" data-name="${escapeHtml(m.name)}" style="width:100%">Connect</button>
      </article>`;
  }).join("");

  return `
    <section class="page">
      <header class="welcome">
        <div><h2>Your Travel Matches</h2><small>AI-recommended buddies based on your profile and travel style.</small></div>
        <span class="ai-badge">🤖 Powered by SAFAR AI</span>
      </header>
      <div class="matches-grid">${cards}</div>
    </section>`;
}

// ─── GROUPS PAGE ──────────────────────────────────────────────────────────────
function groupsPageTemplate() {
  const currentGroup = getCurrentGroup();
  const cards = groups.map(group => {
    const focusTags = group.focus.map(t => `<span class="interest">${escapeHtml(t)}</span>`).join("");
    const admin = getUserById(group.adminId);
    const js = getJoinState(group);
    const isSelected = state.currentGroupId === group.id;

    let actionButton = js.isAdmin
      ? `<span class="pill">You are Admin</span>`
      : js.isMember
        ? `<span class="pill green">Member</span>`
        : js.isPending
          ? `<button class="danger-btn cancel-request-btn" data-group-id="${group.id}" style="padding:0.42rem 0.62rem;font-size:0.78rem">Pending</button>`
          : `<button class="primary-btn request-join-btn" data-group-id="${group.id}" style="padding:0.42rem 0.62rem;font-size:0.78rem">Join</button>`;

    return `
      <article class="group-card ${isSelected ? "active" : ""}">
        <h3>${escapeHtml(group.name)}</h3>
        <p>${group.members.length} members • Admin: ${escapeHtml(admin ? admin.name : "Unknown")}</p>
        <div class="interests">${focusTags}</div>
        <div class="group-meta">
          <span class="pill">⭐ ${(admin?.rating || 0).toFixed(1)}</span>
          <button class="secondary-btn open-group-btn" data-group-id="${group.id}" style="padding:0.42rem 0.62rem;font-size:0.78rem">Open</button>
          ${actionButton}
        </div>
      </article>`;
  }).join("");

  const groupPanel = !currentGroup
    ? `<aside class="admin-profile-card"><h3>Group Details</h3><p>Select a group to view members and chat.</p></aside>`
    : (() => {
        const admin = getUserById(currentGroup.adminId);
        const js = getJoinState(currentGroup);
        const pendingUsers = currentGroup.pendingRequests.map(id => getUserById(id)).filter(Boolean);
        const members = currentGroup.members.map(id => getUserById(id)).filter(Boolean)
          .map(u => `<span class="interest">${escapeHtml(u.name)}</span>`).join("");
        const messages = currentGroup.messages.map(msg => {
          const sender = getUserById(msg.userId);
          return `<article class="chat-message ${msg.userId === state.currentUserId ? "mine" : ""}">
            <strong>${escapeHtml(sender ? sender.name : "User")}</strong>
            <p>${escapeHtml(msg.text)}</p>
            <small>${escapeHtml(msg.time)}</small>
          </article>`;
        }).join("");

        const pendingMarkup = js.isAdmin && pendingUsers.length ? `
          <h4>Join Requests</h4>
          <div class="review-list">${pendingUsers.map(u => `
            <div class="pending-item">
              <span>${escapeHtml(u.name)}</span>
              <div class="pending-actions">
                <button class="secondary-btn approve-request-btn" data-group-id="${currentGroup.id}" data-user-id="${u.id}">Approve</button>
                <button class="danger-btn reject-request-btn" data-group-id="${currentGroup.id}" data-user-id="${u.id}" style="padding:0.42rem 0.62rem;font-size:0.78rem">Reject</button>
              </div>
            </div>`).join("")}</div>` : "";

        const chatMarkup = js.isMember ? `
          <div class="chat-shell">
            <h4>Group Chat</h4>
            <div class="chat-list">${messages || "<p style='color:var(--ink-soft);font-size:0.85rem;padding:0.5rem'>No messages yet.</p>"}</div>
            <form class="chat-form" data-group-id="${currentGroup.id}">
              <input type="text" name="message" maxlength="180" placeholder="Type a message…" required />
              <button class="primary-btn" type="submit">Send</button>
            </form>
          </div>` : js.isPending
            ? `<p style="color:var(--ink-soft);font-size:0.85rem">Waiting for admin approval…</p>`
            : `<p style="color:var(--ink-soft);font-size:0.85rem">Join this group to access chat.</p>`;

        return `
          <aside class="admin-profile-card">
            <h3>${escapeHtml(currentGroup.name)}</h3>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap">
              <span class="pill">Admin: ${escapeHtml(admin ? admin.name : "?")}</span>
              <span class="pill gold">⭐ ${(admin?.rating || 0).toFixed(1)}</span>
            </div>
            <p>${escapeHtml(admin ? admin.bio : "")}</p>
            <h4>Members</h4>
            <div class="interests">${members || "<span class='interest'>No members</span>"}</div>
            ${pendingMarkup}
            ${chatMarkup}
          </aside>`;
      })();

  const createGroupPanel = `
    <aside class="admin-profile-card">
      <h3>Create Group</h3>
      <p>Start a new travel circle and become its admin.</p>
      <form id="create-group-form" class="form-stack">
        <label>Group Name<input type="text" name="groupName" placeholder="e.g. Desert Nomads" required /></label>
        <label>Focus Tags<input type="text" name="focus" placeholder="Desert Trips, Camping" required /></label>
        <button class="primary-btn" type="submit" style="width:100%">Create Group</button>
      </form>
    </aside>`;

  return `
    <section class="page">
      <header class="welcome"><div><h2>Travel Groups</h2><small>Join circles, chat, and plan together.</small></div></header>
      <div class="groups-layout">
        <div class="groups-grid">${cards}</div>
        <div class="groups-side-stack">${groupPanel}${createGroupPanel}</div>
      </div>
    </section>`;
}

// ─── POOL TRIPS PAGE ──────────────────────────────────────────────────────────
function tripsPageTemplate() {
  const filter = state.tripFilter;
  const filtered = filter === "all" ? poolTrips : poolTrips.filter(t => t.type === filter);

  const filterBtns = ["all", "adventure", "beach", "mountains", "culture", "nature"].map(f =>
    `<button class="filter-btn ${filter === f ? "active" : ""}" data-filter="${f}" style="text-transform:capitalize">${f}</button>`
  ).join("");

  const tripCards = filtered.map(trip => {
    const host = getUserById(trip.host);
    const seats = Array.from({length: trip.seats}, (_, i) =>
      `<div class="seat-dot ${i < trip.filled ? "filled" : ""}"></div>`
    ).join("");

    return `
      <article class="trip-card ${trip.seats - trip.filled <= 1 ? "featured" : ""}">
        <div class="trip-header">
          <div>
            <div class="trip-route">
              <span>${escapeHtml(trip.from)}</span>
              <span class="arrow">→</span>
              <span>${escapeHtml(trip.to)}</span>
            </div>
            <div class="trip-meta-row" style="margin-top:0.3rem">
              <span class="pill">📅 ${escapeHtml(trip.date)}</span>
              <span class="pill green">⏱ ${escapeHtml(trip.duration)}</span>
              ${trip.seats - trip.filled <= 1 ? `<span class="pill red">Almost Full!</span>` : ""}
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <span class="pill gold" style="font-size:0.9rem">₹${trip.perSeat}<small style="font-weight:400">/seat</small></span>
          </div>
        </div>
        <p style="font-size:0.87rem;color:var(--ink-soft)">${escapeHtml(trip.description)}</p>
        <div class="interests">${trip.tags.map(t => `<span class="interest">${escapeHtml(t)}</span>`).join("")}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap">
          <div>
            <small style="color:var(--ink-soft);font-size:0.78rem">Seats</small>
            <div class="trip-seats">${seats}</div>
            <small style="color:var(--ink-soft);font-size:0.78rem">${trip.filled}/${trip.seats} filled</small>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem">
            <div class="avatar" style="width:30px;height:30px;font-size:0.7rem">${(host?.name||"?").split(" ").map(p=>p[0]).join("").slice(0,2)}</div>
            <small style="color:var(--ink-soft)">${escapeHtml(host?.name||"Unknown")}</small>
          </div>
        </div>
        <div class="trip-actions">
          <button class="primary-btn join-trip-btn" data-trip-id="${trip.id}" style="flex:1">Request to Join</button>
          <button class="secondary-btn" onclick="goToPage('itinerary')" style="flex:1">Plan Itinerary</button>
        </div>
      </article>`;
  }).join("");

  return `
    <section class="page">
      <header class="welcome">
        <div><h2>Pool Trips</h2><small>Share rides, share costs, share memories — cab-pooling for travel adventures.</small></div>
        <span class="ai-badge">🤖 AI-matched to your style</span>
      </header>

      <div class="trips-layout">
        <div>
          <div class="filter-row">${filterBtns}</div>
          <div class="trips-list">${tripCards || "<p style='color:var(--ink-soft)'>No trips found for this filter.</p>"}</div>
        </div>

        <aside>
          <div class="create-trip-card">
            <h3>🚌 Post Your Trip</h3>
            <p style="color:var(--ink-soft);font-size:0.87rem;margin-top:0.3rem">Planning a journey? Find travel buddies to split costs.</p>
            <form id="create-trip-form" class="form-stack" style="margin-top:0.8rem">
              <div class="two-col">
                <label>From<input type="text" name="from" placeholder="Dehradun" required /></label>
                <label>To<input type="text" name="to" placeholder="Rishikesh" required /></label>
              </div>
              <div class="two-col">
                <label>Date<input type="date" name="date" required /></label>
                <label>Total Seats<input type="number" name="seats" min="2" max="10" placeholder="4" required /></label>
              </div>
              <div class="two-col">
                <label>Total Budget (₹)<input type="number" name="budget" placeholder="2000" required /></label>
                <label>Type
                  <select name="type">
                    ${["adventure","beach","mountains","culture","nature"].map(t=>`<option value="${t}" style="text-transform:capitalize">${t.charAt(0).toUpperCase()+t.slice(1)}</option>`).join("")}
                  </select>
                </label>
              </div>
              <label>Description<textarea name="description" placeholder="Share what this trip is about…" style="min-height:60px"></textarea></label>
              <button class="primary-btn" type="submit" style="width:100%">Post Trip</button>
            </form>
          </div>
        </aside>
      </div>
    </section>`;
}

// ─── AI ITINERARY PAGE ────────────────────────────────────────────────────────
function itineraryPageTemplate() {
  const outputHtml = state.itineraryLoading
    ? `<div class="ai-loading"><div class="spinner"></div><p class="pulsing">SAFAR AI is planning your trip…</p></div>`
    : state.itinerary
      ? renderItinerary(state.itinerary)
      : `<div class="itinerary-output empty"><div class="empty-icon">🗺️</div><h3>Your AI Itinerary Will Appear Here</h3><p style="margin-top:0.4rem;max-width:300px">Fill in the form and let SAFAR AI build a day-by-day plan with budget breakdown.</p></div>`;

  return `
    <section class="page">
      <header class="welcome">
        <div><h2>AI Itinerary Planner</h2><small>Agentic AI builds your personalized trip plan with real budget estimates.</small></div>
        <span class="ai-badge">🤖 Agentic AI</span>
      </header>

      <div class="ai-layout">
        <div class="ai-form-card">
          <h3>Plan My Trip</h3>
          <form id="itinerary-form" class="form-stack">
            <label>Destination<input type="text" name="destination" placeholder="e.g. Manali, Himachal Pradesh" required /></label>
            <div class="two-col">
              <label>From City<input type="text" name="fromCity" placeholder="e.g. Delhi" required /></label>
              <label>Duration<input type="text" name="duration" placeholder="e.g. 5 days" required /></label>
            </div>
            <div class="two-col">
              <label>Budget (₹)<input type="number" name="budget" placeholder="${state.user.budget || "10000"}" value="${state.user.budget||""}" required /></label>
              <label>Travelers<input type="number" name="travelers" placeholder="2" min="1" max="20" value="2" required /></label>
            </div>
            <label>Travel Style
              <select name="style">
                ${["Budget Backpacker","Mid-range Comfort","Luxury","Adventure","Cultural Immersion","Wellness & Nature"].map(s=>`<option ${state.user.travelStyle && s.toLowerCase().includes(state.user.travelStyle.toLowerCase()) ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </label>
            <label>Interests (optional)<input type="text" name="interests" placeholder="e.g. Trekking, Local Food, Photography" value="${escapeHtml(state.user.interests.join(", "))}" /></label>
            <label>Special Requests<textarea name="special" placeholder="Vegetarian food, avoid crowded places…" style="min-height:50px"></textarea></label>
            <button class="primary-btn" type="submit" style="width:100%" id="plan-btn">✨ Generate Itinerary</button>
          </form>
        </div>

        <div class="itinerary-output ${!state.itinerary && !state.itineraryLoading ? "empty" : ""}">
          ${outputHtml}
        </div>
      </div>
    </section>`;
}

function renderItinerary(data) {
  if (!data || !data.days || !Array.isArray(data.days)) {
    return `<div class="itinerary-output empty">
      <div class="empty-icon">⚠️</div>
      <h3>AI Planning Failed</h3>
      <p style="margin-top:0.4rem;max-width:300px">The underlying AI returned malformed or empty data. Check your backend console logs for Anthropic API errors.</p>
    </div>`;
  }
  
  const totalSpent = data.days.reduce((sum, d) => sum + d.activities.reduce((s, a) => s + (a.cost || 0), 0), 0);
  const pct = Math.min(100, Math.round((totalSpent / data.totalBudget) * 100));

  const dayCards = data.days.map((day, i) => {
    const activities = (day.activities || []).map(a => `
      <div class="activity-item">
        <span class="activity-icon">${a.icon || "📌"}</span>
        <div>
          <div style="font-weight:600;font-size:0.88rem">${escapeHtml(a.name || "Activity")}</div>
          ${a.note ? `<div style="font-size:0.8rem;color:var(--ink-soft)">${escapeHtml(a.note)}</div>` : ""}
        </div>
        <span class="activity-cost">₹${a.cost || 0}</span>
      </div>`).join("");

    return `
      <div class="day-card">
        <h4>Day ${i + 1}: ${escapeHtml(day.title)}</h4>
        <div class="activity-list">${activities}</div>
        <div style="text-align:right;margin-top:0.3rem;font-size:0.8rem;font-weight:700;color:var(--primary-strong)">Day total: ₹${day.activities.reduce((s,a)=>s+(a.cost||0),0)}</div>
      </div>`;
  }).join("");

  return `
    <div class="itinerary-content">
      <div class="itinerary-header">
        <div>
          <span class="ai-badge" style="margin-bottom:0.5rem;display:inline-flex">🤖 Generated by SAFAR AI</span>
          <h2 class="itinerary-title">${escapeHtml(data.title)}</h2>
          <p style="color:var(--ink-soft);margin-top:0.2rem">${escapeHtml(data.summary)}</p>
        </div>
        <button class="secondary-btn regen-btn" id="regen-btn">↺ Regenerate</button>
      </div>

      <div class="budget-bar">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong style="font-size:0.9rem">Budget Usage</strong>
          <span class="pill ${pct > 90 ? "red" : pct > 70 ? "gold" : "green"}">${pct}% used</span>
        </div>
        <div class="budget-track"><div class="budget-fill" style="width:${pct}%"></div></div>
        <div class="budget-labels"><span>₹0</span><span>₹${totalSpent.toLocaleString()} spent</span><span>₹${data.totalBudget.toLocaleString()} budget</span></div>
      </div>

      <div class="cost-summary">
        <div class="cost-block"><div class="amount">₹${data.transport?.toLocaleString() || 0}</div><div class="label">Transport</div></div>
        <div class="cost-block"><div class="amount">₹${data.accommodation?.toLocaleString() || 0}</div><div class="label">Stay</div></div>
        <div class="cost-block"><div class="amount">₹${data.food?.toLocaleString() || 0}</div><div class="label">Food & Activities</div></div>
      </div>

      <div class="day-cards">${dayCards}</div>

      ${data.tips ? `<div class="share-tip">💡 <strong>AI Tip:</strong> ${escapeHtml(data.tips)}</div>` : ""}

      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.3rem">
        <button class="primary-btn" onclick="goToPage('trips')" style="padding:0.55rem 1rem;font-size:0.84rem">Find Travel Buddies</button>
        <button class="secondary-btn" onclick="goToPage('groups')" style="padding:0.55rem 1rem;font-size:0.84rem">Share with Group</button>
      </div>
    </div>`;
}

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────
function profilePageTemplate() {
  const interests = state.user.interests.length
    ? state.user.interests.map(t => `<span class="interest">${escapeHtml(t)}</span>`).join("")
    : `<span class="interest">No interests yet</span>`;

  return `
    <section class="page">
      <header class="welcome"><div><h2>My Profile</h2><small>Your travel identity that powers AI matching.</small></div></header>
      <div class="profile-summary">
        <article class="info-block"><span>Name</span>${escapeHtml(state.user.name||"-")}</article>
        <article class="info-block"><span>Email</span>${escapeHtml(state.user.email||"-")}</article>
        <article class="info-block"><span>Age</span>${escapeHtml(state.user.age||"-")}</article>
        <article class="info-block"><span>Location</span>${escapeHtml(state.user.location||"-")}</article>
        <article class="info-block"><span>Travel Style</span>${escapeHtml(state.user.travelStyle||"-")}</article>
        <article class="info-block"><span>Budget per Trip</span>${state.user.budget ? `₹${escapeHtml(state.user.budget)}` : "-"}</article>
      </div>
      <div class="card" style="margin-top:0.9rem"><h3>Travel Preferences</h3>
        <div class="interests" style="margin-top:0.6rem">${state.user.preferences.length ? state.user.preferences.map(t=>`<span class="interest">${escapeHtml(t)}</span>`).join("") : `<span class="interest">None set</span>`}</div>
      </div>
      <div class="card" style="margin-top:0.9rem"><h3>Interests & Hobbies</h3>
        <div class="interests" style="margin-top:0.6rem">${interests}</div>
      </div>
      ${state.user.bio ? `<div class="card" style="margin-top:0.9rem"><h3>Bio</h3><p style="margin-top:0.4rem;color:var(--ink-soft)">${escapeHtml(state.user.bio)}</p></div>` : ""}
    </section>`;
}

// ─── APP SHELL ────────────────────────────────────────────────────────────────
function appTemplate() {
  let pageMarkup = dashboardPageTemplate();
  if (state.appPage === "matches") pageMarkup = matchesPageTemplate();
  if (state.appPage === "groups") pageMarkup = groupsPageTemplate();
  if (state.appPage === "trips") pageMarkup = tripsPageTemplate();
  if (state.appPage === "itinerary") pageMarkup = itineraryPageTemplate();
  if (state.appPage === "profile") pageMarkup = profilePageTemplate();

  return `
    <section class="app-shell">
      <aside class="sidebar">
        <div class="logo"><span>✈ SAFAR</span></div>
        <nav class="nav-list" aria-label="Main">
          ${navButton("dashboard","Dashboard")}
          ${navButton("matches","Matches")}
          ${navButton("groups","Groups")}
          ${navButton("trips","Pool Trips")}
          ${navButton("itinerary","AI Planner")}
          ${navButton("profile","Profile")}
          ${navButton("logout","Logout")}
        </nav>
      </aside>
      <main class="main">${pageMarkup}</main>
    </section>`;
}

// ─── AI ITINERARY ENGINE ──────────────────────────────────────────────────────
async function generateItinerary(params) {
  state.itineraryLoading = true;
  state.itinerary = null;
  render();

  try {
    const response = await fetch("http://localhost:8000/api/plan-itinerary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: params.destination,
        days: parseInt(params.duration) || 3,
        budget: parseFloat(params.budget) || 1000.0,
        interests: params.interests ? params.interests.split(",").map(i => i.trim()) : []
      })
    });

    if (!response.ok) throw new Error(`Backend API error: ${response.status}`);
    
    const data = await response.json();
    if (data.itinerary && !data.itinerary.error) {
      state.itinerary = data.itinerary;
    } else {
      throw new Error(data.itinerary?.error || "Invalid ReAct output");
    }
  } catch (err) {
    console.error("AI Itinerary error:", err);
    // Fallback itinerary if API fails
    state.itinerary = {
      title: `${params.duration} in ${params.destination}`,
      summary: `A curated ${params.style.toLowerCase()} journey through ${params.destination}.`,
      totalBudget: parseInt(params.budget),
      transport: Math.round(parseInt(params.budget) * 0.3),
      accommodation: Math.round(parseInt(params.budget) * 0.35),
      food: Math.round(parseInt(params.budget) * 0.35),
      tips: "Book accommodation 2 weeks in advance for better rates. Use local transport apps for cheaper rides.",
      days: [
        {
          title: "Arrival & Exploration",
          activities: [
            { name: `Travel from ${params.fromCity}`, icon: "🚌", note: "Book in advance for discounts", cost: Math.round(parseInt(params.budget) * 0.15) },
            { name: "Check in & freshen up", icon: "🏨", note: "Rest before exploring", cost: Math.round(parseInt(params.budget) * 0.12) },
            { name: "Local market walk", icon: "🛒", note: "Great for street food and souvenirs", cost: 300 },
            { name: "Welcome dinner", icon: "🍽️", note: "Try the local specialty", cost: 400 }
          ]
        },
        {
          title: "Main Attractions",
          activities: [
            { name: "Top attraction visit", icon: "🏛️", note: "Go early to avoid crowds", cost: 200 },
            { name: "Guided local experience", icon: "🧭", note: "Hire a local guide for deeper insight", cost: 500 },
            { name: "Photography walk", icon: "📸", note: "Golden hour is magical", cost: 0 },
            { name: "Local cuisine lunch", icon: "🍛", note: "Eat where locals eat", cost: 250 }
          ]
        }
      ]
    };
    showToast("Using offline itinerary (API unavailable)");
  }

  state.itineraryLoading = false;
  render();
}

// ─── MOOD CHART ───────────────────────────────────────────────────────────────
function renderMoodChart() {
  const svg = document.getElementById("mood-svg");
  if (!svg) return;
  const pts = state.moodData, w = 320, h = 190, p = 24;
  const yFor = m => h - p - ((m - 1) / 4) * (h - p * 2);
  const stepX = (w - p * 2) / (pts.length - 1);
  const polyPts = pts.map((m, i) => `${p + i * stepX},${yFor(m)}`).join(" ");
  const grid = [1,2,3,4,5].map(l => `<line x1="${p}" y1="${yFor(l)}" x2="${w-p}" y2="${yFor(l)}" stroke="#dceef6" stroke-width="1" />`).join("");
  const dots = pts.map((m, i) => `<circle cx="${p+i*stepX}" cy="${yFor(m)}" r="4.5" fill="#2f8fb4" />`).join("");
  svg.innerHTML = `${grid}<polyline points="${polyPts}" fill="none" stroke="#2f8fb4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />${dots}`;
}

// ─── GLOBAL NAV HELPER ────────────────────────────────────────────────────────
window.goToPage = function(page) {
  state.appPage = page;
  render();
};

// ─── BIND EVENTS ─────────────────────────────────────────────────────────────
function bindAuthEvents() {
  const toggle = document.getElementById("toggle-auth");
  if (toggle) toggle.addEventListener("click", () => { state.authMode = state.authMode === "login" ? "signup" : "login"; render(); });

  const form = document.getElementById("auth-form");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form);
    state.user.email = String(fd.get("email") || "");

    if (state.authMode === "signup") {
      const known = state.users.find(u => u.email.toLowerCase() === state.user.email.toLowerCase());
      if (known) {
        showToast("Error: Account already exists. Please login.");
        return;
      }
      state.currentUserId = createId("user");
      state.user.name = String(fd.get("name") || "Traveler").trim() || "Traveler";
      state.user.id = state.currentUserId;
      state.currentView = "recommendations";
      ensureCurrentUserRecord();
    } else {
      const known = state.users.find(u => u.email.toLowerCase() === state.user.email.toLowerCase());
      if (known) { 
        state.currentUserId = known.id; state.user.id = known.id; state.user.name = known.name; state.user.bio = known.bio || state.user.bio; 
        ensureCurrentUserRecord(); 
      } else { 
        showToast("Error: Account not found. Please sign up."); 
        return; 
      }
      state.currentView = "app"; state.appPage = "dashboard";
      showToast("Welcome back! 👋");
    }
    render();
  });
}

function bindRecommendationsEvents() {
  app.querySelectorAll("[data-preference]").forEach(btn => {
    btn.addEventListener("click", () => {
      const v = btn.dataset.preference;
      state.selectedPreferences = state.selectedPreferences.includes(v)
        ? state.selectedPreferences.filter(x => x !== v)
        : [...state.selectedPreferences, v];
      render();
    });
  });

  const form = document.getElementById("recommendations-form");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!state.selectedPreferences.length) { showToast("Pick at least one preference"); return; }
    state.user.preferences = [...state.selectedPreferences];
    state.currentView = "onboarding";
    render();
  });
}

function bindOnboardingEvents() {
  app.querySelectorAll("[data-interest]").forEach(btn => {
    btn.addEventListener("click", () => {
      const v = btn.dataset.interest;
      state.selectedInterests = state.selectedInterests.includes(v)
        ? state.selectedInterests.filter(x => x !== v)
        : [...state.selectedInterests, v];
      render();
    });
  });

  const form = document.getElementById("onboarding-form");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form);
    state.user = { ...state.user, age: String(fd.get("age")||""), budget: String(fd.get("budget")||""), location: String(fd.get("location")||""), travelStyle: String(fd.get("travelStyle")||"Adventure"), bio: String(fd.get("bio")||""), interests: [...state.selectedInterests], id: state.currentUserId };
    ensureCurrentUserRecord();
    state.currentView = "app"; state.appPage = "dashboard";
    showToast("Profile saved! Welcome to SAFAR ✈");
    render();
  });
}

function bindAppEvents() {
  // Nav
  app.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const page = btn.dataset.page;
      if (!page) return;
      if (page === "logout") { 
        state.currentView = "auth"; state.authMode = "login"; state.appPage = "dashboard"; state.currentGroupId = groups[0]?.id || null; 
        state.user = { id: "", name: "Traveler", email: "", age: "", location: "", budget: "", travelStyle: "Adventure", preferences: [], interests: [], bio: "" };
        state.selectedPreferences = []; state.selectedInterests = []; state.itinerary = null; state.itineraryLoading = false;
        showToast("Logged out"); render(); return; 
      }
      state.appPage = page; render();
    });
  });

  // Journal
  const journalForm = document.getElementById("journal-form");
  if (journalForm) journalForm.addEventListener("submit", e => {
    e.preventDefault();
    state.moodData = [...state.moodData.slice(1), 2 + Math.floor(Math.random() * 4)];
    showToast("Journal entry saved 📝");
    render();
  });

  // Connect buttons
  app.querySelectorAll(".connect-btn").forEach(btn => {
    btn.addEventListener("click", () => showToast(`Connection request sent to ${btn.dataset.name}`));
  });

  // Groups
  app.querySelectorAll(".open-group-btn").forEach(btn => {
    btn.addEventListener("click", () => { state.currentGroupId = btn.dataset.groupId; render(); });
  });
  app.querySelectorAll(".request-join-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const group = groups.find(g => g.id === btn.dataset.groupId);
      if (!group) return;
      const js = getJoinState(group);
      if (js.isMember || js.isPending) return;
      group.pendingRequests.push(state.currentUserId);
      state.currentGroupId = btn.dataset.groupId;
      showToast("Join request sent to admin");
      render();
    });
  });
  app.querySelectorAll(".cancel-request-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const group = groups.find(g => g.id === btn.dataset.groupId);
      if (!group) return;
      group.pendingRequests = group.pendingRequests.filter(id => id !== state.currentUserId);
      showToast("Request cancelled");
      render();
    });
  });
  app.querySelectorAll(".approve-request-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const group = groups.find(g => g.id === btn.dataset.groupId);
      if (!group || group.adminId !== state.currentUserId) return;
      group.pendingRequests = group.pendingRequests.filter(id => id !== btn.dataset.userId);
      if (!group.members.includes(btn.dataset.userId)) group.members.push(btn.dataset.userId);
      showToast("Member approved ✓");
      render();
    });
  });
  app.querySelectorAll(".reject-request-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const group = groups.find(g => g.id === btn.dataset.groupId);
      if (!group || group.adminId !== state.currentUserId) return;
      group.pendingRequests = group.pendingRequests.filter(id => id !== btn.dataset.userId);
      showToast("Request rejected");
      render();
    });
  });

  // Chat
  app.querySelectorAll(".chat-form").forEach(form => {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const group = groups.find(g => g.id === form.dataset.groupId);
      if (!group || !getJoinState(group).isMember) { showToast("Members only"); return; }
      const msg = String(new FormData(form).get("message") || "").trim();
      if (!msg) return;
      group.messages.push({ userId: state.currentUserId, text: msg, time: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) });
      render();
    });
  });

  // Create group
  const createGroupForm = document.getElementById("create-group-form");
  if (createGroupForm) createGroupForm.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(createGroupForm);
    const groupName = String(fd.get("groupName")||"").trim();
    const focus = String(fd.get("focus")||"").split(",").map(x=>x.trim()).filter(Boolean).slice(0,5);
    if (!groupName || !focus.length) { showToast("Enter group name and at least one focus tag"); return; }
    ensureCurrentUserRecord();
    const newGroup = { id: createId("grp"), name: groupName, focus, adminId: state.currentUserId, members: [state.currentUserId], pendingRequests: [], messages: [{ userId: state.currentUserId, text: `Welcome to ${groupName}!`, time: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) }] };
    groups.unshift(newGroup);
    state.currentGroupId = newGroup.id;
    showToast("Group created! You are the admin.");
    render();
  });

  // Pool trips - filter
  app.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => { state.tripFilter = btn.dataset.filter; render(); });
  });

  // Pool trips - join
  app.querySelectorAll(".join-trip-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const trip = poolTrips.find(t => t.id === btn.dataset.tripId);
      if (!trip) return;
      if (trip.filled >= trip.seats) { showToast("This trip is full"); return; }
      trip.filled++;
      showToast(`Join request sent! ₹${trip.perSeat} per seat 🎒`);
      render();
    });
  });

  // Create trip
  const createTripForm = document.getElementById("create-trip-form");
  if (createTripForm) createTripForm.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(createTripForm);
    const budget = parseInt(String(fd.get("budget")||"0"));
    const seats = parseInt(String(fd.get("seats")||"2"));
    const newTrip = {
      id: createId("trip"),
      from: String(fd.get("from")||"").trim(),
      to: String(fd.get("to")||"").trim(),
      date: String(fd.get("date")||""),
      seats, filled: 1,
      type: String(fd.get("type")||"adventure"),
      budget, perSeat: Math.round(budget / seats),
      duration: "TBD",
      description: String(fd.get("description")||"").trim() || "Join me on this adventure!",
      host: state.currentUserId,
      tags: [String(fd.get("type")||"adventure").charAt(0).toUpperCase() + String(fd.get("type")||"adventure").slice(1)]
    };
    poolTrips.unshift(newTrip);
    showToast("Trip posted! Finding you co-travelers… 🚌");
    render();
  });

  // AI Itinerary form
  const itineraryForm = document.getElementById("itinerary-form");
  if (itineraryForm) itineraryForm.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(itineraryForm);
    generateItinerary({
      destination: String(fd.get("destination")||""),
      fromCity: String(fd.get("fromCity")||""),
      duration: String(fd.get("duration")||"3 days"),
      budget: String(fd.get("budget")||"10000"),
      travelers: String(fd.get("travelers")||"2"),
      style: String(fd.get("style")||"Mid-range Comfort"),
      interests: String(fd.get("interests")||""),
      special: String(fd.get("special")||"")
    });
  });

  // Regenerate itinerary
  const regenBtn = document.getElementById("regen-btn");
  if (regenBtn) regenBtn.addEventListener("click", () => { state.itinerary = null; render(); showToast("Fill the form and regenerate ↺"); });

  renderMoodChart();
}

// ─── RENDER ───────────────────────────────────────────────────────────────────
function render() {
  if (state.currentView === "auth") { app.innerHTML = authTemplate(); bindAuthEvents(); return; }
  if (state.currentView === "recommendations") { app.innerHTML = recommendationsTemplate(); bindRecommendationsEvents(); return; }
  if (state.currentView === "onboarding") { app.innerHTML = onboardingTemplate(); bindOnboardingEvents(); return; }
  app.innerHTML = appTemplate();
  bindAppEvents();
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
state.users = [...seedUsers, { id: state.currentUserId, name: state.user.name, email: state.user.email, rating: 5, bio: "New SAFAR traveler.", reviews: [] }];
state.currentGroupId = groups[0].id;
render();