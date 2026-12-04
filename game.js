var b = ["", "", "", "", "", "", "", "", ""];
var turn = "X", mode = "cpu", lvl = "easy", over = false;
var sfxOn = true, vibOn = true;
var sc = { X: 0, O: 0, D: 0 };
var wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
var AudioCtx = window.AudioContext || window.webkitAudioContext;
var ctx = AudioCtx ? new AudioCtx() : null;

function tone(freq, dur, type, delay) {
  if (!sfxOn || !ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || "triangle";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.15, ctx.currentTime + (delay || 0));
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (delay || 0) + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(ctx.currentTime + (delay || 0));
  o.stop(ctx.currentTime + (delay || 0) + dur);
}

function playFx(type) {
  if (vibOn && navigator.vibrate) navigator.vibrate(type === "win" ? 80 : 25);
  if (type === "x") tone(580, 0.09, "sine", 0);
  if (type === "o") tone(420, 0.09, "triangle", 0);
  if (type === "win") { tone(523, 0.12, "triangle", 0); tone(659, 0.12, "triangle", 0.11); tone(784, 0.25, "triangle", 0.22); }
  if (type === "lose") { tone(320, 0.18, "sawtooth", 0); tone(220, 0.3, "sawtooth", 0.18); }
  if (type === "draw") { tone(440, 0.12, "sine", 0); tone(440, 0.16, "sine", 0.15); }
}

function toggleSfx() {
  sfxOn = !sfxOn;
  var btn = document.getElementById("sfxBtn");
  btn.textContent = sfxOn ? "ON" : "OFF";
  btn.className = "toggle" + (sfxOn ? "" : " off");
  if (sfxOn) playFx("x");
}

function toggleVib() {
  vibOn = !vibOn;
  var btn = document.getElementById("vibBtn");
  btn.textContent = vibOn ? "ON" : "OFF";
  btn.className = "toggle" + (vibOn ? "" : " off");
}

function goScreen(id) {
  var screens = document.querySelectorAll(".screen");
  for (var i = 0; i < screens.length; i++) screens[i].classList.remove("active");
  document.getElementById(id).classList.add("active");
  playFx("x");
}

function startGame(m, l) {
  mode = m; lvl = l;
  sc = { X: 0, O: 0, D: 0 };
  document.getElementById("sx").textContent = 0;
  document.getElementById("so").textContent = 0;
  document.getElementById("sd").textContent = 0;
  document.getElementById("p1Name").textContent = mode === "cpu" ? "You (X)" : "Player X";
  document.getElementById("p2Name").textContent = mode === "cpu" ? "CPU (O)" : "Player O";
  document.getElementById("modeBadge").textContent = mode === "cpu" ? ("CPU • " + l.toUpperCase()) : "👥 2 PLAYERS";
  goScreen("gameScreen");
  resetRound();
}

function clearScores() {
  sc = { X: 0, O: 0, D: 0 };
  document.getElementById("sx").textContent = 0;
  document.getElementById("so").textContent = 0;
  document.getElementById("sd").textContent = 0;
  playFx("draw");
  alert("Scores reset!");
}

function check(arr) {
  for (var k = 0; k < wins.length; k++) {
    var c = wins[k];
    if (arr[c[0]] && arr[c[0]] === arr[c[1]] && arr[c[0]] === arr[c[2]]) return { p: arr[c[0]], c: c };
  }
  return arr.indexOf("") === -1 ? { p: "D", c: [] } : null;
}

function minimax(arr, isMax) {
  var r = check(arr);
  if (r) return r.p === "O" ? 10 : r.p === "X" ? -10 : 0;
  var best = isMax ? -99 : 99;
  for (var i = 0; i < 9; i++) {
    if (!arr[i]) {
      arr[i] = isMax ? "O" : "X";
      var v = minimax(arr, !isMax);
      arr[i] = "";
      best = isMax ? Math.max(best, v) : Math.min(best, v);
    }
  }
  return best;
}

function aiMove() {
  var emp = [];
  for (var i = 0; i < 9; i++) if (b[i] === "") emp.push(i);
  if (lvl === "easy" || (lvl === "medium" && Math.random() < 0.45)) return emp[Math.floor(Math.random() * emp.length)];
  var best = -99, mv = emp[0];
  for (var j = 0; j < emp.length; j++) {
    var idx = emp[j];
    b[idx] = "O"; var s = minimax(b, false); b[idx] = "";
    if (s > best) { best = s; mv = idx; }
  }
  return mv;
}

function play(i) {
  if (b[i] || over) return;
  b[i] = turn;
  playFx(turn === "X" ? "x" : "o");
  var res = check(b);
  if (res) {
    over = true;
    if (res.p === "D") { sc.D++; document.getElementById("statusText").textContent = "🤝 Match Drawn!"; playFx("draw"); }
    else {
      sc[res.p]++;
      document.getElementById("statusText").textContent = mode === "cpu"
        ? (res.p === "X" ? "🏆 Victory! You Beat the AI!" : "🤖 CPU Wins!")
        : ("🏆 Player " + res.p + " Wins!");
      playFx(mode === "cpu" && res.p === "O" ? "lose" : "win");
    }
    document.getElementById("sx").textContent = sc.X;
    document.getElementById("so").textContent = sc.O;
    document.getElementById("sd").textContent = sc.D;
    draw(res.c);
    return;
  }
  turn = turn === "X" ? "O" : "X";
  document.getElementById("statusText").textContent = mode === "cpu" ? (turn === "X" ? "Your Turn (X)" : "🤖 CPU Thinking...") : ("Player " + turn + "'s Turn");
  draw([]);
  if (mode === "cpu" && turn === "O") setTimeout(function() { play(aiMove()); }, 350);
}

function draw(wc) {
  var boardEl = document.getElementById("board");
  boardEl.innerHTML = "";
  for (var i = 0; i < 9; i++) {
    (function(idx) {
      var btn = document.createElement("button");
      btn.className = "cell" + (b[idx] === "O" ? " o" : "") + (wc.indexOf(idx) !== -1 ? " win" : "");
      btn.textContent = b[idx];
      btn.onclick = function() { if (!(mode === "cpu" && turn === "O")) play(idx); };
      boardEl.appendChild(btn);
    })(i);
  }
}

function resetRound() {
  b = ["", "", "", "", "", "", "", "", ""];
  turn = "X"; over = false;
  document.getElementById("statusText").textContent = mode === "cpu" ? "Your Turn (X)" : "Player X's Turn";
  draw([]);
}
