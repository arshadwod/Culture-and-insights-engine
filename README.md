# ICE — Cultural Intelligence Engine

A social-first operating model in which **ICE (Insights & Cultural Engine)** sits at the
centre of four activation pillars — **Content Partnerships, Social Content, Influencers,
and Social Commerce** — and a working dashboard prototype that expresses the model as a
real interface, tailored to toggle across nine key APAC markets: **VN · TH · ID · SG ·
MY · TW · HK · PH · KR**.

## The narrative

At the center of a truly social-first model sits ICE (Insights & Cultural Engine) — the
system that continuously decodes culture, surfaces human truths, and translates them
into actionable signals. Rather than treating social as a distribution channel, this
model reframes it as the operating system for modern marketing. ICE drives a living loop
of insight → creation → activation → optimisation, ensuring that every output is
culturally relevant, audience-native, and commercially accountable. It is this engine
that aligns speed with strategy — allowing brands to respond to culture in real time
while still building long-term brand equity.

Around ICE, the ecosystem is orchestrated across four interconnected pillars: Content
Partnerships, Social Content, Influencers, and Social Commerce. Each pillar plays a
distinct role but is unified by a single mandate — to move audiences from attention to
action. Content Partnerships unlock scaled cultural relevance, Social Content builds
always-on engagement, Influencers drive trust and advocacy, and Social Commerce converts
intent into transaction. Together, they form a closed-loop system where insight fuels
execution, execution drives engagement, and engagement feeds back into insight —
creating a self-optimising, commercially driven social engine.

### Integrated Social-First Framework (Powered by ICE)

| Pillar | Role in System | ICE's Contribution | Output | Business Impact |
|---|---|---|---|---|
| **Content Partnerships** | Embed brand into culture at scale | Identifies cultural moments, platforms, and partnership territories with highest relevance | Co-created IP, platform-native integrations, cultural moments | Scaled relevance, accelerated reach, brand association with culture |
| **Social Content** | Always-on storytelling engine | Surfaces real-time trends, audience behaviours, and content triggers | Daily/weekly content, reactive formats, platform-native storytelling | Sustained engagement, audience growth, brand affinity |
| **Influencers** | Drive trust, credibility, and advocacy | Maps creator ecosystems, identifies right voices based on cultural fit and audience alignment | Creator collaborations, ambassador programs, community-led content | Trust at scale, deeper engagement, consideration uplift |
| **Social Commerce** | Convert attention into transaction | Identifies purchase signals, platform behaviours, and conversion triggers | Live commerce, shoppable content, marketplace integrations | Revenue generation, reduced friction from discovery to purchase |

This is not four separate workstreams — it is one integrated system. ICE ensures that
every pillar is informed by the same intelligence layer, eliminating fragmentation and
creating a unified, end-to-end social engine that is as culturally sharp as it is
commercially effective.

## The dashboard

`/dashboard` contains a static, dependency-free prototype of the **ICE Cultural
Intelligence Dashboard** — the intelligence layer underneath the operating model above.
It answers four questions continuously: *What is happening? → Why does it matter? →
What should the brand do? → Where should we activate?*

Open `dashboard/index.html` directly in a browser, or serve the folder locally:

```bash
cd dashboard
python3 -m http.server 8000
# visit http://localhost:8000
```

No build step or dependencies are required — it's vanilla HTML/CSS/JS so it can be
dropped straight into any static host.

### Architecture

The dashboard is organised into five intelligence layers, each answering a distinct
question and feeding a distinct action:

| Layer | Question it answers | What ICE surfaces | Primary action |
|---|---|---|---|
| Cultural Pulse | What is happening now? | Rising conversations, search behaviour, memes, formats, cultural events | Identify opportunities |
| Audience & Discourse | Why are people talking about it? | Sentiment, discourse themes, motivations, communities, language | Understand relevance |
| Creator Intelligence | Who is shaping it? | Rising creators, KOL/KOC influence, engagement velocity, brand fit | Activate Influencers |
| Content Intelligence | How is it showing up? | Formats, hooks, sounds, hashtags, visual codes, top executions | Create Social Content |
| Commercial Signals | Where can we turn attention into action? | Product interest, search acceleration, affiliate/commerce activity | Activate Social Commerce |

Every detected signal is scored with an **ICE Opportunity Score**:

```
Cultural Velocity × Audience Relevance × Brand Fit × Activation Potential × Commercial Potential
```

...and moves through a lifecycle: `WATCH → EMERGING → ACCELERATING → ACT NOW → PEAKING → DECLINING`.

### UI views

- **Cultural Pulse** — the homepage: top signals ranked by ICE Score for the selected
  market, category, and time period. Clicking a signal opens the **ICE Signal Card**
  (what's happening, why it's moving, who's driving it, where it's moving across all
  nine markets, how people are participating, and ICE's activation recommendation
  across the four pillars).
- **Content Partnerships / Social Content / Influencers / Social Commerce** — one
  activation view per pillar, each showing the pillar's role, ICE's contribution,
  output, and business impact, plus every signal ranked by that pillar's activation
  weighting with a pillar-specific recommendation.
- **Cultural Migration** — tracks how a single cultural signal diffuses across the nine
  markets (highest to lowest cultural intensity), with a local-interpretation note per
  market, so the team can spot what's accelerating in one market before it lands in
  another.
- **Framework** — the operating-model narrative and consolidated pillar table above,
  rendered inside the tool itself.

### Market and filter toggle

The header lets you pivot the entire dashboard by:

- **Market** — APAC (aggregate) or any of VN, TH, ID, SG, MY, TW, HK, PH, KR
- **Period** — LIVE / 7D / 30D / 90D
- **Culture** — All Culture, or a single vertical (Beauty, Food, Sport, Entertainment,
  Music, Gaming, Travel, Fashion, Wellness)

Selecting a single market filters every table to signals that clear a relevance
threshold in that market, so "Thailand → Food → 7 Days" surfaces what's distinctively
Thai rather than what's simply globally popular in Thailand.

### Data model

`dashboard/data.js` currently ships **mock signals** so the UI can be explored end to
end without a live pipeline. Each signal carries: category, lifecycle stage, velocity,
per-market intensity scores (all nine markets), the five ICE-score components, a
narrative (what/why/who), participation formats, per-pillar activation weighting
(0–5) with pillar-specific notes, and per-market local-interpretation notes (used by
the Cultural Migration view).

### Data ecosystem (production data sources)

ICE is designed as a multi-source intelligence layer, not a single listening platform:

| Intelligence | Potential data sources |
|---|---|
| Search Intent | Google Trends, Google Search/Keyword data |
| TikTok Culture | TikTok Creative Center — trending hashtags, sounds, creators |
| Video Culture | YouTube Trends, YouTube Analytics, creator/content intelligence |
| Social Conversation | Brandwatch / Talkwalker / Meltwater / Sprinklr |
| Creator Intelligence | TikTok Creator Marketplace, YouTube/Meta creator data, Traackr, CREO |
| Social Platforms | TikTok, Instagram, Facebook, YouTube, X, Reddit where locally relevant |
| Local Platforms | Naver/Kakao (KR), LINE (TW/TH), local forums and publishers |
| Commerce | TikTok Shop, Shopee, Lazada, affiliate platforms, marketplace data |
| Brand Performance | GA4, paid social, media performance, campaign data |
| First Party | CRM, site search, ecommerce behaviour, customer/audience data |
| Human Intelligence | Local ICE Editors / strategists, community managers, creator teams |

No single source is treated as ground truth — ICE triangulates search, social
conversation, creator activity, content performance, and commerce signals, and a local
**ICE Editor** layer per market validates and contextualises what the machine detects
before it's surfaced as an opportunity.

### The closed loop

```
ICE detects → ICE interprets → Brand activates
  (Content Partnerships | Social Content | Influencers | Social Commerce)
→ Audience responds → Performance feeds ICE → ICE learns
```

Activation performance (engagement, sentiment, content, conversion) flows back into ICE,
so the engine progressively learns which cultural signals actually drive business
outcomes for a given brand — moving from Social Listening → Cultural Intelligence →
Predictive Cultural Intelligence.

## Repository structure

```
dashboard/
  index.html   entry point
  styles.css   dark, terminal-style visual system
  data.js      market list, pillar config, and mock ICE signals
  app.js       state, filtering, and view rendering (Cultural Pulse, Signal Card,
               pillar views, Cultural Migration, Framework)
```
