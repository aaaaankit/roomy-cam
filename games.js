(() => {
  const GAME_DEFINITIONS = [
    { id: "pop-lock", title: "Pop the Lock", category: "Tap & timing", instruction: "Tap when the needle reaches the glowing target.", duration: 15 },
    { id: "stack-tower", title: "Stack Tower", category: "Tap & timing", instruction: "Tap to drop each block. Keep the tower standing.", duration: 20 },
    { id: "orbit-hopper", title: "Orbit Hopper", category: "Tap & timing", instruction: "Tap when your orbiting dot reaches the next planet.", duration: 15 },
    { id: "pin-wheel", title: "Pin Wheel", category: "Tap & timing", instruction: "Tap to launch a pin. Don't hit one already stuck.", duration: 20 },
    { id: "color-switch", title: "Color Switch Dash", category: "Tap & timing", instruction: "Tap only when the ball and gate colors match.", duration: 15 },
    { id: "micro-flappy", title: "Micro-Flappy", category: "Tap & timing", instruction: "Tap to flap through the gaps. Each run has a new physics twist.", duration: 15 },
    { id: "bridge-builder", title: "Bridge Builder", category: "Hold & release", instruction: "Hold to grow a bridge, release to cross the gap.", duration: 20 },
    { id: "mini-putt", title: "Mini-Putt", category: "Hold & release", instruction: "Pull back from the ball, then release to putt.", duration: 20 },
    { id: "risky-inflate", title: "Risky Inflate", category: "Hold & release", instruction: "Hold to inflate. Release before the balloon hits spikes.", duration: 15 },
    { id: "wave-glider", title: "Wave Glider", category: "Hold & release", instruction: "Hold to dive; release to rise through the rings.", duration: 15 },
    { id: "neon-slicer", title: "Neon Slicer", category: "Drag & draw", instruction: "Swipe through shapes. Avoid the red bombs.", duration: 15 },
    { id: "sand-funnel", title: "Sand Funnel", category: "Drag & draw", instruction: "Draw ramps to guide each colored grain into its matching bucket.", duration: 20 },
    { id: "ice-slide", title: "Ice Slide Maze", category: "Drag & draw", instruction: "Swipe to slide until a wall. Paint every tile.", duration: 20 },
    { id: "2048-sprint", title: "2048 Sprint", category: "Drag & draw", instruction: "Swipe to merge matching tiles before time runs out.", duration: 30 },
    { id: "bullet-dodge", title: "Bullet Dodge", category: "Drag & draw", instruction: "Drag your ship and dodge the falling shapes.", duration: 15 },
    { id: "odd-shade", title: "Odd Shade Out", category: "Reflex & brain", instruction: "Tap the one tile with a different shade.", duration: 30 },
    { id: "stroop-trap", title: "Stroop Color Trap", category: "Reflex & brain", instruction: "Choose the ink color, not the word.", duration: 15 },
    { id: "grid-memory", title: "Grid Memory Flash", category: "Reflex & brain", instruction: "Remember the lit tiles, then tap them back.", duration: 20 },
    { id: "speedrun-16", title: "1-to-16 Speedrun", category: "Reflex & brain", instruction: "Tap the scattered numbers in ascending order.", duration: 30 },
    { id: "safe-cracker", title: "Safe Cracker", category: "Reflex & brain", instruction: "Drag the dial to the pulse, then tap to crack it.", duration: 20 }
  ];

  const COLORS = ["#55e7ff", "#ff62cb", "#ffd75e", "#8bff89"];
  const COLOR_NAMES = ["CYAN", "PINK", "YELLOW", "GREEN"];
  const randomInt = (max) => Math.floor(Math.random() * max);
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const TAU = Math.PI * 2;

  function angleDifference(a, b) {
    let difference = (a - b + Math.PI) % TAU;
    if (difference < 0) difference += TAU;
    return Math.abs(difference - Math.PI);
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function buildFeed() {
    const feed = document.getElementById("gamesFeed");
    const slides = GAME_DEFINITIONS.map((game, index) => {
      const slide = createElement("article", "game-slide");
      slide.dataset.gameId = game.id;
      slide.setAttribute("aria-label", `${game.title} game`);

      const header = createElement("header", "game-slide-header");
      header.append(
        createElement("p", "game-category", game.category),
        createElement("h2", "", game.title),
        createElement("p", "game-instruction", game.instruction)
      );

      const stage = createElement("div", "game-stage");
      const canvas = createElement("canvas", "game-canvas");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${game.title} play area`);
      canvas.tabIndex = 0;
      const hud = createElement("div", "game-hud");
      const score = createElement("span", "game-score", "Score 0");
      const timer = createElement("span", "game-timer", `${game.duration}s`);
      hud.append(score, timer);

      const overlay = createElement("div", "game-overlay");
      overlay.hidden = true;
      overlay.setAttribute("aria-live", "polite");
      const result = createElement("h3", "", "Round over");
      const message = createElement("p", "", "");
      const retry = createElement("button", "", "Play again");
      retry.type = "button";
      retry.dataset.retryGame = String(index);
      overlay.append(result, message, retry);

      stage.append(canvas, hud, overlay);
      slide.append(header, stage);
      feed.appendChild(slide);
      return { slide, stage, canvas, score, timer, overlay, result, message, retry, game };
    });
    return slides;
  }

  const feed = document.getElementById("gamesFeed");
  if (!feed) return;
  const panels = buildFeed();
  const count = document.getElementById("gameFeedCount");
  const previousButton = document.getElementById("previousGameBtn");
  const nextButton = document.getElementById("nextGameBtn");
  const edgeSwipe = document.getElementById("gamesEdgeSwipe");
  let activeIndex = 0;
  let activeRuntime = null;
  let scrollTimer = null;
  let entered = false;
  let edgeStart = null;

  function updateFeedControls(index) {
    count.textContent = `${index + 1} / ${panels.length}`;
    previousButton.disabled = index === 0;
    nextButton.disabled = index === panels.length - 1;
  }

  function navigateTo(index) {
    const nextIndex = clamp(index, 0, panels.length - 1);
    feed.scrollTo({ top: nextIndex * feed.clientHeight, behavior: "smooth" });
  }

  function setActiveIndex(index) {
    if (index < 0 || index >= panels.length) return;
    updateFeedControls(index);
    if (activeIndex === index && activeRuntime) return;
    stopActiveGame();
    activeIndex = index;
    if (entered) startGame(index);
  }

  function stopActiveGame() {
    if (!activeRuntime) return;
    activeRuntime.stop();
    activeRuntime = null;
  }

  function fitCanvas(canvas, stage) {
    const bounds = stage.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(bounds.width * ratio));
    canvas.height = Math.max(1, Math.round(bounds.height * ratio));
    const context = canvas.getContext("2d");
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { context, width: bounds.width, height: bounds.height };
  }

  function startGame(index) {
    stopActiveGame();
    const panel = panels[index];
    if (!panel) return;
    const { context, width, height } = fitCanvas(panel.canvas, panel.stage);
    if (!width || !height) return;
    panel.overlay.hidden = true;
    const startedAt = performance.now();
    const game = createGame(panel.game.id, width, height, startedAt);
    let frameId = 0;
    let previousFrame = startedAt;
    let lastHudAt = 0;
    let running = true;

    function finishRound(message) {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frameId);
      panel.result.textContent = message.startsWith("Nice!") ? "Nice!" : "Round over";
      panel.message.textContent = `${message} Score: ${game.score}.`;
      panel.retry.textContent = "Play again";
      panel.overlay.hidden = false;
    }

    function pointFromEvent(event) {
      const bounds = panel.canvas.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    function handlePointer(method, event) {
      if (!running || typeof game[method] !== "function") return;
      const point = pointFromEvent(event);
      const result = game[method](point, event, performance.now());
      if (result) finishRound(result);
      panel.score.textContent = `Score ${game.score}`;
    }

    const onDown = (event) => {
      event.preventDefault();
      panel.canvas.setPointerCapture(event.pointerId);
      handlePointer("pointerDown", event);
    };
    const onMove = (event) => {
      if (event.buttons || event.pressure) handlePointer("pointerMove", event);
    };
    const onUp = (event) => handlePointer("pointerUp", event);
    const onKey = (event) => {
      if (!running || typeof game.keyDown !== "function") return;
      if (event.key.startsWith("Arrow")) event.preventDefault();
      const result = game.keyDown(event.key);
      if (result) finishRound(result);
      panel.score.textContent = `Score ${game.score}`;
    };

    panel.canvas.addEventListener("pointerdown", onDown);
    panel.canvas.addEventListener("pointermove", onMove);
    panel.canvas.addEventListener("pointerup", onUp);
    panel.canvas.addEventListener("pointercancel", onUp);
    panel.canvas.addEventListener("keydown", onKey);

    function frame(now) {
      if (!running) return;
      const elapsed = now - startedAt;
      const delta = Math.min(0.04, (now - previousFrame) / 1000);
      previousFrame = now;
      const timeLeft = Math.max(0, panel.game.duration - elapsed / 1000);
      const outcome = game.update(delta, elapsed, now);
      context.clearRect(0, 0, width, height);
      game.draw(context, width, height, elapsed, now);
      if (now - lastHudAt > 120) {
        panel.score.textContent = `Score ${game.score}`;
        panel.timer.textContent = `${timeLeft.toFixed(1)}s`;
        lastHudAt = now;
      }
      if (outcome) {
        finishRound(outcome);
        return;
      }
      if (timeLeft <= 0) {
        finishRound("Time!");
        return;
      }
      frameId = requestAnimationFrame(frame);
    }

    frameId = requestAnimationFrame(frame);
    panel.canvas.focus({ preventScroll: true });
    activeRuntime = {
      stop() {
        running = false;
        cancelAnimationFrame(frameId);
        panel.canvas.removeEventListener("pointerdown", onDown);
        panel.canvas.removeEventListener("pointermove", onMove);
        panel.canvas.removeEventListener("pointerup", onUp);
        panel.canvas.removeEventListener("pointercancel", onUp);
        panel.canvas.removeEventListener("keydown", onKey);
      }
    };
  }

  function pointSegmentDistance(point, start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSq = dx * dx + dy * dy;
    if (!lengthSq) return Math.hypot(point.x - start.x, point.y - start.y);
    const ratio = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq, 0, 1);
    return Math.hypot(point.x - (start.x + ratio * dx), point.y - (start.y + ratio * dy));
  }

  function createGame(id, width, height, startedAt) {
    const model = {
      score: 0,
      update: () => null,
      draw: () => {},
      pointerDown: () => null,
      pointerMove: () => null,
      pointerUp: () => null,
      keyDown: () => null
    };
    const cx = width / 2;
    const cy = height / 2;

    if (id === "pop-lock") {
      let angle = -Math.PI / 2;
      let target = randomBetween(-Math.PI, Math.PI);
      let direction = 1;
      model.update = (delta) => { angle += direction * delta * (2.8 + model.score * 0.12); };
      model.pointerDown = () => {
        if (angleDifference(angle, target) > 0.24) return "Missed the target.";
        model.score += 1;
        direction *= -1;
        target = (target + randomBetween(1.0, 2.5)) % TAU;
        if (model.score >= 8) return "Nice! Lock popped.";
      };
      model.draw = (ctx) => {
        drawRing(ctx, cx, cy, Math.min(width, height) * 0.29, "#35354c");
        drawDotAt(ctx, cx, cy, Math.min(width, height) * 0.29, target, "#b6a2ff", 11);
        drawNeedle(ctx, cx, cy, Math.min(width, height) * 0.29, angle, "#fff");
      };
    } else if (id === "stack-tower") {
      const baseY = height * 0.76;
      let blockWidth = width * 0.53;
      let baseX = (width - blockWidth) / 2;
      let blockX = 12;
      let direction = 1;
      model.update = (delta) => {
        blockX += direction * delta * (width * 0.85 + model.score * 7);
        if (blockX < 8 || blockX + blockWidth > width - 8) direction *= -1;
      };
      model.pointerDown = () => {
        const left = Math.max(baseX, blockX);
        const right = Math.min(baseX + blockWidth, blockX + blockWidth);
        const overlap = right - left;
        if (overlap < 7) return "The tower toppled.";
        model.score += 1;
        baseX = left;
        blockWidth = overlap;
        blockX = direction > 0 ? 8 : width - blockWidth - 8;
        if (model.score >= 10) return "Nice! Tower stacked.";
      };
      model.draw = (ctx) => {
        const blockHeight = 24;
        drawRect(ctx, baseX, baseY, blockWidth, blockHeight, "#b6a2ff");
        drawRect(ctx, blockX, baseY - blockHeight - 4, blockWidth, blockHeight, "#55e7ff");
        drawText(ctx, "DROP", cx, height * 0.24, 15, "#fff");
      };
    } else if (id === "orbit-hopper") {
      let angle = -Math.PI / 2;
      let target = 0;
      let speed = 2.1;
      const radius = Math.min(width, height) * 0.28;
      model.update = (delta) => { angle = (angle + delta * speed) % TAU; };
      model.pointerDown = () => {
        if (angleDifference(angle, target) > 0.3) return "Missed the next planet.";
        model.score += 1;
        target = (target + randomBetween(1.3, 2.2)) % TAU;
        speed += 0.18;
        if (model.score >= 6) return "Nice! Orbit complete.";
      };
      model.draw = (ctx) => {
        drawRing(ctx, cx, cy, radius, "#45455d");
        drawDotAt(ctx, cx, cy, radius, target, "#b6a2ff", 13);
        drawDotAt(ctx, cx, cy, radius, angle, "#55e7ff", 9);
        drawCircle(ctx, cx, cy, 15, "#fff");
      };
    } else if (id === "pin-wheel") {
      let angle = 0;
      const pins = [];
      const radius = Math.min(width, height) * 0.23;
      model.update = (delta) => { angle += delta * (1.7 + model.score * 0.07); };
      model.pointerDown = () => {
        if (pins.some((pin) => angleDifference(pin, angle) < 0.3)) return "Your pin hit another one.";
        pins.push(angle);
        model.score += 1;
        if (model.score >= 8) return "Nice! Wheel cleared.";
      };
      model.draw = (ctx) => {
        drawCircle(ctx, cx, cy, radius, "#ff62cb");
        drawText(ctx, "SPIN", cx, cy + 6, 16, "#190d18");
        pins.forEach((pin) => drawPin(ctx, cx, cy, radius + 24, pin, "#fff"));
        drawPin(ctx, cx, cy, radius + 24, angle, "#ffd75e");
      };
    } else if (id === "color-switch") {
      let ballColor = randomInt(COLORS.length);
      let gateColor = randomInt(COLORS.length);
      model.update = () => null;
      model.pointerDown = () => {
        if (ballColor !== gateColor) return "Wrong color.";
        model.score += 1;
        if (model.score >= 8) return "Nice! Gate dash cleared.";
        gateColor = randomInt(COLORS.length);
        if (model.score % 2 === 0) ballColor = randomInt(COLORS.length);
      };
      model.draw = (ctx) => {
        drawRing(ctx, cx, cy, Math.min(width, height) * 0.3, COLORS[gateColor], 13);
        drawCircle(ctx, cx, cy, 33, COLORS[ballColor]);
        drawText(ctx, COLOR_NAMES[gateColor], cx, height * 0.17, 15, COLORS[gateColor]);
      };
    } else if (id === "micro-flappy") {
      const twist = randomInt(3);
      const gravity = twist === 1 ? -540 : twist === 2 ? 420 : 540;
      const flapVelocity = twist === 1 ? 270 : -270;
      const gapHalf = twist === 2 ? 72 : 62;
      const twistLabel = ["NORMAL GRAVITY", "REVERSE GRAVITY", "BOUNCY WALLS"][twist];
      let y = height * 0.42;
      let velocity = twist === 1 ? 65 : -65;
      const birdX = width * 0.27;
      let obstacles = [];
      let spawn = 0;
      model.update = (delta) => {
        velocity += gravity * delta;
        y += velocity * delta;
        if (twist === 2 && (y < 14 || y > height - 14)) {
          y = clamp(y, 14, height - 14);
          velocity *= -0.75;
        }
        spawn -= delta;
        if (spawn <= 0) {
          obstacles.push({ x: width + 30, gapY: randomBetween(height * 0.29, height * 0.67), passed: false });
          spawn = 1.45;
        }
        for (const obstacle of obstacles) {
          obstacle.x -= delta * width * 0.48;
          if (!obstacle.passed && obstacle.x < birdX) {
            obstacle.passed = true;
            model.score += 1;
          }
          if (obstacle.x < birdX + 16 && obstacle.x + 36 > birdX - 16
            && (y < obstacle.gapY - gapHalf || y > obstacle.gapY + gapHalf)) return "Hit a pipe.";
        }
        obstacles = obstacles.filter((obstacle) => obstacle.x > -45);
        if (twist !== 2 && (y < 12 || y > height - 12)) return "You flew out of bounds.";
      };
      model.pointerDown = () => { velocity = flapVelocity; };
      model.draw = (ctx) => {
        obstacles.forEach((obstacle) => {
          drawRect(ctx, obstacle.x, 0, 36, obstacle.gapY - gapHalf, "#8bff89");
          drawRect(ctx, obstacle.x, obstacle.gapY + gapHalf, 36, height, "#8bff89");
        });
        drawCircle(ctx, birdX, y, 14, "#ffd75e");
        drawText(ctx, twistLabel, cx, height * 0.16, 11, "#b6a2ff");
      };
    } else if (id === "bridge-builder") {
      let holding = false;
      let holdTime = 0;
      let startX = width * 0.24;
      let platformX = width * 0.7;
      let platformWidth = width * 0.16;
      let gap = platformX - (startX + width * 0.16);
      model.update = (delta) => { if (holding) holdTime += delta; };
      model.pointerDown = () => { holding = true; holdTime = 0; };
      model.pointerUp = () => {
        if (!holding) return;
        holding = false;
        const bridgeLength = holdTime * width * 0.62;
        if (bridgeLength < gap || bridgeLength > gap + platformWidth) return "Bridge missed the pillar.";
        model.score += 1;
        if (model.score >= 6) return "Nice! You crossed every gap.";
        startX = platformX;
        if (startX > width * 0.62) startX = width * 0.18;
        const minimumPlatformX = startX + platformWidth + width * 0.16;
        const maximumPlatformX = Math.min(width * 0.88, minimumPlatformX + width * 0.28);
        platformX = randomBetween(minimumPlatformX, Math.max(minimumPlatformX, maximumPlatformX));
        gap = platformX - (startX + platformWidth);
      };
      model.draw = (ctx) => {
        const y = height * 0.74;
        drawRect(ctx, startX, y, platformWidth, 24, "#55e7ff");
        drawRect(ctx, platformX, y, platformWidth, 24, "#b6a2ff");
        if (holding) drawRect(ctx, startX + platformWidth - 3, y - holdTime * width * 0.62, 6, holdTime * width * 0.62, "#ffd75e");
        drawCircle(ctx, startX + platformWidth / 2, y - 14, 10, "#fff");
      };
    } else if (id === "mini-putt") {
      let ball = { x: width * 0.2, y: height * 0.74 };
      let hole = { x: width * 0.78, y: height * 0.31 };
      let downPoint = null;
      let aimPoint = null;
      let strokes = 0;
      model.update = () => null;
      model.pointerDown = (point) => { downPoint = point; aimPoint = point; };
      model.pointerMove = (point) => { if (downPoint) aimPoint = point; };
      model.pointerUp = (point) => {
        if (!downPoint) return;
        const dx = (downPoint.x - point.x) * 1.35;
        const dy = (downPoint.y - point.y) * 1.35;
        downPoint = null;
        aimPoint = null;
        ball = { x: clamp(ball.x + dx, 15, width - 15), y: clamp(ball.y + dy, 15, height - 15) };
        strokes += 1;
        if (Math.hypot(ball.x - hole.x, ball.y - hole.y) < 38) return "Nice! Putt sunk.";
        if (strokes >= 3) return "Three putts. Hole missed.";
        ball = { x: width * 0.2, y: height * 0.74 };
      };
      model.draw = (ctx) => {
        drawCircle(ctx, hole.x, hole.y, 23, "#101018", "#8bff89", 4);
        drawCircle(ctx, ball.x, ball.y, 12, "#fff");
        if (downPoint && aimPoint) {
          drawDottedLine(ctx, ball.x, ball.y, ball.x + (downPoint.x - aimPoint.x), ball.y + (downPoint.y - aimPoint.y), "#ffd75e", 3);
          drawText(ctx, `SHOT ${strokes + 1}/3`, cx, height * 0.19, 14, "#fff");
        }
      };
    } else if (id === "risky-inflate") {
      let inflation = 0.12;
      let limit = randomBetween(0.66, 0.9);
      let holding = false;
      model.update = (delta) => { if (holding) inflation += delta * 0.47; };
      model.pointerDown = () => { holding = true; };
      model.pointerUp = () => {
        if (!holding) return;
        holding = false;
        if (inflation >= limit) return "Pop! The balloon hit a spike.";
        model.score += Math.floor(inflation * 10);
        if (model.score >= 24) return "Nice! You banked a big score.";
        inflation = 0.12;
        limit = randomBetween(0.66, 0.9);
      };
      model.draw = (ctx) => {
        drawRect(ctx, cx - 52, height * 0.19, 104, height * 0.62, "#25253a", "#77778e", 2);
        for (let i = 0; i < 7; i++) drawText(ctx, "▲", cx - 41 + i * 14, height * 0.24, 12, "#ff6961");
        drawCircle(ctx, cx, height * 0.65, 24 + inflation * 75, "#ff62cb");
        drawRect(ctx, cx - 54, height * 0.85, 108, 8, "#4a4a60");
        drawRect(ctx, cx - 54, height * 0.85, 108 * Math.min(1, inflation), 8, "#b6a2ff");
      };
    } else if (id === "wave-glider") {
      let y = height * 0.5;
      let velocity = 0;
      let holding = false;
      let ringX = width * 0.69;
      let ringY = height * 0.4;
      const playerX = width * 0.27;
      model.update = (delta) => {
        velocity += (holding ? 560 : -480) * delta;
        velocity = clamp(velocity, -300, 300);
        y = clamp(y + velocity * delta, 24, height - 24);
        ringX -= delta * width * 0.36;
        if (ringX < playerX + 15) {
          if (Math.abs(y - ringY) > 52) return "Missed a ring.";
          model.score += 1;
          ringX = width + 40;
          ringY = randomBetween(height * 0.25, height * 0.72);
        }
      };
      model.pointerDown = () => { holding = true; };
      model.pointerUp = () => { holding = false; };
      model.draw = (ctx) => {
        drawCircle(ctx, playerX, y, 14, "#55e7ff");
        drawCircle(ctx, ringX, ringY, 24, "transparent", "#ffd75e", 6);
      };
    } else if (id === "neon-slicer") {
      let shapes = [];
      let spawn = 0;
      let previous = null;
      model.update = (delta) => {
        spawn -= delta;
        if (spawn <= 0) {
          shapes.push({ x: randomBetween(28, width - 28), y: height + 24, r: randomBetween(14, 24), vy: randomBetween(220, 330), bomb: Math.random() < 0.2 });
          spawn = 0.62;
        }
        shapes.forEach((shape) => { shape.y -= shape.vy * delta; });
        shapes = shapes.filter((shape) => shape.y > -35);
      };
      model.pointerDown = (point) => { previous = point; };
      model.pointerMove = (point) => {
        if (!previous) return;
        for (const shape of [...shapes]) {
          if (pointSegmentDistance({ x: shape.x, y: shape.y }, previous, point) < shape.r + 10) {
            shapes = shapes.filter((item) => item !== shape);
            if (shape.bomb) return "A red bomb got sliced.";
            model.score += 1;
          }
        }
        previous = point;
      };
      model.pointerUp = () => { previous = null; };
      model.draw = (ctx) => {
        shapes.forEach((shape) => drawCircle(ctx, shape.x, shape.y, shape.r, shape.bomb ? "#ff4f63" : "#55e7ff"));
      };
    } else if (id === "sand-funnel") {
      const lines = [];
      let drawing = null;
      const particles = [];
      const sandColors = ["#55e7ff", "#ff62cb"];
      const buckets = [
        { x: width * 0.23, y: height * 0.81, width: width * 0.2, color: sandColors[0] },
        { x: width * 0.66, y: height * 0.81, width: width * 0.2, color: sandColors[1] }
      ];
      function addParticle() {
        const colorIndex = randomInt(sandColors.length);
        particles.push({
          x: width * 0.45 + randomBetween(-8, 8),
          y: 38,
          vx: 0,
          vy: 0,
          colorIndex
        });
      }
      addParticle();
      model.update = (delta) => {
        particles.forEach((particle) => {
          particle.vy += 360 * delta;
          particle.x += particle.vx * delta;
          particle.y += particle.vy * delta;
          for (const line of lines) {
            if (pointSegmentDistance(particle, line.a, line.b) < 6 && particle.vy > 0) {
              const slope = (line.b.y - line.a.y) / ((line.b.x - line.a.x) || 1);
              particle.vy = -Math.min(90, Math.abs(particle.vy) * 0.3);
              particle.vx += clamp(slope * 25, -100, 100);
            }
          }
        });
        for (let i = particles.length - 1; i >= 0; i--) {
          const particle = particles[i];
          const landedIn = buckets.find((bucket) => particle.y > bucket.y
            && particle.x > bucket.x && particle.x < bucket.x + bucket.width);
          if (landedIn) {
            if (landedIn.color !== sandColors[particle.colorIndex]) return "Sand fell into the wrong bucket.";
            particles.splice(i, 1);
            model.score += 1;
            addParticle();
          } else if (particle.y > height + 20 || particle.x < -10 || particle.x > width + 10) {
            particles.splice(i, 1);
            addParticle();
          }
        }
      };
      model.pointerDown = (point) => {
        drawing = { a: point, b: point };
        lines.push(drawing);
      };
      model.pointerMove = (point) => { if (drawing) drawing.b = point; };
      model.pointerUp = () => { drawing = null; };
      model.draw = (ctx) => {
        lines.forEach((line) => drawLine(ctx, line.a.x, line.a.y, line.b.x, line.b.y, "#b6a2ff", 4));
        buckets.forEach((bucket) => drawLine(ctx, bucket.x, bucket.y, bucket.x + bucket.width, bucket.y, bucket.color, 6));
        particles.forEach((particle) => drawCircle(ctx, particle.x, particle.y, 5, sandColors[particle.colorIndex]));
      };
    } else if (id === "ice-slide") {
      const size = 5;
      const walls = new Set([2, 7, 21]);
      const visited = new Set([0]);
      let position = { x: 0, y: 0 };
      let swipeStart = null;
      function slide(dx, dy) {
        let nextX = position.x;
        let nextY = position.y;
        while (true) {
          const candidateX = nextX + dx;
          const candidateY = nextY + dy;
          if (candidateX < 0 || candidateX >= size || candidateY < 0 || candidateY >= size
            || walls.has(candidateY * size + candidateX)) break;
          nextX = candidateX;
          nextY = candidateY;
          visited.add(nextY * size + nextX);
        }
        position = { x: nextX, y: nextY };
        model.score = visited.size;
        if (visited.size >= size * size - walls.size) return "Nice! Every tile is painted.";
      }
      model.pointerDown = (point) => { swipeStart = point; };
      model.pointerUp = (point) => {
        if (!swipeStart) return;
        const dx = point.x - swipeStart.x;
        const dy = point.y - swipeStart.y;
        swipeStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        if (Math.abs(dx) > Math.abs(dy)) return slide(dx > 0 ? 1 : -1, 0);
        return slide(0, dy > 0 ? 1 : -1);
      };
      model.keyDown = (key) => {
        if (key === "ArrowLeft") return slide(-1, 0);
        if (key === "ArrowRight") return slide(1, 0);
        if (key === "ArrowUp") return slide(0, -1);
        if (key === "ArrowDown") return slide(0, 1);
      };
      model.draw = (ctx) => {
        const cell = Math.min(width / 5.7, height / 5.7);
        const originX = (width - cell * size) / 2;
        const originY = (height - cell * size) / 2;
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
          const index = y * size + x;
          const px = originX + x * cell;
          const py = originY + y * cell;
          const fill = walls.has(index) ? "#45455d" : visited.has(index) ? "#8bff89" : "#222238";
          drawRect(ctx, px + 3, py + 3, cell - 6, cell - 6, fill);
          if (position.x === x && position.y === y) drawCircle(ctx, px + cell / 2, py + cell / 2, cell * 0.25, "#55e7ff");
        }
      };
    } else if (id === "2048-sprint") {
      const board = Array.from({ length: 4 }, () => Array(4).fill(0));
      function addTile() {
        const empty = [];
        board.forEach((row, y) => row.forEach((value, x) => { if (!value) empty.push([y, x]); }));
        if (!empty.length) return;
        const [y, x] = empty[randomInt(empty.length)];
        board[y][x] = Math.random() < 0.9 ? 2 : 4;
      }
      function move(direction) {
        let changed = false;
        for (let line = 0; line < 4; line++) {
          const coords = Array.from({ length: 4 }, (_, i) => direction === "left" || direction === "right"
            ? [line, direction === "left" ? i : 3 - i]
            : [direction === "up" ? i : 3 - i, line]);
          const values = coords.map(([y, x]) => board[y][x]).filter(Boolean);
          const merged = [];
          for (let i = 0; i < values.length; i++) {
            if (values[i] === values[i + 1]) {
              merged.push(values[i] * 2);
              model.score += values[i] * 2;
              i += 1;
            } else merged.push(values[i]);
          }
          while (merged.length < 4) merged.push(0);
          coords.forEach(([y, x], i) => {
            if (board[y][x] !== merged[i]) changed = true;
            board[y][x] = merged[i];
          });
        }
        if (changed) addTile();
        if (board.some((row) => row.some((value) => value >= 2048))) return "Nice! 2048 reached.";
        if (!hasMoves()) return "No more moves.";
      }
      function hasMoves() {
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          if (!board[y][x] || board[y][x] === board[y]?.[x + 1] || board[y][x] === board[y + 1]?.[x]) return true;
        }
        return false;
      }
      addTile(); addTile();
      let swipeStart = null;
      model.pointerDown = (point) => { swipeStart = point; };
      model.pointerUp = (point) => {
        if (!swipeStart) return;
        const dx = point.x - swipeStart.x;
        const dy = point.y - swipeStart.y;
        swipeStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
        if (Math.abs(dx) > Math.abs(dy)) return move(dx > 0 ? "right" : "left");
        return move(dy > 0 ? "down" : "up");
      };
      model.keyDown = (key) => ({
        ArrowLeft: () => move("left"), ArrowRight: () => move("right"),
        ArrowUp: () => move("up"), ArrowDown: () => move("down")
      }[key]?.());
      model.draw = (ctx) => {
        const cell = Math.min(width / 4.7, height / 4.7);
        const gap = 7;
        const side = cell * 4 + gap * 3;
        const x0 = (width - side) / 2;
        const y0 = (height - side) / 2;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          const value = board[y][x];
          const xPos = x0 + x * (cell + gap);
          const yPos = y0 + y * (cell + gap);
          drawRect(ctx, xPos, yPos, cell, cell, value ? `hsl(${Math.min(280, 35 + Math.log2(value) * 26)} 75% 58%)` : "#242438");
          if (value) drawText(ctx, String(value), xPos + cell / 2, yPos + cell / 2 + 6, Math.min(25, cell * 0.35), "#17131f");
        }
      };
    } else if (id === "bullet-dodge") {
      const ship = { x: cx, y: height * 0.78 };
      const bullets = [];
      let spawn = 0;
      model.update = (delta) => {
        spawn -= delta;
        if (spawn <= 0) {
          bullets.push({ x: randomBetween(10, width - 10), y: -20, r: randomBetween(10, 17), speed: randomBetween(180, 310) });
          spawn = 0.4;
        }
        bullets.forEach((bullet) => { bullet.y += bullet.speed * delta; });
        for (const bullet of bullets) {
          if (Math.hypot(bullet.x - ship.x, bullet.y - ship.y) < bullet.r + 14) return "Your ship got hit.";
        }
        while (bullets.length && bullets[0].y > height + 30) {
          bullets.shift();
          model.score += 1;
        }
      };
      model.pointerMove = (point) => {
        ship.x = clamp(point.x, 15, width - 15);
        ship.y = clamp(point.y, height * 0.35, height - 18);
      };
      model.pointerDown = model.pointerMove;
      model.draw = (ctx) => {
        bullets.forEach((bullet) => drawCircle(ctx, bullet.x, bullet.y, bullet.r, "#ff5364"));
        drawShip(ctx, ship.x, ship.y);
      };
    } else if (id === "odd-shade") {
      let odd = randomInt(16);
      let hue = randomInt(360);
      let questionStarted = startedAt;
      function resetQuestion(now) { odd = randomInt(16); hue = randomInt(360); questionStarted = now; }
      model.update = (_, __, now) => {
        if (now - questionStarted > 4000) return "The four-second bar ran out.";
      };
      model.pointerDown = (point, _, now) => {
        const cell = Math.min(width / 4.8, height / 4.8);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        const x = Math.floor((point.x - x0) / cell);
        const y = Math.floor((point.y - y0) / cell);
        if (x < 0 || x > 3 || y < 0 || y > 3) return;
        if (y * 4 + x !== odd) return "Wrong tile.";
        model.score += 1;
        resetQuestion(now);
      };
      model.draw = (ctx, _, __, elapsed, now) => {
        const cell = Math.min(width / 4.8, height / 4.8);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        const ratio = clamp(1 - (now - questionStarted) / 4000, 0, 1);
        drawRect(ctx, width * 0.16, height * 0.18, width * 0.68 * ratio, 5, "#ff62cb");
        for (let i = 0; i < 16; i++) {
          const shade = i === odd ? 66 : 52;
          drawRect(ctx, x0 + (i % 4) * cell + 3, y0 + Math.floor(i / 4) * cell + 3, cell - 6, cell - 6, `hsl(${hue} 66% ${shade}%)`);
        }
      };
    } else if (id === "stroop-trap") {
      let wordColor = randomInt(4);
      let inkColor = randomInt(4);
      while (inkColor === wordColor) inkColor = randomInt(4);
      function nextWord() {
        wordColor = randomInt(4);
        inkColor = randomInt(4);
        while (inkColor === wordColor) inkColor = randomInt(4);
      }
      model.pointerDown = (point) => {
        const buttonWidth = width * 0.39;
        const left = (width - buttonWidth * 2 - 12) / 2;
        const top = height * 0.64;
        const col = point.x < width / 2 ? 0 : 1;
        const row = point.y < top + 50 ? 0 : 1;
        const selected = row * 2 + col;
        if (point.y < top - 8 || point.y > top + 120 || selected !== inkColor) return "Wrong ink color.";
        model.score += 1;
        nextWord();
        if (model.score >= 12) return "Nice! Color trap cleared.";
      };
      model.draw = (ctx) => {
        drawText(ctx, COLOR_NAMES[wordColor], cx, height * 0.42, 34, COLORS[inkColor]);
        const buttonWidth = width * 0.39;
        const left = (width - buttonWidth * 2 - 12) / 2;
        const top = height * 0.64;
        for (let i = 0; i < 4; i++) {
          const x = left + (i % 2) * (buttonWidth + 12);
          const y = top + Math.floor(i / 2) * 56;
          drawRect(ctx, x, y, buttonWidth, 44, COLORS[i]);
          drawText(ctx, COLOR_NAMES[i], x + buttonWidth / 2, y + 28, 12, "#16161d");
        }
      };
    } else if (id === "grid-memory") {
      let lit = [];
      let selected = new Set();
      let showing = true;
      let flashedAt = startedAt;
      function newPattern(now) {
        lit = [];
        while (lit.length < 5 + Math.min(2, Math.floor(model.score / 3))) {
          const next = randomInt(16);
          if (!lit.includes(next)) lit.push(next);
        }
        selected = new Set();
        showing = true;
        flashedAt = now;
      }
      newPattern(startedAt);
      model.update = (_, __, now) => {
        if (showing && now - flashedAt > 950) showing = false;
      };
      model.pointerDown = (point, _, now) => {
        if (showing) return;
        const cell = Math.min(width / 4.8, height / 4.8);
        const x = Math.floor((point.x - (width - cell * 4) / 2) / cell);
        const y = Math.floor((point.y - (height - cell * 4) / 2) / cell);
        if (x < 0 || x > 3 || y < 0 || y > 3) return;
        const index = y * 4 + x;
        if (!lit.includes(index) || selected.has(index)) return "Memory missed.";
        selected.add(index);
        if (selected.size === lit.length) {
          model.score += 1;
          newPattern(now);
        }
      };
      model.draw = (ctx) => {
        const cell = Math.min(width / 4.8, height / 4.8);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        for (let i = 0; i < 16; i++) {
          const active = showing ? lit.includes(i) : selected.has(i);
          drawRect(ctx, x0 + (i % 4) * cell + 4, y0 + Math.floor(i / 4) * cell + 4, cell - 8, cell - 8, active ? "#b6a2ff" : "#26263b");
        }
      };
    } else if (id === "speedrun-16") {
      const numbers = Array.from({ length: 16 }, (_, i) => i + 1);
      for (let i = numbers.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
      }
      let next = 1;
      model.score = 0;
      model.pointerDown = (point) => {
        const cell = Math.min(width / 4.6, height / 4.6);
        const x = Math.floor((point.x - (width - cell * 4) / 2) / cell);
        const y = Math.floor((point.y - (height - cell * 4) / 2) / cell);
        if (x < 0 || x > 3 || y < 0 || y > 3) return;
        const value = numbers[y * 4 + x];
        if (value !== next) return "Wrong number.";
        model.score += 1;
        next += 1;
        if (next === 17) return "Nice! 1 to 16 complete.";
      };
      model.draw = (ctx) => {
        const cell = Math.min(width / 4.6, height / 4.6);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        for (let i = 0; i < 16; i++) {
          const x = x0 + (i % 4) * cell;
          const y = y0 + Math.floor(i / 4) * cell;
          drawRect(ctx, x + 3, y + 3, cell - 6, cell - 6, numbers[i] < next ? "#55556d" : "#29293f");
          drawText(ctx, String(numbers[i]), x + cell / 2, y + cell / 2 + 7, 23, numbers[i] === next ? "#ffd75e" : "#fff");
        }
        drawText(ctx, `NEXT ${next}`, cx, height * 0.18, 14, "#b6a2ff");
      };
    } else if (id === "safe-cracker") {
      let angle = 0;
      let target = randomBetween(-Math.PI, Math.PI);
      let dragging = false;
      let previousAngle = 0;
      let moved = false;
      let misses = 0;
      function getAngle(point) { return Math.atan2(point.y - cy, point.x - cx); }
      model.pointerDown = (point) => {
        const current = getAngle(point);
        if (angleDifference(angle, target) < 0.24) {
          model.score += 1;
          target = (target + randomBetween(1.2, 2.4)) % TAU;
          if (model.score >= 5) return "Nice! Safe cracked.";
          return;
        }
        dragging = true;
        moved = false;
        previousAngle = current;
      };
      model.pointerMove = (point) => {
        if (!dragging) return;
        const current = getAngle(point);
        let delta = current - previousAngle;
        if (delta > Math.PI) delta -= TAU;
        if (delta < -Math.PI) delta += TAU;
        angle += delta;
        previousAngle = current;
        moved = true;
      };
      model.pointerUp = () => {
        if (!dragging) return;
        dragging = false;
        if (moved && angleDifference(angle, target) > Math.PI * 0.85) misses += 1;
        if (misses >= 4) return "The tumblers slipped out of place.";
      };
      model.draw = (ctx, _, __, elapsed) => {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed / 120);
        drawRing(ctx, cx, cy, Math.min(width, height) * 0.3, `rgba(182,162,255,${0.35 + pulse * 0.65})`, 9);
        drawDotAt(ctx, cx, cy, Math.min(width, height) * 0.3, target, "#ffd75e", 12 + pulse * 4);
        drawNeedle(ctx, cx, cy, Math.min(width, height) * 0.25, angle, "#fff");
        drawCircle(ctx, cx, cy, 34, "#303047");
      };
    }

    return model;
  }

  function drawCircle(ctx, x, y, radius, fill, stroke, lineWidth = 2) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, radius), 0, TAU);
    if (fill && fill !== "transparent") {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function drawRing(ctx, x, y, radius, color, lineWidth = 8) {
    drawCircle(ctx, x, y, radius, "transparent", color, lineWidth);
  }

  function drawDotAt(ctx, x, y, radius, angle, color, dotRadius) {
    drawCircle(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, dotRadius, color);
  }

  function drawNeedle(ctx, x, y, length, angle, color) {
    drawLine(ctx, x, y, x + Math.cos(angle) * length, y + Math.sin(angle) * length, color, 4);
  }

  function drawPin(ctx, x, y, length, angle, color) {
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;
    drawLine(ctx, x, y, endX, endY, color, 4);
    drawCircle(ctx, endX, endY, 5, color);
  }

  function drawLine(ctx, x1, y1, x2, y2, color, lineWidth = 2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function drawDottedLine(ctx, x1, y1, x2, y2, color, lineWidth = 2) {
    ctx.setLineDash([6, 6]);
    drawLine(ctx, x1, y1, x2, y2, color, lineWidth);
    ctx.setLineDash([]);
  }

  function drawRect(ctx, x, y, width, height, fill, stroke, lineWidth = 1) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.strokeRect(x, y, width, height);
    }
  }

  function drawText(ctx, value, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.font = `800 ${size}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }

  function drawShip(ctx, x, y) {
    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.lineTo(x + 14, y + 13);
    ctx.lineTo(x, y + 7);
    ctx.lineTo(x - 14, y + 13);
    ctx.closePath();
    ctx.fillStyle = "#55e7ff";
    ctx.fill();
  }

  feed.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const index = Math.round(feed.scrollTop / feed.clientHeight);
      setActiveIndex(index);
    }, 140);
  }, { passive: true });

  previousButton.addEventListener("click", () => navigateTo(activeIndex - 1));
  nextButton.addEventListener("click", () => navigateTo(activeIndex + 1));
  panels.forEach((panel, index) => {
    panel.retry.addEventListener("click", () => {
      if (index === activeIndex) startGame(index);
      else navigateTo(index);
    });
  });

  edgeSwipe.addEventListener("pointerdown", (event) => {
    edgeStart = { y: event.clientY, id: event.pointerId };
    edgeSwipe.setPointerCapture(event.pointerId);
  });
  edgeSwipe.addEventListener("pointerup", (event) => {
    if (!edgeStart || edgeStart.id !== event.pointerId) return;
    const distance = edgeStart.y - event.clientY;
    edgeStart = null;
    if (Math.abs(distance) > 18) navigateTo(activeIndex + (distance > 0 ? 1 : -1));
  });
  edgeSwipe.addEventListener("pointercancel", () => { edgeStart = null; });

  function enter() {
    entered = true;
    requestAnimationFrame(() => {
      const index = clamp(Math.round(feed.scrollTop / (feed.clientHeight || 1)), 0, panels.length - 1);
      activeIndex = index;
      updateFeedControls(index);
      if (!activeRuntime) startGame(index);
    });
  }

  function leave() {
    entered = false;
    stopActiveGame();
  }

  window.addEventListener("resize", () => {
    if (entered) {
      stopActiveGame();
      startGame(activeIndex);
    }
  });

  updateFeedControls(0);
  window.RoomyGameFeed = { enter, leave };
})();
