// ---------- Linjenumre i kodevinduene ----------
document.querySelectorAll("pre.code").forEach((pre) => {
  // Farge-spans kan gå over flere linjer (f.eks. kommentarer),
  // så vi lukker dem på slutten av hver linje og åpner dem igjen på neste.
  let open = [];
  pre.innerHTML = pre.innerHTML
    .split("\n")
    .map((l) => {
      const start = open.join("");
      for (const tag of l.match(/<span[^>]*>|<\/span>/g) || []) {
        if (tag === "</span>") open.pop();
        else open.push(tag);
      }
      const end = "</span>".repeat(open.length);
      return `<span class="line">${start}${l || " "}${end}</span>`;
    })
    .join("");
});

// ---------- Marker aktiv fil i mappestrukturen ----------
const treeLinks = [...document.querySelectorAll(".tree a[href^='#']")];
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      treeLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
document.querySelectorAll("section[id]").forEach((s) => observer.observe(s));

// ---------- Matrix-regn ----------
const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");
const glyphs = "01∑∫π√∞Δλ{}<>=;01";
const size = 16;
let drops = [];

function resize() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  drops = Array.from({ length: Math.ceil(canvas.width / size) }, () => Math.random() * -50);
}

function draw() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#39ff6a";
  ctx.font = `${size}px JetBrains Mono, monospace`;
  drops.forEach((y, i) => {
    const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
    ctx.fillText(ch, i * size, y * size);
    drops[i] = y * size > canvas.height && Math.random() > 0.975 ? 0 : y + 1;
  });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
resize();
window.addEventListener("resize", resize);
if (!reduceMotion) setInterval(draw, 55);

// ---------- Terminal ----------
const out = document.getElementById("term-out");
const form = document.getElementById("term-form");
const input = document.getElementById("term-in");
const EMAIL = "ingeborgmlende@icloud.com";

const LINKEDIN = "https://www.linkedin.com/in/ingeborg-marie-lende-93ab81258/";

const commands = {
  help: () =>
    "Commands:\n  whoami     who am I?\n  projects   what have I built?\n  contact    how to reach me\n  dance      the other passion\n  clear      clear the screen",
  whoami: () =>
    "Ingeborg Marie Lende\nDeveloper · MSc in mathematics · former teacher · dancer\nBergen, Norway. Available for full-time or part-time roles.",
  projects: () =>
    "ManimDanceFormation   Python + Manim     animated dance formations\nCovalent              Java, team of 5   tower defense, SOLID\nScience exam site     HTML/CSS/JS        oral exam preparation\nMinesweeper           Java, team         classic puzzle game",
  contact: () =>
    `Email:    <a href="mailto:${EMAIL}">${EMAIL}</a>\nLinkedIn: <a href="${LINKEDIN}">linkedin.com/in/ingeborg-marie-lende</a>\nGitHub:   <a href="https://github.com/IngeborgMarieLende">github.com/IngeborgMarieLende</a>`,
  dance: () =>
    "Ballet, jazz, contemporary and ballroom.\nTeaching since 2018. Discipline, precision and stamina\nwork the same way in a studio as in a codebase.",
  sudo: () => `Access granted. ✓\nNext step: <a href="mailto:${EMAIL}?subject=Let's talk">send me an email</a> :)`,
};

function print(html, cls) {
  const p = document.createElement("p");
  if (cls) p.className = cls;
  p.innerHTML = html;
  out.appendChild(p);
  out.scrollTop = out.scrollHeight;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = input.value.trim();
  input.value = "";
  if (!raw) return;
  const safe = raw.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  print(`ingeborg@bergen:~$ ${safe}`, "cmd");
  const name = raw.toLowerCase().split(/\s+/)[0];
  if (name === "clear") { out.innerHTML = ""; return; }
  const fn = Object.hasOwn(commands, name) ? commands[name] : null;
  print(fn ? fn() : `command not found: ${safe}. Try <b>help</b>.`);
});

document.querySelector(".term").addEventListener("click", () => input.focus());
