// Generates tuesday.html from index.html, swapping ONLY the <head> social/OG
// tags so link previews for /tuesday show the Tuesday Ladder. The rest of the
// app (incl. the Winter Classic banner) is untouched. Single source of truth = index.html.
const fs = require("fs");

const BASE = "https://pickleballroundrobin.netlify.app";
const src = fs.readFileSync("index.html", "utf8");

const WT_TITLE = "Tuesday Ladder";
const WT_DESC = "Tue Dec 22, 6-9PM at Westwood Park. 4-court ladder: win and move up, lose and move down, split partners at the bottom. Sign up solo, cap 16.";
const WT_IMG = BASE + "/wt-og.jpg";
const WT_URL = BASE + "/tuesday";

// Each entry is an exact full meta/title line in index.html -> its Tuesday version.
const swaps = [
  ['<title>Ben\'s Kitchen</title>', '<title>Tuesday Ladder · Ben\'s Kitchen</title>'],
  ['<meta property="og:title" content="Westwood Winter Classic">', `<meta property="og:title" content="${WT_TITLE}">`],
  ['<meta name="twitter:title" content="Westwood Winter Classic">', `<meta name="twitter:title" content="${WT_TITLE}">`],
  ['<meta property="og:description" content="Mon Dec 21, 6-9PM at Westwood Park. Mixed doubles 3.0-3.5, round robin + playoffs. $25/person. Sign up and see the team board.">', `<meta property="og:description" content="${WT_DESC}">`],
  ['<meta name="twitter:description" content="Mon Dec 21, 6-9PM at Westwood Park. Mixed doubles 3.0-3.5, round robin + playoffs. $25/person. Sign up and see the team board.">', `<meta name="twitter:description" content="${WT_DESC}">`],
  ['<meta property="og:image" content="' + BASE + '/wc-og.jpg">', `<meta property="og:image" content="${WT_IMG}">`],
  ['<meta name="twitter:image" content="' + BASE + '/wc-og.jpg">', `<meta name="twitter:image" content="${WT_IMG}">`],
  ['<meta property="og:url" content="' + BASE + '/winterclassic">', `<meta property="og:url" content="${WT_URL}">`],
];

let out = src;
let missed = [];
for (const [from, to] of swaps) {
  if (out.includes(from)) out = out.split(from).join(to);
  else missed.push(from.slice(0, 48));
}
fs.writeFileSync("tuesday.html", out);
console.log("Wrote tuesday.html (" + out.length + " bytes).");
if (missed.length) console.log("WARN: tags not found (preview may be partial):\n  " + missed.join("\n  "));
