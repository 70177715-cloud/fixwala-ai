# FIXWALA AI — Lahore Home & Office Repairs Marketplace

**Fix it right. Pay a fair price.**  
A calm, bilingual (**English + full RTL Urdu**) marketplace launching in **Lahore, Pakistan**, connecting customers with CNIC-verified **Electricians** and **Carpenters / Woodworkers** (with Plumbers, Painters, and AC Technicians next).

## Core Principles
- **AI Advisor Only**: Fixwala AI gives fault suggestions, safety warnings, and a realistic **PKR** range anchored to the Admin's Lahore price table. It never fixes a final price or replaces the craftsman.
- **Direct Negotiation**: Customers and providers agree the final fare together in chat with a live **Fair-Price Meter** (`Below`, `Fair Lahore Range`, `Above`).
- **Safety First**: High-severity electrical issues show a red warning banner (`Switch off the main supply and call a professional.`) before anything else, and all AI outputs are logged for Admin review.

## Included Screens (All 11 Interactive Views)
1. **Home / Landing** (Hero, Trust Badges, 4 Steps, Electricians & Carpenters, AI Highlight, Featured Pros, Lahore Reviews, Neighbourhoods, FAQ)
2. **Sign Up / Login** (`+92` Phone + OTP + Customer/Provider Role + WhatsApp alerts)
3. **Post a Problem** (<= 3 taps, Urdu/English voice input, photo/video upload)
4. **AI Advisor Scan** (Photo annotation canvas, Red electrical safety banner, structured JSON, chat/voice follow-up, Lahore table estimate)
5. **Verified Offers** (Distance, CNIC-verified badge, rating, PKR quote, ETA)
6. **Negotiation Chat** (Offer / Counter / Accept / Decline + pinned AI range + Fair-Price Meter)
7. **Live Job Tracking** (6-stage timeline + Call/WhatsApp + Payment link)
8. **Provider Dashboard** (Availability toggle, PKR earnings, nearby Lahore requests, custom quoting)
9. **Provider Profile** (Skills, materials like Sheesham/Deodar/Kikar/MDF, certifications, portfolio photos)
10. **Payment & Review** (Cash, JazzCash, Easypaisa, Bank Transfer + Digital PKR Receipt + Star Review)
11. **Admin Panel** (Provider CNIC verification, editable Lahore Price Table, dispute monitoring, AI result safety logs & flagging)

## Deploying to GitHub & Vercel
1. Upload every file and folder (`index.html`, `styles.css`, `data.js`, `ai-advisor.js`, `app.js`, `vercel.json`, `package.json`, `assets/`, `api/`) into your GitHub repository root — **keep exact filenames and folder structure**.
2. Import the repository in **Vercel** (Framework Preset: **Other**, Root Directory: `./`).
3. Add `GEMINI_API_KEY` (or `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`) in **Vercel → Settings → Environment Variables**.
4. Deploy. Even without an external key, the built-in Lahore Advisory Engine works locally and online.
