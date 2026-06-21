const birthday = {
  sisterName: "Komal",
  fromName: "Bapu",
  label: "A birthday made with love",
  heroMessage: "For the sister who turns ordinary days into stories worth keeping.",
  photoSrc: "assets/sister-photo.jpg",
  photoFallback: "assets/sister-photo-placeholder.png",
  surpriseTitle: "You are loved in a thousand little ways.",
  surpriseMessage:
    "Thank you for the advice, the laughter, the protection, and all the tiny kindnesses that quietly became home.",
  cardTitle: "To my sister,",
  cardMessage:
    "You have a way of making people feel protected, understood, and quietly lucky. I hope this birthday gives you the same warmth you keep giving everyone else.",
  cardSignature: "Always cheering for your success, Bapu",
  letter:
    "I hope your birthday feels gentle, joyful, and completely yours. I hope you know how much you are admired, missed, celebrated, and loved. You deserve a year that gives back all the light you keep giving everyone else.",
  wishes: [
    "May this year bring you easy laughter and brave new dreams.",
    "May every room you enter remember your light.",
    "May you be surprised by joy in the most ordinary places.",
    "May your coffee be perfect and your worries unusually tiny.",
    "May love find new ways to make you feel chosen.",
    "May the year ahead be soft, bold, bright, and completely yours."
  ],
  memories: [
    {
      title: "The Advice Department",
      text: "Somehow always honest, useful, and delivered with perfect timing.",
      gradient: "linear-gradient(135deg, rgba(216, 79, 106, 0.85), rgba(241, 173, 50, 0.78))"
    },
    {
      title: "Built-in Gossip Teller",
      text: "The kind of sister who makes even random things about someone feel like top tier secret gossip.",
      gradient: "linear-gradient(135deg, rgba(88, 169, 135, 0.86), rgba(143, 184, 216, 0.84))"
    },
    {
      title: "Laugh Until It Hurts",
      text: "Keeper of jokes, side-eyes, family stories, and perfectly timed chaos.",
      gradient: "linear-gradient(135deg, rgba(167, 45, 84, 0.86), rgba(244, 144, 108, 0.78))"
    }
  ]
};

const canvas = document.querySelector("#confetti");
const ctx = canvas.getContext("2d");
const openButton = document.querySelector("#open-surprise");
const soundButton = document.querySelector("#sound-toggle");
const surpriseCard = document.querySelector("#surprise-card");
const wishJar = document.querySelector("#wish-jar");
const wishText = document.querySelector("#wish-text");
const newWishButton = document.querySelector("#new-wish");
const sparkleButton = document.querySelector("#sparkle-button");
const miniCake = document.querySelector("#mini-cake");
const heroCake = document.querySelector(".cake");
const memoryGrid = document.querySelector("#memory-grid");
const sisterPhoto = document.querySelector("#sister-photo");
const openBirthdayCardButton = document.querySelector("#open-birthday-card");
const birthdayCardModal = document.querySelector("#birthday-card-modal");
const closeBirthdayCardButton = document.querySelector("#close-birthday-card");
const closeCardBackdrop = document.querySelector("#close-card-backdrop");

let confettiPieces = [];
let audioContext;
let soundEnabled = false;
let wishIndex = 0;
let lastTrailTime = 0;

function setPersonalText() {
  document.title = `Happy Birthday, ${birthday.sisterName}`;
  document.querySelector("#birthday-label").textContent = birthday.label;
  document.querySelector("#hero-title").textContent = `Happy Birthday, ${birthday.sisterName}`;
  document.querySelector("#hero-message").textContent = birthday.heroMessage;
  document.querySelector("#photo-card-title").textContent = `${birthday.sisterName}, this one is for you`;
  sisterPhoto.src = birthday.photoSrc;
  sisterPhoto.alt = `${birthday.sisterName} smiling on her birthday`;
  document.querySelector("#surprise-title").textContent = birthday.surpriseTitle;
  document.querySelector("#surprise-message").textContent = birthday.surpriseMessage;
  document.querySelector("#letter-title").textContent = `Dear ${birthday.sisterName},`;
  document.querySelector("#letter-copy").textContent = birthday.letter;
  document.querySelector("#signature").textContent = `With love, ${birthday.fromName}`;
  document.querySelector(".card-cover .section-kicker").textContent = `For ${birthday.sisterName}`;
  document.querySelector(".card-inside .section-kicker").textContent = `A note from ${birthday.fromName}`;
  document.querySelector("#card-title").textContent = birthday.cardTitle;
  document.querySelector("#card-message").textContent = birthday.cardMessage;
  document.querySelector("#card-signature").textContent = birthday.cardSignature;
  wishText.textContent = birthday.wishes[0];
}

function renderMemories() {
  memoryGrid.innerHTML = "";

  birthday.memories.forEach((memory) => {
    const card = document.createElement("article");
    card.className = "memory-card";
    card.innerHTML = `
      <div class="memory-photo" aria-hidden="true"></div>
      <div>
        <h3>${memory.title}</h3>
        <p>${memory.text}</p>
      </div>
    `;
    card.style.setProperty("--photo-gradient", memory.gradient);
    memoryGrid.append(card);
  });
}

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * scale);
  canvas.height = Math.floor(window.innerHeight * scale);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function confettiBurst(originX = window.innerWidth / 2, originY = window.innerHeight * 0.25) {
  const colors = ["#d84f6a", "#f1ad32", "#58a987", "#8fb8d8", "#a72d54", "#ffffffa4"];

  for (let i = 0; i < 120; i += 1) {
    confettiPieces.push({
      x: originX,
      y: originY,
      size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      velocityX: (Math.random() - 0.5) * 12,
      velocityY: -Math.random() * 10 - 3,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.28,
      gravity: 0.22 + Math.random() * 0.08,
      life: 100 + Math.random() * 55
    });
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confettiPieces = confettiPieces.filter((piece) => piece.life > 0 && piece.y < window.innerHeight + 30);

  confettiPieces.forEach((piece) => {
    piece.x += piece.velocityX;
    piece.y += piece.velocityY;
    piece.velocityY += piece.gravity;
    piece.rotation += piece.rotationSpeed;
    piece.life -= 1;

    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.globalAlpha = Math.min(1, piece.life / 35);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.62);
    ctx.restore();
  });

  requestAnimationFrame(animateConfetti);
}

function createSparkles(source) {
  const rect = source.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  for (let i = 0; i < 26; i += 1) {
    const sparkle = document.createElement("span");
    const distance = 50 + Math.random() * 100;
    const angle = Math.random() * Math.PI * 2;
    sparkle.className = "sparkle";
    sparkle.style.left = `${centerX}px`;
    sparkle.style.top = `${centerY}px`;
    sparkle.style.setProperty("--spark-x", `${Math.cos(angle) * distance}px`);
    sparkle.style.setProperty("--spark-y", `${Math.sin(angle) * distance}px`);
    document.body.append(sparkle);
    sparkle.addEventListener("animationend", () => sparkle.remove());
  }
}

function createCursorSparkle(x, y) {
  const sparkle = document.createElement("span");
  const angle = Math.random() * Math.PI * 2;
  const distance = 26 + Math.random() * 38;
  sparkle.className = "cursor-sparkle";
  sparkle.style.left = `${x}px`;
  sparkle.style.top = `${y}px`;
  sparkle.style.setProperty("--trail-x", `${Math.cos(angle) * distance}px`);
  sparkle.style.setProperty("--trail-y", `${Math.sin(angle) * distance}px`);
  document.body.append(sparkle);
  sparkle.addEventListener("animationend", () => sparkle.remove());
}

function playNotes() {
  if (!soundEnabled) return;

  audioContext ||= new AudioContext();
  const now = audioContext.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, now + index * 0.08);
    gain.gain.linearRampToValueAtTime(0.12, now + index * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.38);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now + index * 0.08);
    oscillator.stop(now + index * 0.08 + 0.4);
  });
}

function revealMemories() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  document.querySelectorAll(".memory-card").forEach((card, index) => {
    card.style.transitionDelay = `${index * 90}ms`;
    observer.observe(card);
  });
}

function revealSections() {
  const targets = document.querySelectorAll(".photo-card-section, .interactive-grid, .memory-section, .letter-section");

  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("motion-item", "in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
  );

  targets.forEach((target, index) => {
    target.classList.add("motion-item");
    target.style.transitionDelay = `${index * 90}ms`;
    observer.observe(target);
  });
}

function openBirthdayCard() {
  birthdayCardModal.classList.add("open");
  birthdayCardModal.setAttribute("aria-hidden", "false");
  closeBirthdayCardButton.focus();
  confettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.2);
  createSparkles(openBirthdayCardButton);
  playNotes();
}

function closeBirthdayCard() {
  birthdayCardModal.classList.remove("open");
  birthdayCardModal.setAttribute("aria-hidden", "true");
  openBirthdayCardButton.focus();
}

openButton.addEventListener("click", () => {
  surpriseCard.classList.add("revealed");
  surpriseCard.scrollIntoView({ behavior: "smooth", block: "center" });
  confettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.18);
  setTimeout(() => confettiBurst(window.innerWidth * 0.25, window.innerHeight * 0.24), 180);
  setTimeout(() => confettiBurst(window.innerWidth * 0.75, window.innerHeight * 0.24), 320);
  playNotes();
});

soundButton.addEventListener("click", async () => {
  audioContext ||= new AudioContext();
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }
  soundEnabled = !soundEnabled;
  soundButton.classList.toggle("active", soundEnabled);
  soundButton.setAttribute("aria-label", soundEnabled ? "Turn birthday chimes off" : "Turn birthday chimes on");
  if (soundEnabled) playNotes();
});

newWishButton.addEventListener("click", () => {
  wishIndex = (wishIndex + 1) % birthday.wishes.length;
  wishText.textContent = birthday.wishes[wishIndex];
  wishJar.classList.remove("pop");
  void wishJar.offsetWidth;
  wishJar.classList.add("pop");
  createSparkles(wishJar);
  confettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.52);
  playNotes();
});

sparkleButton.addEventListener("click", () => {
  miniCake.classList.toggle("wished");
  heroCake.classList.toggle("wished");
  createSparkles(sparkleButton);
  confettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.38);
  playNotes();
});

sisterPhoto.addEventListener("error", () => {
  if (sisterPhoto.src.includes("sister-photo-placeholder.png")) return;
  sisterPhoto.src = birthday.photoFallback;
});

openBirthdayCardButton.addEventListener("click", openBirthdayCard);
closeBirthdayCardButton.addEventListener("click", closeBirthdayCard);
closeCardBackdrop.addEventListener("click", closeBirthdayCard);

window.addEventListener("pointermove", (event) => {
  const now = performance.now();
  if (now - lastTrailTime < 70) return;
  lastTrailTime = now;
  createCursorSparkle(event.clientX, event.clientY);
});

window.addEventListener("pointerdown", (event) => {
  for (let i = 0; i < 8; i += 1) {
    createCursorSparkle(event.clientX, event.clientY);
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && birthdayCardModal.classList.contains("open")) {
    closeBirthdayCard();
  }
});

window.addEventListener("resize", resizeCanvas);

setPersonalText();
renderMemories();
resizeCanvas();
animateConfetti();
revealMemories();
revealSections();
