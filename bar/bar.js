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
  "ժամանակ|time|7|71 կատու|cat|79|119 ճոն|furrier, hatter|127|143 եմ|to be|151|173 շուն|dog|199|227 էլ|also, any more|231|239 գլուխ|head|247|279 գդակ|hat|287|319 ունենալ|to have|327|372",
  "միայն|only|399|447 գիտեմ|I know|463|495 ոչ|no, not|511|533 որդիանց|son (of sons)|544|600 որդի|son|608|640 ճանկել|to grab, claw|680|720 եմ|to be|724|736 մի|a, one|740|752 գառ|lamb|756|792 մորթի|fur, skin|796|856",
  "գալ|to come|889|925 մի|a, one|929|945 օր|day|953|966 ձմեռ|winter|977|1029 մուտ|entry, beginning|1033|1079 կատու|cat|1105|1145 կուշտ|side, flank|1149|1184 տանել|to carry, take|1192|1223 մորթի|fur, skin|1227|1302",
  "բար|good|1310|1331 աջողում|success|1335|1389 ուստա|master craftsman|1400|1440 Փիսո|the cat’s name|1448|1481 գլուխ|head|1522|1566 մրսել|to be cold|1570|1617 ի|for, an old word|1626|1634 սեր|love|1642|1662 աստված|God|1666|1706",
  "առնել|to take, get|1753|1766 այս|this|1770|1785 մորթի|fur, skin|1794|1830 և|and|1834|1839 ինձ|me, to me|1842|1858 համար|for|1862|1889 մի|a, one|1894|1906 գդակ|hat|1913|1945 կարել|to sew|1953|1970 գլուխ|head|1977|2017 հարմար|fitting, suitable|2021|2098",
  "վարձ|fee, payment|2106|2150 համար|for|2154|2178 միամիտ|at ease, not worried|2186|2230 մնալ|to stay, remain|2234|2260 համա|but, however|2290|2354 շատ|very, much|2362|2382 ուշանալ|to be late|2386|2473",
].map((line) => line.match(/\S+?\|.+?\|\d+\|\d+/g).map((entry) => entry.split("|")));

const heard = [];
document.querySelectorAll(".poem p").forEach((stanza, number) => {
  let next = 0;
  for (const node of [...stanza.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    let from;
    node.replaceWith(...node.data.trim().split(/([ա-և]+(?:[՛-][ա-և]+)*|\s+)/i).filter(Boolean).map((text) => {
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
  player.src = "sounds/shun.mp3";
  player.currentTime = place;
  poemPlays = true;
  listen.classList.add("on");
  listen.lastElementChild.textContent = "Pause";
  $(".poem").classList.add("heard");
  player.play().then(follow, stopReading);
});
player.addEventListener("ended", stopReading);
