/* ---------- Hero waveform ---------- */
function startViz() {
    const canvas = document.getElementById("viz");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, t = 0, last = performance.now();

    function resize() {
        const dpr = window.devicePixelRatio || 1;
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    function draw() {
        ctx.clearRect(0, 0, w, h);
        const bars = w < 600 ? 31 : 61;
        const gap = w / bars;
        const barW = Math.max(3, gap * 0.42);
        const mid = h / 2;
        ctx.fillStyle = "#00F0FF";
        for (let i = 0; i < bars; i++) {
            const p = i / (bars - 1);
            const envelope = Math.pow(Math.sin(p * Math.PI), 1.4);
            const wobble = 0.5 + 0.5 * Math.sin(t * 3 + i * 0.55) * Math.sin(t * 1.7 + i * 0.21);
            const bh = Math.max(barW, (0.12 + 0.88 * wobble) * envelope * 0.7 * h * 0.95);
            const x = i * gap + (gap - barW) / 2;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, mid - bh / 2, barW, bh, barW / 2); else ctx.rect(x, mid - bh / 2, barW, bh);
            ctx.fill();
        }
    }
    window.addEventListener("resize", () => { resize(); if (reduce) draw(); });
    if (reduce) { t = 3; draw(); return; }
    (function frame(now) {
        t += Math.min((now - last) / 1000, 0.05) * 0.6;
        last = now;
        draw();
        requestAnimationFrame(frame);
    })(last);
}

/* ---------- Earnings calculator ---------- */
function setupCalc() {
    const streams = document.getElementById("calc-streams");
    if (!streams) return;
    const range = document.getElementById("calc-streams-range");
    const rate = document.getElementById("calc-rate");
    const share = document.getElementById("calc-share");
    const money = n => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 }).format(n);
    const set = (id, v) => { document.getElementById(id).textContent = money(v); };
    const num = el => Math.max(0, parseFloat(el.value) || 0);

    function update() {
        const gross = (num(streams) / 1000) * num(rate);
        const today = gross * Math.min(num(share), 100) / 100;
        const ember = gross * 0.85;
        const diff = ember - today;
        set("out-gross", gross);
        set("out-today", today);
        set("out-ember", ember);
        set("out-ember-year", ember * 12);
        set("out-diff", diff);
        set("out-diff-year", diff * 12);
    }
    streams.addEventListener("input", () => { range.value = Math.min(num(streams), +range.max); update(); });
    range.addEventListener("input", () => { streams.value = range.value; update(); });
    [rate, share].forEach(el => el.addEventListener("input", update));
    update();
}

/* ---------- Waitlist form ---------- */
let submitting = false;
function setupForm() {
    const form = document.querySelector(".waitlist-form");
    if (!form) return;
    const btn = form.querySelector('button[type="submit"]');
    const spinner = document.getElementById("loading-doughnut");
    form.addEventListener("submit", e => {
        if (submitting) { e.preventDefault(); return; }
        submitting = true;
        if (spinner) spinner.style.display = "flex";
        if (btn) { btn.disabled = true; btn.textContent = "Joining..."; }
    });
    window.addEventListener("pageshow", () => {
        submitting = false;
        if (spinner) spinner.style.display = "none";
        if (btn) { btn.disabled = false; btn.textContent = "Join waitlist"; }
    });
}

/* ---------- Scroll reveal ---------- */
function setupReveal() {
    const items = document.querySelectorAll(".section-head, .rows li, .stat, .trio > div, .steps li, .perks li, .capture-inner, .about-body, .calc");
    items.forEach(el => el.classList.add("reveal"));
    if (!("IntersectionObserver" in window)) { items.forEach(el => el.classList.add("in")); return; }
    const io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(el => io.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
    startViz();
    setupCalc();
    setupForm();
    setupReveal();
});