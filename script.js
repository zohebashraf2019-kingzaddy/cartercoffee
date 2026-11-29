/* ============================================================
   Coffee Cartel — site script
   Edit CONFIG and MENU below to update contact info, drinks & prices.
   ============================================================ */

const CONFIG = {
  // Booking requests open the visitor's email app addressed here.
  // TODO: add the client's real email before launch. While empty, the request
  // is copied to the clipboard and the visitor is sent to Instagram to DM it.
  email: "",
  // Optional: client phone number, e.g. "(775) 555-0123". Leave "" to hide.
  phone: "",
  instagram: "https://www.instagram.com/coffeecartelnv/",
};

/* ---------- MENU DATA ----------
   temp: "hot", "iced" or "both"
   sig: true marks a signature drink
   img: optional photo shown on the card            */
const MENU = {
  signatures: {
    label: "Signatures",
    items: [
      { name: "The Strawberry Heist", price: "$7.00", temp: "iced", sig: true, img: "assets/strawberry-matcha.jpg",
        desc: "Ceremonial matcha over house strawberry purée and your choice of milk." },
      { name: "The Banana Hustle", price: "$7.00", temp: "iced", sig: true, img: "assets/banana-mocha.jpg",
        desc: "Banana cream and rich mocha with a chocolate-drizzled cup and espresso on top." },
      { name: "The Godfather", price: "$6.75", temp: "both", sig: true, img: "assets/cups-trio.jpg",
        desc: "Caramel latte with a thick caramel-laced cup. An offer you can't refuse." },
      { name: "Smoking Gun", price: "$6.50", temp: "iced", sig: true,
        desc: "Brown sugar & cinnamon shaken espresso with oat milk." },
      { name: "The Consigliere", price: "$6.50", temp: "both", sig: true,
        desc: "Honey vanilla latte with a pinch of sea salt. Smooth advice in a cup." },
      { name: "Midnight Run", price: "$6.25", temp: "iced", sig: true,
        desc: "Slow-steeped cold brew, vanilla sweet cream cold foam." },
    ],
  },
  espresso: {
    label: "Espresso Bar",
    items: [
      { name: "Espresso", price: "$3.50", temp: "hot", desc: "Double shot, straight up." },
      { name: "Americano", price: "$4.00", temp: "both", desc: "Espresso and water. Clean and bold." },
      { name: "Cappuccino", price: "$5.00", temp: "hot", desc: "Equal parts espresso, steamed milk and foam." },
      { name: "Latte", price: "$5.25", temp: "both", desc: "Espresso and silky steamed milk. Add any flavor." },
      { name: "Mocha", price: "$5.75", temp: "both", desc: "Espresso, chocolate and milk, topped with whip." },
      { name: "Caramel Macchiato", price: "$5.75", temp: "both", desc: "Vanilla, milk, espresso, caramel drizzle." },
      { name: "Shaken Espresso", price: "$5.50", temp: "iced", desc: "Espresso shaken over ice with your choice of syrup." },
    ],
  },
  matcha: {
    label: "Matcha",
    items: [
      { name: "Matcha Latte", price: "$5.75", temp: "both", desc: "Ceremonial-grade matcha whisked to order with milk." },
      { name: "Strawberry Matcha", price: "$6.75", temp: "iced", desc: "Matcha layered over strawberry purée." },
      { name: "Vanilla Honey Matcha", price: "$6.25", temp: "both", desc: "Matcha with honey and a touch of vanilla." },
      { name: "Coconut Cloud Matcha", price: "$6.50", temp: "iced", desc: "Matcha with coconut milk and coconut cold foam." },
      { name: "Dirty Matcha", price: "$6.75", temp: "both", desc: "Matcha latte with a shot of espresso. Double agent." },
    ],
  },
  cold: {
    label: "Cold Brew",
    items: [
      { name: "Cold Brew", price: "$4.75", temp: "iced", desc: "Steeped low and slow. Smooth with a kick." },
      { name: "Sweet Cream Cold Brew", price: "$5.50", temp: "iced", desc: "Cold brew finished with vanilla sweet cream." },
      { name: "Salted Caramel Cold Foam Brew", price: "$6.00", temp: "iced", desc: "Cold brew under salted caramel cold foam." },
    ],
  },
  more: {
    label: "& More",
    items: [
      { name: "Chai Latte", price: "$5.50", temp: "both", desc: "Spiced chai and steamed milk. Make it dirty with a shot." },
      { name: "Hot Chocolate", price: "$4.50", temp: "hot", desc: "Rich chocolate, steamed milk, whipped cream." },
      { name: "Lemonade", price: "$4.50", temp: "iced", desc: "Fresh and bright. Add strawberry for +$0.75." },
      { name: "Steamer", price: "$4.00", temp: "hot", desc: "Steamed milk with any syrup. Great for the little ones." },
    ],
  },
};

const ADDONS = [
  ["Extra espresso shot", "+$1.00"],
  ["Oat / Almond / Coconut milk", "+$0.75"],
  ["Flavor syrup (vanilla, caramel, hazelnut…)", "+$0.75"],
  ["Cold foam", "+$1.00"],
  ["Sugar-free syrup", "+$0.75"],
  ["Whipped cream & drizzle", "+$0.50"],
];

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 3200);
}

/* ---------- Nav ---------- */
const nav = $("#nav");
const navToggle = $("#navToggle");
const navLinks = $("#navLinks");
window.addEventListener("scroll", () => nav.classList.toggle("is-scrolled", window.scrollY > 40), { passive: true });
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
});
$$("#navLinks a").forEach((a) => a.addEventListener("click", () => {
  navLinks.classList.remove("open");
  navToggle.classList.remove("open");
  navToggle.setAttribute("aria-expanded", false);
}));

/* ---------- Menu ---------- */
let activeCat = "signatures";
let activeTemp = "all";

function renderTabs() {
  $("#menuTabs").innerHTML = Object.entries(MENU)
    .map(([key, c]) => `<button class="tab ${key === activeCat ? "is-active" : ""}" role="tab" aria-selected="${key === activeCat}" data-cat="${key}">${esc(c.label)}</button>`)
    .join("");
}

function renderMenu() {
  const items = MENU[activeCat].items.filter((i) => activeTemp === "all" || i.temp === activeTemp || i.temp === "both");
  const grid = $("#menuGrid");
  if (!items.length) {
    grid.innerHTML = `<p class="menu__empty">Nothing ${activeTemp} in this section — try another.</p>`;
    return;
  }
  grid.innerHTML = items.map((i, idx) => {
    const temps = i.temp === "both" ? ["Hot", "Iced"] : [i.temp === "hot" ? "Hot" : "Iced"];
    const tags = (i.sig ? `<span class="tag tag--sig">Signature</span>` : "") + temps.map((t) => `<span class="tag">${t}</span>`).join("");
    const inner = `
      <div class="item__top"><h3 class="item__name">${esc(i.name)}</h3><span class="item__price">${esc(i.price)}</span></div>
      <p class="item__desc">${esc(i.desc)}</p>
      <div class="item__tags">${tags}</div>`;
    return i.img
      ? `<article class="item item--photo" style="animation-delay:${idx * 60}ms"><img src="${i.img}" alt="${esc(i.name)}" loading="lazy" /><div class="item__inner">${inner}</div></article>`
      : `<article class="item" style="animation-delay:${idx * 60}ms">${inner}</article>`;
  }).join("");
}

$("#menuTabs").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  activeCat = b.dataset.cat;
  renderTabs();
  renderMenu();
});
$("#tempFilter").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  activeTemp = b.dataset.temp;
  $$("#tempFilter .chip").forEach((c) => c.classList.toggle("is-active", c === b));
  renderMenu();
});
$("#addonList").innerHTML = ADDONS.map(([n, p]) => `<li><span>${esc(n)}</span><b>${esc(p)}</b></li>`).join("");
renderTabs();
renderMenu();

/* ---------- The Interrogation (drink quiz) ---------- */
const QUESTIONS = [
  { q: "What's the job today?", hint: "Be honest. We'll know if you're lying.",
    opts: [["⚡", "Need serious fuel", "fuel"], ["🍰", "Treat myself", "treat"], ["🍵", "Something green", "green"], ["🚫", "Skip the caffeine", "none"]] },
  { q: "Hot or on ice?", hint: "Pick your weather.",
    opts: [["🔥", "Hot", "hot"], ["🧊", "Iced", "iced"]] },
  { q: "How sweet do you run?", hint: "No judgment. Mostly.",
    opts: [["🖤", "Bold & bitter", "bold"], ["🍯", "A little sweet", "mid"], ["🍓", "Sweet tooth", "sweet"]] },
];

const RESULTS = {
  fuel: {
    bold: { hot: "Americano", iced: "Cold Brew", why: "Straight to business. No sugar, no small talk." },
    mid: { hot: "The Consigliere", iced: "Smoking Gun", why: "Strong enough to get the job done, smooth enough to enjoy it." },
    sweet: { hot: "The Godfather", iced: "Midnight Run", why: "Caffeine with a sweet side. Respect." },
  },
  treat: {
    bold: { hot: "Mocha", iced: "Salted Caramel Cold Foam Brew", why: "Indulgent without going soft." },
    mid: { hot: "Caramel Macchiato", iced: "The Godfather", why: "The classic treat — layered, rich and caramel-kissed." },
    sweet: { hot: "Hot Chocolate", iced: "The Banana Hustle", why: "Dessert in a cup. Nobody has to know." },
  },
  green: {
    bold: { hot: "Matcha Latte", iced: "Dirty Matcha", why: "Earthy, clean, and quietly powerful." },
    mid: { hot: "Vanilla Honey Matcha", iced: "Coconut Cloud Matcha", why: "Smooth green energy with a soft finish." },
    sweet: { hot: "Vanilla Honey Matcha", iced: "The Strawberry Heist", why: "Our most wanted. You'll see why." },
  },
  none: {
    bold: { hot: "Chai Latte", iced: "Chai Latte", why: "Warm spice, all flavor, zero espresso." },
    mid: { hot: "Steamer", iced: "Lemonade", why: "Easygoing and caffeine-free." },
    sweet: { hot: "Hot Chocolate", iced: "Lemonade", why: "Sweet, simple, no jitters. Add strawberry." },
  },
};

let step = 0;
let answers = [];

function findItem(name) {
  for (const c of Object.values(MENU)) {
    const it = c.items.find((i) => i.name === name);
    if (it) return it;
  }
  return null;
}

function renderQuiz() {
  const body = $("#quizBody");
  $("#quizBar").style.width = `${(step / QUESTIONS.length) * 100}%`;
  if (step < QUESTIONS.length) {
    const Q = QUESTIONS[step];
    body.innerHTML = `
      <p class="quiz__q">${esc(Q.q)}</p>
      <p class="quiz__hint">${esc(Q.hint)}</p>
      <div class="quiz__opts">${Q.opts.map(([icon, label, v], i) =>
        `<button class="opt" data-v="${v}" style="animation-delay:${i * 70}ms"><span>${icon}</span>${esc(label)}</button>`).join("")}</div>`;
    return;
  }
  const [mood, temp, sweet] = answers;
  const r = RESULTS[mood][sweet];
  const name = r[temp];
  const item = findItem(name);
  localStorageSafe("set", "cc_drink", name);
  body.innerHTML = `
    <div class="result">
      <div class="result__stamp">Case Closed</div>
      <p class="result__label">Your drink</p>
      <p class="result__name">${esc(name)}</p>
      <p class="result__desc">${esc(r.why)}${item ? " " + esc(item.desc) : ""}${item ? ` <strong style="color:var(--gold)">${esc(item.price)}</strong>` : ""}</p>
      <div class="result__actions">
        <a class="btn" href="${CONFIG.instagram}" target="_blank" rel="noopener">Find the Trailer</a>
        <button class="btn btn--ghost" id="quizRestart">Interrogate Again</button>
      </div>
    </div>`;
  $("#aliasDrink").textContent = name;
}

$("#quizBody").addEventListener("click", (e) => {
  if (e.target.closest("#quizRestart")) {
    step = 0; answers = []; renderQuiz(); return;
  }
  const b = e.target.closest(".opt");
  if (!b) return;
  answers[step] = b.dataset.v;
  step++;
  renderQuiz();
});
renderQuiz();

/* ---------- Alias generator ---------- */
const ALIAS_FIRST = ["Double Shot", "Cold Brew", "The Bean", "Two Pumps", "Espresso", "Oat Milk", "Matcha", "Half-Caf", "Drip", "Caramel", "The Grinder", "Extra Foam", "Midnight", "Sugar-Free", "Iced"];
const ALIAS_LAST = ["Capone", "Corleone", "Soprano", "Lucchese", "Gambino", "Moretti", "Romano", "Costello", "Bianchi", "Marino", "Valentino", "Rossi"];

function hash(str) {
  let h = 2166136261;
  for (const ch of str.toLowerCase()) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

function localStorageSafe(op, key, val) {
  try {
    if (op === "get") return localStorage.getItem(key);
    localStorage.setItem(key, val);
  } catch (_) { return null; }
}

function makeAlias(name) {
  const clean = name.trim().replace(/\s+/g, " ").slice(0, 20);
  const nice = clean.charAt(0).toUpperCase() + clean.slice(1);
  const h = hash(clean);
  return `${nice} "${ALIAS_FIRST[h % ALIAS_FIRST.length]}" ${ALIAS_LAST[(h >> 4) % ALIAS_LAST.length]}`;
}

function showAlias(alias) {
  const out = $("#aliasOut");
  out.textContent = alias;
  out.classList.remove("flash");
  void out.offsetWidth;
  out.classList.add("flash");
}

$("#aliasForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#aliasName").value;
  if (!v.trim()) return;
  const alias = makeAlias(v);
  showAlias(alias);
  localStorageSafe("set", "cc_alias", alias);
  toast("Welcome to the family. 🤝");
});

const savedAlias = localStorageSafe("get", "cc_alias");
if (savedAlias) showAlias(savedAlias);
const savedDrink = localStorageSafe("get", "cc_drink");
if (savedDrink) $("#aliasDrink").textContent = savedDrink;

/* ---------- Booking form (opens email app) ---------- */
$("#bookForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const lines = [
    `Name: ${f.get("name")}`,
    `Phone: ${f.get("phone")}`,
    `Email: ${f.get("email")}`,
    `Event date: ${f.get("date") || "TBD"}`,
    `Event type: ${f.get("type")}`,
    `Guest count: ${f.get("guests") || "TBD"}`,
    "",
    `Details: ${f.get("details") || "-"}`,
  ];
  const subject = `Event booking request — ${f.get("type")} (${f.get("date") || "date TBD"})`;
  if (!CONFIG.email) {
    const text = `${subject}\n\n${lines.join("\n")}`;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(() => {}).finally(() => {
      $("#bookNote").textContent = "Your request was copied — paste it in a DM to @coffeecartelnv on Instagram.";
      toast("Request copied! Opening Instagram…");
      setTimeout(() => window.open(CONFIG.instagram, "_blank", "noopener"), 1200);
    });
    return;
  }
  window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  $("#bookNote").textContent = "Your email app should open with the request ready to send. Or DM us on Instagram!";
  toast("Request drafted — hit send in your email app.");
});

/* ---------- Footer / contact ---------- */
if (CONFIG.phone) {
  const p = $("#footerPhone");
  p.textContent = CONFIG.phone;
  p.href = `tel:${CONFIG.phone.replace(/[^\d+]/g, "")}`;
}
$("#year").textContent = new Date().getFullYear();

/* ---------- Scroll reveal & counters ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    $$("[data-count]", en.target).forEach((el) => {
      const end = +el.dataset.count;
      let n = 0;
      const tick = () => { n = Math.min(end, n + Math.ceil(end / 40)); el.textContent = n; if (n < end) requestAnimationFrame(tick); };
      tick();
    });
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
$$(".reveal").forEach((el) => io.observe(el));
