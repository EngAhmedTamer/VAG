/* ==========================================================
   VAGenus — front-end application (no backend required)
   Data comes from js/config.js. Customer data (selected car,
   parts order, request history) is kept in this browser only.
   ========================================================== */
(function () {
  "use strict";
  const C = window.VAGENUS_CONFIG;
  const { icon, car, partIcon, logoMark } = window.VG_ICONS;
  const B = C.business;

  /* ---------------- helpers ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => B.currency + " " + Number(n || 0).toLocaleString("en-US");
  const dur = (m) => (m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min");
  const waDigits = String(B.whatsappNumber || "").replace(/\D/g, "");
  const waReady = waDigits.length >= 8;
  const pad = (n) => String(n).padStart(2, "0");
  const isoDate = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const prettyDate = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };
  const prettyTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    const ap = h >= 12 ? "PM" : "AM";
    return ((h + 11) % 12 + 1) + ":" + pad(m) + " " + ap;
  };

  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };

  /* ---------------- catalog lookups ---------------- */
  const brandById = (id) => C.brands.find((b) => b.id === id);
  const svcList = (cat) => (cat === "coding" ? C.coding : C.maintenance);
  const svcById = (cat, id) => svcList(cat).find((s) => s.id === id);
  const partById = (id) => C.parts.find((p) => p.id === id);
  const CATS = {
    coding: { label: "Coding & Programming", icon: "chip", short: "Coding" },
    maintenance: { label: "Maintenance & Services", icon: "wrench", short: "Maintenance" },
    parts: { label: "Spare Parts & Accessories", icon: "box", short: "Spare Parts" },
  };
  const brandWord = { vw: "VW", audi: "Audi", seat: "SEAT", cupra: "CUPRA", skoda: "Škoda", porsche: "Porsche" };

  function yearsFor(brandId, model) {
    const b = brandById(brandId);
    const r = C.modelYears[brandId + ":" + model] || (b && b.years) || [2005, new Date().getFullYear()];
    const out = [];
    for (let y = r[1]; y >= r[0]; y--) out.push(y);
    return out;
  }
  function vehicleLabel(v) {
    if (!v) return "";
    return [v.brand, v.model, v.year].filter(Boolean).join(" ");
  }
  function svcFits(s, v) {
    if (!v || v.custom || !s.brands || s.brands === "all") return true;
    return s.brands.includes(v.brandId);
  }
  function partFits(p, v) {
    if (!v || v.custom) return null;
    const bw = (brandWord[v.brandId] || v.brand || "").toLowerCase();
    const model = String(v.model || "").toLowerCase().replace(" models", "");
    return p.compat.some((c) => {
      const s = c.toLowerCase();
      if (s.startsWith("all ")) return true;
      return s.includes(bw) && s.includes(model);
    });
  }

  /* ---------------- persistent state ---------------- */
  const S = {
    vehicle: LS.get("vg_vehicle", null),
    cart: LS.get("vg_cart", []),          // [{id, qty}]
    custom: LS.get("vg_custom", []),      // [{cid, name, oem, qty, notes}]
    selected: LS.get("vg_selected", { coding: [], maintenance: [] }),
    requests: LS.get("vg_requests", []),
    customer: LS.get("vg_customer", { name: "", phone: "", whatsapp: "", sameWa: true, email: "" }),
  };
  function save() {
    LS.set("vg_vehicle", S.vehicle); LS.set("vg_cart", S.cart); LS.set("vg_custom", S.custom);
    LS.set("vg_selected", S.selected); LS.set("vg_requests", S.requests); LS.set("vg_customer", S.customer);
    updateHeader();
  }
  const cartCount = () => S.cart.reduce((a, i) => a + i.qty, 0) + S.custom.reduce((a, i) => a + i.qty, 0);
  const cartTotal = () => S.cart.reduce((a, i) => { const p = partById(i.id); return a + (p ? p.price * i.qty : 0); }, 0);

  /* booking draft (session only) */
  const D = Object.assign({
    step: 1, maxStep: 1, category: null,
    details: { problem: "", vin: "", notes: "" },
    appt: { method: "", date: "", time: "" },
    done: null,
  }, (function () { try { return JSON.parse(sessionStorage.getItem("vg_draft")) || {}; } catch (e) { return {}; } })());
  D.photos = []; D.diags = [];
  function saveDraft() {
    try { const { photos, diags, ...rest } = D; sessionStorage.setItem("vg_draft", JSON.stringify(rest)); } catch (e) { /* ignore */ }
  }
  function resetDraft() {
    Object.assign(D, { step: 1, maxStep: 1, category: null, details: { problem: "", vin: "", notes: "" }, appt: { method: "", date: "", time: "" }, done: null, photos: [], diags: [] });
    saveDraft();
  }

  /* ---------------- UI primitives ---------------- */
  function toast(msg, err) {
    const t = document.createElement("div");
    t.className = "toast" + (err ? " err" : "");
    t.innerHTML = icon(err ? "warning" : "check") + "<span>" + esc(msg) + "</span>";
    $("#toasts").appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = ".3s"; }, 2600);
    setTimeout(() => t.remove(), 3000);
  }
  let lastFocus = null;
  function openModal(html, label) {
    const m = $("#modal");
    lastFocus = document.activeElement;
    m.innerHTML = '<button class="btn btn-icon modal-close" data-act="close-modal" aria-label="Close">' + icon("close") + "</button>" + html;
    m.setAttribute("aria-label", label || "Dialog");
    m.classList.add("open"); m.setAttribute("aria-hidden", "false");
    $("#scrim").classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(() => { const f = m.querySelector("button:not(.modal-close), input, select, a"); (f || m).focus(); }, 50);
  }
  function closeOverlays() {
    $("#modal").classList.remove("open"); $("#modal").setAttribute("aria-hidden", "true");
    $("#cartDrawer").classList.remove("open"); $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#scrim").classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function waLink(text) {
    return "https://wa.me/" + waDigits + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ---------------- header / footer ---------------- */
  function renderChrome() {
    $("#logo").innerHTML = logoMark + '<span class="logo-text">VAG<b>enus</b></span>';
    $("#cartIco").innerHTML = icon("cart");
    $("#menuBtn").innerHTML = icon("menu");
    $("#fabWa").innerHTML = icon("whatsapp");
    const contact = [
      B.phone && '<li><a href="tel:' + esc(B.phone.replace(/\s/g, "")) + '">' + esc(B.phone) + "</a></li>",
      B.email && '<li><a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a></li>",
      B.address && "<li>" + esc(B.address) + "</li>",
      waReady && '<li><a href="' + waLink() + '" target="_blank" rel="noopener">WhatsApp</a></li>',
    ].filter(Boolean).join("");
    $("#footer").innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="logo">${logoMark}<span class="logo-text">VAG<b>enus</b></span></div>
            <p style="margin-top:16px;max-width:320px">Specialist coding, maintenance and genuine parts for the Volkswagen Group.</p>
            <p class="silver display" style="margin-top:16px;font-size:.8rem;letter-spacing:.18em">${esc(B.tagline)}</p>
          </div>
          <div><h4>Services</h4><ul>
            <li><a href="#/services?tab=coding">Coding &amp; Programming</a></li>
            <li><a href="#/services?tab=maintenance">Maintenance</a></li>
            <li><a href="#/parts">Spare Parts</a></li>
            <li><a href="#/book">Book a Service</a></li></ul></div>
          <div><h4>Brands</h4><ul>${C.brands.map((b) => "<li>" + esc(b.name) + "</li>").join("")}</ul></div>
          <div><h4>Contact</h4><ul>${contact || '<li class="dim">Add contact details in config.js</li>'}</ul></div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} ${esc(B.name)}. All rights reserved.</span>
          <span>Independent specialist. Brand names are trademarks of their respective owners.</span>
        </div>
      </div>`;
    updateHeader();
  }
  function updateHeader() {
    const n = cartCount();
    const cc = $("#cartCount");
    if (cc) { cc.textContent = n; cc.hidden = n === 0; }
    const mc = $("#myCarBtn");
    if (mc) mc.innerHTML = icon("car") + "<span>" + (S.vehicle ? esc(vehicleLabel(S.vehicle)) : "Select your car") + "</span>";
  }

  /* ---------------- vehicle selector component ---------------- */
  function vehicleCard(v, opts) {
    const o = opts || {};
    if (!v) return '<div class="vehicle-card empty">' + icon("car") + '<div><b>No vehicle selected</b><br><span class="small">Choose your car to see compatible services and parts.</span></div></div>';
    return `<div class="vehicle-card">
      <div class="vc-brand">${esc((v.brand || "").toUpperCase())}</div>
      <div class="vc-model">${esc(v.model)}</div>
      <div class="vc-meta">
        ${v.year ? '<span class="chip">' + icon("calendar") + esc(v.year) + "</span>" : ""}
        ${v.engine ? '<span class="chip accent">' + icon("engine") + esc(v.engine) + "</span>" : ""}
        ${v.custom ? '<span class="chip warn">Custom entry</span>' : ""}
      </div>
      ${o.noCar ? "" : '<div class="vc-car">' + car({ label: "Illustration of your vehicle" }) + "</div>"}
      ${o.change ? '<button class="btn btn-sm" style="margin-top:14px;position:relative" data-act="' + o.change + '">' + icon("car") + "Change vehicle</button>" : ""}
    </div>`;
  }

  // Selector state lives here so it survives re-renders.
  const SEL = { sub: "brand", v: {}, custom: false, onDone: null, host: null };
  function startSelector(host, onDone, initial) {
    SEL.host = host; SEL.onDone = onDone;
    SEL.v = initial && !initial.custom ? Object.assign({}, initial) : {};
    SEL.custom = !!(initial && initial.custom);
    if (SEL.custom) SEL.v = Object.assign({}, initial);
    SEL.sub = SEL.v.brandId ? (SEL.v.model ? (SEL.v.year ? "engine" : "year") : "model") : "brand";
    drawSelector();
  }
  function drawSelector() {
    const h = SEL.host; if (!h) return;
    const v = SEL.v;
    if (SEL.custom) {
      h.innerHTML = `
        <div class="notice info" style="margin-bottom:18px">${icon("info")}<span>Enter your vehicle details manually — we'll confirm compatibility with you on WhatsApp.</span></div>
        <div class="form-grid">
          <div class="field"><label for="cv-brand">Brand <span class="req">*</span></label>
            <select id="cv-brand">${C.brands.map((b) => `<option value="${b.id}" ${v.brandId === b.id ? "selected" : ""}>${esc(b.name)}</option>`).join("")}<option value="other" ${v.brandId === "other" ? "selected" : ""}>Other VAG brand</option></select></div>
          <div class="field"><label for="cv-model">Model <span class="req">*</span></label><input id="cv-model" type="text" value="${esc(v.model || "")}" placeholder="e.g. Golf 7.5 GTD Variant"><span class="err">Please enter the model.</span></div>
          <div class="field"><label for="cv-year">Model year <span class="req">*</span></label><input id="cv-year" type="number" inputmode="numeric" min="1980" max="${new Date().getFullYear() + 1}" value="${esc(v.year || "")}" placeholder="e.g. 2019"><span class="err">Enter a year between 1980 and ${new Date().getFullYear() + 1}.</span></div>
          <div class="field"><label for="cv-engine">Engine / variant <span class="req">*</span></label><input id="cv-engine" type="text" value="${esc(v.engine || "")}" placeholder="e.g. 2.0 TDI 184 hp, DSG"><span class="err">Please describe the engine.</span></div>
        </div>
        <div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap">
          <button class="btn btn-primary" data-act="sel-custom-save">${icon("check")}Use this vehicle</button>
          <button class="btn btn-ghost" data-act="sel-custom-off">${icon("back")}Back to the list</button>
        </div>`;
      return;
    }
    const crumbs = [["brand", v.brand || "Brand"], ["model", v.model || "Model"], ["year", v.year || "Year"], ["engine", v.engine || "Engine"]];
    const order = ["brand", "model", "year", "engine"];
    const idx = order.indexOf(SEL.sub);
    let body = "";
    if (SEL.sub === "brand") {
      body = '<div class="choice-grid">' + C.brands.map((b) => `<button type="button" class="choice brand" aria-pressed="${v.brandId === b.id}" data-act="sel-brand" data-id="${b.id}"><span class="t">${esc(b.short)}</span><span class="s">${b.models.length} models</span></button>`).join("") + "</div>";
    } else if (SEL.sub === "model") {
      const b = brandById(v.brandId);
      body = '<div class="choice-grid">' + b.models.map((m) => { const y = yearsFor(b.id, m); return `<button type="button" class="choice" aria-pressed="${v.model === m}" data-act="sel-model" data-val="${esc(m)}"><span class="t">${esc(m)}</span><span class="s">${y[y.length - 1]}–${y[0]}</span></button>`; }).join("") + "</div>";
    } else if (SEL.sub === "year") {
      body = '<div class="choice-grid" style="grid-template-columns:repeat(auto-fill,minmax(88px,1fr))">' + yearsFor(v.brandId, v.model).map((y) => `<button type="button" class="choice year" aria-pressed="${v.year === y}" data-act="sel-year" data-val="${y}"><span class="t">${y}</span></button>`).join("") + "</div>";
    } else {
      body = '<div class="choice-grid">' + C.engines.map((e) => `<button type="button" class="choice" aria-pressed="${v.engine === e}" data-act="sel-engine" data-val="${esc(e)}"><span class="t">${esc(e)}</span><span class="s">${/TDI/.test(e) ? "Diesel" : /TSI/.test(e) ? "Petrol" : e === "Electric" ? "EV" : "Tell us later"}</span></button>`).join("") + "</div>";
    }
    h.innerHTML = `
      <div class="steps" role="list" aria-label="Vehicle selection progress">
        ${crumbs.map(([k, label], i) => `<button type="button" role="listitem" class="step-dot ${i < idx ? "done" : i === idx ? "current" : ""}" ${i > idx ? "disabled" : ""} data-act="sel-goto" data-sub="${k}"><i></i>${i + 1}. ${esc(label)}</button>`).join("")}
      </div>
      <p class="label" style="margin-bottom:14px">${["Select your brand", "Select your model", "Select the model year", "Select the engine"][idx]}</p>
      ${body}
      <button class="link-btn" style="margin-top:20px;color:var(--muted)" data-act="sel-custom-on">My car or engine isn't listed — enter details manually</button>`;
  }
  function selectorDone() {
    S.vehicle = Object.assign({}, SEL.v); save();
    if (SEL.onDone) SEL.onDone(S.vehicle);
  }
  const selectorActions = {
    "sel-brand": (el) => { const b = brandById(el.dataset.id); SEL.v = { brandId: b.id, brand: b.name }; SEL.sub = "model"; drawSelector(); },
    "sel-model": (el) => { SEL.v.model = el.dataset.val; delete SEL.v.year; delete SEL.v.engine; SEL.sub = "year"; drawSelector(); },
    "sel-year": (el) => { SEL.v.year = Number(el.dataset.val); delete SEL.v.engine; SEL.sub = "engine"; drawSelector(); },
    "sel-engine": (el) => { SEL.v.engine = el.dataset.val; SEL.v.custom = false; selectorDone(); },
    "sel-goto": (el) => { SEL.sub = el.dataset.sub; drawSelector(); },
    "sel-custom-on": () => { SEL.custom = true; SEL.v = { brandId: SEL.v.brandId || "vw", model: "", year: "", engine: "" }; drawSelector(); },
    "sel-custom-off": () => { SEL.custom = false; SEL.v = {}; SEL.sub = "brand"; drawSelector(); },
    "sel-custom-save": () => {
      const g = (id) => $("#" + id).value.trim();
      const bid = g("cv-brand"), model = g("cv-model"), year = Number(g("cv-year")), engine = g("cv-engine");
      const maxY = new Date().getFullYear() + 1;
      const ok = {
        "cv-model": model.length >= 1, "cv-year": year >= 1980 && year <= maxY, "cv-engine": engine.length >= 2,
      };
      Object.keys(ok).forEach((k) => $("#" + k).closest(".field").classList.toggle("invalid", !ok[k]));
      if (!Object.values(ok).every(Boolean)) return;
      const b = brandById(bid);
      SEL.v = { brandId: bid, brand: b ? b.name : "Other VAG", model, year, engine, custom: true };
      selectorDone();
    },
  };
  function openCarModal(after) {
    openModal('<div style="padding:32px"><div class="panel-head"><span class="eyebrow">Your vehicle</span><h2 style="margin-top:10px">Select your car</h2><p>We tailor services, compatibility and parts to your exact vehicle.</p></div><div id="modalSel"></div></div>', "Select your car");
    startSelector($("#modalSel"), (v) => { closeOverlays(); toast(vehicleLabel(v) + " selected"); if (after) after(v); else route(); }, S.vehicle);
  }

  /* ---------------- views ---------------- */
  function sectionHead(eyebrow, title, lead, center) {
    return `<div class="section-head ${center ? "center" : ""} reveal"><span class="eyebrow">${esc(eyebrow)}</span><h2 class="silver">${title}</h2>${lead ? '<p class="lead">' + lead + "</p>" : ""}</div>`;
  }

  function serviceCard(cat, s, opts) {
    const o = opts || {};
    const fits = svcFits(s, S.vehicle);
    const sel = S.selected[cat].includes(s.id);
    return `<article class="glass card hover svc-card ${sel ? "selected" : ""} ${o.reveal ? "reveal" : ""}">
      <div class="top"><div class="icon-tile">${icon(s.icon)}</div>
        ${S.vehicle && !fits ? '<span class="chip warn">Not for ' + esc(S.vehicle.brand) + "</span>" : sel ? '<span class="chip accent">' + icon("check") + "Selected</span>" : ""}</div>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.desc)}</p>
      <div class="svc-meta"><span class="chip">${icon("clock")}≈ ${dur(s.duration)}</span>${cat === "coding" ? '<span class="chip info">Coding</span>' : '<span class="chip">Workshop</span>'}</div>
      ${s.compat ? '<div class="compat">' + icon("car") + "<span>" + esc(s.compat) + "</span></div>" : ""}
      <div class="svc-foot">
        <div class="price"><small>From</small>${money(s.price)}</div>
        <div style="display:flex;gap:8px">
          ${o.noToggle ? "" : `<button class="btn btn-sm btn-icon" data-act="svc-toggle" data-cat="${cat}" data-id="${s.id}" aria-pressed="${sel}" aria-label="${sel ? "Remove" : "Add"} ${esc(s.name)}" ${fits ? "" : "disabled"}>${icon(sel ? "check" : "plus")}</button>`}
          <button class="btn btn-sm btn-primary" data-act="svc-book" data-cat="${cat}" data-id="${s.id}" ${fits ? "" : "disabled"}>Book now</button>
        </div>
      </div>
    </article>`;
  }

  function productArt(p) {
    return p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : `<div class="art">${icon(partIcon[p.category] || "box")}</div>`;
  }
  const stockChip = (s) => s === "in" ? '<span class="chip ok">In stock</span>' : s === "low" ? '<span class="chip warn">Low stock</span>' : '<span class="chip info">On order · 3–7 days</span>';
  const stockText = (s) => s === "in" ? "In stock" : s === "low" ? "Low stock" : "On order (3–7 days)";

  function productCard(p) {
    const fit = partFits(p, S.vehicle);
    const inCart = S.cart.find((i) => i.id === p.id);
    return `<article class="glass prod card hover reveal" style="padding:0">
      <button class="prod-media" style="border:0;width:100%;cursor:zoom-in" data-act="prod-open" data-id="${p.id}" aria-label="View details for ${esc(p.name)}">${productArt(p)}${stockChip(p.stock)}</button>
      <div class="prod-body">
        <span class="prod-cat">${esc(p.category)}</span>
        <h3>${esc(p.name)}</h3>
        <span class="oem mono">OEM ${esc(p.oem)}</span>
        ${fit === true ? '<span class="chip ok" style="align-self:flex-start">' + icon("check") + "Fits your " + esc(S.vehicle.model) + "</span>" : fit === false ? '<span class="chip warn" style="align-self:flex-start">Check fitment</span>' : '<span class="compat">' + icon("car") + "<span>" + esc(p.compat.slice(0, 3).join(", ")) + (p.compat.length > 3 ? " +" + (p.compat.length - 3) : "") + "</span></span>"}
        <div class="prod-foot">
          <div class="price">${money(p.price)}</div>
          <button class="btn btn-sm ${inCart ? "" : "btn-primary"}" data-act="cart-add" data-id="${p.id}">${icon(inCart ? "check" : "cart")}${inCart ? "Added ×" + inCart.qty : "Add to order"}</button>
        </div>
      </div>
    </article>`;
  }

  /* ----- Home ----- */
  function viewHome() {
    const featured = [["coding", "carplay"], ["coding", "performance"], ["coding", "odis"], ["maintenance", "dsg-oil"], ["maintenance", "inspection"], ["coding", "hidden-features"]];
    const nSvc = C.coding.length + C.maintenance.length;
    return `
    <section class="hero">
      <div class="bg-grid"></div>
      <div class="bg-lines">${[12, 34, 58, 76, 90].map((t, i) => `<span style="top:${t}%;animation-delay:${-i * 1.3}s;animation-duration:${5 + i}s"></span>`).join("")}</div>
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">VAG specialists · Coding · Service · Parts</span>
          <h1><span class="silver">Precision.<br>Performance.<br>Perfection.</span></h1>
          <p class="lead">Dealer-level coding, expert maintenance and genuine parts for Volkswagen, Audi, SEAT, CUPRA, Škoda and Porsche — booked in minutes, confirmed on WhatsApp.</p>
          <div class="hero-ctas">
            <a class="btn btn-primary" href="#/book">${icon("calendar")}Book a Service</a>
            <a class="btn" href="#/services?tab=coding">${icon("chip")}Explore Coding</a>
            <a class="btn" href="#/parts">${icon("box")}Shop Parts</a>
          </div>
          <div class="hero-stats">
            <div><b class="silver">${C.brands.length}</b><span>VAG BRANDS</span></div>
            <div><b class="silver">${nSvc}+</b><span>SERVICES</span></div>
            <div><b class="silver">OEM</b><span>GENUINE PARTS</span></div>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="ring"></div><div class="ring r2"></div>
          <div class="floor-glow"></div>
          <div class="hero-car">${car({ label: "VAGenus performance car illustration" })}</div>
          <div class="hud glass h1">${icon("scan")}<div><b>Full module scan</b><span class="dim">ODIS · VCDS</span></div></div>
          <div class="hud glass h2">${icon("toggle")}<div><b>Feature activation</b><span class="dim">MQB · MLB · MEB</span></div></div>
        </div>
      </div>
    </section>

    <section class="section-sm">
      <div class="container">
        <div class="brands">${C.brands.map((b) => `<a href="#/book" data-act="brand-start" data-id="${b.id}" class="glass brand-tile reveal">${esc(b.short)}</a>`).join("")}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${sectionHead("Three disciplines", "One VAG ecosystem", "Everything your Volkswagen Group car needs, from software to hardware, under one roof.")}
        <div class="grid g-3">
          ${[
            ["coding", "c1", "01", "Unlock what your car can already do. CarPlay, cockpit layouts, performance software and dealer-level diagnostics.", ["ECU coding & programming", "Feature & hidden menu activation", "Performance software"], "#/services?tab=coding", "Explore coding"],
            ["maintenance", "c2", "02", "Factory-correct maintenance with the right fluids, tools and adaptations for every VAG drivetrain.", ["DSG & Haldex service", "Brakes, timing & cooling", "Full inspection reports"], "#/services?tab=maintenance", "View services"],
            ["parts", "c3", "03", "Genuine OEM and selected performance parts, matched to your exact vehicle by part number.", ["OEM part numbers", "Vehicle compatibility check", "Request any unlisted part"], "#/parts", "Shop parts"],
          ].map(([k, cls, n, p, list, href, cta]) => `
            <article class="glass card hover cat-card ${cls} reveal">
              <div style="display:flex;justify-content:space-between;align-items:center"><div class="icon-tile">${icon(CATS[k].icon)}</div><span class="num">${n}</span></div>
              <h3 class="silver">${esc(CATS[k].label)}</h3>
              <p>${esc(p)}</p>
              <ul>${list.map((l) => "<li>" + esc(l) + "</li>").join("")}</ul>
              <a class="btn" href="${href}">${esc(cta)}${icon("arrow")}</a>
              <div class="bg-ico">${icon(CATS[k].icon)}</div>
            </article>`).join("")}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:20px">
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap" class="reveal">
          ${sectionHead("Most requested", "Featured services", "")}
          <a href="#/services?tab=coding" class="btn" style="margin-bottom:44px">All services${icon("arrow")}</a>
        </div>
        <div class="grid g-3">${featured.map(([c, id]) => serviceCard(c, svcById(c, id), { reveal: true, noToggle: true })).join("")}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${sectionHead("Why VAGenus", "Built only for the VAG family", "We don't do every car. We do these cars — properly.", true)}
        <div class="why">
          ${[
            ["scan", "Dealer-level tools", "ODIS and VCDS diagnostics with guided functions, not generic OBD readers."],
            ["award", "VAG-only specialists", "MQB, MLB, MEB and PPE platforms are all we work on, every single day."],
            ["shield", "Genuine OEM parts", "Every part is listed with its OEM number and checked against your car."],
            ["tag", "Transparent pricing", "Starting prices up front. Your final quote is confirmed before we start."],
          ].map(([i, t, p]) => `<div class="glass card hover reveal"><div class="icon-tile">${icon(i)}</div><h3>${t}</h3><p>${p}</p></div>`).join("")}
        </div>
      </div>
    </section>

    ${C.reviews && C.reviews.length ? `
    <section class="section" style="padding-top:20px">
      <div class="container">
        ${sectionHead("Reviews", "Drivers who trust us", C.reviewsAreSamples ? '<span class="small dim">Sample reviews — replace with real ones in config.js</span>' : "", true)}
        <div class="grid g-3">
          ${C.reviews.map((r) => `<figure class="glass card review reveal" style="margin:0">
            <div class="stars" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
            <blockquote style="margin:0"><p>“${esc(r.text)}”</p></blockquote>
            <figcaption class="who"><div class="avatar">${esc(r.name[0])}</div><div><b>${esc(r.name)}</b><div class="small dim">${esc(r.car)}</div></div></figcaption>
          </figure>`).join("")}
        </div>
      </div>
    </section>` : ""}

    <section class="section" id="contact">
      <div class="container contact-grid">
        <div class="reveal">
          ${sectionHead("Contact", "Visit the workshop", "Questions about your car, a part number or a coding request? Talk to a VAG specialist.")}
          <div class="contact-list">
            ${B.phone ? `<a href="tel:${esc(B.phone.replace(/\s/g, ""))}"><span class="icon-tile">${icon("phone")}</span>${esc(B.phone)}</a>` : ""}
            ${B.email ? `<a href="mailto:${esc(B.email)}"><span class="icon-tile">${icon("mail")}</span>${esc(B.email)}</a>` : ""}
            ${B.address ? `<${B.mapsUrl ? 'a href="' + esc(B.mapsUrl) + '" target="_blank" rel="noopener"' : "div"}><span class="icon-tile">${icon("pin")}</span>${esc(B.address)}</${B.mapsUrl ? "a" : "div"}>` : ""}
            <div><span class="icon-tile">${icon("clock")}</span><span>${hoursSummary()}</span></div>
          </div>
        </div>
        <div class="glass wa-panel reveal">
          <div class="icon-tile" style="background:rgba(37,211,102,.15);border-color:rgba(37,211,102,.4);color:#4ae082">${icon("whatsapp")}</div>
          <h2 class="silver" style="margin:20px 0 12px;font-size:1.6rem">Order &amp; book on WhatsApp</h2>
          <p class="muted">Every booking and parts order is sent straight to our team on WhatsApp, with your car and request already filled in. We reply to confirm the time and final price.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px">
            <a class="btn btn-wa" href="#/book">${icon("calendar")}Start a booking</a>
            <button class="btn" data-act="wa-chat">${icon("whatsapp")}Just chat</button>
          </div>
        </div>
      </div>
    </section>`;
  }
  function hoursSummary() {
    const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const groups = [];
    for (let d = 0; d < 7; d++) {
      const h = C.schedule.hours[d];
      const key = h ? h.open + "–" + h.close : "Closed";
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.to = d; else groups.push({ key, from: d, to: d });
    }
    return groups.map((g) => (g.from === g.to ? names[g.from] : names[g.from] + "–" + names[g.to]) + " " + g.key).join(" · ");
  }

  /* ----- Services ----- */
  const UI = { svcQuery: "", partQuery: "", partCat: "All", fitOnly: false, partSort: "featured" };
  function viewServices(params) {
    const tab = params.get("tab") === "maintenance" ? "maintenance" : "coding";
    const q = UI.svcQuery.toLowerCase();
    const list = svcList(tab).filter((s) => !q || (s.name + " " + s.desc).toLowerCase().includes(q));
    const sel = S.selected[tab];
    return `
    <section class="page-head"><div class="bg-grid"></div><div class="container">
      <span class="eyebrow">${tab === "coding" ? "Software" : "Workshop"}</span>
      <h1 class="silver" style="margin-top:14px">${esc(CATS[tab].label)}</h1>
      <p class="lead">${tab === "coding" ? "Coding, programming and diagnostics with dealer-level tools. Select one or more and book in one go." : "Factory-correct maintenance for every VAG drivetrain. Pick everything you need — we'll do it in one visit."}</p>
    </div></section>
    <section class="container" style="padding-bottom:120px">
      <div class="toolbar">
        <div class="tabs" role="tablist" aria-label="Service category">
          <button role="tab" aria-selected="${tab === "coding"}" data-act="go" data-href="#/services?tab=coding">Coding &amp; Programming</button>
          <button role="tab" aria-selected="${tab === "maintenance"}" data-act="go" data-href="#/services?tab=maintenance">Maintenance</button>
        </div>
        <label class="search"><span class="sr-only">Search services</span>${icon("search")}<input type="search" id="svcSearch" placeholder="Search services…" value="${esc(UI.svcQuery)}"></label>
        <button class="btn" data-act="car-modal">${icon("car")}${S.vehicle ? esc(vehicleLabel(S.vehicle)) : "Select your car"}</button>
      </div>
      <div class="grid g-3" id="svcGrid">${list.length ? list.map((s) => serviceCard(tab, s)).join("") : emptyState("search", "No services match “" + esc(UI.svcQuery) + "”.")}</div>
    </section>
    ${sel.length ? `<div style="position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:55;width:min(560px,calc(100% - 110px))">
      <div class="glass" style="padding:12px 12px 12px 22px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-color:rgba(167,139,250,.5);background:rgba(18,18,26,.9)">
        <div><b>${sel.length} selected</b><div class="small dim">From ${money(sel.reduce((a, id) => a + (svcById(tab, id) || { price: 0 }).price, 0))}</div></div>
        <button class="btn btn-primary btn-sm" data-act="go-book" data-cat="${tab}">Continue to booking${icon("arrow")}</button>
      </div></div>` : ""}`;
  }
  function emptyState(ic, text, extra) {
    return `<div class="empty-state" style="grid-column:1/-1">${icon(ic)}<p>${text}</p>${extra || ""}</div>`;
  }

  /* ----- Parts ----- */
  function filteredParts() {
    const q = UI.partQuery.toLowerCase();
    let list = C.parts.filter((p) =>
      (UI.partCat === "All" || p.category === UI.partCat) &&
      (!q || (p.name + " " + p.oem + " " + p.category + " " + p.compat.join(" ")).toLowerCase().includes(q)) &&
      (!UI.fitOnly || partFits(p, S.vehicle) !== false));
    if (UI.partSort === "low") list = list.slice().sort((a, b) => a.price - b.price);
    if (UI.partSort === "high") list = list.slice().sort((a, b) => b.price - a.price);
    return list;
  }
  function viewParts() {
    const list = filteredParts();
    return `
    <section class="page-head"><div class="bg-grid"></div><div class="container">
      <span class="eyebrow">Marketplace</span>
      <h1 class="silver" style="margin-top:14px">Spare Parts &amp; Accessories</h1>
      <p class="lead">Genuine OEM and selected performance parts with part numbers and fitment. Add to your order and send it to us on WhatsApp.</p>
    </div></section>
    <section class="container" style="padding-bottom:60px">
      <div class="toolbar">
        <label class="search"><span class="sr-only">Search parts</span>${icon("search")}<input type="search" id="partSearch" placeholder="Search by name, OEM number or model…" value="${esc(UI.partQuery)}"></label>
        <label class="sr-only" for="partSort">Sort</label>
        <select id="partSort" style="width:auto;border-radius:999px">
          <option value="featured" ${UI.partSort === "featured" ? "selected" : ""}>Featured</option>
          <option value="low" ${UI.partSort === "low" ? "selected" : ""}>Price: low to high</option>
          <option value="high" ${UI.partSort === "high" ? "selected" : ""}>Price: high to low</option>
        </select>
        <button class="btn" data-act="car-modal">${icon("car")}${S.vehicle ? esc(vehicleLabel(S.vehicle)) : "Select your car"}</button>
        ${S.vehicle && !S.vehicle.custom ? `<button class="btn ${UI.fitOnly ? "btn-primary" : ""}" data-act="fit-toggle" aria-pressed="${UI.fitOnly}">${icon("filter")}Fits my car</button>` : ""}
      </div>
      <div class="pills" role="group" aria-label="Part categories">
        ${["All"].concat(C.partCategories).map((c) => `<button class="pill" aria-pressed="${UI.partCat === c}" data-act="part-cat" data-val="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>
      <p class="small dim" style="margin-bottom:16px" aria-live="polite">${list.length} part${list.length === 1 ? "" : "s"}</p>
      <div class="grid g-4">${list.length ? list.map(productCard).join("") : emptyState("box", "No parts found. Try another search — or request the part below.")}</div>
    </section>
    <section class="container" style="padding-bottom:80px" id="request-part">
      <div class="glass" style="padding:34px">
        <div class="grid g-2" style="gap:34px;align-items:start">
          <div>
            <span class="eyebrow">Can't find it?</span>
            <h2 class="silver" style="margin:14px 0 12px;font-size:1.6rem">Request any part</h2>
            <p class="muted">Give us the name or OEM number and we'll source it — genuine or quality aftermarket. It's added to your order so you can send everything together.</p>
          </div>
          <form id="reqPartForm" class="form-grid" novalidate>
            <div class="field full"><label for="rp-name">Part name / description <span class="req">*</span></label><input id="rp-name" type="text" placeholder="e.g. Rear left tail light, LED"><span class="err">Please describe the part.</span></div>
            <div class="field"><label for="rp-oem">OEM number (optional)</label><input id="rp-oem" type="text" class="mono" placeholder="e.g. 5G0945207"></div>
            <div class="field"><label for="rp-qty">Quantity</label><input id="rp-qty" type="number" min="1" max="99" value="1"></div>
            <div class="field full"><label for="rp-notes">Notes (optional)</label><input id="rp-notes" type="text" placeholder="Genuine only, colour code, side…"></div>
            <div class="full"><button class="btn btn-primary" type="submit">${icon("plus")}Add request to order</button></div>
          </form>
        </div>
      </div>
    </section>`;
  }
  function productModal(p) {
    const fit = partFits(p, S.vehicle);
    const inCart = S.cart.find((i) => i.id === p.id);
    openModal(`<div class="pd">
      <div class="prod-media">${productArt(p)}</div>
      <div class="pd-body">
        <span class="prod-cat">${esc(p.category)}</span>
        <h2 style="font-size:1.35rem">${esc(p.name)}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${stockChip(p.stock)}<span class="chip mono">OEM ${esc(p.oem)}</span></div>
        <p class="muted">${esc(p.details)}</p>
        <div><div class="label" style="margin-bottom:8px">Compatible with</div><div style="display:flex;gap:6px;flex-wrap:wrap">${p.compat.map((c) => '<span class="chip">' + esc(c) + "</span>").join("")}</div></div>
        ${fit === true ? '<div class="notice info">' + icon("check") + "<span>Listed as compatible with your " + esc(vehicleLabel(S.vehicle)) + ". We confirm by VIN before ordering.</span></div>" : fit === false ? '<div class="notice">' + icon("warning") + "<span>Not listed for your " + esc(vehicleLabel(S.vehicle)) + ". Add it anyway and we'll check fitment by VIN.</span></div>" : ""}
        <div class="divider"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
          <div class="price" style="font-size:1.4rem">${money(p.price)}</div>
          <button class="btn btn-primary" data-act="cart-add" data-id="${p.id}" data-close="1">${icon("cart")}${inCart ? "Add another" : "Add to order"}</button>
        </div>
      </div></div>`, p.name);
  }

  /* ----- Cart drawer ----- */
  function renderCart() {
    const d = $("#cartDrawer");
    const empty = !S.cart.length && !S.custom.length;
    d.innerHTML = `
      <div class="drawer-head"><h2 class="display">Parts order</h2><button class="btn btn-icon" data-act="close-modal" aria-label="Close">${icon("close")}</button></div>
      <div class="drawer-body">
        ${empty ? emptyState("cart", "Your order is empty.", '<a class="btn btn-sm" href="#/parts" data-act="close-modal-nav">Browse parts</a>') : ""}
        ${S.cart.map((i) => { const p = partById(i.id); if (!p) return ""; return `
          <div class="cart-row">
            <div class="mini">${p.image ? '<img src="' + esc(p.image) + '" alt="">' : icon(partIcon[p.category] || "box")}</div>
            <div><h4>${esc(p.name)}</h4><div class="oem mono">${esc(p.oem)}</div>
              <div class="qty" style="margin-top:8px"><button data-act="qty" data-id="${p.id}" data-d="-1" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-act="qty" data-id="${p.id}" data-d="1" aria-label="Increase quantity">+</button></div></div>
            <div class="r"><b>${money(p.price * i.qty)}</b><button class="link-btn" data-act="cart-remove" data-id="${p.id}">Remove</button></div>
          </div>`; }).join("")}
        ${S.custom.map((i) => `
          <div class="cart-row">
            <div class="mini">${icon("sparkle")}</div>
            <div><h4>${esc(i.name)}</h4><div class="oem">${i.oem ? '<span class="mono">' + esc(i.oem) + "</span> · " : ""}Qty ${i.qty} · Part request</div>${i.notes ? '<div class="small dim">' + esc(i.notes) + "</div>" : ""}</div>
            <div class="r"><span class="chip info">Quote</span><button class="link-btn" data-act="custom-remove" data-id="${i.cid}">Remove</button></div>
          </div>`).join("")}
      </div>
      ${empty ? "" : `<div class="drawer-foot">
        <div class="total"><span class="muted">Subtotal${S.custom.length ? " (excl. requests)" : ""}</span><b>${money(cartTotal())}</b></div>
        <a class="btn btn-wa btn-block" href="#/book?cat=parts" data-act="close-modal-nav">${icon("whatsapp")}Checkout via WhatsApp</a>
        <a class="btn btn-ghost btn-sm" href="#/parts#request-part" data-act="close-modal-nav">+ Request another part</a>
      </div>`}`;
  }
  function openCart() {
    lastFocus = document.activeElement;
    renderCart();
    $("#cartDrawer").classList.add("open"); $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#scrim").classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#cartDrawer button").focus(), 50);
  }
  function addToCart(id) {
    const i = S.cart.find((x) => x.id === id);
    if (i) i.qty = Math.min(99, i.qty + 1); else S.cart.push({ id, qty: 1 });
    save();
  }

  /* ----- Schedule / slots ----- */
  function dayInfo(d) {
    const iso = isoDate(d);
    const h = C.schedule.hours[d.getDay()];
    if (!h || (C.schedule.closedDates || []).includes(iso)) return { iso, closed: true, slots: [] };
    const [oh, om] = h.open.split(":").map(Number);
    const [ch, cm] = h.close.split(":").map(Number);
    const step = C.schedule.slotMinutes || 60;
    const earliest = Date.now() + (C.schedule.minNoticeHours || 0) * 3600e3;
    const slots = [];
    for (let m = oh * 60 + om; m + step <= ch * 60 + cm; m += step) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60);
      if (t.getTime() >= earliest) slots.push(pad(Math.floor(m / 60)) + ":" + pad(m % 60));
    }
    return { iso, closed: slots.length === 0, slots };
  }
  function upcomingDays() {
    const out = [];
    const now = new Date();
    for (let i = 0; i < (C.schedule.daysAhead || 30); i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      out.push(Object.assign({ date: d }, dayInfo(d)));
    }
    return out;
  }

  /* ----- Booking wizard ----- */
  const STEPS = ["Vehicle", "Category", "Request", "Details", "Schedule", "Contact", "Review"];
  const isParts = () => D.category === "parts";
  function methodsFor(cat) {
    const allow = { coding: ["workshop", "mobile", "remote"], maintenance: ["workshop", "mobile"], parts: ["pickup", "workshop"] }[cat] || [];
    return C.serviceMethods.filter((m) => allow.includes(m.id)).map((m) => m.id === "workshop" && cat === "parts" ? Object.assign({}, m, { label: "Workshop fitting", note: "We fit the parts at our workshop" }) : m);
  }
  function requestItems() {
    if (isParts()) {
      return S.cart.map((i) => { const p = partById(i.id); return p && { name: p.name, qty: i.qty, price: p.price * i.qty, oem: p.oem, p }; }).filter(Boolean)
        .concat(S.custom.map((c) => ({ name: c.name, qty: c.qty, price: null, oem: c.oem, custom: c })));
    }
    return (S.selected[D.category] || []).map((id) => svcById(D.category, id)).filter(Boolean).map((s) => ({ name: s.name, price: s.price, s }));
  }
  const estTotal = () => requestItems().reduce((a, i) => a + (i.price || 0), 0);

  function validateStep(n, show) {
    const errs = [];
    if (n === 1 && !S.vehicle) errs.push("Please select your vehicle.");
    if (n === 2 && !D.category) errs.push("Please choose a category.");
    if (n === 3 && !requestItems().length) errs.push(isParts() ? "Add at least one part or part request." : "Select at least one service.");
    if (n === 4) {
      const vin = (D.details.vin || "").trim().toUpperCase();
      if (vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) errs.push("VIN must be 17 characters (letters I, O and Q are not used).");
      if (show) { const f = $("#f-vin"); if (f) f.closest(".field").classList.toggle("invalid", !!(vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin))); }
    }
    if (n === 5) {
      if (!D.appt.method) errs.push("Choose how you'd like the service.");
      if (!isParts() && (!D.appt.date || !D.appt.time)) errs.push("Choose a preferred date and time.");
      if (D.appt.date && D.appt.time) {
        const day = upcomingDays().find((d) => d.iso === D.appt.date);
        if (!day || !day.slots.includes(D.appt.time)) errs.push("That time is no longer available — please pick another slot.");
      }
    }
    if (n === 6) {
      const c = S.customer;
      const phoneOk = (v) => /^\+?\d{8,15}$/.test(String(v || "").replace(/[\s\-().]/g, ""));
      const checks = {
        "f-name": (c.name || "").trim().length >= 2,
        "f-phone": phoneOk(c.phone),
        "f-wa": c.sameWa || phoneOk(c.whatsapp),
        "f-email": !c.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim()),
      };
      if (!checks["f-name"]) errs.push("Enter your full name.");
      if (!checks["f-phone"]) errs.push("Enter a valid phone number.");
      if (!checks["f-wa"]) errs.push("Enter a valid WhatsApp number.");
      if (!checks["f-email"]) errs.push("Enter a valid email or leave it empty.");
      if (show) Object.keys(checks).forEach((k) => { const f = $("#" + k); if (f) f.closest(".field").classList.toggle("invalid", !checks[k]); });
    }
    return errs;
  }

  function viewBook(params) {
    const cat = params.get("cat");
    if (cat && CATS[cat]) {
      if (D.done) resetDraft();
      if (D.category !== cat) { D.category = cat; D.appt.method = ""; }
      const svc = params.get("svc");
      if (svc && svcById(cat, svc) && !S.selected[cat].includes(svc)) { S.selected[cat].push(svc); save(); }
      D.step = S.vehicle ? 3 : 1; D.maxStep = Math.max(D.maxStep, D.step);
      saveDraft();
      history.replaceState(null, "", "#/book");
    }
    if (D.done) return viewSuccess();
    return `
    <section class="page-head" style="padding-bottom:20px"><div class="bg-grid"></div><div class="container">
      <span class="eyebrow">Smart booking</span>
      <h1 class="silver" style="margin-top:14px;font-size:clamp(1.8rem,4vw,2.8rem)">Book with VAGenus</h1>
    </div></section>
    <section class="container" style="padding-bottom:80px">
      <div class="wizard">
        <div>
          <div class="steps" role="list" aria-label="Booking progress">
            ${STEPS.map((s, i) => { const n = i + 1; return `<button type="button" role="listitem" class="step-dot ${n < D.step ? "done" : n === D.step ? "current" : ""}" ${n > D.maxStep ? "disabled" : ""} data-act="step-goto" data-n="${n}" ${n === D.step ? 'aria-current="step"' : ""}><i></i>${n}. ${s}</button>`; }).join("")}
          </div>
          <div class="glass panel" id="stepPanel">${stepBody()}</div>
        </div>
        <aside class="glass side" aria-label="Booking summary">${sideSummary()}</aside>
      </div>
    </section>`;
  }
  function panelFoot(nextLabel, nextAct) {
    return `<div class="panel-foot">
      ${D.step > 1 ? `<button class="btn" data-act="step-back">${icon("back")}Back</button>` : "<span></span>"}
      <button class="btn btn-primary" data-act="${nextAct || "step-next"}">${nextLabel || "Continue"}${icon("arrow")}</button>
    </div>`;
  }
  function stepBody() {
    const n = D.step;
    if (n === 1) {
      return `<div class="panel-head"><h2>Select your vehicle</h2><p>Services, compatibility and parts are matched to your exact car.</p></div>
        ${S.vehicle ? `<div class="grid g-2" style="align-items:center">${vehicleCard(S.vehicle)}<div><p class="muted" style="margin-bottom:16px">Booking for this vehicle?</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" data-act="step-next">${icon("check")}Yes, continue</button><button class="btn" data-act="veh-change">Change vehicle</button></div></div></div>` : '<div id="bookSel"></div>'}
        ${S.vehicle ? "" : '<div class="panel-foot"><span></span><span class="small dim">Choose all four to continue</span></div>'}`;
    }
    if (n === 2) {
      return `<div class="panel-head"><h2>What do you need?</h2><p>Choose a category. You can always add more in the WhatsApp chat.</p></div>
        <div class="grid" style="gap:12px">${Object.keys(CATS).map((k) => `
          <button type="button" class="choice wide" role="radio" aria-checked="${D.category === k}" data-act="cat-pick" data-val="${k}">
            <span class="icon-tile">${icon(CATS[k].icon)}</span>
            <span><span class="t">${CATS[k].label}</span><br><span class="s">${{ coding: "ECU coding, programming, activations, diagnostics", maintenance: "Oil, DSG, brakes, timing, cooling, inspections", parts: "Genuine OEM & performance parts, or request any part" }[k]}</span></span>
            <span class="check">${icon("check")}</span>
          </button>`).join("")}</div>
        ${panelFoot()}`;
    }
    if (n === 3) {
      if (isParts()) {
        const v = S.vehicle;
        const suggestions = C.parts.filter((p) => partFits(p, v) !== false && !S.cart.find((i) => i.id === p.id)).slice(0, 6);
        return `<div class="panel-head"><h2>Your parts order</h2><p>Review quantities, add parts, or request something that isn't listed.</p></div>
          ${S.cart.length || S.custom.length ? '<div style="display:grid;gap:10px" id="bookCart">' + S.cart.map((i) => { const p = partById(i.id); return p ? `
            <div class="cart-row"><div class="mini">${p.image ? '<img src="' + esc(p.image) + '" alt="">' : icon(partIcon[p.category] || "box")}</div>
              <div><h4>${esc(p.name)}</h4><div class="oem mono">OEM ${esc(p.oem)} · ${stockText(p.stock)}</div>
                <div class="qty" style="margin-top:8px"><button data-act="qty" data-id="${p.id}" data-d="-1" aria-label="Decrease">−</button><span>${i.qty}</span><button data-act="qty" data-id="${p.id}" data-d="1" aria-label="Increase">+</button></div></div>
              <div class="r"><b>${money(p.price * i.qty)}</b><button class="link-btn" data-act="cart-remove" data-id="${p.id}">Remove</button></div></div>` : ""; }).join("") +
            S.custom.map((c) => `<div class="cart-row"><div class="mini">${icon("sparkle")}</div><div><h4>${esc(c.name)}</h4><div class="oem">${c.oem ? esc(c.oem) + " · " : ""}Qty ${c.qty} · Price on request</div></div><div class="r"><span class="chip info">Quote</span><button class="link-btn" data-act="custom-remove" data-id="${c.cid}">Remove</button></div></div>`).join("") + "</div>"
            : '<div class="notice info">' + icon("info") + "<span>Your order is empty. Add parts below or from the full catalogue.</span></div>"}
          ${suggestions.length ? `<p class="label" style="margin:26px 0 12px">${v && !v.custom ? "Popular parts for your " + esc(v.model) : "Popular parts"}</p>
          <div style="display:grid;gap:8px">${suggestions.map((p) => `<div class="cart-row" style="grid-template-columns:44px 1fr auto"><div class="mini" style="width:44px;height:44px">${icon(partIcon[p.category] || "box")}</div><div><h4>${esc(p.name)}</h4><div class="oem mono">${esc(p.oem)} · ${money(p.price)}</div></div><button class="btn btn-sm" data-act="cart-add" data-id="${p.id}">${icon("plus")}Add</button></div>`).join("")}</div>` : ""}
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn btn-sm" href="#/parts">${icon("box")}Full catalogue</a><a class="btn btn-sm" href="#/parts#request-part">${icon("sparkle")}Request unlisted part</a></div>
          ${panelFoot()}`;
      }
      const list = svcList(D.category);
      return `<div class="panel-head"><h2>Select ${D.category === "coding" ? "coding services" : "services"}</h2><p>Select one or more. Prices shown are starting prices.</p></div>
        <div class="grid g-2" style="gap:12px">${list.map((s) => { const fits = svcFits(s, S.vehicle); const on = S.selected[D.category].includes(s.id); return `
          <button type="button" class="choice wide" role="checkbox" aria-checked="${on}" data-act="svc-toggle" data-cat="${D.category}" data-id="${s.id}" ${fits ? "" : "disabled style=\"opacity:.4\""}>
            <span class="icon-tile">${icon(s.icon)}</span>
            <span><span class="t">${esc(s.name)}</span><br><span class="s">${fits ? "From " + money(s.price) + " · ≈ " + dur(s.duration) : "Not available for " + esc(S.vehicle.brand)}</span></span>
            <span class="check">${icon("check")}</span>
          </button>`; }).join("")}</div>
        ${panelFoot()}`;
    }
    if (n === 4) {
      const d = D.details;
      return `<div class="panel-head"><h2>Additional details</h2><p>All optional — but the more we know, the faster we can quote.</p></div>
        <div class="form-grid">
          <div class="field full"><label for="f-problem">${isParts() ? "Anything we should know?" : "Describe the problem or request"}</label><textarea id="f-problem" data-bind="details.problem" placeholder="${isParts() ? "e.g. Need fitting too, or only the parts" : "e.g. Engine light on, EPC warning, rough idle when cold…"}">${esc(d.problem)}</textarea></div>
          <div class="field"><label for="f-vin">VIN (optional)</label><input id="f-vin" class="mono" type="text" maxlength="17" autocapitalize="characters" data-bind="details.vin" value="${esc(d.vin)}" placeholder="17 characters, e.g. WVWZZZ…"><span class="err">VIN must be 17 characters (no I, O or Q).</span><span class="hint">Found at the base of the windscreen or in your registration.</span></div>
          <div class="field"><label for="f-notes">Notes</label><input id="f-notes" type="text" data-bind="details.notes" value="${esc(d.notes)}" placeholder="Preferred contact time, parking info…"></div>
          <div class="field"><span class="label">Car photos (optional)</span>${dropzone("photos", "Add car photos")}</div>
          <div class="field"><span class="label">Diagnostic screenshots (optional)</span>${dropzone("diags", "Add VCDS / ODIS screenshots")}</div>
          <div class="full notice info">${icon("info")}<span>WhatsApp links can't carry attachments. Your photos are counted in the message, and you send them in the same WhatsApp chat right after.</span></div>
        </div>
        ${panelFoot()}`;
    }
    if (n === 5) {
      const methods = methodsFor(D.category);
      const days = upcomingDays();
      const sel = days.find((d) => d.iso === D.appt.date);
      const groups = sel ? [["Morning", "sun", (t) => t < "12:00"], ["Afternoon", "sunset", (t) => t >= "12:00" && t < "17:00"], ["Evening", "moon", (t) => t >= "17:00"]].map(([l, i, f]) => [l, i, sel.slots.filter(f)]).filter((g) => g[2].length) : [];
      return `<div class="panel-head"><h2>${isParts() ? "Pickup &amp; fitting" : "Appointment"}</h2><p>${isParts() ? "Choose how you'd like to receive your parts. A date is optional." : "Pick a preferred date and time. We confirm the final slot on WhatsApp."}</p></div>
        <p class="label" style="margin-bottom:12px">Service method</p>
        <div class="choice-grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${methods.map((m) => `
          <button type="button" class="choice" role="radio" aria-checked="${D.appt.method === m.id}" data-act="method-pick" data-val="${m.id}"><span class="t">${esc(m.label)}</span><span class="s">${esc(m.note)}</span><span class="check">${icon("check")}</span></button>`).join("")}</div>
        <p class="label" style="margin:28px 0 12px">Preferred date ${isParts() ? '<span class="dim">(optional)</span>' : ""}</p>
        <div class="days" role="group" aria-label="Available dates">${days.map((d) => `
          <button type="button" class="day" aria-pressed="${D.appt.date === d.iso}" data-act="date-pick" data-val="${d.iso}" ${d.closed ? 'disabled aria-label="' + d.date.toDateString() + ' closed"' : 'aria-label="' + d.date.toDateString() + '"'}>
            <span class="dw">${d.date.toLocaleDateString("en-GB", { weekday: "short" })}</span><span class="dn">${d.date.getDate()}</span><span class="dm">${d.closed ? "Closed" : d.date.toLocaleDateString("en-GB", { month: "short" })}</span>
          </button>`).join("")}</div>
        ${sel ? groups.map(([l, i, slots]) => `<div class="period-title">${icon(i)}${l}</div><div class="slots" role="group" aria-label="${l} slots">${slots.map((t) => `<button type="button" class="slot" aria-pressed="${D.appt.time === t}" data-act="time-pick" data-val="${t}">${prettyTime(t)}</button>`).join("")}</div>`).join("") : '<p class="small dim" style="margin-top:8px">Select a date to see available times.</p>'}
        <p class="hint" style="margin-top:18px">Times shown follow our working hours (${esc(hoursSummary())}).</p>
        ${panelFoot()}`;
    }
    if (n === 6) {
      const c = S.customer;
      return `<div class="panel-head"><h2>Your details</h2><p>We use these only to confirm your request.</p></div>
        <div class="form-grid">
          <div class="field full"><label for="f-name">Full name <span class="req">*</span></label><input id="f-name" type="text" autocomplete="name" data-bind="customer.name" value="${esc(c.name)}"><span class="err">Please enter your full name.</span></div>
          <div class="field"><label for="f-phone">Phone number <span class="req">*</span></label><input id="f-phone" type="tel" autocomplete="tel" inputmode="tel" data-bind="customer.phone" value="${esc(c.phone)}" placeholder="+20 100 000 0000"><span class="err">Enter a valid number with country code (8–15 digits).</span></div>
          <div class="field"><label for="f-wa">WhatsApp number <span class="req">*</span></label><input id="f-wa" type="tel" inputmode="tel" data-bind="customer.whatsapp" value="${esc(c.sameWa ? c.phone : c.whatsapp)}" ${c.sameWa ? "disabled" : ""} placeholder="+20 100 000 0000"><span class="err">Enter a valid WhatsApp number.</span>
            <label class="small" style="display:flex;gap:8px;align-items:center;margin-top:4px;cursor:pointer"><input type="checkbox" id="f-same" ${c.sameWa ? "checked" : ""} style="width:auto"> Same as phone number</label></div>
          <div class="field full"><label for="f-email">Email (optional)</label><input id="f-email" type="email" autocomplete="email" data-bind="customer.email" value="${esc(c.email)}"><span class="err">Please enter a valid email address.</span></div>
        </div>
        <p class="hint" style="margin-top:14px">Your details are saved in this browser only, so you don't have to type them next time.</p>
        ${panelFoot("Review request")}`;
    }
    // Review
    const items = requestItems();
    const c = S.customer;
    const m = C.serviceMethods.find((x) => x.id === D.appt.method);
    const methodLabel = m ? (methodsFor(D.category).find((x) => x.id === m.id) || m).label : "";
    const sec = (title, step, body) => `<div style="padding:18px 0;border-bottom:1px solid var(--line)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span class="label">${title}</span><button class="link-btn" style="color:var(--accent-2)" data-act="step-goto" data-n="${step}">Edit</button></div>${body}</div>`;
    return `<div class="panel-head"><h2>Review your request</h2><p>Check everything, then send it to us on WhatsApp.</p></div>
      ${sec("Vehicle", 1, "<b>" + esc(vehicleLabel(S.vehicle)) + "</b> · " + esc(S.vehicle.engine) + (S.vehicle.custom ? ' <span class="chip warn">Custom</span>' : ""))}
      ${sec(CATS[D.category].label, 3, '<div style="display:grid;gap:8px">' + items.map((i) => `<div class="line-item"><span>${esc(i.name)}${i.qty ? " × " + i.qty : ""}${i.oem ? ' <span class="oem mono">' + esc(i.oem) + "</span>" : ""}</span><span>${i.price != null ? money(i.price) : "Quote"}</span></div>`).join("") + "</div>")}
      ${sec("Details", 4, `<div class="kv">${D.details.problem ? "<div><span>Description</span><span>" + esc(D.details.problem) + "</span></div>" : ""}${D.details.vin ? "<div><span>VIN</span><span class=\"mono\">" + esc(D.details.vin.toUpperCase()) + "</span></div>" : ""}${D.details.notes ? "<div><span>Notes</span><span>" + esc(D.details.notes) + "</span></div>" : ""}${D.photos.length + D.diags.length ? "<div><span>Attachments</span><span>" + (D.photos.length + D.diags.length) + " image(s) — send in WhatsApp</span></div>" : ""}${!D.details.problem && !D.details.vin && !D.details.notes && !D.photos.length && !D.diags.length ? '<div><span>None added</span><span></span></div>' : ""}</div>`)}
      ${sec("Appointment", 5, `<div class="kv"><div><span>Method</span><span>${esc(methodLabel)}</span></div><div><span>Date</span><span>${D.appt.date ? esc(prettyDate(D.appt.date)) : "Flexible"}</span></div><div><span>Time</span><span>${D.appt.time ? prettyTime(D.appt.time) : "Flexible"}</span></div></div>`)}
      ${sec("Contact", 6, `<div class="kv"><div><span>Name</span><span>${esc(c.name)}</span></div><div><span>Phone</span><span>${esc(c.phone)}</span></div><div><span>WhatsApp</span><span>${esc(c.sameWa ? c.phone : c.whatsapp)}</span></div>${c.email ? "<div><span>Email</span><span>" + esc(c.email) + "</span></div>" : ""}</div>`)}
      <div class="notice info" style="margin-top:20px">${icon("info")}<span>Prices are starting estimates. Your booking is confirmed only after VAGenus replies on WhatsApp with the final time and price.</span></div>
      ${waReady ? "" : `<div class="notice" style="margin-top:12px">${icon("warning")}<span><b>WhatsApp isn't set up yet.</b> The business number hasn't been configured, so requests can't be sent. (Site owner: add it as <code>whatsappNumber</code> in <code>js/config.js</code>.)</span></div>`}
      <div class="panel-foot">
        <button class="btn" data-act="step-back">${icon("back")}Back</button>
        <button class="btn btn-wa" data-act="confirm" ${waReady ? "" : "disabled"}>${icon("whatsapp")}Confirm &amp; open WhatsApp</button>
      </div>`;
  }
  function dropzone(key, label) {
    const files = D[key];
    return `<label class="dropzone" data-drop="${key}">${icon("upload")}<span>${label}</span><br><span class="hint">PNG or JPG · up to 6</span>
      <input type="file" accept="image/*" multiple class="sr-only" data-files="${key}"></label>
      ${files.length ? '<div class="thumbs">' + files.map((f, i) => `<div class="thumb"><img src="${f.url}" alt="${esc(f.name)}"><button type="button" data-act="file-remove" data-key="${key}" data-i="${i}" aria-label="Remove ${esc(f.name)}">×</button></div>`).join("") + "</div>" : ""}`;
  }
  function sideSummary() {
    const items = D.category ? requestItems() : [];
    return `<h3>Summary</h3>
      ${vehicleCard(S.vehicle, { noCar: false })}
      ${D.category ? `<div><span class="chip accent">${icon(CATS[D.category].icon)}${CATS[D.category].short}</span></div>` : ""}
      ${items.length ? '<div style="display:grid;gap:8px">' + items.map((i) => `<div class="line-item"><span>${esc(i.name)}${i.qty ? " ×" + i.qty : ""}</span><span>${i.price != null ? money(i.price) : "Quote"}</span></div>`).join("") + '</div><div class="divider"></div><div class="total"><span class="muted">Estimate from</span><b>' + money(estTotal()) + "</b></div>" : ""}
      ${D.appt.date ? `<div class="kv"><div><span>Date</span><span>${esc(prettyDate(D.appt.date))}</span></div>${D.appt.time ? "<div><span>Time</span><span>" + prettyTime(D.appt.time) + "</span></div>" : ""}</div>` : ""}
      <p class="small dim">${icon("shield").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:6px"')}Nothing is charged online. You confirm on WhatsApp.</p>`;
  }
  function refreshWizard() {
    const panel = $("#stepPanel");
    if (!panel) return route();
    const steps = $(".wizard .steps");
    steps.innerHTML = STEPS.map((s, i) => { const n = i + 1; return `<button type="button" role="listitem" class="step-dot ${n < D.step ? "done" : n === D.step ? "current" : ""}" ${n > D.maxStep ? "disabled" : ""} data-act="step-goto" data-n="${n}" ${n === D.step ? 'aria-current="step"' : ""}><i></i>${n}. ${s}</button>`; }).join("");
    panel.innerHTML = stepBody();
    panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    $(".wizard .side").innerHTML = sideSummary();
    if (D.step === 1 && !S.vehicle) mountBookSelector();
    saveDraft();
  }
  function goStep(n) {
    D.step = n; D.maxStep = Math.max(D.maxStep, n);
    refreshWizard();
    const top = $(".wizard").getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  }
  function mountBookSelector() {
    const host = $("#bookSel");
    if (!host) return;
    const pb = SEL.pendingBrand && brandById(SEL.pendingBrand);
    SEL.pendingBrand = null;
    startSelector(host, () => goStep(2), pb ? { brandId: pb.id, brand: pb.name } : null);
  }

  /* ----- WhatsApp message builders ----- */
  function makeRef() {
    const d = new Date();
    return "VG-" + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  function buildMessage(ref) {
    const v = S.vehicle, c = S.customer, items = requestItems();
    const wa = c.sameWa ? c.phone : c.whatsapp;
    const m = methodsFor(D.category).find((x) => x.id === D.appt.method);
    const nFiles = D.photos.length + D.diags.length;
    const L = [];
    const hr = "━━━━━━━━━━━━━━━━";
    if (isParts()) {
      L.push("🧩 *VAGenus — SPARE PARTS ORDER*", "Ref: " + ref, hr);
    } else {
      L.push("🚗 *VAGenus — NEW SERVICE REQUEST*", "Ref: " + ref, hr);
    }
    L.push("", "👤 *Customer Information*", "• Name: " + c.name.trim(), "• Phone: " + c.phone.trim(), "• WhatsApp: " + String(wa).trim());
    if (c.email) L.push("• Email: " + c.email.trim());
    L.push("", "🚘 *Vehicle Information*", "• Brand: " + v.brand, "• Model: " + v.model, "• Year: " + v.year, "• Engine: " + v.engine + (v.custom ? " (entered manually)" : ""));
    if (isParts() && D.details.vin) L.push("• VIN: " + D.details.vin.trim().toUpperCase());

    if (isParts()) {
      L.push("", "📦 *Parts Ordered*");
      let k = 0;
      items.forEach((i) => {
        k++;
        if (i.p) {
          const fit = partFits(i.p, v);
          L.push(k + ". " + i.name + " × " + i.qty,
            "   OEM: " + i.oem,
            "   Price: " + money(i.p.price) + " each → " + money(i.price),
            "   Availability: " + stockText(i.p.stock),
            "   Compatibility: " + (fit === true ? "Listed for " + v.brand + " " + v.model : fit === false ? "NOT listed for " + v.brand + " " + v.model + " — please verify" : "Please verify for this vehicle") + " (" + i.p.compat.join(", ") + ")");
        } else {
          L.push(k + ". [REQUEST] " + i.name + " × " + i.qty, "   OEM: " + (i.oem || "not provided"), "   Price: quote requested" + (i.custom.notes ? "\n   Notes: " + i.custom.notes : ""));
        }
      });
      L.push("", "💰 Listed parts subtotal: " + money(estTotal()) + (S.custom.length ? " (+ quotes for requested parts)" : ""));
      if (D.details.problem) L.push("", "📋 *Additional Details*", D.details.problem.trim());
    } else {
      L.push("", "🛠 *Request Information*", "• Category: " + CATS[D.category].label, "• Selected services:");
      items.forEach((i) => L.push("   – " + i.name + " (from " + money(i.price) + ")"));
      L.push("• Estimated from: " + money(estTotal()));
      L.push("• Additional details: " + (D.details.problem ? D.details.problem.trim() : "—"));
      L.push("• VIN: " + (D.details.vin ? D.details.vin.trim().toUpperCase() : "not provided"));
    }
    if (nFiles) L.push("• Attachments: " + nFiles + " image(s) — sending in this chat now");

    L.push("", "📅 *Appointment*",
      "• Preferred date: " + (D.appt.date ? prettyDate(D.appt.date) : "Flexible"),
      "• Preferred time: " + (D.appt.time ? prettyTime(D.appt.time) : "Flexible"),
      "• Service method: " + (m ? m.label : "—"));
    L.push("", "📝 *Additional Notes*", D.details.notes ? D.details.notes.trim() : "—");
    L.push("", hr, "_Request submitted via vagenus website — awaiting confirmation from VAGenus._");
    return L.join("\n");
  }

  function confirmBooking() {
    for (let n = 1; n <= 6; n++) {
      const errs = validateStep(n, false);
      if (errs.length) { toast(errs[0], true); goStep(n); setTimeout(() => validateStep(n, true), 80); return; }
    }
    if (!waReady) { toast("WhatsApp number is not configured.", true); return; }
    const ref = makeRef();
    const msg = buildMessage(ref);
    const url = waLink(msg);
    // Open synchronously inside the click so pop-up blockers allow it.
    const win = window.open(url, "_blank", "noopener");
    const items = requestItems();
    S.requests.unshift({
      ref, created: new Date().toISOString(), category: D.category,
      vehicle: Object.assign({}, S.vehicle),
      items: items.map((i) => ({ name: i.name, qty: i.qty || null, price: i.price, oem: i.oem || null })),
      total: estTotal(), date: D.appt.date, time: D.appt.time,
      method: (methodsFor(D.category).find((x) => x.id === D.appt.method) || {}).label || "",
      message: msg,
    });
    S.requests = S.requests.slice(0, 50);
    if (isParts()) { S.cart = []; S.custom = []; } else { S.selected[D.category] = []; }
    save();
    D.done = { ref, msg, opened: !!win };
    saveDraft();
    route();
  }

  function viewSuccess() {
    const d = D.done;
    return `<section class="section"><div class="container">
      <div class="glass success">
        <div class="badge">${icon("whatsapp")}</div>
        <span class="eyebrow">Almost done</span>
        <h1 class="silver" style="font-size:clamp(1.6rem,4vw,2.4rem);margin:14px 0">Press Send in WhatsApp</h1>
        <p class="muted">We've prepared your request <b class="ref">${esc(d.ref)}</b> in WhatsApp. It reaches us only when you press <b>Send</b> there.</p>
        <ol>
          <li>WhatsApp opens with your full request already written.</li>
          <li>Press <b>Send</b>${D.photos.length + D.diags.length ? ", then attach your photos in the same chat" : ""}.</li>
          <li>VAGenus replies to confirm the time and final price. Your booking is <b>not confirmed</b> until then.</li>
        </ol>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <a class="btn btn-wa" href="${esc(waLink(d.msg))}" target="_blank" rel="noopener">${icon("whatsapp")}${d.opened ? "Open WhatsApp again" : "Open WhatsApp"}</a>
          <button class="btn" data-act="copy-msg">${icon("clipboard")}Copy message</button>
        </div>
        <details style="margin-top:22px;text-align:left"><summary class="small muted" style="cursor:pointer">Show message</summary><div class="msg-preview">${esc(d.msg)}</div></details>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:28px">
          <a class="btn btn-ghost btn-sm" href="#/requests">My requests</a>
          <button class="btn btn-ghost btn-sm" data-act="new-booking">New booking</button>
          <a class="btn btn-ghost btn-sm" href="#/">Home</a>
        </div>
      </div></div></section>`;
  }

  /* ----- My requests ----- */
  function viewRequests() {
    return `
    <section class="page-head"><div class="bg-grid"></div><div class="container">
      <span class="eyebrow">Your garage</span>
      <h1 class="silver" style="margin-top:14px">My Requests</h1>
      <p class="lead">Requests you've sent from this device. Status updates and confirmations come from us on WhatsApp.</p>
    </div></section>
    <section class="container" style="padding-bottom:80px">
      <div class="grid" style="grid-template-columns:320px 1fr;gap:24px;align-items:start" id="reqGrid">
        <div style="display:grid;gap:16px">
          <span class="label">Saved vehicle</span>
          ${vehicleCard(S.vehicle, { change: "car-modal" })}
          ${S.vehicle ? "" : '<button class="btn btn-primary" data-act="car-modal">' + icon("car") + "Select your car</button>"}
        </div>
        <div style="display:grid;gap:16px">
          <span class="label">Request history</span>
          ${S.requests.length ? S.requests.map((r, i) => `
            <article class="glass req-card">
              <div class="top">
                <div style="display:flex;gap:12px;align-items:center"><span class="icon-tile" style="width:40px;height:40px">${icon(CATS[r.category].icon)}</span><div><div class="ref">${esc(r.ref)}</div><div class="small dim">${new Date(r.created).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</div></div></div>
                <span class="chip info status">Sent · awaiting confirmation</span>
              </div>
              <div class="small muted">${esc(vehicleLabel(r.vehicle))} · ${esc(r.vehicle.engine)} · ${esc(CATS[r.category].short)}</div>
              <div style="display:grid;gap:6px">${r.items.map((it) => `<div class="line-item"><span>${esc(it.name)}${it.qty ? " ×" + it.qty : ""}</span><span>${it.price != null ? money(it.price) : "Quote"}</span></div>`).join("")}</div>
              <div class="kv small"><div><span>Appointment</span><span>${r.date ? esc(prettyDate(r.date)) + (r.time ? " · " + prettyTime(r.time) : "") : "Flexible"}${r.method ? " · " + esc(r.method) : ""}</span></div></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${waReady ? `<a class="btn btn-sm btn-wa" href="${esc(waLink(r.message))}" target="_blank" rel="noopener">${icon("whatsapp")}Resend</a><a class="btn btn-sm" href="${esc(waLink("Hi VAGenus, I'm following up on my request " + r.ref + "."))}" target="_blank" rel="noopener">Ask for status</a>` : ""}
                <button class="btn btn-sm btn-ghost" data-act="req-remove" data-i="${i}">${icon("trash")}Remove</button>
              </div>
            </article>`).join("") : `<div class="glass">${emptyState("list", "No requests yet.", '<a class="btn btn-primary btn-sm" href="#/book">Book a service</a>')}</div>`}
        </div>
      </div>
    </section>`;
  }

  function viewNotFound() {
    return `<section class="section"><div class="container">${emptyState("warning", "This page doesn't exist.", '<a class="btn btn-primary" href="#/">Back home</a>')}</div></section>`;
  }

  /* ---------------- router ---------------- */
  const META = {
    "/": ["VAGenus — VAG Coding, Service & Genuine Parts", "Dealer-level coding, expert maintenance and genuine OEM parts for VW, Audi, SEAT, CUPRA, Škoda and Porsche."],
    "/services": ["Services — VAGenus", "ECU coding, programming, feature activation, DSG service and maintenance for Volkswagen Group vehicles."],
    "/parts": ["Spare Parts & Accessories — VAGenus", "Genuine OEM and performance parts for VW, Audi, SEAT, CUPRA, Škoda and Porsche with part numbers and fitment."],
    "/book": ["Book a Service — VAGenus", "Book coding, maintenance or a parts order in minutes. Confirmed on WhatsApp."],
    "/requests": ["My Requests — VAGenus", "Your VAGenus service requests and parts orders."],
  };
  let lastPath = null;
  function route() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [pathPart, anchor] = raw.split("#");
    const [path, qs] = pathPart.split("?");
    const params = new URLSearchParams(qs || "");
    const views = { "/": viewHome, "/services": viewServices, "/parts": viewParts, "/book": viewBook, "/requests": viewRequests };
    const view = views[path] || viewNotFound;
    if (path === "/book" && D.done && lastPath && lastPath !== "/book") resetDraft();
    const main = $("#main");
    main.innerHTML = view(params);
    const meta = META[path] || ["Not found — VAGenus", ""];
    document.title = meta[0];
    const md = $('meta[name="description"]'); if (md && meta[1]) md.setAttribute("content", meta[1]);

    const navKey = path === "/services" ? (params.get("tab") === "maintenance" ? "maintenance" : "coding") : path === "/" ? "home" : path.slice(1);
    $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === navKey));
    $("#mobileNav").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false");

    if (path === "/book" && D.step === 1 && !S.vehicle && !D.done) mountBookSelector();
    if (anchor) { const t = document.getElementById(anchor); if (t) setTimeout(() => t.scrollIntoView({ behavior: "smooth" }), 60); }
    else if (path !== lastPath) window.scrollTo(0, 0);
    lastPath = path;
    observeReveals();
    updateHeader();
  }

  let io = null;
  function observeReveals() {
    const els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    if (!io) io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    els.forEach((e, i) => { e.style.transitionDelay = Math.min(i % 4, 3) * 70 + "ms"; io.observe(e); });
  }

  /* ---------------- actions ---------------- */
  const A = Object.assign({}, selectorActions, {
    "close-modal": () => closeOverlays(),
    "close-modal-nav": () => closeOverlays(),
    "go": (el) => { location.hash = el.dataset.href; },
    "car-modal": () => openCarModal(),
    "veh-change": () => { S.vehicle = null; save(); refreshWizard(); },
    "brand-start": (el, e) => { e.preventDefault(); S.vehicle = null; save(); resetDraft(); SEL.pendingBrand = el.dataset.id; if (location.hash === "#/book") route(); else location.hash = "#/book"; },
    "wa-chat": () => {
      if (!waReady) return toast("WhatsApp number not configured yet.", true);
      window.open(waLink("Hi VAGenus, I have a question" + (S.vehicle ? " about my " + vehicleLabel(S.vehicle) + " (" + S.vehicle.engine + ")" : "") + "."), "_blank", "noopener");
    },
    "svc-toggle": (el) => {
      const cat = el.dataset.cat, id = el.dataset.id, arr = S.selected[cat];
      const i = arr.indexOf(id);
      if (i >= 0) arr.splice(i, 1); else arr.push(id);
      save();
      if ($("#stepPanel")) refreshWizard(); else { const y = window.scrollY; route(); window.scrollTo(0, y); }
    },
    "svc-book": (el) => { location.hash = "#/book?cat=" + el.dataset.cat + "&svc=" + el.dataset.id; },
    "go-book": (el) => { location.hash = "#/book?cat=" + el.dataset.cat; },
    "part-cat": (el) => { UI.partCat = el.dataset.val; rerenderKeepScroll(); },
    "fit-toggle": () => { UI.fitOnly = !UI.fitOnly; rerenderKeepScroll(); },
    "prod-open": (el) => productModal(partById(el.dataset.id)),
    "cart-add": (el) => {
      const p = partById(el.dataset.id); addToCart(p.id); toast(p.name + " added to your order");
      if (el.dataset.close) closeOverlays();
      afterCartChange();
    },
    "qty": (el) => {
      const i = S.cart.find((x) => x.id === el.dataset.id); if (!i) return;
      i.qty = Math.max(0, Math.min(99, i.qty + Number(el.dataset.d)));
      if (!i.qty) S.cart = S.cart.filter((x) => x !== i);
      save(); afterCartChange();
    },
    "cart-remove": (el) => { S.cart = S.cart.filter((x) => x.id !== el.dataset.id); save(); afterCartChange(); },
    "custom-remove": (el) => { S.custom = S.custom.filter((x) => x.cid !== el.dataset.id); save(); afterCartChange(); },
    "step-goto": (el) => { const n = Number(el.dataset.n); if (n <= D.maxStep) goStep(n); },
    "step-back": () => goStep(Math.max(1, D.step - 1)),
    "step-next": () => {
      const errs = validateStep(D.step, true);
      if (errs.length) return toast(errs[0], true);
      goStep(D.step + 1);
    },
    "cat-pick": (el) => { if (D.category !== el.dataset.val) { D.category = el.dataset.val; D.appt.method = ""; } refreshWizard(); },
    "method-pick": (el) => { D.appt.method = el.dataset.val; refreshWizard(); },
    "date-pick": (el) => {
      if (D.appt.date === el.dataset.val && isParts()) { D.appt.date = ""; D.appt.time = ""; }
      else { D.appt.date = el.dataset.val; D.appt.time = ""; }
      const sx = $(".days") ? $(".days").scrollLeft : 0;
      refreshWizard(); if ($(".days")) $(".days").scrollLeft = sx;
    },
    "time-pick": (el) => { D.appt.time = el.dataset.val; const sx = $(".days").scrollLeft; refreshWizard(); $(".days").scrollLeft = sx; },
    "file-remove": (el) => { const arr = D[el.dataset.key]; const f = arr.splice(Number(el.dataset.i), 1)[0]; if (f) URL.revokeObjectURL(f.url); refreshWizard(); },
    "confirm": () => confirmBooking(),
    "copy-msg": () => {
      const t = D.done && D.done.msg; if (!t) return;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Message copied"), () => toast("Couldn't copy — select the text manually", true));
    },
    "new-booking": () => { resetDraft(); route(); },
    "req-remove": (el) => { S.requests.splice(Number(el.dataset.i), 1); save(); route(); },
  });
  function rerenderKeepScroll() { const y = window.scrollY; route(); window.scrollTo(0, y); }
  function afterCartChange() {
    if ($("#cartDrawer").classList.contains("open")) renderCart();
    if ($("#stepPanel")) refreshWizard();
    else if (location.hash.startsWith("#/parts")) {
      const y = window.scrollY; const ae = document.activeElement && document.activeElement.id;
      route(); window.scrollTo(0, y); if (ae && $("#" + ae)) $("#" + ae).focus();
    }
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const fn = A[el.dataset.act];
    if (fn) { if (el.tagName === "BUTTON") e.preventDefault(); fn(el, e); }
  });

  // two-way binding for wizard inputs (no re-render, keeps focus)
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "svcSearch") { UI.svcQuery = t.value; const grid = $("#svcGrid"); const tab = new URLSearchParams(location.hash.split("?")[1]).get("tab") === "maintenance" ? "maintenance" : "coding"; const q = t.value.toLowerCase(); const list = svcList(tab).filter((s) => !q || (s.name + " " + s.desc).toLowerCase().includes(q)); grid.innerHTML = list.length ? list.map((s) => serviceCard(tab, s)).join("") : emptyState("search", "No services match “" + esc(t.value) + "”."); return; }
    if (t.id === "partSearch") { UI.partQuery = t.value; clearTimeout(t._d); t._d = setTimeout(() => { const pos = t.selectionStart; rerenderKeepScroll(); const n = $("#partSearch"); n.focus(); n.setSelectionRange(pos, pos); }, 180); return; }
    const b = t.dataset.bind;
    if (!b) return;
    const [obj, key] = b.split(".");
    const target = obj === "customer" ? S.customer : D[obj];
    target[key] = t.value;
    if (obj === "customer") LS.set("vg_customer", S.customer); else saveDraft();
    const f = t.closest(".field"); if (f) f.classList.remove("invalid");
    if (t.id === "f-phone" && S.customer.sameWa) { const w = $("#f-wa"); if (w) w.value = t.value; }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "partSort") { UI.partSort = t.value; rerenderKeepScroll(); return; }
    if (t.id === "f-same") { S.customer.sameWa = t.checked; if (!t.checked && !S.customer.whatsapp) S.customer.whatsapp = S.customer.phone; LS.set("vg_customer", S.customer); refreshWizard(); return; }
    if (t.dataset.files) addFiles(t.dataset.files, t.files);
  });
  function addFiles(key, list) {
    const arr = D[key];
    Array.from(list || []).filter((f) => /^image\//.test(f.type)).slice(0, 6 - arr.length).forEach((f) => arr.push({ name: f.name, url: URL.createObjectURL(f) }));
    if ((list || []).length > 6) toast("Up to 6 images per field", true);
    refreshWizard();
  }
  document.addEventListener("dragover", (e) => { const z = e.target.closest("[data-drop]"); if (z) { e.preventDefault(); z.classList.add("drag"); } });
  document.addEventListener("dragleave", (e) => { const z = e.target.closest("[data-drop]"); if (z) z.classList.remove("drag"); });
  document.addEventListener("drop", (e) => { const z = e.target.closest("[data-drop]"); if (z) { e.preventDefault(); addFiles(z.dataset.drop, e.dataTransfer.files); } });

  document.addEventListener("submit", (e) => {
    if (e.target.id !== "reqPartForm") return;
    e.preventDefault();
    const name = $("#rp-name").value.trim();
    $("#rp-name").closest(".field").classList.toggle("invalid", name.length < 2);
    if (name.length < 2) return $("#rp-name").focus();
    S.custom.push({ cid: "c" + Date.now().toString(36), name, oem: $("#rp-oem").value.trim().toUpperCase(), qty: Math.max(1, Math.min(99, Number($("#rp-qty").value) || 1)), notes: $("#rp-notes").value.trim() });
    save();
    e.target.reset();
    toast("Part request added to your order");
    openCart();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOverlays();
    if (e.key === "Tab") { // simple focus trap for open overlays
      const box = $("#modal.open") || $("#cartDrawer.open");
      if (!box) return;
      const f = $$("a[href], button:not([disabled]), input, select, textarea", box).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  $("#scrim").addEventListener("click", closeOverlays);
  $("#cartBtn").addEventListener("click", openCart);
  $("#myCarBtn").addEventListener("click", () => openCarModal());
  $("#fabWa").addEventListener("click", () => A["wa-chat"]());
  $("#menuBtn").addEventListener("click", () => {
    const open = $("#mobileNav").classList.toggle("open");
    $("#menuBtn").setAttribute("aria-expanded", String(open));
    $("#menuBtn").innerHTML = icon(open ? "close" : "menu");
  });
  window.addEventListener("hashchange", () => { $("#menuBtn").innerHTML = icon("menu"); route(); });

  renderChrome();
  route();
})();
