"use strict";
const $ = id => document.getElementById(id);
function readSettings(raw) {
  const issues = [];
  const text = key => typeof raw[key] === "string" ? raw[key].trim() : "";
  function address(s) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return false;
    const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let n = 0n;
    for (const c of s) n = n * 58n + BigInt(alphabet.indexOf(c));
    return n !== 0n && s.match(/^1*/)[0].length + Math.ceil(n.toString(16).length/2) === 32;
  }
  function profile(key, hosts, pattern) {
    const value = text(key);
    if (!value) return "";
    try {
      const u = new URL(value);
      if (u.protocol === "https:" && !u.username && !u.password && !u.port &&
          hosts.includes(u.hostname.replace(/^www\./,"")) && pattern.test(u.pathname))
        return "https://" + hosts[0] + u.pathname.replace(/\/$/,"");
    } catch {}
    issues.push("Check the " + key + " link. Use a full HTTPS URL.");
    return "";
  }
  const x = profile("x",["x.com","twitter.com"],/^\/[a-zA-Z0-9_]{1,15}\/?$/);
  const mint = text("mint");
  const live = raw.live === true && address(mint);
  if ((mint || raw.live) && !address(mint)) issues.push("Enter a full Solana mint address.");
  const dex = profile("dex",["dexscreener.com"],/^\/solana\/[1-9A-HJ-NP-Za-km-z]{32,44}\/?$/);
  const chart = dex && address(dex.split("/").pop()) ? dex : "";
  if (dex && !chart) issues.push("Check the DEX Screener pair address.");
  const pair = text("pair").replace(/^\$/,"").toUpperCase();
  const symbol = /^[A-Z0-9]{1,12}$/.test(pair) ? pair : "";
  if (!symbol) issues.push("Use 1–12 letters or digits for the pair symbol.");
  const ticker = text("ticker").replace(/^\$/,"").toUpperCase();
  if (!/^[A-Z0-9]{1,12}$/.test(ticker)) issues.push("Check the coin ticker.");
  const safeTicker = /^[A-Z0-9]{1,12}$/.test(ticker) ? ticker : "OC";
  return { live, mint, x, dex:live ? chart : "", pump:live ? "https://pump.fun/coin/" + mint : "",
    explorer:live ? "https://solscan.io/token/" + mint : "", ticker:safeTicker, pair:symbol, issues };
}
const settings = readSettings(window.OC || {});
const {live,mint} = settings;
$("ticker").textContent = "$"+settings.ticker;
$("navcoin").textContent = "$"+settings.ticker+" links";
$("pairInfo").textContent = [settings.pair ? (live ? "Pair" : "Planned pair")+" $"+settings.ticker+" / $"+settings.pair+"." : "", "No endorsement or partnership is implied."].filter(Boolean).join(" ");
if (live) {
  $("mint").textContent = mint;
  $("copyca").disabled = false;
  $("notice").textContent = "Compare the full mint address before following any listing. Anyone can copy a ticker.";
  $("explorer").href = settings.explorer;
  $("explorer").hidden = false;
  $("quick").hidden = false;
  $("quick").textContent = "$"+settings.ticker+" · "+mint.slice(0,5)+"…"+mint.slice(-5)+"  ↘";
}
for (const [label,url,detail] of [
  ["X",settings.x,"Dispatches"],
  ["DEX Screener",settings.dex,"Pair chart"],
  ["Pump.fun",settings.pump,"Coin page"]
]) {
  if (!url) continue;
  const link = document.createElement("a");
  Object.assign(link,{href:url,target:"_blank",rel:"noopener noreferrer"});
  const description = document.createElement("small");
  description.textContent = detail+" ↗";
  link.append(label,description);
  $("socials").append(link);
}
async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    const before = button.textContent;
    button.textContent = "Copied!";
    button.disabled = true;
    setTimeout(() => {button.textContent = before; button.disabled = false;}, 1500);
  } catch { window.prompt("Select and copy this text", text); }
}
$("copyca").onclick = () => live && copyText(mint, $("copyca"));
function menu(open) {
  $("menu").setAttribute("aria-expanded", String(open));
  $("navlinks").classList.toggle("open",open);
}
$("menu").onclick = () => menu($("menu").getAttribute("aria-expanded") !== "true");
$("navlinks").onclick = () => menu(false);
document.addEventListener("keydown", e => {
  if(e.key === "Escape" && $("menu").getAttribute("aria-expanded") === "true") {
    menu(false); $("menu").focus();
  }
});
document.addEventListener("click", e => { if (!e.target.closest("nav")) menu(false); });
document.querySelectorAll("dialog").forEach(modal => {
  modal.addEventListener("click", e => {
    if (e.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
  });
});

const pages = [
  "“Marco Rubio, your relief is here. Sorry, Marco. That’s a mirror.”",
  "“The shuttle to Queens is boarding at the west entrance. We’re still in Washington. Please plan accordingly.”",
  "“Mr. Fetterman, the black tie we left in your room was for you. The railing was fine.”",
  "“The press conference on patient privacy has moved out of the patient’s room.”",
  "“Please stop calling the front desk to ask if the Speaker has the votes. We’re trying to order lunch.”",
  "“The gentleman who left two mittens in reception has been here the whole time. We apologize.”",
  "“Facilities, please take the gold lettering off the emergency exit. People keep walking into the gift shop.”",
  "“The podium blocking the ambulance bay is now accepting questions.”"
];
let page = 0;
$("page").onclick = () => { $("call").textContent = pages[page++ % pages.length]; };

const files = [
  ["ward.webp","047 • Admitted","The spray tan incident",$("story").textContent,$("quote").textContent,"Trump gives Mitch McConnell a spray tan outside Ward 47."],
  ["pelosi.webp","048 • On the floor","Pelosi has the votes","The waiting room voted 14–12 to keep the news on. Nancy Pelosi arrived during the commercial break. By the time the ads ended, they were watching the Giants.","“You can count the chairs if you want. I know who’s in them.”","Nancy Pelosi with a gavel in the waiting room."],
  ["gala.webp","049 • Dress code","Black tie optional","The hospital gala invitation said “black tie optional.” John Fetterman arrived in a hoodie and shorts. The senator was halfway through dinner before the host worked up the nerve to ask about the rest of the suit.","“I figured if we were negotiating, I’d open low.”","John Fetterman at a formal hospital gala."],
  ["plans.webp","050 • Facilities","The 226th foot","Barack Obama sent over a model of his presidential center. Donald had it displayed in the lobby, where it stayed until somebody explained what ‘to scale’ meant.","“We’re going to need a lower table for Chicago.”","Obama watches Donald measure architectural models."],
  ["bill.webp","051 • Billing","The cost of sitting down","AOC spotted a $65 occupancy charge on a waiting room bill. Zohran asked how long the patient had lived there. Marco excused himself and came back wearing his landlord badge.","“I’d like the record to show the patient was standing.”","AOC, Rubio and Mamdani review a long receipt."],
  ["bernie.webp","052 • Still waiting","The one percent","Bernie Sanders arrived at 5:40 a.m. to save a seat. By six, he’d decided it was wrong for one man to control the entire front row. By seven, he’d formed a line to redistribute it.","“I am once again asking whose coat this is.”","Bernie Sanders in his mittens in the waiting area."],
  ["biden.webp","053 • Discharged","One more lap","Joe Biden was cleared to leave at noon. The wheelchair route to the parking lot went past the ice cream counter. Marco has now logged four miles indoors.","“He knows a shortcut. It takes us right back through dairy.”","Joe Biden with an ice cream cone and Marco Rubio at the wheelchair."],
  ["jello.webp","054 • Under review","Exhibit Blue","The cafeteria agreed to list every ingredient in the gelatin. RFK Jr. asked for the ingredients in the ingredients. By dessert, the only thing cleared for release was the spoon.","“I asked what flavor it was. Three people said blue.”","RFK Jr. examines a blue gelatin cup."],
  ["podcast.webp","055 • On the record","A brief statement","Gavin Newsom called patient relations to complain about the noise from JD’s podcast. JD asked if he could put him on speaker. The episode runs two hours and eleven minutes.","“We’ll get to your complaint right after a word from our sponsor.”","JD Vance puts a microphone in front of Gavin Newsom."],
  ["coffee.webp","056 • Night shift","The smallest size","JD ordered a small coffee. Donald insisted the cup was the largest ever served in a federal building. Gavin brought the receipts. For once, all three were telling the truth.","“They changed the name of the large to small at midnight.”","Ward 47 cartoon with JD holding an enormous iced coffee."]
];
let index = 1;
const frame = document.querySelector(".frame");
function showCase(delta) {
  index = (index + delta + files.length) % files.length;
  const [src,no,title,story,quote,alt] = files[index];
  if ($("art").getAttribute("src") !== src) $("art").src = src;
  $("art").alt = alt;
  frame.classList.toggle("wide",index === 9);
  tiles.forEach((tile, i) => tile.setAttribute("aria-pressed", String(index === i)));
  frame.style.setProperty("--focus","17%");
  $("count").textContent = (index + 1) + " / " + files.length;
  $("number").textContent = "Case #" + no;
  $("subject").textContent = title;
  $("story").textContent = story;
  $("quote").textContent = quote;
  $("save").href = src;
  $("save").download = settings.ticker+"-" + no.slice(0,3) + ".webp";
}
const tiles = files.map(([src,no,title], i) => {
  const tile = document.createElement("button");
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.loading = "lazy";
  tile.setAttribute("aria-label", "Case " + no.slice(0,3) + " — " + title);
  tile.title = title;
  tile.append(img,"#" + no.slice(0,3));
  tile.onclick = () => {
    showCase(i - index);
    if (frame.getBoundingClientRect().top < 0) frame.scrollIntoView({block:"start"});
  };
  $("thumbs").append(tile);
  return tile;
});
function caseFromHash() {
  const id = window.location.hash.match(/^#case-(0[0-9]{2})$/);
  if (!id) return false;
  const pos = files.findIndex(f => f[1].startsWith(id[1]));
  if (pos < 0) return false;
  showCase(pos-index);
  $("cases").scrollIntoView({block:"start"});
  return true;
}
if (!caseFromHash()) showCase(0);
window.addEventListener("hashchange",caseFromHash);
if (window.location.protocol === "https:") {
  $("sharecase").hidden = false;
  $("sharecase").onclick = async () => {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "case-"+files[index][1].slice(0,3);
    try {
      if(navigator.share) await navigator.share({title:"Orange Cross • "+files[index][2],url:url.href});
      else await copyText(url.href,$("sharecase"));
    } catch(e) { if (e.name !== "AbortError") await copyText(url.href,$("sharecase")); }
  };
}
document.querySelector("figure a").onclick = () => showCase(-index);
$("next").onclick = () => showCase(1);
$("prev").onclick = () => showCase(-1);
$("caption").onclick = () => copyText("Orange Cross • Ward 47 (parody)\n" + files[index][3] + "\n" + files[index][4], $("caption"));
function viewCase(delta) {
  showCase(delta);
  $("vtitle").textContent = files[index][2];
  $("large").src = $("art").src;
  $("large").alt = $("art").alt;
  if (!$("viewer").open) $("viewer").showModal();
};
frame.onclick = () => viewCase(0);
$("vnext").onclick = () => viewCase(1);
$("vprev").onclick = () => viewCase(-1);
$("viewer").onkeydown = e => {
  if (e.key === "ArrowRight") viewCase(1);
  if (e.key === "ArrowLeft") viewCase(-1);
};
frame.onkeydown = e => { if (["Enter"," "].includes(e.key)) { e.preventDefault(); frame.click(); } };

const diagnoses = [
  ["Acute chart fatigue","Close 46 of your 47 tabs. Leave the one playing music.","Gavin Newsom"],
  ["Sticker shock","Ask for an itemized bill. Save the last six feet for your appeal.","A. Ocasio-Cortez"],
  ["Acting everything","Go home before your boss finds out the night shift is also you.","Marco Rubio"],
  ["Open mic exposure","Count the microphones before answering a yes-or-no question.","JD Vance"],
  ["Transit limbo","Take the free shuttle. If you pass the Capitol twice, pull the cord.","Zohran Mamdani"],
  ["Monument envy","Measure again. This time include the antenna.","Donald Trump"]
];
const dialog = document.querySelector("dialog");
let note, nameOnSlip, last = -1;
function reset() {
  $("result").hidden = true;
  $("intake").hidden = false;
  $("intake").reset();
  $("title").textContent = "Patient check-in";
  if (dialog.open) $("patient").focus();
}
document.querySelectorAll("[data-check]").forEach(btn => btn.onclick = () => {
  menu(false); reset(); dialog.showModal(); $("patient").focus();
});
$("intake").onsubmit = e => {
  e.preventDefault();
  nameOnSlip = $("patient").value.trim() || "Anonymous";
  const choice = $("reason").value;
  if (choice === "") {
    const options = diagnoses.map((_, i) => i).filter(i => i !== last);
    last = options[Math.floor(Math.random() * options.length)];
  } else last = Number(choice);
  note = diagnoses[last];
  $("slip").textContent = nameOnSlip + "\n\n" + note[0] + "\n" + note[1] + "\n\nSigned, " + note[2] + "\nOrange Cross • Ward 47 (parody)";
  $("title").textContent = "Discharge slip";
  $("intake").hidden = true;
  $("result").hidden = false;
  $("png").focus();
};
$("again").onclick = reset;
$("copy").onclick = () => copyText($("slip").textContent, $("copy"));
$("png").onclick = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 1080;
  const ctx = c.getContext("2d");
  const ink = "#11253b", orange = "#ff641f";
  function line(str,y,font,color=ink) {
    ctx.font = font; ctx.fillStyle = color; ctx.fillText(str,72,y,936);
  }
  ctx.fillStyle = "#fffaf0"; ctx.fillRect(0,0,1080,1080);
  ctx.fillStyle = ink; ctx.fillRect(0,0,1080,174);
  line("ORANGE CROSS",115,"bold 94px Ward, sans-serif",orange);
  ctx.fillStyle = "#fffaf0"; ctx.font = "bold 42px monospace"; ctx.fillText("WARD 47",795,111,210);
  line("DISCHARGE SLIP    /    POLITICAL PARODY",252,"bold 32px monospace");
  line(nameOnSlip,348,"bold 62px Arial");
  ctx.fillStyle = orange; ctx.fillRect(72,398,936,7);
  line(note[0].toUpperCase(),530,"bold 90px Ward, sans-serif");
  let row = "", y = 625;
  ctx.font = "46px Arial";
  for (const word of note[1].split(" ")) {
    if (ctx.measureText(row + word).width > 916) {line(row,y,"46px Arial"); y+=60; row="";}
    row += word + " ";
  }
  line(row,y,"46px Arial");
  line(note[2],909,"bold 76px Pen, cursive");
  line("FICTIONAL • FOR LAUGHS ONLY",1000,"bold 32px monospace");
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png"); a.download = "Ward-47.png"; document.body.append(a); a.click(); a.remove();
};

const stops = [
  ["lobby.webp","Front desk","Marco Rubio","You need six signatures to validate twelve minutes of parking. Marco points to the phone and ducks under the counter.",
    ["Call for help",24,60,"“Visitor services, Marco speaking.” You ask for a supervisor. There’s a short pause, then a slightly deeper voice. “This is Marco.”"],
    ["Check the badges",79,47,"All twelve have Marco’s picture. One says VISITOR. He wore it yesterday to find out why the tour takes so long."]],
  ["press.webp","Press room","Gavin Newsom","Gavin’s about to announce that the wait for a parking stamp is down to zero. You’ve been waiting behind the curtain for 40 minutes.",
    ["Step into frame",18,45,"He waves you closer. You’re now the first member of his new task force on wait times. As a staffer, you no longer count as waiting."],
    ["Read the speech",78,55,"The first draft says “Thank you for your patience.” Gavin leans over and holds down Shift while you type it again."]],
  ["billing.webp","Billing window","Alexandria Ocasio-Cortez","You tell AOC you only came in to get a stamp. She pulls up a chair. “That’s exactly what I’d like you to tell the committee.”",
    ["Pull the receipt",21,66,"There’s a $6 charge for every minute you’ve spent disputing the bill. AOC gets it waived. You’re both a little disappointed. It was going to make a great chart."],
    ["Call for order",80,49,"The witness admits parking validation takes eight seconds. You learn this in hour three of a hearing called ‘Where Does the Time Go?’"]],
  ["shuttle.webp","Shuttle stop","Zohran Mamdani","The parking garage is across the street. Zohran has arranged a free express bus to take you there.",
    ["Board the bus",18,51,"Everyone applauds when the driver says the ride is free. Nobody gets off. It’s warm, it has Wi-Fi and there’s no broker’s fee."],
    ["Trace the route",83,40,"The old route had one stop. After six neighborhood meetings, the new express makes fourteen. Your garage voted against having a stop."]],
  ["studio.webp","Podcast studio","JD Vance","JD offers to sign your ticket. First he wants to know what a parking spot meant to your grandfather.",
    ["Take the mic",38,47,"You say your grandfather took the train. JD sits back. “That’s interesting, because we actually have a guy here from the train.”"],
    ["Go off the record",86,24,"JD unplugs the sign. You ask if the interview is over. “Absolutely,” he says. “We’re just doing the clips now.”"]],
  ["ballroom.webp","State ballroom","Donald Trump","You find the last desk under a chandelier. Donald says this used to be a very sad little room. It was the entire third floor.",
    ["Inspect the bed",18,67,"The bed is here so the wing still qualifies as a hospital. Its occupant has been seated at Table 9, between the ambassador and the ice sculpture."],
    ["Cut the ribbon",82,55,"Donald hands you the scissors. The doors open onto a smaller, identical ballroom. “That one’s for the people who didn’t get into this one.”"]]
];
let room = 0;
const picked = new Map();
const route = stops.map((stop,i) => {
  const b = document.createElement("button");
  b.title = stop[1];
  b.onclick = () => visit(i);
  $("route").append(b);
  return b;
});
function visit(i) {
  room = i;
  const [src,title,person,setup] = stops[i];
  $("roompic").src = src;
  $("roompic").alt = "Illustration of the Ward 47 " + title.toLowerCase();
  $("roomtitle").textContent = title;
  $("host").textContent = "0" + (i+1) + " / " + person;
  $("setup").textContent = setup;
  $("back").disabled = i === 0;
  for (let k=0;k<2;k++) {
    const [label,x,y] = stops[i][4+k];
    const pin = $("pin"+k), prop = $("prop"+k);
    pin.style.left = x+"%";
    pin.style.top = y+"%";
    pin.setAttribute("aria-label",label);
    prop.textContent = (k+1) + ". " + label;
    pin.onclick = prop.onclick = () => {
      picked.set(i,k);
      updatePass();
      const tour = $("tour");
      const cut = $("reply").getBoundingClientRect().bottom - tour.getBoundingClientRect().bottom + document.querySelector(".tourfoot").offsetHeight + 10;
      if (cut > 0) tour.scrollTop += cut;
    };
  }
  updatePass();
  $("tour").scrollTop = 0;
}
function updatePass() {
  const chosen = picked.get(room);
  route.forEach((el,i) => {
    el.textContent = picked.has(i) ? "✓" : i+1;
    el.setAttribute("aria-label",stops[i][1] + (picked.has(i) ? ", signed" : ""));
    el.setAttribute("aria-current",String(i===room));
  });
  for(let k=0;k<2;k++) {
    for(const id of ["prop","pin"]) $(id+k).setAttribute("aria-pressed",String(chosen===k));
  }
  $("reply").textContent = chosen === undefined ? "Get six signatures for parking. Tap either numbered object in each room." : stops[room][4+chosen][3];
  $("reply").classList.toggle("signed",chosen !== undefined);
  $("progress").textContent = picked.size ? picked.size + " of 6 signatures" : "";
  $("stamps").textContent = picked.size + " / 6 signed";
  $("forward").textContent = picked.size === 6 ? "Exit →" : room === 5 ? "Find stop →" : "Next →";
}
function showWalk(i) {
  $("exitpass").hidden = true;
  $("walk").hidden = false;
  visit(i);
}
document.querySelectorAll("[data-tour]").forEach(b => b.onclick = () => {
  menu(false);
  $("tour").showModal();
  showWalk(b.classList.contains("visit") || !picked.size ? Number(b.dataset.tour) : room);
});
$("back").onclick = () => visit(Math.max(0,room-1));
$("forward").onclick = () => {
  if (picked.size === stops.length) {
    $("walk").hidden = true;
    $("exitpass").hidden = false;
    $("tour").scrollTop = 0;
    $("leave").focus();
  } else visit(room === 5 ? stops.findIndex((_,i)=>!picked.has(i)) : room+1);
};
$("restart").onclick = () => {picked.clear();showWalk(0);$("prop0").focus();};
$("leave").onclick = () => $("tour").close();
