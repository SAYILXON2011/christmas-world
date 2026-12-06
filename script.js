const STORAGE_KEY = "christmas_world_v1_state";

const SANTA_MESSAGES = [
  "“Salom, do‘stim! Sehrli qish olamiga kirganing bilan tabriklayman. Archani bezat, vazifalarni bajar, XP va olmos yig‘ hamda do‘stlaring bilan bayram kayfiyatini ulash!”",
  "“Esingda bo‘lsin: har bir kichik bezak va har bir yaxshi tilak archani yanada yorqinroq qiladi. Do‘stlaringga XP sovg‘a qilishni ham unutma!”",
  "“Muzdek ko‘k va kumush qish kechasida yangi yutuqlar seni kutmoqda. Mini-o‘yinlarni o‘yna, topishmoqni top va reytingda yuqoriga ko‘taril!”"
];

const DECORATIONS = [
  { id: "star", name: "Sehrli yulduz", icon: "⭐", xp: 15 },
  { id: "lights", name: "Rangli chiroqlar", icon: "💡", xp: 15 },
  { id: "ribbon", name: "Lenta va sharlar", icon: "🎀", xp: 20 },
  { id: "gift", name: "Bayram sovg‘asi", icon: "🎁", xp: 25 },
  { id: "flake", name: "Qor parchasi", icon: "❄️", xp: 15 },
  { id: "toy", name: "Maxsus o‘yinchoq", icon: "🧸", xp: 20 },
  { id: "crown", name: "Noyob bezak", icon: "🌟", xp: 35 }
];

const SHOP_ITEMS = [
  { id: "box_silver", name: "Kumush sovg‘a qutisi", desc: "+60 XP va +10 Olmos beradi", priceXp: 80, priceGem: 0, rewardXp: 60, rewardGem: 10 },
  { id: "box_gold", name: "Oltin sovg‘a qutisi", desc: "+140 XP va +25 Olmos beradi", priceXp: 0, priceGem: 20, rewardXp: 140, rewardGem: 25 },
  { id: "gem_pack", name: "Qishki olmos to‘plami", desc: "+30 Olmos qo‘shadi", priceXp: 120, priceGem: 0, rewardXp: 0, rewardGem: 30 },
  { id: "vip_badge", name: "VIP Qishki Nishon", desc: "+200 XP va +15 Olmos beradi", priceXp: 0, priceGem: 35, rewardXp: 200, rewardGem: 15 }
];

const DEFAULT_STATE = {
  profile: {
    fullName: "Mehmon",
    handle: "SnowGuest",
    avatar: "🎅",
    title: "Archa ustasi",
    bio: "Yangi yil mo‘jizalarini yaxshi ko‘raman!"
  },
  xp: 150,
  gems: 25,
  level: 1,
  equippedDecors: ["star"],
  friends: [
    { id: "f1", name: "Malika", handle: "FrostQueen", xp: 340 },
    { id: "f2", name: "Javohir", handle: "IceRunner", xp: 275 },
    { id: "f3", name: "Madina", handle: "StarWish", xp: 410 }
  ],
  giftHistory: [],
  quests: [
    { id: "q1", title: "Archani 2 ta bezak bilan bezash", rewardXp: 40, done: false },
    { id: "q2", title: "Do‘stga XP sovg‘a qilish", rewardXp: 50, done: false },
    { id: "q3", title: "Umumiy izoh qoldirish", rewardXp: 35, done: false }
  ],
  comments: [
    { id: "c1", author: "Malika (@FrostQueen)", text: "CHRISTMAS WORLD juda chiroyli chiqibdi! Hammaga bayram kayfiyati tilayman ❄️", likes: 3 },
    { id: "c2", author: "Javohir (@IceRunner)", text: "Men allaqachon archani bezashni boshladim 🎄", likes: 2 }
  ],
  settings: {
    theme: "theme-frost",
    lang: "uz",
    snowEnabled: true
  },
  lastDailyBonusDate: null,
  santaIndex: 0
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

function getRankName(level) {
  if (level >= 20) return "Christmas King";
  if (level >= 12) return "Santa Helper";
  if (level >= 6) return "Reindeer";
  if (level >= 3) return "Elf";
  return "Beginner";
}

function addXp(amount, reason = "") {
  state.xp = Math.max(0, state.xp + amount);
  const nextLevelThreshold = state.level * 250;
  while (state.xp >= state.level * 250) {
    state.level += 1;
    showToast(`🎉 Tabriklaymiz! Level ${state.level} (${getRankName(state.level)}) ga ko‘tarildingiz!`);
  }
  saveState();
  renderAll();
  if (reason && amount > 0) {
    showToast(`+${amount} XP — ${reason}`);
  }
}

// Bayramona ohang (Web Audio API — tashqi faylsiz)
let audioCtx = null;
function playHolidayChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const startTime = audioCtx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.08, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.36);
    });
  } catch {
    // Ovoz bloklangan bo'lsa ham xato chiqmasin
  }
}

// Jonli qor animatsiyasi
const snowCanvas = document.getElementById("snowCanvas");
const snowCtx = snowCanvas.getContext("2d");
let snowflakes = [];

function resizeSnowCanvas() {
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
}

function initSnowflakes() {
  snowflakes = Array.from({ length: 75 }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: 1.5 + Math.random() * 3,
    speedY: 0.7 + Math.random() * 1.6,
    driftX: -0.4 + Math.random() * 0.8
  }));
}

function renderSnow() {
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  if (state.settings.snowEnabled) {
    snowCtx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (const f of snowflakes) {
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
      f.y += f.speedY;
      f.x += f.driftX;
      if (f.y > snowCanvas.height) {
        f.y = -6;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width) f.x = 0;
      if (f.x < 0) f.x = snowCanvas.width;
    }
  }
  requestAnimationFrame(renderSnow);
}

// Teskari sanoq (keyingi 31-dekabr)
function updateCountdown() {
  const now = new Date();
  let targetYear = now.getFullYear();
  let target = new Date(targetYear, 11, 31, 23, 59, 59);
  if (now > target) {
    target = new Date(targetYear + 1, 11, 31, 23, 59, 59);
  }
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  document.getElementById("cdDays").textContent = String(days).padStart(2, "0");
  document.getElementById("cdHours").textContent = String(hours).padStart(2, "0");
  document.getElementById("cdMins").textContent = String(mins).padStart(2, "0");
  document.getElementById("cdSecs").textContent = String(secs).padStart(2, "0");
}

function renderHeaderAndProfile() {
  document.body.className = state.settings.theme || "theme-frost";
  document.getElementById("snowToggleBtn").textContent = state.settings.snowEnabled
    ? "❄️ Qor: Yoqilgan"
    : "❄️ Qor: O‘chirilgan";

  const avatarEl = document.getElementById("userAvatar");
  const av = (state.profile.avatar || "🎅").trim();
  if (av.startsWith("http://") || av.startsWith("https://")) {
    avatarEl.innerHTML = `<img src="${av}" alt="Avatar" />`;
  } else {
    avatarEl.textContent = av || "🎅";
  }

  document.getElementById("userName").textContent = `${state.profile.fullName} (@${state.profile.handle})`;
  document.getElementById("userRank").textContent = `${getRankName(state.level)} • Level ${state.level} • ${state.profile.title}`;
  document.getElementById("xpStat").textContent = `⭐ ${state.xp} XP`;
  document.getElementById("gemStat").textContent = `💎 ${state.gems} Olmos`;

  document.getElementById("inputFullName").value = state.profile.fullName;
  document.getElementById("inputHandle").value = state.profile.handle;
  document.getElementById("inputAvatar").value = state.profile.avatar;
  document.getElementById("inputTitle").value = state.profile.title;
  document.getElementById("inputBio").value = state.profile.bio;
  document.getElementById("themeSelect").value = state.settings.theme;
  document.getElementById("langSelect").value = state.settings.lang;
}

function renderTree() {
  const scale = Math.min(1.45, 0.9 + state.level * 0.05);
  const treeIcons = state.equippedDecors
    .map((id) => DECORATIONS.find((d) => d.id === id)?.icon)
    .filter(Boolean);

  document.getElementById("mainTreeVisual").style.transform = `scale(${scale})`;
  document.getElementById("homeTreeVisual").style.transform = `scale(${Math.min(1.25, 0.85 + state.level * 0.03)})`;
  document.getElementById("mainOrnaments").textContent = treeIcons.join(" ");
  document.getElementById("homeTreeSummary").textContent = `Level ${state.level} • ${state.equippedDecors.length} ta bezak taqilgan`;

  const threshold = state.level * 250;
  const pct = Math.min(100, Math.round((state.xp / threshold) * 100));
  document.getElementById("treeLevelLabel").textContent = `Level ${state.level} (${getRankName(state.level)})`;
  document.getElementById("treeXpProgressText").textContent = `${state.xp} / ${threshold} XP`;
  document.getElementById("xpProgressBar").style.width = `${pct}%`;

  const decorContainer = document.getElementById("decorList");
  decorContainer.innerHTML = "";
  for (const dec of DECORATIONS) {
    const active = state.equippedDecors.includes(dec.id);
    const row = document.createElement("div");
    row.className = "decor-item";
    row.innerHTML = `
      <div>
        <strong>${dec.icon} ${dec.name}</strong>
        <div class="muted">+${dec.xp} XP</div>
      </div>
      <button type="button" class="btn ${active ? "btn-primary" : "btn-secondary"}">
        ${active ? "Yechish" : "Taqish"}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (active) {
        state.equippedDecors = state.equippedDecors.filter((x) => x !== dec.id);
        saveState();
        renderTree();
      } else {
        state.equippedDecors.push(dec.id);
        if (state.equippedDecors.length >= 2) {
          const q = state.quests.find((item) => item.id === "q1");
          if (q && !q.done) {
            q.done = true;
            addXp(q.rewardXp, "Vazifa bajarildi: 2 ta bezak");
          }
        }
        addXp(dec.xp, `${dec.name} taqildi`);
      }
    });
    decorContainer.appendChild(row);
  }
}

function renderFriendsAndGifts() {
  const listEl = document.getElementById("friendsList");
  const selectEl = document.getElementById("giftFriendSelect");
  listEl.innerHTML = "";
  selectEl.innerHTML = "";

  for (const f of state.friends) {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div>
        <strong>${f.name}</strong> <span class="muted">(@${f.handle})</span>
      </div>
      <span class="pill">⭐ ${f.xp} XP</span>
    `;
    listEl.appendChild(row);

    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} (@${f.handle})`;
    selectEl.appendChild(opt);
  }

  const historyEl = document.getElementById("giftHistoryList");
  historyEl.innerHTML = "";
  if (state.giftHistory.length === 0) {
    historyEl.innerHTML = `<p class="muted">Hali XP sovg‘a yuborilmagan.</p>`;
  } else {
    for (const g of state.giftHistory.slice().reverse().slice(0, 8)) {
      const row = document.createElement("div");
      row.className = "list-row";
      row.textContent = `${g.toName}ga ${g.amount} XP sovg‘a qilindi`;
      historyEl.appendChild(row);
    }
  }
}

function renderQuests() {
  const el = document.getElementById("questsList");
  el.innerHTML = "";
  for (const q of state.quests) {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div>
        <strong>${q.done ? "✅" : "⏳"} ${q.title}</strong>
        <div class="muted">Mukofot: +${q.rewardXp} XP</div>
      </div>
      <span class="pill">${q.done ? "Bajarilgan" : "Jarayonda"}</span>
    `;
    el.appendChild(row);
  }
}

function renderComments() {
  const listEl = document.getElementById("commentsList");
  const homeEl = document.getElementById("homeRecentComments");
  listEl.innerHTML = "";
  homeEl.innerHTML = "";

  state.comments.slice().reverse().forEach((c, idx) => {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div>
        <strong>${c.author}</strong>
        <div class="muted">${c.text}</div>
      </div>
      <button type="button" class="btn btn-ghost">❤️ ${c.likes}</button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      c.likes += 1;
      saveState();
      renderComments();
    });
    listEl.appendChild(row);

    if (idx < 3) {
      const mini = document.createElement("div");
      mini.className = "list-row";
      mini.innerHTML = `<div><strong>${c.author}:</strong> <span class="muted">${c.text}</span></div><span>❤️ ${c.likes}</span>`;
      homeEl.appendChild(mini);
    }
  });
}

function renderShop() {
  const el = document.getElementById("shopList");
  el.innerHTML = "";
  for (const item of SHOP_ITEMS) {
    const card = document.createElement("div");
    card.className = "shop-item";
    const priceText = item.priceXp > 0 ? `${item.priceXp} XP` : `${item.priceGem} Olmos`;
    card.innerHTML = `
      <strong>${item.name}</strong>
      <p class="muted">${item.desc}</p>
      <button type="button" class="btn btn-primary">Sotib olish (${priceText})</button>
    `;
    card.querySelector("button").addEventListener("click", () => {
      if (item.priceXp > 0) {
        if (state.xp < item.priceXp) {
          showToast("Yetarli XP mavjud emas!");
          return;
        }
        state.xp -= item.priceXp;
      }
      if (item.priceGem > 0) {
        if (state.gems < item.priceGem) {
          showToast("Yetarli olmos mavjud emas!");
          return;
        }
        state.gems -= item.priceGem;
      }
      state.gems += item.rewardGem;
      addXp(item.rewardXp, `${item.name} olindi`);
    });
    el.appendChild(card);
  }
}

function renderLeaderboard() {
  const el = document.getElementById("leaderboardList");
  el.innerHTML = "";
  const players = [
    { name: `${state.profile.fullName} (Siz)`, handle: state.profile.handle, xp: state.xp },
    ...state.friends
  ].sort((a, b) => b.xp - a.xp);

  players.forEach((p, idx) => {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div><strong>#${idx + 1} ${p.name}</strong> <span class="muted">@${p.handle}</span></div>
      <span class="pill">⭐ ${p.xp} XP</span>
    `;
    el.appendChild(row);
  });
}

function renderAll() {
  renderHeaderAndProfile();
  renderTree();
  renderFriendsAndGifts();
  renderQuests();
  renderComments();
  renderShop();
  renderLeaderboard();
}

// Navigatsiya
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.section;
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".page-section").forEach((sec) => sec.classList.remove("active"));
    document.getElementById(`section-${target}`).classList.add("active");
  });
});

// Topbar tugmalari
document.getElementById("soundToggleBtn").addEventListener("click", () => {
  playHolidayChime();
  showToast("🎵 Bayram ohangi chalindi!");
});

document.getElementById("snowToggleBtn").addEventListener("click", () => {
  state.settings.snowEnabled = !state.settings.snowEnabled;
  saveState();
  renderHeaderAndProfile();
});

document.getElementById("dailyBonusBtn").addEventListener("click", () => {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastDailyBonusDate === today) {
    showToast("Bugungi kunlik bonus allaqachon olingan! Ertaga yana keling.");
    return;
  }
  state.lastDailyBonusDate = today;
  state.gems += 10;
  addXp(50, "Kunlik bonus (+10 Olmos)");
});

// Bosh sahifa tugmalari
document.getElementById("nextSantaMsgBtn").addEventListener("click", () => {
  state.santaIndex = (state.santaIndex + 1) % SANTA_MESSAGES.length;
  document.getElementById("santaMessage").textContent = SANTA_MESSAGES[state.santaIndex];
  saveState();
});

document.getElementById("jumpTreeBtn").addEventListener("click", () => {
  document.querySelector('.nav-item[data-section="tree"]').click();
});

// Profil saqlash
document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.profile.fullName = document.getElementById("inputFullName").value.trim() || "Mehmon";
  state.profile.handle = document.getElementById("inputHandle").value.trim().replace(/\s+/g, "") || "SnowGuest";
  state.profile.avatar = document.getElementById("inputAvatar").value.trim() || "🎅";
  state.profile.title = document.getElementById("inputTitle").value;
  state.profile.bio = document.getElementById("inputBio").value.trim();
  addXp(20, "Profil yangilandi");
});

// Archa level oshirish
document.getElementById("levelUpTreeBtn").addEventListener("click", () => {
  if (state.xp < 100) {
    showToast("Level oshirish uchun kamida 100 XP kerak!");
    return;
  }
  state.xp -= 100;
  state.level += 1;
  saveState();
  renderAll();
  showToast(`🎄 Archa Level ${state.level} ga ko‘tarildi!`);
});

// Do'stlarga XP sovg'a qilish
document.getElementById("giftXpForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const friendId = document.getElementById("giftFriendSelect").value;
  const amount = Number(document.getElementById("giftXpAmount").value);
  if (!Number.isFinite(amount) || amount < 1) return;
  if (amount > state.xp) {
    showToast("Sizda buncha XP yo‘q!");
    return;
  }
  const friend = state.friends.find((f) => f.id === friendId);
  if (!friend) return;

  state.xp -= amount;
  friend.xp += amount;
  state.giftHistory.push({ toName: friend.name, amount });

  const q = state.quests.find((item) => item.id === "q2");
  if (q && !q.done) {
    q.done = true;
    state.xp += q.rewardXp;
    showToast(`🏆 Vazifa bajarildi! +${q.rewardXp} XP bonus`);
  }

  saveState();
  renderAll();
  showToast(`🎁 ${friend.name}ga ${amount} XP yuborildi!`);
});

// Mini-o'yin 1: Qor yig'ish
let snowScore = 0;
let snowTimerId = null;

document.getElementById("startSnowGameBtn").addEventListener("click", () => {
  clearInterval(snowTimerId);
  snowScore = 0;
  let timeLeft = 10;
  document.getElementById("snowGameScore").textContent = "0";
  document.getElementById("snowGameTime").textContent = "10s";
  const catchBtn = document.getElementById("catchSnowBtn");
  catchBtn.disabled = false;

  snowTimerId = setInterval(() => {
    timeLeft -= 1;
    document.getElementById("snowGameTime").textContent = `${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(snowTimerId);
      catchBtn.disabled = true;
      const earned = snowScore * 3;
      addXp(earned, `Qor o‘yini (${snowScore} ball)`);
    }
  }, 1000);
});

document.getElementById("catchSnowBtn").addEventListener("click", () => {
  snowScore += 1;
  document.getElementById("snowGameScore").textContent = String(snowScore);
});

// Mini-o'yin 2: Topishmoq
document.getElementById("checkRiddleBtn").addEventListener("click", () => {
  const ans = document.getElementById("riddleAnswerInput").value.trim().toLowerCase();
  const fb = document.getElementById("riddleFeedback");
  if (ans === "qor" || ans === "снег" || ans === "snow") {
    fb.textContent = "✅ To‘g‘ri! Ajoyib javob!";
    addXp(30, "Topishmoq topildi");
  } else {
    fb.textContent = "❌ Yana bir bor o‘ylab ko‘ring (masalan: qor).";
  }
});

// Izoh qoldirish
document.getElementById("commentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("commentInput");
  const text = input.value.trim();
  if (!text) return;

  state.comments.push({
    id: `c_${Date.now()}`,
    author: `${state.profile.fullName} (@${state.profile.handle})`,
    text,
    likes: 0
  });
  input.value = "";

  const q = state.quests.find((item) => item.id === "q3");
  if (q && !q.done) {
    q.done = true;
    state.xp += q.rewardXp;
  }

  addXp(15, "Izoh qoldirildi");
});

// Sozlamalar
document.getElementById("themeSelect").addEventListener("change", (e) => {
  state.settings.theme = e.target.value;
  saveState();
  renderHeaderAndProfile();
});

document.getElementById("langSelect").addEventListener("change", (e) => {
  state.settings.lang = e.target.value;
  saveState();
  showToast("Til sozlamasi saqlandi.");
});

document.getElementById("resetProgressBtn").addEventListener("click", () => {
  state = structuredClone(DEFAULT_STATE);
  saveState();
  renderAll();
  showToast("🔄 Barcha ma'lumotlar boshlang‘ich holatga qaytarildi.");
});

window.addEventListener("resize", resizeSnowCanvas);
resizeSnowCanvas();
initSnowflakes();
renderSnow();
updateCountdown();
setInterval(updateCountdown, 1000);
renderAll();
const SUPABASE_URL = "SIZNING_PROJECT_URL_MANZILINGIZ";
const SUPABASE_ANON_KEY = "SIZNING_ANON_PUBLIC_KALITINGIZ";
const sbClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
  async function syncProfileWithSupabase(user) {
  if (!sbClient || !user) return;

  const { data: existing, error: fetchErr } = await sbClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchErr) {
    showToast("Profilni o‘qishda xatolik: " + fetchErr.message);
    return;
  }

  if (existing) {
    state.profile.fullName = existing.full_name;
    state.profile.handle = existing.handle;
    state.profile.avatar = existing.avatar;
    state.profile.title = existing.title;
    state.xp = existing.xp;
    state.gems = existing.gems;
    state.level = existing.level;
    saveState();
    renderAll();
  } else {
    const newRow = {
      id: user.id,
      full_name: state.profile.fullName,
      handle: state.profile.handle,
      avatar: state.profile.avatar,
      title: state.profile.title,
      xp: state.xp,
      gems: state.gems,
      level: state.level
    };
    const { error: insErr } = await sbClient.from("profiles").insert(newRow);
    if (!insErr) {
      showToast("✨ Yangi profil bazada yaratildi!");
    }
  }
}

async function refreshAuthUI() {
  const statusEl = document.getElementById("authStatusText");
  if (!statusEl) return;

  if (!sbClient) {
    statusEl.textContent = "Supabase kalitlari hali kiritilmagan (mahalliy rejim).";
    return;
  }

  const { data } = await sbClient.auth.getUser();
  const user = data?.user;
  if (user) {
    statusEl.textContent = `✅ Kirilgan akkaunt: ${user.email}`;
    await syncProfileWithSupabase(user);
  } else {
    statusEl.textContent = "Hozircha tizimga kirilmagan (mahalliy rejim).";
  }
}

document.getElementById("signUpBtn")?.addEventListener("click", async () => {
  if (!sbClient) return showToast("Avval SUPABASE_URL va ANON_KEY ni kiriting.");
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const { data, error } = await sbClient.auth.signUp({ email, password });
  if (error) return showToast("❌ Ro‘yxatdan o‘tish xatosi: " + error.message);
  if (data.user) {
    await syncProfileWithSupabase(data.user);
    showToast("🎉 Ro‘yxatdan o‘tdingiz!");
  } else {
    showToast("📧 Emailingizga tasdiqlash havolasi yuborildi!");
  }
});

document.getElementById("signInBtn")?.addEventListener("click", async () => {
  if (!sbClient) return showToast("Avval SUPABASE_URL va ANON_KEY ni kiriting.");
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
  if (error) return showToast("❌ Kirish xatosi: " + error.message);
  await syncProfileWithSupabase(data.user);
  await refreshAuthUI();
  showToast("🔑 Tizimga muvaffaqiyatli kirdingiz!");
});

document.getElementById("signOutBtn")?.addEventListener("click", async () => {
  if (!sbClient) return;
  await sbClient.auth.signOut();
  await refreshAuthUI();
  showToast("🚪 Akkauntdan chiqdingiz.");
});

refreshAuthUI();
async function saveProfileToSupabase() {
  if (!sbClient) return;

  const { data, error: authErr } = await sbClient.auth.getUser();
  const user = data?.user;
  if (authErr || !user) return;

  const { error } = await sbClient
    .from("profiles")
    .update({
      full_name: state.profile.fullName,
      handle: state.profile.handle,
      avatar: state.profile.avatar,
      title: state.profile.title,
      xp: state.xp,
      gems: state.gems,
      level: state.level,
      updated_at: new Date().toISOString()
    })
    .eq("id", user.id);

  if (error) {
    showToast("⚠️ Profil bazaga yozilmadi: " + error.message);
  } else {
    showToast("☁️ Profil Supabase bazasida saqlandi!");
  }
}

document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  state.profile.fullName = document.getElementById("inputFullName").value.trim() || "Mehmon";
  state.profile.handle =
    document.getElementById("inputHandle").value.trim().replace(/\s+/g, "") || "SnowGuest";
  state.profile.avatar = document.getElementById("inputAvatar").value.trim() || "🎅";
  state.profile.title = document.getElementById("inputTitle").value;
  state.profile.bio = document.getElementById("inputBio").value.trim();

  addXp(20, "Profil yangilandi");
  await saveProfileToSupabase();
});