  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = Math.random() * 2 + 0.5;
    s.style.cssText = `width:${sz}px;height:${sz}px;top:${Math.random()*100}vh;left:${Math.random()*100}vw;animation-delay:${Math.random()*4}s;animation-duration:${2+Math.random()*3}s;`;
    document.body.appendChild(s);
  }

  const modal = document.getElementById("imageModal");
  const modalImg = document.getElementById("modalImg");
  const heroImg = document.querySelector(".hero-img");
  const closeBtn = document.querySelector(".close-btn");

  if (heroImg) {
    heroImg.addEventListener("click", () => {
      modal.style.display = "flex";
      modalImg.src = heroImg.src;
    });
  }

  closeBtn.onclick = () => { modal.style.display = "none"; };
  modal.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };

const MAX_DIST = 0.05;

function pct(val) {
  return Math.min(100, (val / MAX_DIST) * 100).toFixed(1);
}

function getRisk(dist){
  const d = parseFloat(dist);
  if (isNaN(d)) return "safe";
  if (d < 0.005) return "near";
  if (d < 0.02) return "mid";
  return "safe";
}

function buildCard(a, idx) {
  const cd = new Date(a.cd).toISOString().slice(0,16).replace('T', ' ');
  const delay = (idx * 0.1).toFixed(1) + 's';
  const distPct = pct(a.dist);

  return `
  <div class="card" style="animation-delay:${delay}">
    <div class="card-header">
      <div class="card-header-glow" style="background:#00d4ff"></div>
      <div>
        <div class="card-name">${a.des}</div>
        <div class="card-date">${cd} UTC</div>
      </div>
    </div>

    <div class="card-body">
      <div class="metrics">
        <div class="metric">
          <div class="metric-label">Relative speed</div>
          <div class="metric-value" style="color:#00d4ff">${parseFloat(a.v_rel).toFixed(2)}</div>
          <div class="metric-unit">km / s</div>
        </div>
        <div class="metric">
          <div class="metric-label">Infinite velocity</div>
          <div class="metric-value" style="color:#7aa3c0">${parseFloat(a.v_inf).toFixed(2)}</div>
          <div class="metric-unit">km / s</div>
        </div>
        <div class="metric">
          <div class="metric-label">H MAGNITUDE</div>
          <div class="metric-value" style="color:#e8f4ff">${parseFloat(a.h).toFixed(3)}</div>
          <div class="metric-unit">Absolute magnitude</div>
        </div>
        <div class="metric">
          <div class="metric-label">ORBIT ID</div>
          <div class="metric-value" style="color:#4a7a9b">#${a.orbit_id}</div>
          <div class="metric-unit">Orbit determination</div>
        </div>
      </div>

      <div class="dist-meter">
        <div class="dist-meter-label">
          <span class="dist-meter-key">Distance (au)</span>
          <span class="dist-meter-val" style="color:#00d4ff">${parseFloat(a.dist).toFixed(6)}</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill" style="width:${distPct}%; background:#00d4ff;"></div>
        </div>
      </div>

      <div class="orbit-row">
        <span class="orbit-key">T-SIGMA</span>
        <span class="sigma-pill">⏱ ${a.t_sigma_f}</span>
        <span class="orbit-key">Time uncertainty</span>
      </div>
    </div>
  </div>`;
}

document.getElementById('cardsGrid').innerHTML =
  asteroids.map((a, i) => buildCard(a, i)).join('');

const slider = document.querySelector(".cards-scroll-wrapper");

let isDown = false;
let startX;
let scrollLeft;

slider.addEventListener("mousedown", (e) => {
  isDown = true;
  slider.classList.add("active");
  startX = e.pageX - slider.offsetLeft;
  scrollLeft = slider.scrollLeft;
});

slider.addEventListener("mouseleave", () => {
  isDown = false;
  slider.classList.remove("active");
});

slider.addEventListener("mouseup", () => {
  isDown = false;
  slider.classList.remove("active");
});

slider.addEventListener("mousemove", (e) => {
  if (!isDown) return;
  e.preventDefault();
  const x = e.pageX - slider.offsetLeft;
  const walk = (x - startX) * 2; // hız
  slider.scrollLeft = scrollLeft - walk;
});