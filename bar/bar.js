// The words that are taken apart, on the page and on the Lock Screen at the top. The words, their parts and the
// recordings are the app's own. In a part: how it stands in the word, the word it is, and what that means.
const words = [
  { sound: "verjaluys", means: "twilight", kind: "noun", fit: 32, parts: [["վերջ", "վերջ", "end"], "ա", ["լույս", "լույս", "light"]] },
  { sound: "sarnasirt", means: "cold-hearted", kind: "adjective", fit: 26, parts: [["սառն", "սառն", "cold"], "ա", ["սիրտ", "սիրտ", "heart"]] },
  { sound: "beverapayl", means: "northern lights", kind: "noun", fit: 28, parts: [["բևեռ", "բևեռ", "pole"], "ա", ["փայլ", "փայլ", "shine"]] },
  { sound: "mtnshagh", means: "twilight", kind: "noun", fit: 38, parts: [["մթն", "մութ", "dark"], ["շաղ", "շաղվել", "to mingle"]] },
];
const $ = (selector) => document.querySelector(selector);
const make = (tag, text, lang) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (lang) element.lang = lang;
  return element;
};

// One sound at a time.
const player = new Audio();
let poemPlays = false;
function play(file) {
  stopReading();
  player.src = `sounds/${file}.mp3`;
  player.play().catch(() => {});
}

let shown = 0;
function another() {
  shown = (shown + 1) % words.length;
  const word = words[shown];
  $(".widget .w").textContent = word.parts.map((part) => (typeof part === "string" ? part : part[0])).join("");
  $(".widget .m").textContent = word.means;
  $(".widget").style.setProperty("--fit", word.fit);
  $(".big").replaceChildren(...word.parts.map((part) => {
    if (typeof part === "string") return part;
    const piece = make("span", part[0]);
    piece.className = "part";
    const root = make("span");
    root.className = "root";
    root.append(make("b", part[1]), make("i", part[2], "en"));
    piece.append(root);
    return piece;
  }));
  $(".mean strong").textContent = word.means;
  $(".mean small").textContent = word.kind;
  for (const spot of [$(".taken"), $(".widget")]) {
    spot.classList.remove("come");
    void spot.offsetWidth;
    spot.classList.add("come");
  }
}
$(".widget").addEventListener("click", another);
$("#next").addEventListener("click", another);
$("#say").addEventListener("click", () => play(words[shown].sound));

// The poem: for each word, the one it is a form of, what that means, and from when to when it is heard, in
// hundredths of a second.
const poem = [
  "ծիծաղախիտ|full of laughter|26|85 Վան|a lake, and the city beside it|87|122 ծով|sea|129|177 փոքրիկ|little, tiny|181|224 գյուղ|village|232|272 առափնյա|on the shore|276|327 ծով|sea|391|418 է|is|422|427 մտնել|to enter|430|470 գաղտագողի|stealthily|478|557 ամեն|every, all|565|604 գիշեր|night|612|652 մի|a, one|656|667 տղա|boy|675|699",
  "ծով|sea|757|783 է|is|787|792 մտնել|to enter|795|832 առանց|without|836|868 նավակ|boat|876|933 բազուկ|arm|957|1021 առնացի|manly|1025|1076 ջուր|water|1084|1108 ճողփել|to splash through|1115|1179 լող|swimming|1210|1230 է|is|1234|1242 տալ|to give|1246|1274 դեպի|toward|1278|1302 կղզի|island, isle|1306|1346 դիմացի|opposite, facing|1354|1402",
  "խավար|darkness, dark|1454|1482 կղզի|island, isle|1490|1546 պարզ|not clouded, clear|1554|1582 ու|and|1586|1594 պայծառ|bright, radiant|1602|1682 մի|a, one|1690|1698 լույս|light|1702|1722 կանչել|to call|1730|1770 է|is|1774|1778 նա|he, she|1786|1826 մի|a, one|1850|1858 վառ|lighted, burning|1874|1898 փարոս|lighthouse|1906|1946 նրա|his, her, its|1950|1970 համար|for|1977|2022 մոլորվել|to lose one’s way|2041|2093 իր|his, her, its|2097|2113 ճամփա|road, way|2117|2189",
].map((line) => line.match(/\S+?\|.+?\|\d+\|\d+/g).map((entry) => entry.split("|")));

const heard = [];
document.querySelectorAll(".poem p").forEach((stanza, number) => {
  let next = 0;
  for (const node of [...stanza.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    let from;
    node.replaceWith(...node.data.trim().split(/([ա-և]+|\s+)/i).filter(Boolean).map((text) => {
      if (!text.trim()) return " ";
      if (!/[ա-և]/i.test(text)) {
        const sign = make("i", text);
        heard.push({ part: sign, from });
        return sign;
      }
      const [word, means, start] = poem[number][next++];
      from = start / 100;
      const button = make("button", text);
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => look(button, word, means));
      heard.push({ part: button, from });
      return button;
    }));
  }
});
function look(button, word, means) {
  $(".poem [aria-pressed=true]")?.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-pressed", "true");
  $(".gloss").replaceChildren(make("b", word, "hy"), make("span", means));
}

// Listen: the words turn dark as they are heard.
const listen = $("#listen");
let place = 0;
function stopReading() {
  if (!poemPlays) return;
  poemPlays = false;
  place = player.ended ? 0 : player.currentTime;
  player.pause();
  listen.classList.remove("on");
  listen.lastElementChild.textContent = place ? "Go on" : "Listen";
  if (!place) $(".poem").classList.remove("heard");
}
function follow() {
  if (!poemPlays) return;
  for (const { part, from } of heard) part.classList.toggle("now", player.currentTime >= from - 0.05);
  requestAnimationFrame(follow);
}
listen.addEventListener("click", () => {
  if (poemPlays) return stopReading();
  player.src = "sounds/akhtamar.mp3";
  player.currentTime = place;
  poemPlays = true;
  listen.classList.add("on");
  listen.lastElementChild.textContent = "Pause";
  $(".poem").classList.add("heard");
  player.play().then(follow, stopReading);
});
player.addEventListener("ended", stopReading);
