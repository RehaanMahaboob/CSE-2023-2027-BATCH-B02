# CSE-2023-2027-BATCH-B02
# AgriConnect

**AgriConnect** is a mobile-first Progressive Web App (PWA) built for farmers to check transparent mandi prices, explore crop price forecasts, connect directly with buyers, and ask agricultural questions in **English** and **తెలుగు (Telugu)**.

Designed for outdoor readability and thumb-first mobile usage, the app follows a high-contrast, farmer-friendly design system defined in [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md).

---

## Features

- **Home (`/`)**
  - Live weather strip for Anantapur, AP via **Open-Meteo** (30-minute server cache, safe fallback).
  - Search bar and horizontal mandi filter chips.
  - Latest mandi price cards backed by **Supabase** (`mandi_prices`) with observation dates, sparklines (shown when trend data is available), and graceful fallback to sample data.
  - Quick actions linking to price forecasts and crop listings.

- **Price Forecast (`/forecast`)** *(Prototype data; ML microservice planned)*
  - Crop and mandi selectors (supports `?crop=` query param from Home).
  - Plain-language recommendation signal (**Sell Now**, **Hold for 7 Days**, or **Watch Market**).
  - Key stats row (current price, predicted 7-day price, expected range) in tabular numerals.
  - Responsive 7-day / 30-day **Recharts** trend chart comparing historical and forecasted prices.
  - Nearby mandi price comparison list.

- **Sell Crop (`/sell`)**
  - Segmented toggle between **My Listings** and **Post New Crop**.
  - Publish crop listings directly to **Supabase** (`crop_listings`) with live reference price context.
  - View buyer offers (`buyer_offers`) and accept an offer atomically via the `accept_offer` PostgreSQL RPC function.

- **Ask AI — AgriConnect Sahayak (`/chat`)**
  - Bilingual (`EN | తెలుగు`) conversational assistant grounded in live weather and latest stored mandi prices.
  - Server-side **Google Gemini** primary model with automatic **Groq** fallback on rate limits (`429`), timeouts, or errors.
  - Quick-ask prompt chips, source attribution badges, and simulated voice input UI.

- **PWA & Localization**
  - Installable on Android/mobile via Next.js App Router web manifest (`src/app/manifest.ts`) and custom theme colors/icons.
  - Instant `EN | తెలుగు` toggle in the header using `Inter` and `Noto Sans Telugu`.

---

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling & UI:** Tailwind CSS, Lucide React, Recharts
- **Database:** Supabase (PostgreSQL with Row Level Security)
- **External APIs:**
  - [Open-Meteo](https://open-meteo.com/) (live weather, no API key required)
  - [data.gov.in AGMARKNET](https://data.gov.in/) (current daily mandi prices, resource `9ef84268-d588-465a-a308-a864a43d0070`)
  - Google AI Studio (Gemini API — primary LLM)
  - Groq Cloud (OpenAI-compatible API — fallback LLM)
- **Deployment:** Vercel

---

## API Routes

| Method & Route | Purpose |
| :--- | :--- |
| `GET /api/weather` | Fetches live weather for Anantapur, AP from Open-Meteo (cached 30 min, safe fallback). |
| `GET /api/mandi-prices` | Reads latest stored rows from Supabase `mandi_prices` using the `anon` client (falls back to mock data if empty/unavailable). |
| `POST /api/mandi-prices` | Protected sync endpoint (`Authorization: Bearer <SYNC_SECRET>`). Fetches up to 10 records from `data.gov.in` and upserts into `mandi_prices` using `SUPABASE_SERVICE_ROLE_KEY`. |
| `POST /api/chat` | Accepts `{ message, language, history }`, grounds context with live weather and stored mandi prices, and calls Gemini with Groq fallback. |
| `GET /api/listings` | Returns `crop_listings` with nested `buyer_offers` ordered newest first. |
| `POST /api/listings` | Validates and inserts a new listing into `crop_listings`. |
| `PATCH /api/offers/[id]/accept` | Calls the atomic `public.accept_offer(p_offer_id)` Supabase RPC to mark both the offer and its parent listing as `Accepted`. |

---

## Getting Started

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd agriconnect
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the project root (never commit this file):

```env
# AI Providers
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=gemini-3.5-flash-lite
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

# Supabase
NEXT_PUBLIC_SUPABASE_URL=[https://your-project-ref.supabase.co](https://your-project-ref.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Mandi Data Sync
DATA_GOV_API_KEY=your_data_gov_in_api_key
SYNC_SECRET=your_random_sync_secret
```

> Add the same variables in **Vercel → Project Settings → Environment Variables** before deploying. Keep `SUPABASE_SERVICE_ROLE_KEY`, `SYNC_SECRET`, `GEMINI_API_KEY`, `GROQ_API_KEY`, and `DATA_GOV_API_KEY` server-only (never prefix them with `NEXT_PUBLIC_`).

### 3. Supabase Database Setup
Run the following SQL in **Supabase → SQL Editor**:

```sql
create table if not exists public.mandi_prices (
  id uuid primary key default gen_random_uuid(),
  crop_en text not null,
  crop_te text not null,
  mandi text not null,
  price_per_qtl integer not null,
  change_pct numeric(5,2) default 0,
  trend_7d jsonb default '[]'::jsonb,
  recorded_date date default current_date,
  updated_at timestamptz default now(),
  constraint mandi_prices_crop_mandi_date_key unique (crop_en, mandi, recorded_date)
);

create table if not exists public.crop_listings (
  id uuid primary key default gen_random_uuid(),
  crop_en text not null,
  crop_te text not null,
  quantity_qtl numeric(8,2) not null,
  expected_price integer not null,
  location text not null default 'Anantapur, AP',
  status text not null default 'Active',
  created_at timestamptz default now()
);

create table if not exists public.buyer_offers (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.crop_listings(id) on delete cascade,
  buyer_name text not null,
  buyer_phone text not null,
  offered_price integer not null,
  pickup_note text,
  status text not null default 'Pending',
  created_at timestamptz default now()
);

alter table public.mandi_prices enable row level security;
alter table public.crop_listings enable row level security;
alter table public.buyer_offers enable row level security;

-- Prototype RLS policies (tighten with Supabase Auth before production)
create policy "Public read mandi_prices" on public.mandi_prices for select using (true);
create policy "Public read crop_listings" on public.crop_listings for select using (true);
create policy "Public insert crop_listings" on public.crop_listings for insert with check (true);
create policy "Public update crop_listings" on public.crop_listings for update using (true);
create policy "Public read buyer_offers" on public.buyer_offers for select using (true);
create policy "Public update buyer_offers" on public.buyer_offers for update using (true);

-- Explicit role grants (required for newly created tables in public schema)
grant usage on schema public to anon, service_role;
grant select on public.mandi_prices to anon;
grant select, insert, update on public.crop_listings to anon;
grant select, update on public.buyer_offers to anon;
grant select, insert, update on public.mandi_prices to service_role;

-- Atomic RPC to accept an offer and update its listing together
create or replace function public.accept_offer(p_offer_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_listing_id uuid;
begin
  update public.buyer_offers
  set status = 'Accepted'
  where id = p_offer_id
  returning listing_id into v_listing_id;

  if v_listing_id is null then
    raise exception 'Offer not found: %', p_offer_id;
  end if;

  update public.crop_listings
  set status = 'Accepted'
  where id = v_listing_id;

  return jsonb_build_object(
    'offer_id', p_offer_id,
    'listing_id', v_listing_id,
    'status', 'Accepted'
  );
end;
$$;

grant execute on function public.accept_offer(uuid) to anon;
notify pgrst, 'reload schema';
```

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` (use browser DevTools mobile view to preview the bottom navigation bar).

### 5. Build Check
```bash
npm run build
```

---

## Syncing Live Mandi Prices

Trigger an authenticated sync for any crop/state combination:

```bash
curl -X POST http://localhost:3000/api/mandi-prices \
  -H "Authorization: Bearer YOUR_SYNC_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"state":"Andhra Pradesh","commodity":"Groundnut"}'
```

> **Note:** The public `data.gov.in` sample key is rate-limited and returns a maximum of 10 records per request. Run targeted calls per commodity (`Groundnut`, `Tomato`, `Cotton`, `Chilli`, `Onion`) or swap in a personal `data.gov.in` API key to expand coverage.

---

## Project Structure

```text
├── DESIGN_SYSTEM.md              # Locked visual rules, colors, fonts, and touch targets
├── public/                       # PWA app icons (192x192, 512x512)
└── src/
    ├── app/
    │   ├── layout.tsx            # Fonts, viewport themeColor, and AppShell wrapper
    │   ├── globals.css           # Tailwind & design system styles
    │   ├── manifest.ts           # PWA web app manifest
    │   ├── page.tsx              # Home screen (weather, mandi prices, filters)
    │   ├── forecast/page.tsx     # Crop price forecast & mandi comparison
    │   ├── sell/page.tsx         # Farmer listings & buyer offers
    │   ├── chat/page.tsx         # Multilingual AI assistant (AgriConnect Sahayak)
    │   └── api/
    │       ├── weather/route.ts
    │       ├── mandi-prices/route.ts
    │       ├── chat/route.ts
    │       ├── listings/route.ts
    │       └── offers/[id]/accept/route.ts
    ├── components/
    │   └── AppShell.tsx          # Header, EN | తెలుగు context toggle, responsive nav
    ├── data/
    │   └── mockData.ts           # Safe fallback data for offline/empty states
    └── lib/
        └── supabase.ts           # Typed Supabase client helper
```

---

## Roadmap

- [x] Mobile-first 4-screen PWA prototype with locked farmer-friendly design system
- [x] Live weather integration via Open-Meteo
- [x] Bilingual (`EN | తెలుగు`) AI chat with Gemini → Groq fallback
- [x] Persistent crop listings and atomic buyer offer acceptance via Supabase
- [x] Protected `data.gov.in` mandi price sync into Supabase
- [ ] Sync full coverage across `Tomato`, `Cotton`, `Chilli`, and `Onion`
- [ ] Automated daily mandi sync via scheduled cron job
- [ ] Python **FastAPI** microservice with **LSTM/GRU** models powering `/forecast`
- [ ] RAG pipeline over regional agricultural advisories for `/chat`
- [ ] **Supabase Auth** and tightened per-user RLS policies before public launch
