const $ = (selector, root = document) => root.querySelector(selector), $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const names = ["Low", "Usual", "High", "Very high"], meanings = ["Below your usual", "Around your usual", "Above your usual", "Well above your usual"];
let level = 1;

function show(next) {
  level = next;
  document.body.dataset.level = next;
  $$(".levels button").forEach((button, i) => button.setAttribute("aria-pressed", i === next));
  $(".meaning").textContent = meanings[next];
  if (isCalm) draw(0);
}

// MARK: Bubbles, drawn like the app's: more of them, and faster, at higher levels. Tap one to pop it.

const canvas = $(".sea canvas"), pen = canvas.getContext("2d");
const scatter = (index, salt) => { const value = Math.sin((index + 1) * salt) * 43758.5453; return value - Math.floor(value); };
const bubbles = Array.from({ length: 44 }, (_, i) => ({ a: scatter(i, 12.9898), b: scatter(i, 78.233), along: scatter(i, 39.425), shown: i < 18 ? 1 : 0, x: 0, y: 0, r: 0 }));
const texts = $$(".hero h1, .hero p, .words, .card, .facts ul");
let pops = [], before = 0, width = 0, height = 0;

function fit() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth;
  height = innerHeight;
  canvas.width = width * scale;
  canvas.height = height * scale;
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  if (isCalm) draw(0);
}

function draw(time) {
  const step = isCalm ? 0 : Math.min(.05, (time - before) / 1000), seconds = time / 1000;
  before = time;
  const count = [10, 18, 29, 44][level], speed = [.03, .04, .065, .1][level];
  const boxes = texts.map(text => text.getBoundingClientRect()).filter(box => box.bottom > 0 && box.top < height);
  pen.clearRect(0, 0, width, height);
  bubbles.forEach((bubble, i) => {
    bubble.shown += isCalm ? (i < count) - bubble.shown : Math.sign((i < count) - bubble.shown) * Math.min(step, Math.abs((i < count) - bubble.shown));
    bubble.along += step * speed * (.5 + bubble.b);
    if (bubble.along > 1) { bubble.along -= 1; bubble.popped = false; }
    const { a, b, along } = bubble;
    bubble.r = (6 + 38 * b * b) * (.55 + .45 * along);
    bubble.x = width * a + Math.sin(seconds * .6 + a * 9) * 10;
    bubble.y = height * (1.04 - 1.08 * along);
    bubble.fade = bubble.popped ? 0 : bubble.shown * Math.min(1, along * 5) * Math.min(1, (1 - along) * 5);
    if (bubble.fade <= 0) return;
    // Faint behind words, so those stay easy to read.
    const away = Math.min(60, ...boxes.map(box => Math.hypot(Math.max(box.left - bubble.x, 0, bubble.x - box.right), Math.max(box.top - bubble.y, 0, bubble.y - box.bottom)) - bubble.r));
    const { x, y, r } = bubble, fade = bubble.fade * (.3 + .7 * Math.max(0, away) / 60), inside = pen.createRadialGradient(x, y, 0, x, y, r);
    inside.addColorStop(0, `rgb(255 255 255 / ${.02 * fade})`);
    inside.addColorStop(1, `rgb(255 255 255 / ${.2 * fade})`);
    pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fillStyle = inside; pen.fill();
    pen.strokeStyle = `rgb(255 255 255 / ${.32 * fade})`; pen.lineWidth = 1; pen.stroke();
    pen.beginPath(); pen.arc(x - r * .34, y - r * .39, r * .2, 0, 7); pen.fillStyle = `rgb(255 255 255 / ${.45 * fade})`; pen.fill();
  });
  pops = pops.filter(pop => time - pop.at < 350);
  for (const pop of pops) {
    const part = (time - pop.at) / 350;
    pen.strokeStyle = `rgb(255 255 255 / ${.9 * (1 - part)})`; pen.lineWidth = 2; pen.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const angle = i / 8 * 2 * Math.PI, from = pop.r * (.8 + part * .6), to = from + 8 * (1 - part);
      pen.beginPath(); pen.moveTo(pop.x + Math.cos(angle) * from, pop.y + Math.sin(angle) * from); pen.lineTo(pop.x + Math.cos(angle) * to, pop.y + Math.sin(angle) * to); pen.stroke();
    }
  }
  if (!isCalm) requestAnimationFrame(draw);
}

addEventListener("click", event => {
  if (isCalm || event.target.closest("a, button, input")) return;
  const hit = bubbles.find(bubble => bubble.fade > .2 && Math.hypot(bubble.x - event.clientX, bubble.y - event.clientY) < bubble.r + 12);
  if (hit) { hit.popped = true; pops.push({ x: hit.x, y: hit.y, r: hit.r, at: performance.now() }); }
});
addEventListener("resize", fit);
fit();
if (!isCalm) requestAnimationFrame(time => { before = time; draw(time); });

// MARK: The four levels

$$(".levels button").forEach((button, i) => button.addEventListener("click", () => show(i)));

// MARK: A made-up day, from 8:00 to 21:00 in half hours

const day = [0, 0, 1, 1, 1, 0, 1, 1, 2, 2, 1, 1, 1, 2, 3, 3, 2, 1, 1, 1, 0, 1, 1, 1, 0, 0], chart = $(".day"), slider = $(".card input");
const bars = day.map(row => {
  const bar = document.createElement("i");
  bar.style.setProperty("--row", row);
  bar.style.setProperty("--c", `var(--${["low", "usual", "high", "very"][row]})`);
  return chart.appendChild(bar);
});
function pick(index, isTouched) {
  const time = `${8 + (index >> 1)}:${index % 2 ? "30" : "00"}`;
  bars.forEach((bar, i) => bar.classList.toggle("on", i === index));
  $("#day-level").textContent = names[day[index]];
  $("#day-time").textContent = time;
  slider.setAttribute("aria-valuetext", `${time}, ${names[day[index]]}`);
  if (isTouched) show(day[index]);
}
slider.addEventListener("input", () => pick(Number(slider.value), true));
let isDragging = false;
const point = event => {
  const box = chart.getBoundingClientRect();
  slider.value = Math.floor((event.clientX - box.left) / box.width * day.length);
  pick(Number(slider.value), true);
};
chart.addEventListener("pointerdown", event => { isDragging = true; chart.setPointerCapture(event.pointerId); point(event); });
chart.addEventListener("pointermove", event => { if (isDragging || event.pointerType === "mouse") point(event); });
for (const end of ["pointerup", "pointercancel"]) chart.addEventListener(end, () => { isDragging = false; });
pick(Number(slider.value), false);

// MARK: The watch taps when you reach it, and each part has its level's color

const watched = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    if (entry.target.dataset.tone) show(Number(entry.target.dataset.tone));
    entry.target.classList.add("tap");
  }
}, { rootMargin: "-45% 0px -45% 0px" });
$$("[data-tone]").forEach(part => watched.observe(part));

// MARK: Breathing like in the app: four seconds in, six out, for one minute

const orb = $(".breathe"), word = $("span", orb);
let timer = 0, isBreathing = false;
function set(size, time, text) {
  orb.style.setProperty("--size", size);
  orb.style.setProperty("--time", `${time}s`);
  word.textContent = text;
}
function stop(text) {
  clearTimeout(timer);
  isBreathing = false;
  orb.setAttribute("aria-label", "Start one minute of breathing");
  set(.58, 1, text);
}
function breathe(left) {
  if (!left) return stop("Done");
  set(1, 4, "In");
  timer = setTimeout(() => {
    set(.58, 6, "Out");
    if (!isCalm) {
      const ripple = document.createElement("i");
      ripple.className = "ripple";
      ripple.addEventListener("animationend", () => ripple.remove());
      orb.append(ripple);
    }
    timer = setTimeout(() => breathe(left - 1), 6000);
  }, 4000);
}
orb.addEventListener("click", () => {
  if (isBreathing) return stop("Start");
  isBreathing = true;
  orb.setAttribute("aria-label", "Stop breathing");
  breathe(6);
});
