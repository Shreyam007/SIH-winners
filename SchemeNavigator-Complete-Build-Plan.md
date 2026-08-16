# Scheme Navigator — Complete Build Plan (Frontend + Backend, Fully Wired)
### SIH 2026 | Smart Automation Theme | Team: SchemeNavigator

This is the single source of truth for building the entire prototype — UI, agents, database, auth, voice, real-time updates, deployment. Every phase includes a ready-to-paste Antigravity prompt and a verification checklist. Phases are tagged so you know what to protect under time pressure:

- 🔴 **MUST-HAVE** — the demo doesn't work without this
- 🟡 **STRETCH** — adds polish/credibility but the core flow survives without it if you run out of time

---

## GLOBAL STANDING RULES
### Paste this once at the top of your Antigravity session before Phase 0

```
=== STACK ===
Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
Backend: FastAPI (Python 3.11+), LangGraph, Gemini 2.0 Flash (google-generativeai SDK)
Database: MongoDB Atlas (+ Atlas Vector Search for RAG), Redis (Upstash) for caching
Auth: Firebase Phone Auth (OTP)
Real-time: Server-Sent Events (SSE)
Deployment: Vercel (frontend) + Railway (backend)

=== DESIGN TOKENS (locked, do not deviate) ===
--color-primary: #0F172A
--color-secondary: #334155
--color-accent: #0369A1
--color-background: #F8FAFC
--color-foreground: #020617
--color-card: #FFFFFF
--color-muted: #E8ECF1
--color-muted-foreground: #475569
--color-border: #E2E8F0
--color-destructive: #DC2626
Status colors: Approved/Eligible = green (#16A34A, bg-light #DCFCE7) | Under Review/Check details = amber
(#D97706, bg-light #FEF3C7) | Submitted = blue (#0369A1, bg-light #DBEAFE)
FONT: Atkinson Hyperlegible (next/font/google), fallback system-ui
COMPONENTS: shadcn/ui primitives only — do not hand-roll what shadcn already provides
ICONS: lucide-react only — never emojis

=== ACCESSIBILITY (non-negotiable) ===
- Min 44x44px touch targets on every interactive element
- Visible focus ring (3-4px) on all clickable/focusable elements
- Text contrast 4.5:1 minimum
- Respect prefers-reduced-motion everywhere (progress bars, mic pulse, status highlight animations)
- Status badges always icon + color + text together — never color alone
- Responsive breakpoints: 375px / 768px / 1024px / 1440px, mobile-first

=== BACKEND RULES ===
- ENV VARS only, never hardcoded: GEMINI_API_KEY, MONGODB_URI, REDIS_URL, FIREBASE_SERVICE_ACCOUNT_JSON
- All LangGraph agent state is a typed TypedDict — no loose dicts between nodes
- All Gemini-generated user-facing text takes a language param (en/hi/mr) — never assume English
- PII RULE: raw documents/Aadhaar numbers never sent to Gemini — extract structured fields first,
  Gemini only sees minimal structured fields needed for matching
- Every agent node wrapped in try/except with a graceful fallback — never crash the graph mid-conversation
- Cache repeated scheme-matching queries in Redis (key: hash of profile fields, TTL 1hr) to avoid
  redundant Gemini calls and RPM limit issues during demo
- NO browser storage (localStorage/sessionStorage) anywhere — use React context / server state only
```

---

# PART A — FRONTEND (Phases 0–5)

## Phase 0 — Project Scaffold 🔴
**Goal:** Next.js project with design tokens wired globally.

**Antigravity prompt:**
```
Create a new Next.js 14 app (App Router, TypeScript, Tailwind CSS, shadcn/ui installed).
Set up globals.css with the DESIGN TOKENS from the standing rules above as CSS variables under :root.
Import Atkinson Hyperlegible font via next/font/google, apply as default body font.
Set up a shared layout: top nav bar (Landmark icon + "Scheme Navigator" text + language toggle, non-functional
placeholder) and bottom tab bar with 4 tabs (Home, Schemes, Saved, Support — lucide-react icons: Home,
ClipboardList, Bookmark, HelpCircle). Bottom tab bar visible only on mobile widths, hidden/replaced by top
nav on desktop (≥1024px). No page content yet — shell, font, and tokens only.
```

**Verification:**
- [ ] Font renders as Atkinson Hyperlegible in devtools computed style
- [ ] CSS variables in `:root`, no hardcoded hex elsewhere
- [ ] Bottom tab bar hides at 1024px+, top nav visible throughout

---

## Phase 1 — Landing / Onboarding Screen 🔴
**Goal:** Language selection + entry point, matches Stitch Screen 2.

**Antigravity prompt:**
```
Build /landing matching this layout: large bold headline "Find government schemes you qualify for" +
subtext "A simplified way to discover public benefits." Below: 3 benefit cards stacked (icons:
SlidersHorizontal/"Personalized results", ShieldCheck/"Secure data", Send/"Direct applications"), white
card bg, --color-border border, rounded-xl. One large full-width CTA "Start in your language"
(--color-accent bg, white text), routes to /intake. Below CTA: "SELECT PREFERRED LANGUAGE" label + 3
selectable pills (English, Hindi हिन्दी, Marathi मराठी) using React context (no browser storage) so
selection carries to later screens in-session. Mobile-first, max-width 480px centered on desktop.
```

**Verification:**
- [ ] Language selection updates visual state and persists via context (not localStorage)
- [ ] CTA routes to /intake, all icons are lucide-react SVGs

---

## Phase 2 — Conversational Intake Screen 🔴
**Goal:** 5-step chat flow with progress bar + mic UI (mock data for now — real voice comes in Phase 9).

**Antigravity prompt:**
```
Build /intake as a step-based conversational flow using local state initially (will be wired to real
backend in Phase 8). Mock 5-question sequence:
  1. "What is your monthly household income?"
  2. "How many members are in your household?"
  3. "Are you or a family member currently a student?"
  4. "Do you own agricultural land?"
  5. "Which state do you live in?"
Layout: top progress bar "Step X of 5" + label + filled bar (--color-accent fill, animates on step change,
respects prefers-reduced-motion). Below: chat thread — previous answer as right-aligned muted bubble,
current question as white card (bold title + muted subtext). Bottom: fixed input bar with text Input +
send button, plus circular mic button (64px, --color-accent, Mic icon) — tapping toggles a "listening"
state with a pulse ring (disabled under reduced-motion, falls back to static AudioWaveform icon). Use
`dvh` units not `vh` for the fixed bottom bar so mobile keyboards don't cover it. After step 5, route to /results.
```

**Verification:**
- [ ] Progress bar reflects correct step, previous answer shows as a bubble above current question
- [ ] Input bar stays visible above mobile keyboard (dvh, not vh)
- [ ] After step 5, navigates to /results

---

## Phase 3 — Eligibility Results Screen 🔴
**Goal:** Filterable scheme list, matches Stitch Screen 3.

**Antigravity prompt:**
```
Build /results with header "You may be eligible for N schemes" + subtext "Based on your answers, we found
these government support options for you." Below: horizontally scrollable filter pill row ("All" + real
categories) — use `overflow-x-auto` with `scroll-snap-type: x mandatory` OR wrap to a second row on narrow
viewports — MUST NOT clip content off-screen at 375px width. Below: filtered scheme cards, each with name
(bold), 2-line description (muted), status badge (Eligible = green/CheckCircle, Check details =
amber/Info — icon+color+text always together), full-width "See how to apply" button (--color-accent,
ArrowRight icon) routing to /apply/[scheme-id-slug]. Start with hardcoded mock data (4 schemes matching
the established descriptions); this gets replaced with real API data in Phase 8.
```

**Verification:**
- [ ] Filter pills correctly filter cards, "All" shows everything
- [ ] Filter row does NOT clip off-screen at 375px (this was a known bug in the original Stitch mock — confirm fixed)
- [ ] Status badges always show icon + color + text

---

## Phase 4 — Dashboard / Application History Screen 🔴
**Goal:** Returning-user home screen, matches Stitch Screen 1.

**Antigravity prompt:**
```
Build the dashboard (route: /, shown when hasApplications flag is true — false shows Phase 1's /landing
content at the same route). Header "Welcome back, [Name]" + "Your Applications" section label + divider.
Below: stacked application cards — scheme name (bold, wraps to 2 lines), status pill top-right (Approved
= green/CheckCircle, Under Review = amber/CircleEllipsis, Submitted = blue/Send — icon+color+text
together), "Updated [date]" with History icon, muted text. Bottom-right floating action button (56px,
--color-accent, Plus icon, fixed above bottom tab bar) routes to /landing. Start with hardcoded mock
applications (3 entries matching established data); replaced with real data in Phase 10.
```

**Verification:**
- [ ] Toggling hasApplications flag switches dashboard vs landing correctly at same route
- [ ] Status pill colors match the 3-color system exactly
- [ ] FAB positioned correctly, doesn't overlap content on scroll

---

## Phase 5 — Frontend Cross-Screen QA Pass 🔴
**Goal:** Catch inconsistencies before wiring the backend.

**Checklist:**
- [ ] Same font/colors across all 4 screens — no drift
- [ ] Status badge color system consistent between dashboard and results
- [ ] Tab bar active state correct on all routes
- [ ] No layout breaks at 375px, especially the Phase 3 filter row
- [ ] All buttons show visible focus states on keyboard tab-through
- [ ] No console errors, no broken routes
- [ ] Full mock flow works end-to-end: landing → intake (5 steps) → results → dashboard reflects it

---

# PART B — BACKEND + REAL DATA (Phases 6–8 are the core; 9–11 are polish)

## Phase 6 — Backend Scaffold + Database Setup 🔴
**Goal:** FastAPI project running, MongoDB connected, scheme data seeded.

**Antigravity prompt:**
```
Create a FastAPI project:
  /app
    /agents  /routes  /models  /db  /core
  main.py
  requirements.txt

Connect MongoDB Atlas via motor (async driver). Create collections with Pydantic models:
  - schemes: {_id, name, description, category, eligibility_criteria (max_income, min_age, max_age,
    occupation_type, state, requires_land_ownership, is_student), documents_required (list),
    application_steps (list), embedding (vector field for Atlas Vector Search)}
  - users: {_id, phone_number, name, preferred_language, created_at}
  - applications: {_id, user_id, scheme_id, status (submitted/under_review/approved/rejected),
    documents (list of {name, uploaded, url}), created_at, updated_at}
  - conversations: {_id, user_id, session_id, messages (list), extracted_profile, current_step}

Seed schemes with 4 entries: National Health Protection Scheme, Farmer Income Support, Rural Employment
Guarantee, Pre-Matric Scholarship Scheme (descriptions from frontend mock data), with realistic
eligibility_criteria (e.g. Farmer Income Support: requires_land_ownership=true, occupation_type="farmer";
Pre-Matric Scholarship: is_student=true, max_income=200000).

Add GET /health returning {status: "ok", db_connected: bool}.
```

**Verification:**
- [ ] `/health` returns `db_connected: true`
- [ ] 4 schemes visible in Atlas with correct eligibility_criteria
- [ ] Pydantic validation rejects malformed inserts

---

## Phase 7 — LangGraph Agent Pipeline 🔴 (the real engine)
**Goal:** Profile Agent → Matching Agent → Application Agent, working end to end.

**Agent graph design:**
```python
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, END

class NavigatorState(TypedDict):
    session_id: str
    language: Literal["en", "hi", "mr"]
    messages: list[dict]
    current_question_index: int
    extracted_profile: dict           # {income, household_size, is_student, owns_land, state}
    matched_schemes: list[dict]
    active_scheme_id: str | None
    checklist_status: dict
    next_action: str

def profile_agent(state: NavigatorState) -> NavigatorState:
    """Extracts structured fields via Gemini from latest message. Asks next question from the fixed
    5-question sequence if fields missing. Sets next_action='matching' once complete."""
    ...

def matching_agent(state: NavigatorState) -> NavigatorState:
    """Hard eligibility rule filters applied as MongoDB query filters FIRST (income, occupation, land,
    student status, state), then Atlas Vector Search ranks passing schemes by relevance for ties.
    Do NOT rely on the LLM alone for eligibility math. Populates matched_schemes with
    {scheme, eligible: bool, reason}."""
    ...

def application_agent(state: NavigatorState) -> NavigatorState:
    """Fetches documents_required for active_scheme_id, generates plain-language explanation per
    document via Gemini in the user's language, initializes checklist_status."""
    ...

def route_after_profile(state: NavigatorState) -> str:
    return "matching_agent" if state["next_action"] == "matching" else END

graph = StateGraph(NavigatorState)
graph.add_node("profile_agent", profile_agent)
graph.add_node("matching_agent", matching_agent)
graph.add_node("application_agent", application_agent)
graph.set_entry_point("profile_agent")
graph.add_conditional_edges("profile_agent", route_after_profile)
graph.add_edge("matching_agent", END)
graph.add_edge("application_agent", END)
compiled_graph = graph.compile()
```

**Antigravity prompt:**
```
Implement the LangGraph pipeline exactly per this state schema and 3-node design: [paste code above].
- profile_agent: Gemini 2.0 Flash structured extraction prompt pulls {income, household_size, is_student,
  owns_land, state} from free-text/voice-transcribed input. Missing fields → return next question in
  user's language. next_action='matching' once all 5 fields filled or all 5 questions answered.
- matching_agent: hybrid — hard rule filters as direct MongoDB query filters FIRST, vector search only
  ranks ties. Correctness over cleverness.
- application_agent: fetch documents_required, generate one-line explanation per document via Gemini
  in user's language.
Wrap every Gemini call in try/except with graceful fallback. Expose via POST /api/chat accepting
{session_id, message, language}, returning next question OR matched schemes OR checklist depending on stage.
```

**Verification:**
- [ ] Income under threshold → "Eligible" for Farmer Income Support; over threshold → ineligible with reason
- [ ] Hindi and Marathi responses actually come back in that language, not defaulting to English
- [ ] Eligibility decisions traceable to MongoDB rule filter (not pure LLM judgment) — check response `reason` field
- [ ] Nonsense input doesn't crash the graph, falls back gracefully

---

## Phase 8 — Connect Frontend to Real Backend 🔴 (this is what makes it "everything wired properly")
**Goal:** Every mock data source replaced with real API calls.

**Antigravity prompt:**
```
Replace all mock data with real API calls:
- /intake: each message POSTs to /api/chat {session_id, message, language}. session_id lives in React
  context for session duration. Response updates displayed question/progress live.
- /results: on arrival, fetch matched schemes from the matching_agent output (last /api/chat response)
  instead of hardcoded array. Category filters now filter REAL categories from matched_schemes.
- /apply/[slug]: fetch real documents_required + explanations via GET /api/schemes/{scheme_id}/checklist.
  Upload buttons call POST /api/applications/{application_id}/documents (stubbed file-accept acceptable
  for demo — focus on status flow working, not real file storage).
- /dashboard: fetch real applications via GET /api/users/{user_id}/applications instead of hardcoded array.
Add loading skeletons (matching existing card shapes) for every fetch — Gemini calls take 1-3s, never show
a blank screen. Add error states (retry button, friendly message) for failed calls — no silent breakage.
```

**Verification:**
- [ ] Full live flow: real answers on /intake → real matched schemes on /results → real checklist on /apply
- [ ] Loading skeletons appear under network throttle (test in devtools)
- [ ] Backend down mid-test shows graceful error, not a white screen

---

## Phase 9 — Real Voice Input 🟡
**Goal:** Replace mock "listening" delay with real transcription.

**Antigravity prompt:**
```
Wire the mic button on /intake to the Web Speech API (SpeechRecognition), language set from user's
selection (en-IN, hi-IN, mr-IN). On result, populate text input, auto-submit after 1s pause (configurable).
Fallback: unsupported browsers (Safari/older) show a toast "Voice input not supported, please type your
answer" and hide the mic button gracefully instead of showing a broken button.
```

**Verification:**
- [ ] Real voice works in Chrome for English + Hindi at minimum
- [ ] Graceful fallback on unsupported browsers
- [ ] Silence/unclear speech reprompts instead of crashing

---

## Phase 10 — Real Auth (Firebase Phone OTP) 🟡
**Goal:** Actual login gating the dashboard, replaces hardcoded "Rajesh".

**Antigravity prompt:**
```
Add /login before /dashboard: phone input → OTP sent → OTP verify (Firebase Phone Auth) → on success,
create/fetch user in MongoDB users collection, store user_id in React context (in-memory only, no
localStorage — re-login on refresh is acceptable for demo scope). Dashboard shows the real authenticated
user's name and real applications instead of hardcoded data. Keep /login visually consistent with the
existing design system.
```

**Verification:**
- [ ] Real OTP flow works end-to-end (Firebase test mode)
- [ ] Dashboard reflects actual logged-in user, no hardcoded data left
- [ ] Different phone numbers see their own isolated applications

---

## Phase 11 — Real-Time Status Updates (SSE) 🟡
**Goal:** Dashboard status pills update live without refresh.

**Antigravity prompt:**
```
Add GET /api/applications/stream/{user_id} SSE endpoint pushing status updates on change (MongoDB change
stream, or poll-and-diff every 5s if simpler). Frontend dashboard subscribes via EventSource, updates the
relevant status pill in place with a brief highlight animation (respects prefers-reduced-motion) — no full
page refresh. Add a password-protected (env var check, not real auth) /admin/update-status route to
manually flip a status during the live demo so judges see the real-time update happen on screen.
```

**Verification:**
- [ ] Admin trigger updates dashboard card live, no refresh needed
- [ ] SSE reconnects gracefully if dropped (test by restarting backend with frontend open)

---

## Phase 12 — Deployment + Demo Readiness 🔴
**Goal:** Publicly accessible, warm, fast for live judging.

**Steps:**
1. Backend → Railway: set env vars (GEMINI_API_KEY, MONGODB_URI, REDIS_URL, Firebase service account JSON as secret file), confirm `/health` public
2. Frontend → Vercel: set `NEXT_PUBLIC_API_URL` to Railway backend URL, deploy
3. **Warm-up 10-15 min before your slot:** hit `/health`, run one full mock conversation through the deployed app — Railway free tier cold starts + Gemini's first call are both slower than subsequent ones
4. Seed Atlas with verified production scheme data
5. **Local backup ready:** run both frontend and backend locally as fallback in case live wifi/deployment issues hit during judging
6. Pre-configure 2-3 test phone numbers with Firebase test OTP codes so login doesn't depend on live SMS at a crowded venue

**Final pre-demo verification (run this exact sequence):**
- [ ] Fresh browser, no cache: /login → OTP → /dashboard (empty, first-time) → /landing → language select → /intake (5 real questions, ≥1 via real voice) → /results (real matches) → /apply (real checklist) → back to /dashboard (new application appears)
- [ ] Admin trigger flips status live, dashboard updates without refresh
- [ ] Full flow completes under 90 seconds — practice this exact timing
- [ ] Local fallback tested and ready

---

## Priority summary for your timeline
If time runs short, protect the 🔴 phases in this order: **0 → 1 → 2 → 3 → 4 → 6 → 7 → 8 → 12**. That alone is a fully real, working, deployed multi-agent product — real agents, real eligibility logic, real database, deployed and demo-ready. Phases 9, 10, 11 (voice, auth, real-time) are genuine credibility boosters for Q&A but the core story survives without them if you're pressed for hours. Don't start 🟡 phases until every 🔴 phase's verification checklist is fully checked.
