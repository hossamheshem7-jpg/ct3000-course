/* =========================================================
   CT3000 Course — app logic
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    }
  };

  /* ---------- Theme ---------- */
  const themeBtn = $("#themeBtn");
  const savedTheme = store.get("ct3000:theme", null);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeBtn) themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
    store.set("ct3000:theme", theme);
  }
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));
  themeBtn && themeBtn.addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---------- Mobile navigation ---------- */
  const menuBtn = $("#menuBtn");
  const scrim = $("#scrim");
  function closeNav() {
    document.body.classList.remove("nav-open");
    menuBtn && menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn && menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  scrim && scrim.addEventListener("click", closeNav);
  $$(".side-link").forEach(a => a.addEventListener("click", closeNav));

  /* ---------- Progress ---------- */
  const DONE_KEY = "ct3000:done";
  const doneSet = new Set(store.get(DONE_KEY, []));
  const boxes = $$("input.done");
  const progressText = $("#progressText");
  const progressBar = $("#progressBar");
  const sideProgress = $("#sideProgress");

  function updateProgress() {
    const total = boxes.length || 1;
    const done = boxes.filter(b => b.checked).length;
    const pct = Math.round((done / total) * 100);
    if (progressText) progressText.textContent = pct + "%";
    if (progressBar) progressBar.style.width = pct + "%";
    if (sideProgress) sideProgress.style.width = pct + "%";
    $$(".side-link[data-module]").forEach(link => {
      link.classList.toggle("done", doneSet.has(link.dataset.module));
    });
    store.set(DONE_KEY, Array.from(doneSet));
  }
  boxes.forEach(box => {
    box.checked = doneSet.has(box.dataset.module);
    box.addEventListener("change", () => {
      if (box.checked) doneSet.add(box.dataset.module);
      else doneSet.delete(box.dataset.module);
      updateProgress();
    });
  });
  updateProgress();

  /* ---------- Scroll spy ---------- */
  const sections = $$("main section[id]");
  const sideLinks = $$(".side-link");
  let ticking = false;
  function spy() {
    const y = window.scrollY + 110;
    let current = sections[0];
    sections.forEach(sec => { if (sec.offsetTop <= y) current = sec; });
    sideLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current.id);
    });
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(spy); ticking = true; }
  }, { passive: true });
  spy();

  /* ---------- Print ---------- */
  const printBtn = $("#printBtn");
  printBtn && printBtn.addEventListener("click", () => {
    $$("details").forEach(d => { d.open = true; });
    setTimeout(() => window.print(), 80);
  });

  /* =========================================================
     GRAPHS
     ========================================================= */
  const graphs = [
    {
      title: "8RD — ربط سليم", verdict: "good", vlabel: "مقبول",
      mt: 10, mq: 100, ref: 8, min: 25, opt: 60, max: 80, win: 90,
      box: [6.3, 7.3, 10, 20], sh: [6.7, 14],
      p: [[0, 2], [1, 4], [2, 6], [3, 8], [4, 9], [5, 10], [6, 11], [6.7, 14], [6.9, 22], [7.1, 34], [7.35, 46], [7.6, 54], [7.85, 60]],
      note: "اقتراب مستقيم، كتف داخل الصندوق، ثم صعود حاد إلى Optimum. 8RD عادة يحقق 3 لفات أو أكثر بعد Optimum."
    },
    {
      title: "8RD — متصالب (Cross-thread)", verdict: "bad", vlabel: "مرفوض",
      mt: 10, mq: 100, ref: 8, min: 25, opt: 60, max: 80, win: 90,
      box: [6.3, 7.3, 10, 20], sh: null,
      p: [[0, 2], [0.2, 8], [0.4, 18], [0.6, 30], [0.8, 44], [1.0, 54], [1.2, 60]],
      note: "بلغ Optimum بعد ~1.2 لفة فقط بدل 3+. أسنان دخلت في غير مسارها — يجب الفك."
    },
    {
      title: "8RD — Collar Turned", verdict: "bad", vlabel: "مرفوض",
      mt: 10, mq: 100, ref: 8, min: 25, opt: 60, max: 80, win: 90,
      box: [6.3, 7.3, 10, 20], sh: [4.7, 14],
      p: [[0, 2], [1, 4], [2, 6], [3, 8], [4, 10], [4.7, 14], [4.9, 20], [5.1, 15], [5.4, 24], [5.7, 17], [6.0, 27], [6.4, 38], [6.8, 48], [7.3, 58]],
      note: "تقلبات وهبوط متكرر مع دوران الكولار أثناء الربط. يُسجَّل التعليق ويُرفض."
    },
    {
      title: "8RD — Galling", verdict: "bad", vlabel: "أوقف فورًا",
      mt: 10, mq: 100, ref: 8, min: 25, opt: 60, max: 80, win: 90,
      box: [6.3, 7.3, 10, 20], sh: [4.6, 14],
      p: [[0, 2], [1.5, 5], [3, 9], [4, 11], [4.6, 14], [5.0, 22], [5.2, 14], [5.5, 25], [5.8, 16], [6.1, 27], [6.4, 18], [6.7, 29], [7.0, 20], [7.3, 31]],
      note: "تذبذب صعودًا وهبوطًا بدون حركة كولار = تآكل الأسنان (Galling). أوقف الربط وافك فورًا."
    },
    {
      title: "8RD — Elevator Spike", verdict: "bad", vlabel: "لا تُقبل",
      mt: 10, mq: 100, ref: 8, min: 25, opt: 60, max: 80, win: 90,
      box: [6.3, 7.3, 10, 20], sh: [3.9, 10],
      p: [[0, 2], [1, 4], [2, 6], [3, 8], [3.9, 10], [3.98, 55], [4.02, 92], [4.1, 94], [4.25, 20], [4.5, 30], [4.8, 38]],
      note: "ارتفاع عمودي مفاجئ بعد ~4 لفات بسبب نزول الرفّاعات على أعلى الوصلة. أعد الشد بعد رفعها."
    },
    {
      title: "VAM Top/Ace — ربط سليم", verdict: "good", vlabel: "مقبول",
      mt: 3, mq: 100, ref: 2.5, min: null, opt: 85, max: 95, win: 100,
      box: [1.45, 2.25, 5, 70], sh: [1.62, 12],
      p: [[0, 1], [0.4, 2], [0.8, 3], [1.2, 4], [1.45, 6], [1.6, 12], [1.72, 30], [1.85, 50], [2.0, 68], [2.15, 78], [2.35, 84], [2.5, 85]],
      note: "كتف داخل صندوق 5–70% من Optimum، وصعود حاد إلى الهدف. (الرسم تخطيطي — Delta Turns الحقيقي كسر من لفة.)"
    },
    {
      title: "VAM — Yielding (خضوع)", verdict: "bad", vlabel: "مرفوض",
      mt: 3, mq: 100, ref: 2.5, min: null, opt: 85, max: 95, win: 100,
      box: [1.45, 2.25, 5, 70], sh: [1.62, 12],
      p: [[0, 1], [0.4, 2], [0.8, 3], [1.2, 4], [1.45, 6], [1.6, 12], [1.72, 30], [1.85, 50], [2.0, 68], [2.15, 78], [2.35, 83], [2.5, 80], [2.65, 77], [2.8, 74]],
      note: "نهاية المنحنى تتراخى للأسفل (الكتف يخضع). Delta Turns غالبًا ≥ .100 — فك وافحص."
    },
    {
      title: "VAM — Dope Squeeze", verdict: "bad", vlabel: "مرفوض",
      mt: 3, mq: 100, ref: 2.5, min: null, opt: 85, max: 95, win: 100,
      box: [1.45, 2.25, 5, 70], sh: [1.7, 5],
      p: [[0, 1], [0.4, 2], [0.8, 3], [1.2, 4], [1.45, 6], [1.55, 9], [1.63, 6], [1.7, 5], [1.8, 12], [1.95, 30], [2.1, 55], [2.25, 75], [2.4, 85]],
      note: "الكتف يقع تحت انخفاض في الرسم (انضغاط المعجون). شائع مع حلقات التفلون وTC-II — يُرفض."
    },
    {
      title: "VAM — Shoulder High", verdict: "bad", vlabel: "مرفوض",
      mt: 3, mq: 100, ref: 2.5, min: null, opt: 85, max: 95, win: 100,
      box: [1.45, 2.25, 5, 70], sh: [1.8, 74],
      p: [[0, 1], [0.4, 2], [0.8, 3], [1.2, 4], [1.45, 6], [1.6, 40], [1.72, 60], [1.8, 74], [1.95, 80], [2.15, 88], [2.35, 92]],
      note: "الكتف فوق الحد الأعلى (70%). يُفك ويُفحص؛ غالبًا ينجح عند الإعادة."
    },
    {
      title: "VAM — Shoulder Low", verdict: "bad", vlabel: "مرفوض",
      mt: 3, mq: 100, ref: 2.5, min: null, opt: 85, max: 95, win: 100,
      box: [1.45, 2.25, 5, 70], sh: [1.7, 3],
      p: [[0, 1], [0.4, 2], [0.8, 3], [1.2, 3.5], [1.5, 3], [1.7, 3], [1.85, 12], [2.0, 45], [2.2, 72], [2.4, 85]],
      note: "الكتف تحت الحد الأدنى (5%). يُفك ويُفحص؛ غالبًا يتحسن الرسم عند الإعادة."
    },
    {
      title: "K-Fox — Pre-engagement", verdict: "warn", vlabel: "تحقق",
      mt: 3, mq: 100, ref: 2.5, min: null, opt: 85, max: 95, win: 100,
      box: [1.5, 2.2, 5, 70], sh: [1.82, 35],
      p: [[0, 1], [0.4, 2], [0.8, 15], [1.1, 10], [1.4, 8], [1.65, 12], [1.82, 35], [2.0, 55], [2.2, 75], [2.4, 85]],
      note: "ظهور كتف مسبق (Pre-engagement) في أول ربط قد يكون طبيعيًا لـ K-Fox — تحقق من السجل والقيم."
    }
  ];

  const NS = "http://www.w3.org/2000/svg";
  function el(name, attrs = {}) {
    const node = document.createElementNS(NS, name);
    Object.keys(attrs).forEach(k => node.setAttribute(k, attrs[k]));
    return node;
  }

  function renderGraph(spec, index) {
    const W = 440, H = 270, L = 48, R = 66, T = 16, B = 42;
    const iw = W - L - R, ih = H - T - B;
    const x = v => L + (v / spec.mt) * iw;
    const y = v => T + ih - (v / spec.mq) * ih;

    const fig = document.createElement("figure");
    fig.className = "graph-card";

    const head = document.createElement("div");
    head.className = "graph-head";
    const h4 = document.createElement("h4");
    h4.textContent = spec.title;
    const badge = document.createElement("span");
    badge.className = "verdict " + spec.verdict;
    badge.textContent = spec.vlabel;
    head.append(h4, badge);

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "رسم توضيحي: " + spec.title
    });

    // grid
    for (let i = 1; i <= 4; i++) {
      svg.appendChild(el("line", { x1: L, x2: W - R, y1: T + (ih / 5) * i, y2: T + (ih / 5) * i, class: "g-grid" }));
    }
    const xSteps = spec.mt <= 3 ? spec.mt : 5;
    for (let i = 1; i <= xSteps; i++) {
      svg.appendChild(el("line", { x1: L + (iw / xSteps) * i, x2: L + (iw / xSteps) * i, y1: T, y2: T + ih, class: "g-grid" }));
    }

    // axes
    svg.appendChild(el("line", { x1: L, y1: T, x2: L, y2: T + ih, class: "g-axis" }));
    svg.appendChild(el("line", { x1: L, y1: T + ih, x2: W - R, y2: T + ih, class: "g-axis" }));

    // horizontal criteria lines (+ labels in the right gutter, no clipping)
    const lines = [
      { v: spec.win, cls: "g-max", label: "Window" },
      { v: spec.max, cls: "g-max", label: "Max" },
      { v: spec.opt, cls: "g-opt", label: "Optimum" },
      { v: spec.min, cls: "g-min", label: "Min" },
      { v: spec.ref, cls: "g-ref", label: "Ref" }
    ];
    const placed = [];
    lines.forEach(ln => {
      if (ln.v === null || ln.v === undefined) return;
      const ly = y(ln.v);
      svg.appendChild(el("line", { x1: L, x2: W - R, y1: ly, y2: ly, class: ln.cls }));
      placed.push({ ln, ly, ty: ly });
    });
    // keep labels readable when criteria sit close together
    placed.forEach(p => { p.ty = Math.min(Math.max(p.ty, T + 9), T + ih - 11); });
    placed.sort((a, b) => a.ty - b.ty);
    for (let i = 1; i < placed.length; i++) {
      if (placed[i].ty - placed[i - 1].ty < 16) placed[i].ty = placed[i - 1].ty + 16;
    }
    if (placed.length) {
      const over = placed[placed.length - 1].ty - (T + ih - 10);
      if (over > 0) placed.forEach(p => { p.ty -= over; });
    }
    placed.forEach(p => {
      const t = el("text", {
        x: W - R + 8, y: p.ty + 3, "text-anchor": "start",
        direction: "ltr", class: "g-crit"
      });
      t.textContent = p.ln.label;
      svg.appendChild(t);
    });

    // shoulder box
    if (spec.box) {
      const [bx1, bx2, by1, by2] = spec.box;
      svg.appendChild(el("rect", {
        x: x(bx1), y: y(by2),
        width: Math.max(2, x(bx2) - x(bx1)),
        height: Math.max(2, y(by1) - y(by2)),
        class: "g-box"
      }));
    }

    // curve
    const pts = spec.p.map(([px, py]) => `${x(px).toFixed(1)},${y(py).toFixed(1)}`).join(" ");
    svg.appendChild(el("polyline", { points: pts, class: "g-curve " + spec.verdict }));

    // shoulder marker (dot + dashed drop line; explained by the key below)
    if (spec.sh) {
      const [sx, sy] = spec.sh;
      const syp = y(sy);
      svg.appendChild(el("line", { x1: x(sx), x2: x(sx), y1: syp, y2: T + ih, class: "g-dash" }));
      svg.appendChild(el("circle", { cx: x(sx), cy: syp, r: 4.5, class: "g-sh" }));
    }

    // axis labels
    const xl = el("text", { x: L + iw / 2, y: H - 10, "text-anchor": "middle", class: "g-lab" });
    xl.textContent = "اللفات";
    svg.appendChild(xl);
    const yl = el("text", { x: 14, y: T + ih / 2, "text-anchor": "middle", class: "g-lab", transform: `rotate(-90 14 ${T + ih / 2})` });
    yl.textContent = "العزم";
    svg.appendChild(yl);

    // x ticks
    const tickStep = spec.mt <= 3 ? 1 : 2;
    for (let v = 0; v <= spec.mt; v += tickStep) {
      const t = el("text", { x: x(v), y: T + ih + 13, "text-anchor": "middle", class: "g-tick" });
      t.textContent = v;
      svg.appendChild(t);
    }

    const note = document.createElement("p");
    note.className = "graph-note";
    note.textContent = spec.note;

    const key = document.createElement("div");
    key.className = "graph-key";
    if (spec.sh) {
      const s = document.createElement("span");
      s.innerHTML = '<b class="k-sh"></b> Shoulder';
      key.appendChild(s);
    }
    if (spec.box) {
      const b = document.createElement("span");
      b.innerHTML = '<b class="k-box"></b> Shoulder Box';
      key.appendChild(b);
    }
    if (key.childElementCount) fig.append(head, svg, key, note);
    else fig.append(head, svg, note);
    return fig;
  }

  const gallery = $("#graphGallery");
  if (gallery) {
    graphs.forEach((g, i) => gallery.appendChild(renderGraph(g, i)));
  }

  /* =========================================================
     GLOSSARY
     ========================================================= */
  const glossary = [
    ["Torque Turn", "نظام يراقب ويسجّل العزم مقابل اللفات أثناء ربط الوصلات."],
    ["Torque", "قوة الشد/اللي المطبقة على الوصلة، وتُقاس بـ ft-lbs."],
    ["Turns", "عدد اللفات الكلي من بداية الربط."],
    ["Makeup", "عملية ربط الوصلة (Pin في Box)."],
    ["Pin / Box", "الطرف الذكري (Pin) والأنثوي (Box) للوصلة."],
    ["Shoulder", "لحظة تلامس سطحَي المعدن وتوقف تقدّم اللفات."],
    ["Delta Turns", "اللفات من نقطة الكتف حتى الذروة — المعيار الأساسي للقبول."],
    ["Delta Torque", "العزم من نقطة الكتف حتى قيمة الذروة على الرسم."],
    ["Optimum Torque", "العزم المستهدف المثالي للوصلة."],
    ["Minimum Torque", "أقل عزم مقبول للوصلة."],
    ["Maximum Torque", "أعلى عزم مسموح — لا يجوز تجاوزه."],
    ["Window Torque", "سقف أعلى من Maximum يوفّر هامش أمان."],
    ["Dump Torque", "العزم الذي عنده يفتح صمام التصريف فيوقف الربط."],
    ["Reference Torque", "العزم الذي يبدأ عنده رسم المنحنى."],
    ["High / Low Shoulder", "أعلى وأدنى عزم مقبول لتكوّن الكتف."],
    ["Shoulder Box", "منطقة على الرسم (عزم × لفات) يجب أن يقع فيها الكتف."],
    ["Load Cell", "حساس يقيس العزم (ضغط أو شد)."],
    ["Cell Sensitivity", "قيمة معايرة الخلية المكتوبة عليها."],
    ["Cell Capacity", "سعة الخلية (مثل 10K أو 20K)."],
    ["Encoder", "عدّاد اللفات (بصري أو تقاربي)."],
    ["Proximity Switch", "حساس تقاربي يعدّ اللفات عبر المغناطيس."],
    ["Dump Valve", "صمام يفتح عند عزم الإيقاف لوقف المفتاح."],
    ["Tong", "المفتاح الهيدروليكي الذي يلف الأنبوب."],
    ["Arm Length", "المسافة من مركز فكي المفتاح إلى نقطة قياس العزم."],
    ["Counts per Turn", "عدد النبضات التي يسجّلها العدّاد لكل لفة."],
    ["Cross-threading", "ربط متصالب — الأسنان تدخل في غير مسارها."],
    ["Dope", "معجون تشحيم على الأسنان لتقليل الاحتكاك."],
    ["Back Out", "فك الوصلة وإخراجها."],
    ["Break Out Mode", "وضع تسجيل عزم فك الوصلة."],
    ["Hand Chart", "سجل ورقي يدوّن فيه المشغّل أحداث الوظيفة وعدّ الأنابيب."],
    ["Pipe Tally", "عدّ الأنابيب وأطوالها النازلة في البئر."],
    ["Company Man", "ممثل شركة النفط المسؤول عن العمليات على الموقع."],
    ["Pipe Rep.", "ممثل مورد الأنابيب الذي يعتمد الوصلات المشكوك فيها."],
    ["JSA", "تحليل سلامة العمل قبل تنفيذ المهمة."],
    ["Frequency Distribution", "توزيع تكرارى إحصائي (متوسط وانحراف معياري)."],
    ["PDF Report", "ملف تقرير محمول يُسلَّم للعميل إلكترونيًا."],
    ["Torque Time", "برنامج يرسم العزم مقابل الزمن بدل اللفات."],
    ["VVO1", "صمام الإيقاف (Dump Valve) الذي يفتح عند عزم الإيقاف."],
    ["Pup Joint", "قطعة أنبوب قصيرة تُستخدم لضبط الطول."],
    ["Cal Sheet", "ورقة معايرة خلية الحمل التي تحمل قيمتها."],
    ["Rig Up / Rig Down", "تركيب النظام على الموقع / فكّه بعد انتهاء العمل."],
    ["Breakout", "فك الوصلة (عكس Makeup)."]
  ];

  const list = $("#glossaryList");
  const search = $("#glossarySearch");
  const count = $("#glossaryCount");
  function renderGlossary(filter) {
    if (!list) return;
    const q = (filter || "").trim().toLowerCase();
    list.innerHTML = "";
    const items = glossary.filter(([term, def]) =>
      !q || term.toLowerCase().includes(q) || def.toLowerCase().includes(q)
    );
    items.forEach(([term, def]) => {
      const wrap = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = term;
      const dd = document.createElement("dd");
      dd.textContent = def;
      wrap.append(dt, dd);
      list.appendChild(wrap);
    });
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "لا توجد نتائج مطابقة.";
      list.appendChild(empty);
    }
    if (count) count.textContent = items.length + " مصطلحًا";
  }
  renderGlossary("");
  search && search.addEventListener("input", () => renderGlossary(search.value));

  /* =========================================================
     ERROR CATALOG
     ========================================================= */
  const errors = [
    {
      code: "E-01", cat: "hw", title: "Load Cell — قراءة عزم خاطئة أو صفر", page: "ص 123",
      symptom: "لا يظهر عزم إطلاقًا، أو قراءة غير منطقية/ثابتة، أو إنذار عزم قبل بدء الربط.",
      causes: [
        "كابل خلية غير مناسب: Compression مقابل Tension.",
        "قيمة Sensitivity في البرنامج لا تطابق ورقة المعايرة.",
        "كابل الخلية تالف أو دخل فيه الزيت/الماء (تسريب).",
        "وصلة Flange في الـ Remote تالفة.",
        "مصادر أخرى: الـ Remote، صندوق التغذية، كابل CT."
      ],
      fix: [
        "تحقق من استخدام الكابل الصحيح للضغط أو الشد.",
        "طابق Cell Sensitivity مع Cal Sheet.",
        "نظّف الكابل بـ Contact Cleaner أو استبدله إن كان تالفًا/مبللًا.",
        "افحص وصلة Flange في الـ Remote واستبدلها إن تلفت.",
        "استبدل بالترتيب: Remote ← صندوق التغذية ← كابل CT.",
        "صفّر الإشارة (Ctrl+Alt+Z أو Alt+Z) وأعد الاختبار."
      ]
    },
    {
      code: "E-02", cat: "hw", title: "Encoder — لا عدّادات للفات", page: "ص 124",
      symptom: "المفتاح يلف لكن البرنامج لا يسجّل أي لفات.",
      causes: [
        "البرنامج في وضع Torque Time بدل Torque Turn.",
        "كابل المشفّر تالف أو ملوث بالزيت/الماء.",
        "الجلبة المسننة (Knurl Sleeve) مرتخية على عمود المشفّر.",
        "مصادر أخرى: Remote، صندوق التغذية، كابل CT."
      ],
      fix: [
        "تأكد أن نوع البرنامج Torque Turn وليس Torque Time.",
        "افحص الكابل والموصل من التلف والرطوبة.",
        "اختبر المشفّر يدويًا من داخل البرنامج.",
        "اربط الجلبة المسننة أو بدّلها.",
        "ثم استبدل: Remote ← صندوق التغذية ← كابل CT."
      ]
    },
    {
      code: "E-03", cat: "hw", title: "Proximity Switch — لا عدّادات", page: "ص 125",
      symptom: "لا تُسجَّل لفات عند استخدام الحساس التقاربي.",
      causes: [
        "البرنامج في وضع Torque Time.",
        "الكابل أو الموصل تالف/ملوث بالزيت أو الماء.",
        "نهاية المغناطيس في الحساس مكسورة أو تالفة.",
        "الجلبة المسننة مرتخية على عمود المشفّر.",
        "Remote أو صندوق التغذية أو كابل CT."
      ],
      fix: [
        "تأكد من وضع Torque Turn.",
        "افحص الكابل والموصل.",
        "افحص نهاية المغناطيس ألا تكون مكسورة.",
        "اختبر الحساس يدويًا من البرنامج.",
        "اربط الجلبة ثم استبدل المصادر بالترتيب."
      ]
    },
    {
      code: "E-04", cat: "hw", title: "Dump Valve — لا يفتح / لا يوقف الربط", page: "ص 126",
      symptom: "عزم الإيقاف يتحقق لكن المفتاح يستمر في الشد ولا يفتح الصمام.",
      causes: [
        "صمام VVO1 عالق.",
        "كابل الصمام مقطوع أو تالف.",
        "صندوق التغذية لا يغذي دائرة الصمام.",
        "الـ Remote لا يرسل أمر الفتح."
      ],
      fix: [
        "أدخل دبوسًا صغيرًا في الثقب بساق VVO1 لتحريك الصمام يدويًا.",
        "إن لم يفتح → استخدم الصمام الاحتياطي.",
        "افحص الكابل واستبدله إن كان مقطوعًا ثم أعد اختبار الدائرة.",
        "اختبر: إن لم يضئ الأحمر مع الصمام → استبدل صندوق التغذية.",
        "إن استمر → استبدل الـ Remote بوحدة احتياطية وأعد الاختبار."
      ]
    },
    {
      code: "E-05", cat: "hw", title: "Com Port Error — رسالة خطأ في شاشة البدء", page: "ص 127",
      symptom: "رسالة Com Port Error تظهر عند محاولة الاتصال بالنظام.",
      causes: [
        "كابل CT غير محكم أو تالف.",
        "كابل Serial أو منفذ COM في الحاسوب تالف.",
        "كابل Netcom معيب.",
        "الـ Remote أو صندوق التغذية معيب.",
        "الحاسوب نفسه."
      ],
      fix: [
        "افصل كابل CT وأعد توصيله.",
        "افحص كابل CT وتأكد من إحكام الطرفين.",
        "افحص كابل Serial ودبابيس المنفذ؛ إن تلفت → استبدل الحاسوب.",
        "استبدل كابل Netcom.",
        "استبدل الـ Remote.",
        "استبدل صندوق التغذية.",
        "أخيرًا استبدل الحاسوب."
      ]
    },
    {
      code: "E-06", cat: "hw", title: "تجمّد البرنامج بسبب شريط المهام", page: "ص 128",
      symptom: "البرنامج لا يستجيب، والشريط العلوي للنافذة رمادي.",
      causes: [
        "نقرة بالفأرة داخل شريط المهام السفلي → Windows يعلّق البرنامج."
      ],
      fix: [
        "انظر إلى الشريط العلوي: رمادي = البرنامج مجمّد.",
        "انقر على الشريط العلوي حتى يعود أزرق.",
        "انقر مزدوجًا أيقونة CT3000 في شريط المهام.",
        "أكمل العمل من أي زر برمجي.",
        "وقاية: أبعد مؤشر الفأرة عن شريطي المهام العلوي والسفلي."
      ]
    },
    {
      code: "E-07", cat: "hw", title: "Alarm Trip — إنذار عزم قبل التسجيل", page: "ص 37–107",
      symptom: "إنذار عزم يظهر قبل بدء الربط، أو رفض بدء التسجيل مع قراءة عزم ثابتة.",
      causes: [
        "الخلية محمّلة أو كابلها مضغوط.",
        "رطوبة أو زيت داخل الكابل.",
        "الإشارة غير مصفّرة.",
        "Sensitivity غير صحيحة.",
        "عيب في الخلية أو الـ Remote أو الكابل."
      ],
      fix: [
        "أزل أي حمل ميكانيكي عن الخلية.",
        "افحص الكابل والوصلة.",
        "صفّر الإشارة (Ctrl+Alt+Z أو Alt+Z).",
        "تحقق من Sensitivity مقابل Cal Sheet.",
        "إن استمر الإنذار: افحص الخلية ثم الكابل ثم الـ Remote."
      ]
    },
    {
      code: "E-08", cat: "hw", title: "لا يبدأ التسجيل / لا يظهر رسم", page: "ص 37–107",
      symptom: "يبدأ الربط لكن لا يظهر منحنى على الشاشة.",
      causes: [
        "لم يُضغط زر Start a Makeup.",
        "خيار Automatic Start ينتظر ¼ عزم الإيقاف أو 1/8 لفة.",
        "البرنامج في وضع Torque Time أو إعداد خاطئ."
      ],
      fix: [
        "اضغط Start a Makeup يدويًا.",
        "إن كان Automatic Start مفعّلًا فانتظر تجاوز العتبة.",
        "راجع Job Options ونوع البرنامج.",
        "تأكد من وصول إشارتي العزم واللفات."
      ]
    },
    {
      code: "E-09", cat: "hw", title: "This job is empty — رسالة مجلد فارغ", page: "ص 37–107",
      symptom: "عند اختيار مجلد وظيفة تظهر رسالة أن الوظيفة فارغة.",
      causes: [
        "المجلد (من أصل 100 مجلد) لا يحتوي وظيفة محفوظة."
      ],
      fix: [
        "اختر مجلدًا آخر يحمل وظيفة.",
        "أو أدخل قيم الوظيفة واحفظها قبل البدء.",
        "هذه رسالة معلومات وليست عطلًا."
      ]
    },
    {
      code: "G-01", cat: "graph", title: "8RD — Cross-thread (ربط متصالب)", page: "ص 132",
      symptom: "الوصول إلى Optimum بعد لفة واحدة تقريبًا بدل 3 لفات أو أكثر.",
      causes: [
        "بدء الربط بزاوية خاطئة.",
        "عدم عمل شد مبدئي بـ Strap Wrench.",
        "عدم تفعيل Min Turns = 1 لكشف التصالب.",
        "أسنان متسخة أو تالفة."
      ],
      fix: [
        "ارفض الرسم فورًا.",
        "افك الوصلة وافحص الأسنان (Pin وBox).",
        "أعد الربط بعد تصحيح وضع البداية.",
        "فعّل Min Turns = 1 في 8RD.",
        "استبدل الوصلة إن كانت الأسنان تالفة."
      ]
    },
    {
      code: "G-02", cat: "graph", title: "8RD — Collar Turned (دوران الكولار)", page: "ص 132",
      symptom: "تقلبات وهبوط في الرسم أثناء الربط مع دوران الكولار.",
      causes: [
        "الـ Backup غير مشدود فيدور الكولار مع الأنبوب."
      ],
      fix: [
        "سجّل التعليق Collar Turned.",
        "أوقف الربط وأعد ضبط الـ Backup.",
        "أعد الربط وراقب الرسم التالي."
      ]
    },
    {
      code: "G-03", cat: "graph", title: "8RD — Galling (تآكل الأسنان)", page: "ص 133",
      symptom: "صعود وهبوط متكرر في الرسم دون حركة كولار.",
      causes: [
        "احتكاك معدني مباشر بين الأسنان.",
        "معجون غير كافٍ أو غير مناسب.",
        "أسنان تالفة مسبقًا."
      ],
      fix: [
        "أوقف الربط فورًا.",
        "افك الوصلة وافحص الأسنان.",
        "ارفض الوصلة — Galling لا يُقبل.",
        "استبدل الوصلة إن تلفت الأسنان.",
        "تحقق من نوع وكمية المعجون."
      ]
    },
    {
      code: "G-04", cat: "graph", title: "8RD — Elevator Spike (اصطدام الرفّاعة)", page: "ص 134",
      symptom: "ارتفاع عمودي مفاجئ في الرسم بعد نحو 4 لفات.",
      causes: [
        "الرفّاعة تنزل وتلامس أعلى الوصلة أثناء الربط."
      ],
      fix: [
        "لا تقبل الرسم كما هو.",
        "ارفع الرفّاعة وأعد الشد.",
        "علّق Elevator Hit Pipe إن كان الارتفاع مبكرًا فقط.",
        "لا تدع الرفّاعة تلامس الوصلة عند بدء الكتف."
      ]
    },
    {
      code: "G-05", cat: "graph", title: "VAM — Yielding (خضوع الكتف)", page: "ص 144",
      symptom: "نهاية المنحنى تتراخى للأسفل، وDelta Turns غالبًا ≥ .100.",
      causes: [
        "خضوع معدن الكتف بسبب عزم زائد.",
        "وصلة أو مادة غير مناسبة للعزم المطلوب."
      ],
      fix: [
        "ارفض الرسم وافك الوصلة.",
        "افحص Pin وBox خصوصًا داخل كتف الكولار.",
        "أعد الربط بعد الفحص.",
        "راقب Delta Turns في الإعادة."
      ]
    },
    {
      code: "G-06", cat: "graph", title: "VAM — Dope Squeeze (انضغاط المعجون)", page: "ص 145",
      symptom: "الكتف يقع تحت انخفاض في الرسم.",
      causes: [
        "انضغاط المعجون عند الكتف.",
        "حلقات تفلون داخل الكولار.",
        "وصلات Grant Prideco TC-II / TC4S."
      ],
      fix: [
        "ارفض الرسم وافك الوصلة.",
        "نظّف الأسنان وأعد المعجون بالكمية الصحيحة.",
        "افحص الأسطح ثم أعد الربط."
      ]
    },
    {
      code: "G-07", cat: "graph", title: "VAM — Shoulder High (كتف مرتفع)", page: "ص 146",
      symptom: "الكتف أعلى من 70% من Optimum.",
      causes: [
        "عزم زائد عند لحظة الكتف.",
        "سطح/معجون يرفع العزم."
      ],
      fix: [
        "ارفض الرسم وافك الوصلة.",
        "افحص الأسطح.",
        "أعد الربط — غالبًا يعود الكتف داخل الصندوق."
      ]
    },
    {
      code: "G-08", cat: "graph", title: "VAM — Shoulder Low (كتف منخفض)", page: "ص 147",
      symptom: "الكتف أقل من 5% من Optimum.",
      causes: [
        "كتف مبكر أو دخول خاطئ في البداية."
      ],
      fix: [
        "ارفض الرسم وافك الوصلة.",
        "افحص Pin وBox.",
        "أعد الربط — غالبًا يتحسن الرسم."
      ]
    },
    {
      code: "G-09", cat: "graph", title: "K-Fox — Pre-engagement (كتف مسبق)", page: "ص 148–149",
      symptom: "ظهور كتف مسبق قبل الوصول إلى منطقة الكتف المتوقعة.",
      causes: [
        "طبيعة وصلة K-Fox.",
        "يظهر غالبًا في أول ربط فقط، لا في الإعادات."
      ],
      fix: [
        "تحقق من سجل الوصلة: هل رُبطت من قبل؟",
        "إن كان أول ربط فقد يكون السلوك طبيعيًا.",
        "إن خرج الكتف عن الصندوق أو خضع → رفض وفك وفحص."
      ]
    },
    {
      code: "G-10", cat: "graph", title: "K-Bear — Yielding (خضوع)", page: "ص 150",
      symptom: "تراخي نهاية منحنى K-Bear (خضوع الكتف).",
      causes: [
        "عزم زائد أو خضوع المعدن.",
        "سرعة دوران عالية قبل الكتف.",
        "شد مبدئي غير كافٍ."
      ],
      fix: [
        "ارفض الرسم وافك وافحص.",
        "لا تتجاوز 6 RPM واخفض إلى 3 قبل الكتف.",
        "اعمل شدًا مبدئيًا بـ Strap Wrench.",
        "استخدم معجون API 72733."
      ]
    },
    {
      code: "G-11", cat: "graph", title: "Exxon — فشل شرط الموضع/العزم", page: "ص 136",
      symptom: "بلوغ T-Max قبل العلامة الصفراء/البيضاء، أو تجاوز أكثر من ½ لفة داخل الأحمر دون T-Min.",
      causes: [
        "عدم مطابقة علامة الموضع (D1/D2) مع نافذة العزم (T-Min/T-Max)."
      ],
      fix: [
        "ارفض الرسم وافك الوصلة.",
        "راجع D1/D2 وT-Min/T-Max من كتاب Exxon.",
        "أعد الربط مع مراقبة الموضع والعزم معًا.",
        "وثّق القرار في Hand Chart."
      ]
    },
    {
      code: "G-12", cat: "graph", title: "Backups Slipped — انزلاق الـ Backup", page: "ص 58–59",
      symptom: "هبوط عزم مبكر، أو انزلاق بعد الكتف مع عدم تحقق Delta Turns.",
      causes: [
        "انزلاق الـ Backup أثناء الربط."
      ],
      fix: [
        "إن كان الانزلاق مبكرًا: علّق Backups Slipped وتابع.",
        "إن كان بعد الكتف وDelta Turns خارج الحدود: افك وأعد الربط.",
        "أعد ضبط الـ Backup ووثّق في Hand Chart."
      ]
    }
  ];

  const errorList = $("#errorList");
  const errorSearch = $("#errorSearch");
  const errorCount = $("#errorCount");
  const errorButtons = $$(".error-filters button");
  let errorCat = "all";

  function renderErrors() {
    if (!errorList) return;
    const q = (errorSearch && errorSearch.value ? errorSearch.value : "").trim().toLowerCase();
    errorList.innerHTML = "";
    let shown = 0;
    errors.forEach(err => {
      const hay = [err.code, err.title, err.symptom, err.causes.join(" "), err.fix.join(" ")]
        .join(" ").toLowerCase();
      if (errorCat !== "all" && err.cat !== errorCat) return;
      if (q) {
        if (/^[a-z0-9.\- ]+$/i.test(q)) {
          const esc = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          if (!new RegExp("(^|[^a-z0-9])" + esc + "([^a-z0-9]|$)", "i").test(hay)) return;
        } else if (hay.indexOf(q) === -1) {
          return;
        }
      }
      shown++;

      const pageNum = err.page.replace(/^ص\s*/, "");
      const card = document.createElement("details");
      card.className = "err-card";
      const summary = document.createElement("summary");
      summary.innerHTML =
        '<span class="err-code ' + err.cat + '">' + err.code + '</span>' +
        '<span class="err-title">' + err.title + '</span>' +
        '<span class="err-page">ص <bdi>' + pageNum + '</bdi></span>';
      const body = document.createElement("div");
      body.className = "err-body";
      const symptom = document.createElement("p");
      symptom.className = "err-symptom";
      symptom.innerHTML = "<strong>الأعراض:</strong> " + err.symptom;
      const cols = document.createElement("div");
      cols.className = "err-cols";
      const causes = document.createElement("div");
      causes.innerHTML = "<strong>الأسباب المحتملة</strong><ul>" +
        err.causes.map(c => "<li>" + c + "</li>").join("") + "</ul>";
      const fix = document.createElement("div");
      fix.innerHTML = "<strong>خطوات الإصلاح</strong><ol>" +
        err.fix.map(f => "<li>" + f + "</li>").join("") + "</ol>";
      cols.append(causes, fix);
      body.append(symptom, cols);
      card.append(summary, body);
      errorList.appendChild(card);
    });
    if (!shown) {
      const empty = document.createElement("div");
      empty.className = "err-empty";
      empty.textContent = "لا توجد أخطاء مطابقة لبحثك.";
      errorList.appendChild(empty);
    }
    if (errorCount) {
      errorCount.innerHTML = "المعروض <bdi dir=\"ltr\">" + shown + " / " + errors.length + "</bdi>";
      errorCount.title = "عدد الأخطاء المعروضة من الإجمالي";
    }
  }

  renderErrors();
  errorSearch && errorSearch.addEventListener("input", renderErrors);
  errorButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      errorCat = btn.dataset.filter;
      errorButtons.forEach(b => b.classList.toggle("is-active", b === btn));
      renderErrors();
    });
  });

  // deep link: ?err=E-04 opens that error card
  const errParam = new URLSearchParams(window.location.search).get("err");
  if (errParam && errorList) {
    const target = Array.from(errorList.querySelectorAll(".err-card")).find(card => {
      const code = card.querySelector(".err-code");
      return code && code.textContent.trim().toLowerCase() === errParam.trim().toLowerCase();
    });
    if (target) {
      target.open = true;
      setTimeout(() => target.scrollIntoView({ behavior: "instant", block: "center" }), 350);
    }
  }

  /* =========================================================
     QUIZ
     ========================================================= */
  const quiz = [
    {
      q: "ما الفرق بين Turns وDelta Turns؟",
      options: ["Turns تشمل كل اللفات، وDelta Turns من الكتف حتى الذروة", "Delta Turns أكبر دائمًا", "Turns تُقاس بالزمن", "لا فرق بينهما"],
      answer: 0,
      why: "Turns = كل اللفات من البداية. Delta Turns = اللفات من الكتف حتى الوصول للذروة، وهي المعيار الحاسم."
    },
    {
      q: "ماذا يفعل Dump Valve؟",
      options: ["يقيس اللفات", "يفتح عند عزم الإيقاف فيوقف الربط", "يطبع التقرير", "يحسب طول الذراع"],
      answer: 1,
      why: "الصمام يفتح عند Dump Torque ليوقف المفتاح فورًا ويمنع فرط الشد."
    },
    {
      q: "لماذا نضبط Min Turns = 1 في وصلات 8RD؟",
      options: ["لتقليل العزم", "لكشف الربط المتصالب", "لزيادة السرعة", "لتفعيل الطباعة"],
      answer: 1,
      why: "إذا بلغ العزم الحد الأدنى قبل إتمام لفة واحدة فالوصلة غالبًا متصالبة."
    },
    {
      q: "ما علاقة Window Torque بـ Maximum Torque؟",
      options: ["Window أقل منه", "Window أعلى منه ويوفّر هامش أمان", "متساويان دائمًا", "Window هو نفسه Minimum"],
      answer: 1,
      why: "Window أعلى من Maximum؛ إن تجاوز أحدهم Maximum يبقى هناك هامش قبل الخطر."
    },
    {
      q: "السهم الأبيض بعد انتهاء الربط يعني:",
      options: ["الوصلة مرفوضة", "الكتف خارج الصندوق", "الوصلة مقبولة", "الصمام معطل"],
      answer: 2,
      why: "الأبيض = الكتف داخل الصندوق وDelta Turns ضمن الحدود. الأحمر يعني وجود مشكلة."
    },
    {
      q: "في VAM Top، ما قيمة High Shoulder؟",
      options: ["5% من Optimum", "50% من Optimum", "70% من Optimum", "100% من Optimum"],
      answer: 2,
      why: "Low Shoulder = 5% وHigh Shoulder = 70% من Optimum، وReference = 2.5%."
    },
    {
      q: "كتف VAM يقع تحت انخفاض في الرسم — ما هذا العيب؟",
      options: ["Elevator Spike", "Dope Squeeze", "Collar Turned", "Galling"],
      answer: 1,
      why: "الكتف تحت الانخفاض = Dope Squeeze، ويُرفض ويُفك. شائع مع حلقات التفلون وTC-II."
    },
    {
      q: "أي تقرير يُظهر توزيعًا تكرارىًا ومتوسطًا وانحرافًا معياريًا؟",
      options: ["Post Job", "Summary", "Graphic", "Statistical"],
      answer: 3,
      why: "Statistical Report يبني توزيعات تكرارية للمعايير (Shoulder/Delta Torque/Delta Turns)."
    },
    {
      q: "أول خطوة عند ظهور Com Port Error؟",
      options: ["استبدال الحاسوب فورًا", "فصل كابل CT وإعادة توصيله", "تغيير صندوق التغذية", "إعادة تشغيل البرنامج فقط"],
      answer: 1,
      why: "ابدأ بإعادة توصيل كابل CT، ثم افحص الكابل والطرفين، ثم Serial وNetcom والـ Remote."
    },
    {
      q: "تجمّد البرنامج بعد نقرة على شريط المهام — ما الحل؟",
      options: ["انتظر 10 دقائق", "انقر الشريط العلوي ثم أيقونة البرنامج", "أعد تثبيت البرنامج", "غيّر منفذ COM"],
      answer: 1,
      why: "إذا كان الشريط العلوي رماديًا، انقر عليه حتى يعود أزرق ثم انقر أيقونة CT3000 في شريط المهام."
    },
    {
      q: "أي تقرير يسلّم صور الرسوم كملف PDF؟",
      options: ["Graphic Report", "Summary Report", "Post Job Report", "Statistical Report"],
      answer: 0,
      why: "Graphic Report يصدّر منحنيات الربط كملف PDF (رسم أو رسمان في الصفحة)."
    },
    {
      q: "إذا شككت في وصلة بعد الربط، فالقرار الأصح:",
      options: ["أنزلها ونتابع", "أرفضها وأفكها وأفحصها", "أعيد الرسم فقط", "أسأل مساعد الحفارة"],
      answer: 1,
      why: "القاعدة الذهبية: فكّ وصلة مشكوكًا فيها أفضل من إنزالها. عند الخلاف يُصعَّد الأمر إلى Company Man."
    }
  ];

  const form = $("#quizForm");
  const submitBtn = $("#submitQuiz");
  const retryBtn = $("#retryQuiz");
  const resultBox = $("#quizResult");
  const quizBar = $("#quizBar");
  const quizStatus = $("#quizStatus");
  const BEST_KEY = "ct3000:bestScore";
  let quizView = [];

  function shuffleQuiz(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildQuizView() {
    quizView = shuffleQuiz(quiz).map(item => {
      const opts = shuffleQuiz(item.options.map((text, idx) => ({ text, correct: idx === item.answer })));
      return { ...item, options: opts.map(o => o.text), answer: opts.findIndex(o => o.correct) };
    });
  }

  function renderQuiz() {
    if (!form) return;
    buildQuizView();
    form.innerHTML = "";
    quizView.forEach((item, i) => {
      const block = document.createElement("div");
      block.className = "q";
      const h = document.createElement("h4");
      const n = document.createElement("span");
      n.textContent = String(i + 1).padStart(2, "0");
      h.append(n, document.createTextNode(" " + item.q));
      block.appendChild(h);

      const group = "q" + i;
      item.options.forEach((opt, oi) => {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = group;
        radio.value = String(oi);
        const span = document.createElement("span");
        span.textContent = opt;
        label.append(radio, span);
        block.appendChild(label);
      });
      form.appendChild(block);
    });
    updateQuizStatus();
    if (resultBox) { resultBox.hidden = true; resultBox.innerHTML = ""; }
  }

  function answeredCount() {
    if (!form) return 0;
    return quizView.reduce((acc, _, i) => acc + (form.querySelector(`input[name="q${i}"]:checked`) ? 1 : 0), 0);
  }

  function updateQuizStatus() {
    if (!form || !quizView.length) return;
    const done = answeredCount();
    if (quizStatus) quizStatus.textContent = done + " / " + quizView.length;
    if (quizBar) quizBar.style.width = (done / quizView.length) * 100 + "%";
  }

  form && form.addEventListener("change", updateQuizStatus);

  submitBtn && submitBtn.addEventListener("click", () => {
    if (!form) return;
    let score = 0;
    quizView.forEach((item, i) => {
      const chosen = form.querySelector(`input[name="q${i}"]:checked`);
      const labels = $$(`input[name="q${i}"]`).map(inp => inp.closest("label"));
      labels.forEach(l => l.classList.remove("correct", "wrong"));
      labels[item.answer].classList.add("correct");
      if (chosen) {
        const val = Number(chosen.value);
        if (val === item.answer) score++;
        else labels[val].classList.add("wrong");
      }
      // explanation
      if (!form.querySelector(`#why${i}`)) {
        const p = document.createElement("p");
        p.className = "explain";
        p.id = "why" + i;
        p.textContent = "الإجابة: " + item.options[item.answer] + " — " + item.why;
        form.querySelectorAll(".q")[i].appendChild(p);
      }
    });
    $$("input[type=radio]", form).forEach(r => r.disabled = true);
    updateQuizStatus();
    if (resultBox) {
      resultBox.hidden = false;
      const passed = score >= 8;
      resultBox.innerHTML = `<strong>${score} / ${quizView.length}</strong><p>${passed ? "ممتاز — أنت جاهز للمرحلة التالية من التدريب العملي." : "راجع الوحدات التي أخطأت فيها ثم أعد المحاولة. 8 إجابات صحيحة هي حد النجاح."}</p>`;
    }
    const best = store.get(BEST_KEY, 0);
    if (score > best) store.set(BEST_KEY, score);
    updateBadgeState();
  });

  retryBtn && retryBtn.addEventListener("click", () => {
    renderQuiz();
    $$("input[type=radio]", form).forEach(r => r.disabled = false);
    if (quizBar) quizBar.style.width = "0%";
  });

  renderQuiz();

  /* =========================================================
     BADGE
     ========================================================= */
  const claim = $("#claimBadge");
  const badgeResult = $("#badgeResult");
  function updateBadgeState() {
    if (!claim) return;
    const allDone = boxes.every(b => b.checked);
    const best = store.get(BEST_KEY, 0);
    claim.textContent = allDone && best >= 8 ? "الشارة جاهزة 🎉" : "استلام شارة الإتمام";
  }
  claim && claim.addEventListener("click", () => {
    const allDone = boxes.every(b => b.checked);
    const best = store.get(BEST_KEY, 0);
    if (!badgeResult) return;
    badgeResult.hidden = false;
    if (allDone && best >= 8) {
      const name = store.get("ct3000:name", "");
      badgeResult.innerHTML = `🏅 <strong>أتممت كورس CT3000</strong><br>الوحدات الست مكتملة، وأفضل نتيجة في الاختبار: <span dir="ltr">${best}/12</span>.${name ? "<br>المتدرب: " + name : ""}`;
    } else if (!allDone) {
      badgeResult.innerHTML = "أكمل الوحدات الست أولًا (علّم «أكملت الوحدة» في كل وحدة)، ثم اجتز الاختبار بـ 8/12 على الأقل.";
    } else {
      badgeResult.innerHTML = "أنجزت الوحدات، لكن نتيجة الاختبار أقل من 8/12. أعد المحاولة بعد المراجعة.";
    }
  });
  boxes.forEach(b => b.addEventListener("change", updateBadgeState));
  updateBadgeState();

  /* ---------- Deep link: ?goto=section-id ---------- */
  const gotoId = new URLSearchParams(window.location.search).get("goto");
  if (gotoId) {
    requestAnimationFrame(() => {
      const target = document.getElementById(gotoId);
      if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    });
  }

  /* ---------- Torque datasheets ---------- */
  (function initTorque() {
    const data = window.TORQUE_DATA;
    const tool = $("#torqueTool");
    if (!data || !tool) return;

    const typeSel = $("#tqType"), odSel = $("#tqOD"), wtSel = $("#tqWT"), gradeSel = $("#tqGrade");
    const resultBox = $("#tqResult");
    const fmt = n => (n == null ? "—" : Number(n).toLocaleString("en-US"));
    const nm = v => Math.round(v * 1.35582);
    const rowsFor = type => {
      if (type === "VAM") return data.vam;
      if (type === "BLUE") return data.blue;
      if (type === "WEDGE") return data.wedge;
      return data.api[type] || [];
    };
    const TYPE_LABEL = {
      STC: "STC (8RD قصير)",
      LTC: "LTC (8RD طويل)",
      VAM: "VAM TOP",
      BLUE: "TenarisHydril Blue®",
      WEDGE: "Wedge 563™"
    };
    const TYPE_SRC = {
      STC: "API RP 5C1",
      LTC: "API RP 5C1",
      VAM: "Vallourec / Nippon Steel",
      BLUE: "Tenaris",
      WEDGE: "Tenaris"
    };

    function fill(sel, values, labelFn) {
      sel.innerHTML = "";
      values.forEach(v => {
        const o = document.createElement("option");
        o.value = String(v);
        o.textContent = labelFn ? labelFn(v) : String(v);
        sel.appendChild(o);
      });
    }
    const uniqWts = (type, od) => {
      const s = new Set();
      rowsFor(type).filter(r => r.od === od).forEach(r => s.add(r.wt));
      return [...s].sort((a, b) => a - b);
    };
    function gradeOptions(type, od, wt) {
      const rows = rowsFor(type).filter(r => r.od === od && r.wt === wt);
      if (type === "VAM") return (rows[0] ? rows[0].groups.map((g, i) => (g ? i : null)).filter(i => i !== null) : []);
      return rows.map(r => r.grade);
    }
    function findRow(type, od, wt, key) {
      const rows = rowsFor(type).filter(r => r.od === od && r.wt === wt);
      if (type === "VAM") {
        const g = rows[0] && rows[0].groups[key];
        if (!g) return null;
        return { min: g[0], opt: g[1], max: g[2], label: "\u200E" + data.vamGroups[key] };
      }
      const r = rows.find(x => x.grade === key);
      return r ? { min: r.min, opt: r.opt, max: r.max, label: "\u200E" + r.grade } : null;
    }

    function render() {
      const type = typeSel.value;
      const od = parseFloat(odSel.value);
      const wt = parseFloat(wtSel.value);
      if (isNaN(od) || isNaN(wt)) { resultBox.innerHTML = '<p class="tq-empty">لا توجد بيانات لهذا الاختيار.</p>'; return; }
      const key = type === "VAM" ? parseInt(gradeSel.value, 10) : gradeSel.value;
      const r = findRow(type, od, wt, key);
      if (!r) { resultBox.innerHTML = '<p class="tq-empty">لا توجد بيانات لهذا الاختيار.</p>'; return; }
      const typeLabel = TYPE_LABEL[type] || type;
      const src = TYPE_SRC[type] || "—";
      const gradeLabel = type === "VAM" ? "مجموعة الدرجات" : "الدرجة";
      resultBox.innerHTML =
        '<div class="tq-stats">' +
          '<div class="tq-stat min"><span>Minimum</span><strong>' + fmt(r.min) + '</strong><small>ft·lb ≈ ' + fmt(nm(r.min)) + ' N·m</small></div>' +
          '<div class="tq-stat opt"><span>Optimum</span><strong>' + fmt(r.opt) + '</strong><small>ft·lb ≈ ' + fmt(nm(r.opt)) + ' N·m</small></div>' +
          '<div class="tq-stat max"><span>Maximum</span><strong>' + fmt(r.max) + '</strong><small>ft·lb ≈ ' + fmt(nm(r.max)) + ' N·m</small></div>' +
        '</div>' +
        '<div class="tq-bar"><i style="inset-inline-start:0;width:100%"></i></div>' +
        '<div class="tq-meta">' +
          '<span>نوع الوصلة <b>' + typeLabel + '</b></span>' +
          '<span>القطر <b dir="ltr">' + od + ' in</b></span>' +
          '<span>الوزن <b>' + wt + ' lb/ft</b></span>' +
          '<span>' + gradeLabel + ' <b dir="ltr">' + r.label + '</b></span>' +
          '<span>المصدر <b>' + src + '</b></span>' +
        '</div>';
    }

    function cascadeOD() {
      const type = typeSel.value;
      const ods = [...new Set(rowsFor(type).map(r => r.od))].sort((a, b) => a - b);
      fill(odSel, ods, v => String(v));
      cascadeWT();
    }
    function cascadeWT() {
      const type = typeSel.value;
      const wts = uniqWts(type, parseFloat(odSel.value));
      fill(wtSel, wts, v => String(v));
      cascadeGrade();
    }
    function cascadeGrade() {
      const type = typeSel.value;
      const opts = gradeOptions(type, parseFloat(odSel.value), parseFloat(wtSel.value));
      fill(gradeSel, opts, v => (type === "VAM" ? "\u200E" + data.vamGroups[v] : "\u200E" + v));
      render();
    }
    typeSel.addEventListener("change", cascadeOD);
    odSel.addEventListener("change", cascadeWT);
    wtSel.addEventListener("change", cascadeGrade);
    gradeSel.addEventListener("change", render);
    cascadeOD();

    /* ---- Full datasheet tables + live search ---- */
    function buildSimple(key, rows) {
      const box = document.querySelector('.datasheet[data-set="' + key + '"]');
      if (!box) return;
      const count = box.querySelector(".ds-count");
      if (count) count.textContent = rows.length + " صفًا";
      box.querySelector("tbody").innerHTML = rows.map(r =>
        '<tr><td dir="ltr">' + r.od + '</td><td>' + r.wt + '</td><td dir="ltr">' + r.grade +
        '</td><td>' + fmt(r.min) + '</td><td><b>' + fmt(r.opt) + '</b></td><td>' + fmt(r.max) + '</td></tr>'
      ).join("");
    }
    function buildVam() {
      const box = document.querySelector('.datasheet[data-set="VAM"]');
      if (!box) return;
      const count = box.querySelector(".ds-count");
      if (count) count.textContent = data.vam.length + " صفًا";
      box.querySelector("tbody").innerHTML = data.vam.map(r => {
        const cells = r.groups.map(g =>
          g ? '<td><span class="tri"><b>' + fmt(g[1]) + '</b><small>' + fmt(g[0]) + '–' + fmt(g[2]) + '</small></span></td>'
            : '<td>—</td>'
        ).join("");
        return '<tr><td dir="ltr">' + r.od + '</td><td>' + r.wt + '</td><td>' + r.wall + '</td>' + cells + '</tr>';
      }).join("");
    }
    function buildPremium(key, rows) {
      const box = document.querySelector('.datasheet[data-set="' + key + '"]');
      if (!box) return;
      const count = box.querySelector(".ds-count");
      if (count) count.textContent = rows.length + " صفًا";
      box.querySelector("tbody").innerHTML = rows.map(r =>
        '<tr><td dir="ltr">' + r.od + '</td><td>' + r.wt + '</td><td dir="ltr">' + r.wall +
        '</td><td dir="ltr">' + r.grade + '</td><td>' + fmt(r.min) + '</td><td><b>' + fmt(r.opt) +
        '</b></td><td>' + fmt(r.max) + '</td></tr>'
      ).join("");
    }
    buildSimple("STC", data.api.STC);
    buildSimple("LTC", data.api.LTC);
    buildVam();
    buildPremium("BLUE", data.blue);
    buildPremium("WEDGE", data.wedge);

    $$(".datasheet").forEach(box => {
      const input = box.querySelector(".ds-search");
      if (!input) return;
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        box.querySelectorAll("tbody tr").forEach(tr => {
          tr.style.display = (!q || tr.textContent.toLowerCase().includes(q)) ? "" : "none";
        });
      });
    });
  })();

  /* ---------- Keyboard: Esc closes nav ---------- */
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeNav();
  });
})();
