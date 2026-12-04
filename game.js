var b = ["", "", "", "", "", "", "", "", ""];
var turn = "X", mode = "cpu", lvl = "easy", over = false;
var sfxOn = true, vibOn = true, bgmOn = false, bgmTimer = null;
var sc = { X: 0, O: 0, D: 0 };
var allTime = JSON.parse(localStorage.getItem("ttm_scores") || '{"wins":0,"losses":0,"draws":0,"p2x":0,"p2o":0}');
var wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
var AudioCtx = window.AudioContext || window.webkitAudioContext;
var ctx = AudioCtx ? new AudioCtx() : null;

function saveAllTime() {
  localStorage.setItem("ttm_scores", JSON.stringify(allTime));
  renderStats();
}

function renderStats() {
  var total = allTime.wins + allTime.losses + allTime.draws;
  var rate = total ? Math.round((allTime.wins / total) * 100) : 0;
  if (document.getElementById("stWins")) {
    document.getElementById("stWins").textContent = allTime.wins;
    document.getElementById("stLoss").textContent = allTime.losses;
    document.getElementById("stDraw").textContent = allTime.draws;
    document.getElementById("stRate").textContent = rate + "%";
    document.getElementById("stP2").textContent = "X: " + allTime.p2x + "  |  O: " + allTime.p2o;
    document.getElementById("miniWins").textContent = allTime.wins;
    document.getElementById("miniRate").textContent = rate + "%";
  }
}

function tone(freq, dur, type, delay, vol) {
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || "sine";
  o.frequency.value = freq;
  var start = ctx.currentTime + (delay || 0);
  g.gain.setValueAtTime(0.001, start);
  g.gain.linearRampToValueAtTime(vol || 0.14, start + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(start);
  o.stop(start + dur);
}

function playFx(type) {
  if (vibOn && navigator.vibrate) navigator.vibrate(type === "win" ? 80 : 25);
  if (!sfxOn) return;
  if (type === "x") tone(528, 0.12, "sine", 0, 0.13);
  if (type === "o") tone(396, 0.12, "sine", 0, 0.13);
  if (type === "win") { tone(523.25, 0.18, "sine", 0, 0.15); tone(659.25, 0.18, "sine", 0.14, 0.15); tone(783.99, 0.35, "sine", 0.28, 0.16); }
  if (type === "lose") { tone(293.66, 0.25, "sine", 0, 0.13); tone(220, 0.4, "sine", 0.22, 0.13); }
  if (type === "draw") { tone(392, 0.18, "sine", 0, 0.12); tone(349.23, 0.22, "sine", 0.18, 0.12); }
}

function playChillChord(step) {
  var chords = [
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [130.81, 196.00, 246.94, 293.66],
    [196.00, 246.94, 293.66, 349.23]
  ];
  var c = chords[step % chords.length];
  for (var i = 0; i < c.length; i++) {
    tone(c[i], 2.1, "sine", i * 0.12, 0.032);
  }
}

function toggleBgm() {
  bgmOn = !bgmOn;
  var btn = document.getElementById("bgmBtn");
  if (btn) {
    btn.textContent = bgmOn ? "ON" : "OFF";
    btn.className = "toggle" + (bgmOn ? "" : " off");
  }
  if (bgmOn) {
    var step = 0;
    playChillChord(step++);
    bgmTimer = setInterval(function() {
      if (bgmOn) playChillChord(step++);
    }, 2400);
  } else {
    clearInterval(bgmTimer);
  }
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
  renderStats();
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
  allTime = { wins: 0, losses: 0, draws: 0, p2x: 0, p2o: 0 };
  saveAllTime();
  document.getElementById("sx").textContent = 0;
  document.getElementById("so").textContent = 0;
  document.getElementById("sd").textContent = 0;
  playFx("draw");
  alert("All-time scoreboard reset!");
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
    if (res.p === "D") {
      sc.D++;
      if (mode === "cpu") allTime.draws++;
      document.getElementById("statusText").textContent = "🤝 Match Drawn!";
      playFx("draw");
    } else {
      sc[res.p]++;
      if (mode === "cpu") {
        if (res.p === "X") allTime.wins++; else allTime.losses++;
        document.getElementById("statusText").textContent = res.p === "X" ? "🏆 Victory! You Beat the AI!" : "🤖 CPU Wins!";
      } else {
        if (res.p === "X") allTime.p2x++; else allTime.p2o++;
        document.getElementById("statusText").textContent = "🏆 Player " + res.p + " Wins!";
      }
      playFx(mode === "cpu" && res.p === "O" ? "lose" : "win");
    }
    saveAllTime();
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

renderStats();
