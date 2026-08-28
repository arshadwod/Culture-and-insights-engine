/* ICE — Cultural Intelligence Engine dashboard logic (prototype, mock data) */

const state = {
  market: "APAC",
  period: "7D",
  category: "All Culture",
  view: "pulse", // pulse | partnerships | content | influencers | commerce | migration | about
  selectedSignalId: null,
  migrationSignalId: "running-culture"
};

function computeIceScore(components) {
  const { velocity, relevance, brandFit, activation, commercial } = components;
  const avg = (velocity + relevance + brandFit + activation + commercial) / 5;
  return Math.round(avg * 20); // 0-5 scale -> 0-100
}

function signalRelevantToMarket(signal, marketCode) {
  if (marketCode === "APAC") return true;
  return (signal.marketScores[marketCode] || 0) >= 35;
}

function filteredSignals() {
  return SIGNALS.filter(s => {
    const categoryOk = state.category === "All Culture" || s.category === state.category;
    const marketOk = signalRelevantToMarket(s, state.market);
    return categoryOk && marketOk;
  }).sort((a, b) => computeIceScore(b.components) - computeIceScore(a.components));
}

function stageClass(stage) {
  return "stage-" + stage.replace(/\s+/g, "-");
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  });
  (Array.isArray(children) ? children : [children]).forEach(c => {
    if (c === null || c === undefined) return;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return node;
}

/* ---------------- Header + Nav ---------------- */

function renderHeader() {
  const header = el("div", { class: "header" }, [
    el("div", { class: "brand" }, [
      el("span", { class: "mark" }, "ICE"),
      el("span", { class: "sub" }, "| Cultural Intelligence Engine")
    ]),
    renderControls()
  ]);
  return header;
}

function renderControls() {
  const marketGroup = el("div", { class: "control-group" }, [
    el("span", {}, "Market"),
    (() => {
      const sel = el("select", { onchange: e => { state.market = e.target.value; renderApp(); } });
      MARKETS.forEach(m => {
        const opt = el("option", { value: m.code }, `${m.code}`);
        if (m.code === state.market) opt.setAttribute("selected", "selected");
        sel.appendChild(opt);
      });
      return sel;
    })()
  ]);

  const periodGroup = el("div", { class: "control-group" }, [
    el("span", {}, "Period"),
    el("div", { class: "pill-toggle" },
      PERIODS.map(p => el("button", {
        class: p === state.period ? "active" : "",
        onclick: () => { state.period = p; renderApp(); }
      }, p))
    )
  ]);

  const categoryGroup = el("div", { class: "control-group" }, [
    el("span", {}, "Culture"),
    (() => {
      const sel = el("select", { onchange: e => { state.category = e.target.value; renderApp(); } });
      CATEGORIES.forEach(c => {
        const opt = el("option", { value: c }, c);
        if (c === state.category) opt.setAttribute("selected", "selected");
        sel.appendChild(opt);
      });
      return sel;
    })()
  ]);

  return el("div", { class: "controls" }, [marketGroup, periodGroup, categoryGroup]);
}

function renderTabs() {
  const tabs = [
    { key: "pulse", label: "Cultural Pulse" },
    { key: "partnerships", label: "Content Partnerships" },
    { key: "content", label: "Social Content" },
    { key: "influencers", label: "Influencers" },
    { key: "commerce", label: "Social Commerce" },
    { key: "migration", label: "Cultural Migration" },
    { key: "about", label: "Framework" }
  ];
  return el("div", { class: "tabs" }, tabs.map(t =>
    el("button", {
      class: t.key === state.view ? "active" : "",
      onclick: () => { state.view = t.key; renderApp(); }
    }, t.label)
  ));
}

/* ---------------- Cultural Pulse ---------------- */

function renderPulse() {
  const signals = filteredSignals();
  const marketLabel = MARKETS.find(m => m.code === state.market).name;

  const heading = el("div", { class: "section-heading-row" }, [
    el("div", {}, [
      el("h1", {}, "What's Moving Culture?"),
      el("p", {}, `${marketLabel} · ${state.category} · ${state.period} — ranked by ICE Opportunity Score`)
    ])
  ]);

  const table = el("table", { class: "signals" }, [
    el("thead", {}, el("tr", {}, [
      el("th", {}, "Signal"), el("th", {}, "Category"), el("th", {}, "Stage"),
      el("th", {}, "Velocity"), el("th", {}, "Relevance"), el("th", {}, "ICE Score")
    ])),
    el("tbody", {}, signals.map(s => {
      const score = computeIceScore(s.components);
      return el("tr", { onclick: () => { state.selectedSignalId = s.id; renderApp(); } }, [
        el("td", {}, s.title),
        el("td", {}, s.category),
        el("td", {}, el("span", { class: "badge " + stageClass(s.stage) }, s.stage)),
        el("td", {}, el("span", { class: "velocity " + s.velocityDir }, `${s.velocityDir === "up" ? "↑" : "↓"} ${s.velocityPct}%`)),
        el("td", {}, s.relevance),
        el("td", {}, el("div", { class: "score-cell" }, [
          el("div", { class: "score-bar-track" }, el("div", { class: "score-bar-fill", style: `width:${score}%` })),
          el("div", { class: "score-num" }, String(score))
        ]))
      ]);
    }))
  ]);

  if (signals.length === 0) {
    return el("div", {}, [heading, el("div", { class: "panel" }, el("div", { class: "empty-state" }, "No signals meet the relevance threshold for this market/category combination."))]);
  }

  return el("div", {}, [heading, el("div", { class: "panel" }, table)]);
}

/* ---------------- Signal Card ---------------- */

function renderSignalCard(signal) {
  const score = computeIceScore(signal.components);
  const marketRows = MARKET_CODES
    .map(code => ({ code, val: signal.marketScores[code] || 0 }))
    .sort((a, b) => b.val - a.val);

  const overlay = el("div", { class: "overlay", onclick: e => { if (e.target.classList.contains("overlay")) { state.selectedSignalId = null; renderApp(); } } }, [
    el("div", { class: "signal-card" }, [
      el("button", { class: "close-btn", onclick: () => { state.selectedSignalId = null; renderApp(); } }, "✕ Close"),
      el("div", { class: "card-meta" }, [
        el("span", { class: "badge " + stageClass(signal.stage) }, signal.stage),
        el("span", { class: "badge" }, signal.category),
        el("span", { class: "badge" }, `ICE Score ${score}`)
      ]),
      el("h2", {}, signal.title),

      el("div", { class: "card-block" }, [
        el("div", { class: "label" }, "What's Happening"),
        el("p", {}, signal.whatHappening)
      ]),
      el("div", { class: "card-block" }, [
        el("div", { class: "label" }, "Why It's Moving"),
        el("p", {}, signal.why)
      ]),
      el("div", { class: "card-block" }, [
        el("div", { class: "label" }, "Who's Driving It"),
        el("p", {}, signal.who)
      ]),
      el("div", { class: "card-block" }, [
        el("div", { class: "label" }, "Where It's Moving"),
        el("div", { class: "market-bars" }, marketRows.map(r =>
          el("div", { class: "market-bar-row" }, [
            el("span", { class: "code" }, r.code),
            el("div", { class: "track" }, el("div", { class: "fill", style: `width:${r.val}%` })),
            el("span", { class: "val" }, String(r.val))
          ])
        ))
      ]),
      el("div", { class: "card-block" }, [
        el("div", { class: "label" }, "How People Are Participating"),
        el("div", { class: "chip-row" }, signal.formats.map(f => el("span", { class: "chip" }, f)))
      ]),
      el("div", { class: "card-block" }, [
        el("div", { class: "label" }, "ICE Recommends"),
        el("div", {}, PILLARS.map(p => {
          const level = signal.recommend[p.key];
          const dots = el("div", { class: "dot-scale" });
          for (let i = 1; i <= 5; i++) {
            dots.appendChild(el("span", { class: "dot" + (i <= level ? " filled" : "") }));
          }
          return el("div", { class: "recommend-grid" }, [
            el("span", {}, p.label), dots
          ]);
        }))
      ])
    ])
  ]);
  return overlay;
}

/* ---------------- Pillar activation views ---------------- */

function renderPillarView(pillarKey) {
  const pillar = PILLARS.find(p => p.key === pillarKey);
  const signals = filteredSignals()
    .slice()
    .sort((a, b) => b.recommend[pillarKey] - a.recommend[pillarKey]);

  const hero = el("div", { class: "pillar-hero" }, [
    el("div", { class: "stat" }, [el("div", { class: "k" }, "Role in System"), el("div", { class: "v" }, pillar.role)]),
    el("div", { class: "stat" }, [el("div", { class: "k" }, "ICE's Contribution"), el("div", { class: "v" }, pillar.iceContribution)]),
    el("div", { class: "stat" }, [el("div", { class: "k" }, "Output"), el("div", { class: "v" }, pillar.output)]),
    el("div", { class: "stat" }, [el("div", { class: "k" }, "Business Impact"), el("div", { class: "v" }, pillar.impact)])
  ]);

  const heading = el("div", { class: "section-heading-row" }, [
    el("div", {}, [
      el("h1", {}, pillar.label),
      el("p", {}, `ICE Question: "${pillar.question}" — ranked by ${pillar.label} activation weighting`)
    ])
  ]);

  const table = el("table", { class: "signals" }, [
    el("thead", {}, el("tr", {}, [
      el("th", {}, "Signal"), el("th", {}, "Stage"), el("th", {}, "Activation Weight"),
      el("th", {}, `${pillar.label} Recommendation`)
    ])),
    el("tbody", {}, signals.map(s => {
      const level = s.recommend[pillarKey];
      const dots = el("div", { class: "dot-scale" });
      for (let i = 1; i <= 5; i++) dots.appendChild(el("span", { class: "dot" + (i <= level ? " filled" : "") }));
      return el("tr", { onclick: () => { state.selectedSignalId = s.id; renderApp(); } }, [
        el("td", {}, s.title),
        el("td", {}, el("span", { class: "badge " + stageClass(s.stage) }, s.stage)),
        el("td", {}, dots),
        el("td", {}, s.pillarNotes[pillarKey])
      ]);
    }))
  ]);

  return el("div", {}, [heading, hero, el("div", { class: "panel" }, table)]);
}

/* ---------------- Cultural Migration ---------------- */

function renderMigration() {
  const signal = SIGNALS.find(s => s.id === state.migrationSignalId) || SIGNALS[0];
  const ranked = MARKET_CODES
    .map(code => ({ code, val: signal.marketScores[code] || 0 }))
    .sort((a, b) => b.val - a.val);

  const heading = el("div", { class: "section-heading-row" }, [
    el("div", {}, [
      el("h1", {}, "Cultural Migration"),
      el("p", {}, "Track how a cultural signal diffuses across APAC markets — from origin to emerging opportunity.")
    ])
  ]);

  const picker = el("div", { class: "control-group", style: "margin-bottom:16px;" }, [
    el("span", {}, "Signal"),
    (() => {
      const sel = el("select", { onchange: e => { state.migrationSignalId = e.target.value; renderApp(); } });
      SIGNALS.forEach(s => {
        const opt = el("option", { value: s.id }, s.title);
        if (s.id === signal.id) opt.setAttribute("selected", "selected");
        sel.appendChild(opt);
      });
      return sel;
    })()
  ]);

  const chain = el("div", { class: "migration-chain" });
  ranked.forEach((r, i) => {
    chain.appendChild(el("div", { class: "node" }, [
      el("span", {}, r.code), el("span", { style: "color:var(--text-faint)" }, String(r.val))
    ]));
    if (i < ranked.length - 1) chain.appendChild(el("span", { class: "arrow" }, "→"));
  });

  const notesGrid = el("div", { class: "market-note-grid" }, ranked.map(r =>
    el("div", { class: "market-note-card" }, [
      el("span", { class: "code" }, r.code),
      el("span", { class: "score" }, String(r.val)),
      el("p", {}, signal.marketNotes[r.code] || "No local validation logged yet.")
    ])
  ));

  return el("div", {}, [
    heading, picker,
    el("div", { class: "panel" }, [
      el("div", { class: "section-title" }, "Diffusion Path (highest to lowest cultural intensity)"),
      chain
    ]),
    el("div", { class: "panel" }, [
      el("div", { class: "section-title" }, "Local Interpretation by Market"),
      notesGrid
    ])
  ]);
}

/* ---------------- About / Framework narrative ---------------- */

function renderAbout() {
  const narrative = el("div", { class: "panel narrative" }, [
    el("p", {}, "At the center of a truly social-first model sits ICE (Insights & Cultural Engine) — the system that continuously decodes culture, surfaces human truths, and translates them into actionable signals. Rather than treating social as a distribution channel, this model reframes it as the operating system for modern marketing. ICE drives a living loop of insight → creation → activation → optimisation, ensuring that every output is culturally relevant, audience-native, and commercially accountable. It is this engine that aligns speed with strategy — allowing brands to respond to culture in real time while still building long-term brand equity."),
    el("p", {}, "Around ICE, the ecosystem is orchestrated across four interconnected pillars: Content Partnerships, Social Content, Influencers, and Social Commerce. Each pillar plays a distinct role but is unified by a single mandate — to move audiences from attention to action. Content Partnerships unlock scaled cultural relevance, Social Content builds always-on engagement, Influencers drive trust and advocacy, and Social Commerce converts intent into transaction. Together, they form a closed-loop system where insight fuels execution, execution drives engagement, and engagement feeds back into insight — creating a self-optimising, commercially driven social engine.")
  ]);

  const formula = el("div", {}, [
    el("div", { class: "section-title" }, "ICE Opportunity Score"),
    el("div", { class: "formula-box" }, "Cultural Velocity  ×  Audience Relevance  ×  Brand Fit  ×  Activation Potential  ×  Commercial Potential")
  ]);

  const frameworkTable = el("div", { class: "panel framework-table-wrap" }, [
    el("div", { class: "section-title" }, "Integrated Social-First Framework (Powered by ICE)"),
    el("table", { class: "framework" }, [
      el("thead", {}, el("tr", {}, ["Pillar", "Role in System", "ICE's Contribution", "Output", "Business Impact"].map(h => el("th", {}, h)))),
      el("tbody", {}, PILLARS.map(p => el("tr", {}, [
        el("td", {}, el("strong", {}, p.label)),
        el("td", {}, p.role),
        el("td", {}, p.iceContribution),
        el("td", {}, p.output),
        el("td", {}, p.impact)
      ])))
    ])
  ]);

  const stagesRow = el("div", { class: "panel" }, [
    el("div", { class: "section-title" }, "Signal Lifecycle"),
    el("div", { class: "chip-row" }, STAGES.map(s => el("span", { class: "chip" }, s)))
  ]);

  const loop = el("div", { class: "panel" }, [
    el("div", { class: "section-title" }, "The Closed Loop"),
    el("p", { style: "color:var(--text-dim); font-size:13px; line-height:1.7;" },
      "ICE detects → ICE interprets → Brand activates (Content Partnerships, Social Content, Influencers, Social Commerce) → Audience responds → Performance feeds ICE → ICE learns. Over time, ICE moves from Social Listening → Cultural Intelligence → Predictive Cultural Intelligence for the brand.")
  ]);

  return el("div", {}, [
    el("div", { class: "section-heading-row" }, el("div", {}, [el("h1", {}, "The Social-First Operating Model"), el("p", {}, "ICE at the centre; four pillars as the activation layer.")])),
    narrative, formula, frameworkTable, stagesRow, loop
  ]);
}

/* ---------------- Root render ---------------- */

function renderApp() {
  const root = document.getElementById("app");
  root.innerHTML = "";

  root.appendChild(renderHeader());
  root.appendChild(renderTabs());

  const main = el("main");
  if (state.view === "pulse") main.appendChild(renderPulse());
  else if (state.view === "migration") main.appendChild(renderMigration());
  else if (state.view === "about") main.appendChild(renderAbout());
  else main.appendChild(renderPillarView(state.view));
  root.appendChild(main);

  root.appendChild(el("footer", { class: "app-footer" },
    "ICE CULTURAL INTELLIGENCE ENGINE — PROTOTYPE — MOCK DATA — VN · TH · ID · SG · MY · TW · HK · PH · KR"
  ));

  if (state.selectedSignalId) {
    const signal = SIGNALS.find(s => s.id === state.selectedSignalId);
    if (signal) root.appendChild(renderSignalCard(signal));
  }
}

document.addEventListener("DOMContentLoaded", renderApp);
