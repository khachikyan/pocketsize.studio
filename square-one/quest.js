document.documentElement.classList.add("js");
const $ = (selector, root = document) => root.querySelector(selector), $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function hop(image) {
  image.classList.remove("hop");
  void image.offsetWidth;
  image.classList.add("hop");
}
$$(".isle button").forEach(button => button.addEventListener("click", () => hop($("img", button))));

// MARK: One real checkmate: white king g6, rook d5, black king h8, on the corner d4 to h8.

const board = $(".board"), line = $("#mate-line"), again = $(".again"), rook = $(".rook", board), king = $(".king", board), foe = $(".foe", board);
const squares = [], name = (x, y) => "defgh"[x] + (8 - y), home = { x: 0, y: 3 };
let at = { ...home }, isPicked = false, isBusy = false;

for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
  const square = document.createElement("button");
  square.type = "button";
  if ((x + y) % 2 === 0) square.classList.add("dark");
  square.addEventListener("click", () => tap(x, y));
  board.insertBefore(square, rook);
  squares.push({ x, y, square });
}
const has = (x, y, image) => Number(image.style.getPropertyValue("--x")) === x && Number(image.style.getPropertyValue("--y")) === y;
const place = (image, x, y) => { image.style.setProperty("--x", x); image.style.setProperty("--y", y); };
/** From d5 nothing stands in the rook's way, so every square in its row and column is a legal move. */
const canGo = (x, y) => (x === at.x) !== (y === at.y);

function draw() {
  for (const { x, y, square } of squares) {
    const isRook = x === at.x && y === at.y, isGoal = isPicked && canGo(x, y), isKing = has(x, y, king);
    square.classList.toggle("picked", isPicked && isRook);
    square.classList.toggle("go", isGoal);
    square.disabled = isBusy || !(isRook || isGoal || isKing);
    square.setAttribute("aria-label", `${name(x, y)}${isRook ? ", your rook" : isKing ? ", your king" : has(x, y, foe) ? ", the black king" : isGoal ? ", the rook can go here" : ""}`);
  }
}

function tap(x, y) {
  if (isBusy) return;
  board.classList.add("touched");
  if (has(x, y, king)) { hop(king); line.textContent = "I'm guarding the row below. Use the rook."; return; }
  if (x === at.x && y === at.y) {
    isPicked = !isPicked;
    if (isPicked) { hop(rook); line.textContent = "Now tap the square where it traps the black king."; }
    return draw();
  }
  if (!isPicked || !canGo(x, y)) return;
  isPicked = false;
  isBusy = true;
  at = { x, y };
  place(rook, x, y);
  draw();
  if (y === 0) return setTimeout(win, isCalm ? 0 : 400);
  line.textContent = x === 4 ? "Check! But the black king can still step aside, to the left." : "Nearly. The rook has to attack the top row, where the black king stands.";
  setTimeout(() => { at = { ...home }; place(rook, home.x, home.y); isBusy = false; draw(); }, 1500);
}

function win() {
  board.classList.add("won");
  squares.find(s => s.x === home.x && s.y === home.y).square.classList.add("from");
  squares.find(s => s.x === at.x && s.y === at.y).square.classList.add("to");
  foe.src = "images/foe-worried.png";
  line.textContent = "Checkmate! You trapped a king. That's the goal of the whole game.";
  again.hidden = false;
  [rook, king].forEach(hop);
  if (!isCalm) for (let i = 0; i < 16; i++) {
    const star = document.createElementNS("http://www.w3.org/2000/svg", "svg"), angle = i / 16 * 2 * Math.PI, far = 130 + 90 * (i % 3) / 2;
    star.setAttribute("viewBox", "0 0 24 24");
    star.setAttribute("class", "star");
    star.innerHTML = '<path d="M12 2.6L14.8 8.5 21.2 9.3 16.5 13.8 17.7 20.2 12 17 6.3 20.2 7.5 13.8 2.8 9.3 9.2 8.5Z" fill="#f2b632" stroke="#0e2c3a" stroke-width="2" stroke-linejoin="round"/>';
    board.parentElement.append(star);
    star.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(angle) * far}px), calc(-50% + ${Math.sin(angle) * far}px)) rotate(${i * 40}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * far * 1.1}px), calc(-50% + ${Math.sin(angle) * far + 110}px)) rotate(${i * 70}deg)`, opacity: 0 }], { duration: 1300 + i * 25, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => star.remove();
  }
}

again.addEventListener("click", () => {
  board.classList.remove("won");
  squares.forEach(({ square }) => square.classList.remove("from", "to"));
  foe.src = "images/foe-sly.png";
  line.textContent = "Your turn to win. Give checkmate with your rook.";
  again.hidden = true;
  isBusy = false;
  at = { ...home };
  place(rook, home.x, home.y);
  draw();
  squares.find(s => s.x === home.x && s.y === home.y).square.focus({ preventScroll: true });
});
draw();

// MARK: The pieces introduce themselves, with the words of their first lesson.

$$(".pieces button").forEach(button => button.addEventListener("click", () => {
  $$(".pieces button").forEach(other => other.setAttribute("aria-pressed", other === button));
  const image = $("img", button);
  hop(image);
  $("#piece-face").src = image.src;
  $("#piece-name").textContent = "Your " + button.getAttribute("aria-label").toLowerCase();
  $("#piece-line").textContent = button.dataset.line;
}));

// MARK: Your side fills up when you get there.

const party = $(".party");
new IntersectionObserver((entries, observer) => {
  if (entries.some(entry => entry.isIntersecting)) { party.classList.add("here"); observer.disconnect(); }
}, { threshold: .6 }).observe(party);

// MARK: The route from island to island, and the pawn that sails it while you scroll.

const page = $(".page"), route = $(".route"), svg = (tag, attributes, parent) => {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const key in attributes) element.setAttribute(key, attributes[key]);
  return parent.appendChild(element);
};
let legs = [];

function chart() {
  route.replaceChildren();
  const origin = page.getBoundingClientRect(), isWide = innerWidth >= 860;
  const islands = $$("[data-island]").map(art => ({ art: art.getBoundingClientRect(), all: art.closest("section").getBoundingClientRect() }));
  legs = islands.slice(1).map((next, i) => {
    const from = { x: islands[i].art.left + islands[i].art.width / 2 - origin.left, y: islands[i].art.bottom - origin.top + 26 };
    const to = { x: isWide ? next.art.left + next.art.width / 2 - origin.left : from.x, y: (isWide ? next.art.top : next.all.top) - origin.top - 26 };
    const middle = (from.y + to.y) / 2, sway = isWide ? 0 : 60;
    const d = `M${from.x} ${from.y}C${from.x - sway} ${middle} ${to.x + sway} ${middle} ${to.x} ${to.y}`;
    for (const [x, y] of [[-190, -24], [-120, 46], [130, -50], [185, 22]]) // Waves keep to the open water, away from the words.
      svg("path", { d: `M${(from.x + to.x) / 2 + x * (isWide ? 1.9 : .8)} ${middle + y}q10-7 20 0t20 0`, class: "wave" }, route);
    svg("path", { d, class: "ahead" }, route);
    const clip = svg("rect", { x: -200, y: from.y - 10, width: origin.width + 400, height: 0 }, svg("clipPath", { id: "leg" + i }, route));
    const path = svg("path", { d, "clip-path": `url(#leg${i})` }, route), boat = svg("g", {}, route), hull = svg("g", {}, boat);
    svg("image", { href: "images/pawn.png", x: -27, y: -56, width: 54, height: 54 }, hull);
    svg("path", { d: "M-36 -12H36L25 12H-25Z", style: "fill:#fff4d6;stroke:#0e2c3a;stroke-width:4;stroke-dasharray:none;stroke-linejoin:round" }, hull);
    svg("path", { d: "M-32 -3H32", style: "stroke:#d64545;stroke-width:5;stroke-dasharray:none" }, hull);
    svg("path", { d: "M-44 15q11-8 22 0t22 0 22 0 22 0", style: "stroke:#2c6e83;stroke-width:5;stroke-dasharray:none" }, boat);
    return { from, to, path, clip, boat, hull, length: path.getTotalLength() };
  });
  sail();
}

function sail() {
  const middle = innerHeight * .55 - page.getBoundingClientRect().top;
  for (const leg of legs) {
    const along = isCalm ? .5 : Math.min(1, Math.max(0, (middle - leg.from.y) / (leg.to.y - leg.from.y)));
    const point = leg.path.getPointAtLength(leg.length * along), next = leg.path.getPointAtLength(Math.min(leg.length, leg.length * along + 2));
    leg.boat.setAttribute("transform", `translate(${point.x} ${point.y})`);
    leg.boat.style.opacity = isCalm ? 1 : Math.min(1, along * 9, (1 - along) * 9);
    leg.hull.setAttribute("transform", `rotate(${isCalm ? 0 : Math.sin(along * 14) * 5 + Math.sign(next.x - point.x) * 2})`);
    leg.clip.setAttribute("height", Math.max(0, point.y - leg.from.y + 10));
  }
}

let isDue = false;
addEventListener("scroll", () => {
  if (isDue) return;
  isDue = true;
  requestAnimationFrame(() => { isDue = false; sail(); });
}, { passive: true });
new ResizeObserver(chart).observe(page);
