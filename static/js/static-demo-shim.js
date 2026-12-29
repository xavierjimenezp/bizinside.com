(() => {
  const SITE_DEMO = {"demo_label": "Intranet Index", "demo_preset_only": false, "demo_types": [{"id": "people", "label": "Team Directory"}, {"id": "briefings", "label": "Executive Briefings"}, {"id": "departments", "label": "Department Pulses"}], "demo_items": [{"name": "Camille Laurent · VP Engineering", "provider": "Engineering · Paris / CET", "detail": "Leads core platform reliability, architecture reviews, and European engineering hiring.", "price": "Core Platform", "meta": "EMP-104 · Skills: Rust, Distributed Systems", "badge": "Engineering", "types": ["people"]}, {"name": "David Okafor · Enterprise Revenue Director", "provider": "Revenue · London / GMT", "detail": "Oversees EMEA mid-market and strategic renewals across financial services accounts.", "price": "EMEA Desk", "meta": "EMP-118 · Skills: Renewals, Deal Desk", "badge": "Revenue", "types": ["people"]}, {"name": "Hana Sato · Principal Product Designer", "provider": "Design · Tokyo / JST", "detail": "Stewards the cross-product design system, accessibility audits, and executive dashboards.", "price": "Design Systems", "meta": "EMP-129 · Skills: Figma, WCAG, Prototyping", "badge": "Design", "types": ["people"]}, {"name": "Q4 Enterprise Expansion & Renewal Focus", "provider": "CEO Briefing · Maya Sterling", "detail": "Prioritizing multi-year renewals, faster security onboarding, and EMEA regional partner enablement.", "price": "3 min memo", "meta": "MEMO-401 · Published Today", "badge": "Leadership", "types": ["briefings"]}, {"name": "Hybrid Hub & Quarterly Offsite Travel Guidelines", "provider": "Operations Briefing · Lucas Meyer", "detail": "Updated stipend limits for regional hubs, team summit bookings, and async-first Wednesday blocks.", "price": "4 min memo", "meta": "MEMO-404 · Published 2d ago", "badge": "Operations", "types": ["briefings"]}, {"name": "2026 Platform Reliability & Latency Charter", "provider": "Engineering Briefing · Camille Laurent", "detail": "Four-nines uptime targets, multi-region failover drills, and automated incident playbooks.", "price": "5 min memo", "meta": "MEMO-409 · Published 4d ago", "badge": "Engineering", "types": ["briefings"]}, {"name": "Engineering Department · 96 Members", "provider": "4 Regional Hubs · 94% Pulse", "detail": "Platform, Data Infrastructure, Security, and Core Application squads delivering Q4 roadmap.", "price": "94% Pulse", "meta": "DEPT-ENG · 6 open roles", "badge": "Engineering", "types": ["departments"]}, {"name": "Revenue Organization · 68 Members", "provider": "3 Regional Hubs · 91% Pulse", "detail": "Account Executives, Solutions Engineering, and Customer Success driving net retention.", "price": "91% Pulse", "meta": "DEPT-REV · 4 open roles", "badge": "Revenue", "types": ["departments"]}, {"name": "Operations & Workplace · 52 Members", "provider": "5 Regional Hubs · 89% Pulse", "detail": "Finance, People Ops, Legal, and Global IT maintaining seamless internal service levels.", "price": "89% Pulse", "meta": "DEPT-OPS · 2 open roles", "badge": "Operations", "types": ["departments"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
