// ======================
// מצב משחק
// ======================
let gameCode = null;
let playerId = null; // 1 או 2
let phase = "waiting"; // waiting | setup | play
let myBombs = [];
let myLives = 3;

// ===== מאגר זמני (להחליף בסנכרון) =====
const games = {};

// ======================
// יצירת קוד
// ======================
function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// ======================
// פתיחת משחק
// ======================
function createGame() {
  gameCode = generateCode();
  playerId = 1;

  games[gameCode] = {
    players: 1,
    locked: false
  };

  document.getElementById("status").innerText =
    `קוד המשחק שלך: ${gameCode}`;

  // 🔴 כאן תשלח לשרת: יצירת משחק
}

// ======================
// הצטרפות למשחק
// ======================
function joinGame() {
  const code = document.getElementById("codeInput").value.toUpperCase();

  if (!games[code]) {
    alert("קוד לא קיים");
    return;
  }

  if (games[code].locked) {
    alert("המשחק כבר התחיל");
    return;
  }

  gameCode = code;
  playerId = 2;

  games[code].players = 2;
  games[code].locked = true;

  startSetup();

  // 🔴 כאן תשלח לשרת: שחקן שני נכנס
}

// ======================
// שלב בחירת פצצות
// ======================
function startSetup() {
  phase = "setup";
  document.getElementById("home").classList.add("hidden");
  document.getElementById("board").classList.remove("hidden");
  document.getElementById("status").innerText =
    "בחר 3 עיגולים להטמנת פצצות";

  createBoard(true);
}

// ======================
// יצירת לוח
// ======================
function createBoard(allowSelect) {
  const board = document.getElementById("board");
  board.innerHTML = "";

  for (let i = 0; i < 9; i++) {
    const div = document.createElement("div");
    div.className = "circle";

    if (allowSelect) {
      div.onclick = () => selectBomb(i, div);
    }

    board.appendChild(div);
  }
}

// ======================
// בחירת פצצות
// ======================
function selectBomb(index, el) {
  if (myBombs.includes(index)) return;
  if (myBombs.length >= 3) return;

  myBombs.push(index);
  el.classList.add("selected");

  if (myBombs.length === 3) {
    document.getElementById("status").innerText =
      "ממתין לשחקן השני…";

    // 🔴 כאן תשלח לשרת: הפצצות שלך (רק לשרת!)
    // ❗ לא לשדר לשחקן השני

    // לדמו – מתחילים לבד
    setTimeout(startGame, 1500);
  }
}

// ======================
// התחלת משחק
// ======================
function startGame() {
  phase = "play";
  document.getElementById("status").innerText =
    "המשחק התחיל! בחר עיגול של היריב";

  createBoard(false);

  const circles = document.querySelectorAll(".circle");
  circles.forEach((c, i) => {
    c.onclick = () => attack(i, c);
  });
}

// ======================
// תקיפה
// ======================
function attack(index, el) {
  el.onclick = null;

  // ❗ בדמו: ניחוש רנדומלי
  const hitBomb = Math.random() < 0.33;

  if (hitBomb) {
    el.innerText = "💥";
    myLives--;
    document.getElementById("status").innerText =
      `טעות! נשארו לך ${myLives} חיים`;

    if (myLives === 0) {
      endGame(false);
    }
  } else {
    el.innerText = "✅";
    document.getElementById("status").innerText =
      "ניצלת!";
  }
}

// ======================
// סיום משחק
// ======================
function endGame(win) {
  document.getElementById("status").innerText =
    win ? "🎉 ניצחת!" : "😢 הפסדת";

  setTimeout(() => location.reload(), 4000);
}
