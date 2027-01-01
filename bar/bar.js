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

// The tale: for each word, the one it is a form of, what that means here, and when it is heard, in hundredths of a
// second. A line for each stanza.
const poem = [
  "ժամանակ|time|7 / կատու|cat|79 / ճոն|furrier, hatter|127 / եմ|to be|151 / շուն|dog|199 / էլ|also, any more|231 / գլուխ|head|247 / գդակ|hat|287 / ունենալ|to have|327",
  "միայն|only|399 / գիտեմ|I know|463 / ոչ|no, not|511 / որդիանց|son (of sons)|544 / որդի|son|608 / ճանկել|to grab, claw|680 / եմ|to be|724 / մի|a, one|740 / գառ|lamb|756 / մորթի|fur, skin|796",
  "գալ|to come|889 / մի|a, one|929 / օր|day|953 / ձմեռ|winter|977 / մուտ|entry, beginning|1033 / կատու|cat|1105 / կուշտ|side, flank|1149 / տանել|to carry, take|1192 / մորթի|fur, skin|1227",
  "բար|good|1310 / աջողում|success|1335 / ուստա|master craftsman|1400 / Փիսո|the cat’s name|1448 / գլուխ|head|1522 / մրսել|to be cold|1570 / ի|for, an old word|1626 / սեր|love|1642 / աստված|God|1666",
  "առնել|to take, get|1753 / այս|this|1770 / մորթի|fur, skin|1794 / և|and|1834 / ինձ|me, to me|1842 / համար|for|1862 / մի|a, one|1894 / գդակ|hat|1913 / կարել|to sew|1953 / գլուխ|head|1977 / հարմար|fitting, suitable|2021",
  "վարձ|fee, payment|2106 / համար|for|2154 / միամիտ|at ease, not worried|2186 / մնալ|to stay, remain|2234 / համա|but, however|2290 / շատ|very, much|2362 / ուշանալ|to be late|2386",
  "աչք|eye|2481 / վրա|on, at|2529 / քեռի|maternal uncle|2561 / Քուչի|the dog’s name|2593 / մի|a, one|2656 / գդակ|hat|2672 / եմ|to be|2712 / հո|surely, after all|2733 / մի|a, one|2744 / քուրք|fur coat|2764 / եմ|to be|2799",
  "քո|your|2855 / թանկագին|precious, dear|2871 / խաթեր|sake|2935 / համար|for|2975 / ուրբաթ|Friday|3019 / օր|day|3063 / համեցեք|please, come|3083 / տանել|to carry, take|3139",
  "փող|money|3199 / մասին|about|3227 / ավելորդ|superfluous|3271 / եմ|to be|3327 / մեր|our|3359 / մեջ|in, among|3375 / խոսել|to speak|3399 / էլ|also, any more|3447 / ամոթ|shame|3463 / եմ|to be|3503",
  "ինչ|what|3543 / մեծ|big, great|3567 / բան|thing|3599 / եմ|to be|3623 / տո|hey, you|3647 / հեր|father|3687 / օրհնել|to bless|3707 / միայն|only|3783 / միայն|only|3848 / մի|a, one|3888 / գդակ|hat|3904 / վարձ|fee, payment|3957",
  "ուրբաթ|Friday|4023 / օր|day|4066 / քեռի|maternal uncle|4098 / Քուչի|the dog’s name|4130 / ուստա|master craftsman|4202 / առաջ|before, forward|4250 / բաց|bare, open|4303 / կուճի|head (jokingly)|4362 / թափ տալ|to shake|4434 / տալ|to give|4494 / ծանր|heavy|4538 / և|and|4582 / մեծ|big, great|4594 / ուստա|master craftsman|4641 / կատու|cat|4681 / շեմք|threshold|4721 / կանգնել|to stand, to stop|4769 / ուստա|master craftsman|4856 / ուր|where|4898 / եմ|to be|4920 / փափախ|tall fur hat|4949 / ուր|where|5007 / եմ|to be|5023 / մի|a, one|5070 / քիչ|little, few|5086 / կենալ|to stay, stand|5110 / հրես|here, look|5162 / երևալ|to appear|5198",
  "ուստա|master craftsman|5276 / գալ|to come|5319 / քուրք|fur coat|5359 / հագ|on one (of clothes)|5396 / շուն|dog|5472 / տեսնել|to see|5504 / բեղ|moustache|5553 / տակ|under|5589 / ինքը|he, she, itself|5665 / քիչ|little, few|5721 / փնթփնթալ|to grumble|5753 / և|and|5846 / մուշտարի|customer|5857 / վրա|on, at|5913 / թնդալ|to rumble, rattle|5937 / ցուրտ|cold|6025 / տանել|to carry, take|6065 / վահ|oh!, why!|6145 / տնաշեն|bless your house|6190 / եմ|to be|6280 / թող|let|6312 / անել|to do|6332 / մի|a, one|6360 / շունչ|breath|6376 / քաշել|to pull, to draw|6408 / հեշտ|easy, easily|6485 / բան|thing|6512 / հո|surely, after all|6532 / եմ|to be|6552 / հըլա|still, yet|6597 / նոր|just now; new|6624 / եմ|to be|6640 / ցրցամ|sprinkling (of fur)|6656 / տալ|to give|6701 / թե|if, that|6737 / որ|that, which|6753 / կարել|to sew|6777 / դե|well|6849 / հեր|father|6865 / օրհնել|to bless|6885 / էտենց|like that|6946 / ասել|to say|6986 / այդ|that|7042 / բարկանալ|to get angry|7058 / էլ|also, any more|7122 / ինչու|why|7130 / եմ|to be|7178 / փող|money|7226 / եմ|to be|7246 / տալ|to give|7266 / վախտ|time, period of time|7306 / կարել|to sew|7354 / թե|if, that|7410 / չէ|no, is not|7426 / ասել|to say|7450 / էգուց|tomorrow|7498 / արի|come!|7534 / համ|both, also|7586 / ասել|to say|7610 / եմ|to be|7650 / համ|both, also|7674 / եմ|to be|7698 / կարել|to sew|7729 / համ|both, also|7777 / խոսել|to speak|7801 / եմ|to be|7848 / վրա|on, at|7872 / գոռալ|to roar, shout|7912 / համ|both, also|7975 / համ|both, also|8022 / համ|both, also|8062 / համ|both, also|8093 / քանի|how many, as long as|8148 / ախպեր|brother|8180 / գնալ|to go|8220 / և|and|8252 / գալ|to come|8268 / ասել|to say|8324 / Քուչի|the dog’s name|8364 / և|and|8401 / նեղանալ|to take offence|8412 / վերադառնալ|to return|8492 / գլուխ|head|8564 / բաց|bare, open|8608",
  "մին|one, once|8668 / էլ|also, any more|8688 / գալ|to come|8708 / դարձյալ|anew, again|8761 / կա|there is|8812 / այս|this|8876 / անգամ|time (occasion)|8892 / դիպչել|to touch, to clash|8940 / իրար|each other|8977 / էլ|also, any more|9044 / անպատիվ|insulting|9060 / անկարգ|unruly, rude|9148 / խոսք|word, speech|9196 / էլ|also, any more|9268 / հին|old, ancient|9288 / և|and|9313 / նոր|just now; new|9332 / էլ|also, any more|9372 / հեր|father|9392 / և|and|9425 / մեր|mother|9440 / էլ|also, any more|9492 / գող|thief|9516 / Փիսո|the cat’s name|9548 / էլ|also, any more|9609 / քաչալ|bald, hairless|9628 / շուն|dog|9684 / բան|thing|9740 / հասնել|to reach, arrive|9772 / դիվանբաշի|judge|9812 / շուն|dog|9924 / մինչև|until, up to|9952 / գնալ|to go|9996 / գալ|to come|10044 / ուստա|master craftsman|10108 / կատու|cat|10144 / կոտրն ընկնել|to go broke|10184 / կոտրն ընկնել|to go broke|10228 / գլուխ|head|10292 / առնել|to take, get|10332 / և|and|10373 / մի|a, one|10389 / գիշեր|night|10405 / հայդե|away!, off!|10470 / կորչել|to be lost, vanish|10530 / այն|that|10606 / կորչել|to be lost, vanish|10620 / եմ|to be|10676",
  "այն|that|10724 / օր|day|10740 / մինչև|until, up to|10788 / օր|day|10828 / էլ|also, any more|10860 / շուն|dog|10884 / այս|this|10916 / բան|thing|10936 / եմ|to be|10964 / մոռանալ|to forget|10984 / միտք|thought, mind|11068 / հըլա|still, yet|11106 / դեռ|still, yet|11132 / պահել|to keep, hold|11156 / եմ|to be|11196 / որտեղ|where|11236 / կատու|cat|11276 / պատահել|to happen, to meet|11324 / եմ|to be|11380 / վեր|up, above|11412 / եմ|to be|11434 / թռչել|to fly, leap up|11444 / վրա|on, at|11508 / վազել|to run|11540 / ինքը|he, she, itself|11612 / մորթի|fur, skin|11640 / ետ|back|11692 / եմ|to be|11708 / ուզել|to want|11722 / իսկ|and, but|11788 / սևերես|black-faced, shamed|11812 / կատու|cat|11860 / հանկարծ|suddenly|11901 / ետ|back|11980 / եմ|to be|11996 / դառնալ|to turn, to become|12008 / և|and|12052 / բարկանալ|to get angry|12065 / փշտացնել|to hiss|12141 / եմ|to be|12215 / մթամ|as if|12256 / նոր|just now; new|12297 / եմ|to be|12319 / ցրցամ|sprinkling (of fur)|12338 / տալ|to give|12379 / թե|if, that|12436 / որ|that, which|12452 / կարել|to sew|12476",
].map((line) => line.split(" / ").map((entry) => entry.split("|")));

const heard = [];
document.querySelectorAll(".poem p:not(.num)").forEach((stanza, number) => {
  let next = 0;
  for (const node of [...stanza.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    let from = poem[number][next][2] / 100;
    node.replaceWith(...node.data.trim().split(/([ա-և]+(?:[՛՜՞-][ա-և]+)*|\s+)/i).filter(Boolean).map((text) => {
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
  const open = button.getAttribute("aria-pressed") === "true";
  $(".poem [aria-pressed=true]")?.setAttribute("aria-pressed", "false");
  if (open) {
    $(".gloss").replaceChildren();
    return;
  }
  button.setAttribute("aria-pressed", "true");
  $(".gloss").replaceChildren(make("b", word, "hy"), make("span", means));
  // The meaning takes its room from the text: a word far down comes up above it.
  const hidden = button.offsetTop + button.offsetHeight + 72 - box.scrollTop - box.clientHeight;
  if (hidden > 0) box.scrollBy({ top: hidden, behavior: calm.matches ? "auto" : "smooth" });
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
// The box stays as it is: the line being read stays a third down in it and the rest comes up, unless one has just
// scrolled elsewhere.
const box = $(".poem");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let said = -1, line = -1, touched = -Infinity;
for (const kind of ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"]) {
  box.addEventListener(kind, () => { touched = performance.now(); }, { passive: true });
}
const atEnd = () => box.classList.toggle("end", box.scrollTop + box.clientHeight > box.scrollHeight - 8);
box.addEventListener("scroll", atEnd, { passive: true });
function follow() {
  if (!poemPlays) return;
  const count = heard.findLastIndex(({ from }) => player.currentTime >= from - 0.05) + 1;
  if (count !== said) {
    said = count;
    heard.forEach(({ part }, index) => part.classList.toggle("now", index < count));
  }
  const top = heard[Math.max(count - 1, 0)].part.offsetTop;
  if (top !== line && performance.now() - touched > 4000) {
    line = top;
    box.scrollTo({ top: top - box.clientHeight / 3, behavior: calm.matches ? "auto" : "smooth" });
  }
  requestAnimationFrame(follow);
}
listen.addEventListener("click", () => {
  if (poemPlays) return stopReading();
  said = line = -1;
  touched = -Infinity;
  player.src = "sounds/shun.mp3?v=2";
  player.currentTime = place;
  poemPlays = true;
  listen.classList.add("on");
  listen.lastElementChild.textContent = "Pause";
  $(".poem").classList.add("heard");
  player.play().then(follow, stopReading);
});
player.addEventListener("ended", stopReading);
