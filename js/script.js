gsap.registerPlugin(ScrollTrigger);

// 1. Hero Reveal
const tl = gsap.timeline();
tl.from(".hero-badge", { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" })
  .from(
    ".hero-content h1",
    { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" },
    "-=0.4",
  )
  .from(
    ".hero-content p",
    { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" },
    "-=0.4",
  )
  .from(
    ".hero-btns",
    { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" },
    "-=0.4",
  )
  .from(
    "#heroMock",
    { y: 40, opacity: 0, duration: 0.8, ease: "power3.out" },
    "-=0.2",
  );

// 2. Scroll Reveal (Bento & Sections)
gsap.utils.toArray(".gsap-fade").forEach((elem) => {
  gsap.from(elem, {
    scrollTrigger: {
      trigger: elem,
      start: "top 85%",
      toggleActions: "play none none none",
    },
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: "power3.out",
  });
});

/* ---------- CANVAS LIVE DASH ---------- */
const dGear = document.getElementById("dGear");
const dSpeed = document.getElementById("dSpeed");
const dRpm = document.getElementById("dRpm");
const shiftbar = document.getElementById("shiftbar");
const TOTAL_LEDS = 20;

for (let i = 0; i < TOTAL_LEDS; i++) {
  const d = document.createElement("i");
  shiftbar.appendChild(d);
}
const leds = [...shiftbar.children];

let t = 0;
let speedHist = [];
const MAX_RPM = 13000;
const ldChart = document.getElementById("ldChart");
const ctx = ldChart.getContext("2d");

function resizeChart() {
  const r = ldChart.getBoundingClientRect();
  ldChart.width = r.width * devicePixelRatio;
  ldChart.height = r.height * devicePixelRatio;
}
resizeChart();
window.addEventListener("resize", resizeChart);

function tick() {
  t += 0.045;
  const cycle = (Math.sin(t) + Math.sin(t * 0.37 + 1) * 0.5) / 1.5;
  const speed = Math.max(
    40,
    Math.round(160 + cycle * 115 + Math.sin(t * 4) * 4),
  );
  const rpm = Math.max(
    3000,
    Math.round(6500 + cycle * 5500 + Math.sin(t * 6) * 300),
  );
  const gear = Math.max(1, Math.min(8, Math.round(3 + cycle * 3.4)));

  dSpeed.innerHTML = speed + "<small>km/h</small>";
  dRpm.textContent = rpm;
  dGear.textContent = gear;

  const pct = Math.min(100, Math.round((rpm / MAX_RPM) * 100));
  let lit = 0;
  if (pct >= 74) {
    lit = Math.round(Math.min(1, (pct - 74) / 21) * TOTAL_LEDS);
  }
  leds.forEach((el, i) => {
    // Warna shift led dibikin agak kalem dikit biar nyatu sama tema
    let c = "#27272a";
    if (i < lit) {
      if (i >= 17) c = "#38bdf8";
      else if (i >= 13) c = "#a78bfa";
      else if (i >= 5) c = "#fb7185";
      else c = "#34d399";
    }
    el.style.background = c;
  });

  speedHist.push(speed);
  if (speedHist.length > 120) speedHist.shift(); // dipanjangin biar chartnya lebih asik
  drawChart();

  requestAnimationFrame(tick);
}

function drawChart() {
  const w = ldChart.width,
    h = ldChart.height;
  ctx.clearRect(0, 0, w, h);
  if (speedHist.length < 2) return;
  const max = 320,
    min = 0;

  ctx.beginPath();
  // Ganti stroke style dari cyan neon jadi putih/abu bersih ala SaaS
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 2 * devicePixelRatio;

  speedHist.forEach((v, i) => {
    const x = (i / (speedHist.length - 1)) * w;
    const y = h - ((v - min) / (max - min)) * h;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();

  // Fill gradient yang soft banget
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(255,255,255,0.08)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fill();
}
requestAnimationFrame(tick);

/* ---------- GITHUB RELEASE FETCH ---------- */
async function loadRelease(repo, versionElId, btnElId) {
  const versionEl = document.getElementById(versionElId);
  const btnEl = document.getElementById(btnElId);
  try {
    const res = await fetch(
      `https://api.github.com/repos/${repo}/releases/latest`,
    );
    if (!res.ok) throw new Error("bad response");
    const data = await res.json();
    const tag = data.tag_name || "latest";
    const asset =
      (data.assets || []).find((a) => /\.(exe|apk)$/i.test(a.name)) ||
      data.assets?.[0];

    versionEl.innerHTML = tag;

    if (asset) {
      btnEl.href = asset.browser_download_url;
    } else {
      btnEl.href = `https://github.com/${repo}/releases/latest`;
    }
  } catch (e) {
    versionEl.innerHTML = `Release terbaru via GitHub`;
  }
}
loadRelease("vestiapani/F1-Pitwall", "pcVersion", "pcDownloadBtn");
loadRelease(
  "vestiapani/F1-Steering-Wheel-Mobile",
  "mobileVersion",
  "mobileDownloadBtn",
);
