(() => {
  const GAME_DEFINITIONS = [
    { id: "pop-lock", title: "Pop the Lock", category: "Tap & timing", instruction: "Tap when the needle reaches the glowing target.", duration: null },
    { id: "stack-tower", title: "Stack Tower", category: "Tap & timing", instruction: "Tap to drop each block. Keep the tower standing.", duration: null },
    { id: "orbit-hopper", title: "Orbit Hopper", category: "Tap & timing", instruction: "Tap when your orbiting dot reaches the next planet.", duration: null },
    { id: "pin-wheel", title: "Pin Wheel", category: "Tap & timing", instruction: "Tap to launch a pin. Don't hit one already stuck.", duration: null },
    { id: "color-switch", title: "Color Switch Dash", category: "Tap & timing", instruction: "Tap only when the ball and gate colors match.", duration: null },
    { id: "micro-flappy", title: "Micro-Flappy", category: "Tap & timing", instruction: "Tap to flap through the gaps. Each run has a new physics twist.", duration: null },
    { id: "bridge-builder", title: "Bridge Builder", category: "Hold & release", instruction: "Hold to grow a bridge, release to cross the gap.", duration: null },
    { id: "mini-putt", title: "Mini-Putt", category: "Hold & release", instruction: "Pull back from the ball, then release to putt.", duration: null },
    { id: "risky-inflate", title: "Risky Inflate", category: "Hold & release", instruction: "Hold to inflate; release to score or pop and redraw the spikes.", duration: null },
    { id: "wave-glider", title: "Wave Glider", category: "Hold & release", instruction: "Hold to dive; release to rise through the rings.", duration: null },
    { id: "neon-slicer", title: "Neon Slicer", category: "Drag & draw", instruction: "Swipe through shapes. Avoid the red bombs.", duration: null },
    { id: "sand-funnel", title: "Sand Funnel", category: "Drag & draw", instruction: "Draw ramps to guide each colored grain into its matching bucket.", duration: null },
    { id: "ice-slide", title: "Ice Slide Maze", category: "Drag & draw", instruction: "Swipe to slide until a wall. Paint every tile.", duration: 20 },
    { id: "2048-sprint", title: "2048 Sprint", category: "Drag & draw", instruction: "Swipe to merge matching tiles and build to 2048.", duration: null },
    { id: "bullet-dodge", title: "Bullet Dodge", category: "Drag & draw", instruction: "Drag your ship and dodge the falling shapes.", duration: null },
    { id: "odd-shade", title: "Odd Shade Out", category: "Reflex & brain", instruction: "Tap the one tile with a different shade.", duration: null },
    { id: "stroop-trap", title: "Stroop Color Trap", category: "Reflex & brain", instruction: "Choose the ink color, not the word.", duration: null },
    { id: "grid-memory", title: "Grid Memory Flash", category: "Reflex & brain", instruction: "Remember the lit tiles, then tap them back.", duration: null },
    { id: "speedrun-16", title: "1-to-16 Speedrun", category: "Reflex & brain", instruction: "Tap scattered numbers in order; they reshuffle after every correct tap.", duration: 30 },
    { id: "safe-cracker", title: "Safe Cracker", category: "Reflex & brain", instruction: "Drag the dial to the pulse, then tap to crack it.", duration: null }
  ];

  const COLORS = ["#55e7ff", "#ff62cb", "#ffd75e", "#8bff89"];
  const COLOR_NAMES = ["CYAN", "PINK", "YELLOW", "GREEN"];
  const GAME_SKINS = {
    "pop-lock": { top: "#10122f", bottom: "#54224e", scene: "vault", accent: "#b6a2ff" },
    "stack-tower": { top: "#172c58", bottom: "#ef8a72", scene: "city", accent: "#55e7ff" },
    "orbit-hopper": { top: "#090d25", bottom: "#31164e", scene: "space", accent: "#a78bfa" },
    "pin-wheel": { top: "#271237", bottom: "#090a20", scene: "neon", accent: "#ff62cb" },
    "color-switch": { top: "#10254b", bottom: "#401d55", scene: "arcade", accent: "#ffd75e" },
    "micro-flappy": { top: "#51c8f2", bottom: "#d9f6be", scene: "sky", accent: "#8bff89" },
    "bridge-builder": { top: "#3d3273", bottom: "#f49b67", scene: "canyon", accent: "#ffd75e" },
    "mini-putt": { top: "#124c60", bottom: "#1d7b50", scene: "turf", accent: "#8bff89" },
    "risky-inflate": { top: "#222941", bottom: "#10121e", scene: "vault", accent: "#ff62cb" },
    "wave-glider": { top: "#0d4169", bottom: "#13a7bd", scene: "ocean", accent: "#55e7ff" },
    "neon-slicer": { top: "#160c35", bottom: "#521956", scene: "neon", accent: "#ff62cb" },
    "sand-funnel": { top: "#773f4b", bottom: "#f2af62", scene: "desert", accent: "#ffd75e" },
    "ice-slide": { top: "#0b3859", bottom: "#7bd9ec", scene: "ice", accent: "#b8f5ff" },
    "2048-sprint": { top: "#422a46", bottom: "#b65f47", scene: "pixel", accent: "#ffd75e" },
    "bullet-dodge": { top: "#080d28", bottom: "#211857", scene: "space", accent: "#55e7ff" },
    "odd-shade": { top: "#351947", bottom: "#121e4a", scene: "arcade", accent: "#ff62cb" },
    "stroop-trap": { top: "#23154a", bottom: "#0f1835", scene: "neon", accent: "#ffd75e" },
    "grid-memory": { top: "#102442", bottom: "#21145a", scene: "space", accent: "#b6a2ff" },
    "speedrun-16": { top: "#14243b", bottom: "#25395b", scene: "blueprint", accent: "#55e7ff" },
    "safe-cracker": { top: "#131827", bottom: "#30304b", scene: "vault", accent: "#ffd75e" }
  };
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
      slide.style.setProperty("--game-accent", GAME_SKINS[game.id].accent);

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
      const timer = createElement("span", "game-timer", game.duration === null ? "∞" : `${game.duration}s`);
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
    const particles = [];

    function burst(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const angle = randomBetween(0, TAU);
        const speed = randomBetween(45, 170);
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: randomBetween(0.35, 0.8),
          size: randomBetween(2, 5),
          color
        });
      }
    }

    function updateParticles(delta) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vy += 90 * delta;
        particle.life -= delta;
        if (particle.life <= 0) particles.splice(i, 1);
      }
    }

    function drawParticles() {
      particles.forEach((particle) => {
        context.globalAlpha = clamp(particle.life / 0.8, 0, 1);
        drawCircle(context, particle.x, particle.y, particle.size, particle.color);
      });
      context.globalAlpha = 1;
    }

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
      const oldScore = game.score;
      const result = game[method](point, event, performance.now());
      if (game.score > oldScore) burst(point.x, point.y, GAME_SKINS[panel.game.id].accent, 18);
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
      const timeLeft = panel.game.duration === null
        ? null
        : Math.max(0, panel.game.duration - (now - (game.timerStartedAt ?? startedAt)) / 1000);
      const oldScore = game.score;
      const outcome = game.update(delta, elapsed, now);
      if (game.score > oldScore) burst(randomBetween(width * 0.35, width * 0.75), height * 0.3, GAME_SKINS[panel.game.id].accent, 8);
      updateParticles(delta);
      context.clearRect(0, 0, width, height);
      drawGameBackdrop(context, panel.game.id, width, height, elapsed);
      game.draw(context, width, height, elapsed, now);
      drawParticles();
      if (now - lastHudAt > 120) {
        panel.score.textContent = `Score ${game.score}`;
        panel.timer.textContent = timeLeft === null ? "∞" : `${timeLeft.toFixed(1)}s`;
        lastHudAt = now;
      }
      if (outcome) {
        finishRound(outcome);
        return;
      }
      if (timeLeft !== null && timeLeft <= 0) {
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
      };
      model.draw = (ctx, _, __, elapsed) => {
        const radius = Math.min(width, height) * 0.29;
        drawRing(ctx, cx, cy, radius, "rgba(222,221,255,0.44)", 13);
        drawDialTicks(ctx, cx, cy, radius + 16, 36, elapsed / 3500);
        drawDotAt(ctx, cx, cy, radius, target, "#b6a2ff", 11 + Math.sin(elapsed / 90) * 2);
        drawNeedle(ctx, cx, cy, radius, angle, "#fff");
        drawCircle(ctx, cx, cy, 19, "#f2eaff", "#b6a2ff", 3);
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
      };
      model.draw = (ctx) => {
        const blockHeight = 24;
        drawRect(ctx, baseX, baseY, blockWidth, blockHeight, "#b6a2ff");
        drawRect(ctx, blockX, baseY - blockHeight - 4, blockWidth, blockHeight, "#55e7ff");
        for (let i = 1; i < 5; i++) {
          const x = baseX + (blockWidth / 5) * i;
          if (x < baseX + blockWidth - 4) drawLine(ctx, x, baseY + 4, x, baseY + blockHeight - 4, "rgba(255,255,255,0.24)", 1);
        }
        drawLine(ctx, blockX + 6, baseY - blockHeight - 2, blockX + blockWidth - 6, baseY - blockHeight - 2, "rgba(255,255,255,0.5)", 2);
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
      };
      model.draw = (ctx, _, __, elapsed) => {
        drawRing(ctx, cx, cy, radius, "rgba(131,156,255,0.36)", 2);
        drawDotAt(ctx, cx, cy, radius, target, "#b6a2ff", 14 + Math.sin(elapsed / 100) * 2);
        drawDotAt(ctx, cx, cy, radius, angle, "#55e7ff", 10);
        drawCircle(ctx, cx, cy, 27, "#8679ce");
        drawCircle(ctx, cx, cy, 19, "#362c70");
        drawRing(ctx, cx, cy, radius * 0.58, "rgba(85,231,255,0.35)", 1);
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
      };
      model.draw = (ctx, _, __, elapsed) => {
        drawPinwheel(ctx, cx, cy, radius, angle, elapsed);
        drawText(ctx, "SPIN", cx, cy + 6, 13, "#261635");
        pins.forEach((pin) => drawPin(ctx, cx, cy, radius + 24, pin, "#fff"));
        drawPin(ctx, cx, cy, radius + 24, angle, "#ffd75e");
      };
    } else if (id === "color-switch") {
      let ballColor = randomInt(COLORS.length);
      let gateColor = randomInt(COLORS.length);
      let rotation = 0;
      let ballPhase = 0;
      function differentColor(current) {
        const next = randomInt(COLORS.length - 1);
        return next >= current ? next + 1 : next;
      }
      model.update = (delta) => { rotation += delta * 0.8; ballPhase += delta * 2.4; };
      model.pointerDown = () => {
        if (ballColor !== gateColor) return "Wrong color.";
        model.score += 1;
        ballColor = differentColor(ballColor);
        gateColor = differentColor(gateColor);
      };
      model.draw = (ctx, _, __, elapsed) => {
        const radius = Math.min(width, height) * 0.3;
        drawColorGate(ctx, cx, cy, radius, rotation, gateColor, elapsed);
        const ballY = cy + Math.sin(ballPhase) * 9;
        drawCircle(ctx, cx, ballY, 37, COLORS[ballColor], "rgba(255,255,255,0.75)", 3);
        drawCircle(ctx, cx - 10, ballY - 11, 7, "rgba(255,255,255,0.75)");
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
          if (obstacle.x < birdX + 16 && obstacle.x + 38 > birdX - 16
            && (y < obstacle.gapY - gapHalf || y > obstacle.gapY + gapHalf)) return "Hit a pipe.";
        }
        obstacles = obstacles.filter((obstacle) => obstacle.x > -45);
        if (twist !== 2 && (y < 12 || y > height - 12)) return "You flew out of bounds.";
      };
      model.pointerDown = () => { velocity = flapVelocity; };
      model.draw = (ctx, _, __, elapsed) => {
        obstacles.forEach((obstacle) => {
          drawFlappyPipe(ctx, obstacle.x, 0, 38, obstacle.gapY - gapHalf, true);
          drawFlappyPipe(ctx, obstacle.x, obstacle.gapY + gapHalf, 38, height - obstacle.gapY - gapHalf, false);
        });
        drawBird(ctx, birdX, y, elapsed, velocity);
        drawText(ctx, twistLabel, cx, height * 0.16, 11, "#35684e");
      };
    } else if (id === "bridge-builder") {
      let holding = false;
      let holdTime = 0;
      let startX = width * 0.24;
      let platformX = width * 0.7;
      let platformWidth = width * 0.16;
      let gap = platformX - (startX + width * 0.16);
      const groundY = height * 0.74;
      let phase = "idle";
      let bridgeLength = 0;
      let bridgeValid = false;
      let bridgeFallProgress = 0;
      let playerProgress = 0;
      let playerX = startX + platformWidth;
      let playerY = groundY;

      function moveToNextPlatform() {
        startX = platformX;
        if (startX > width * 0.62) startX = width * 0.18;
        const minimumPlatformX = startX + platformWidth + width * 0.16;
        const maximumPlatformX = Math.min(width * 0.88, minimumPlatformX + width * 0.28);
        platformX = randomBetween(minimumPlatformX, Math.max(minimumPlatformX, maximumPlatformX));
        gap = platformX - (startX + platformWidth);
        phase = "idle";
        bridgeLength = 0;
        holdTime = 0;
        bridgeFallProgress = 0;
        playerProgress = 0;
        playerX = startX + platformWidth;
        playerY = groundY;
      }

      model.update = (delta) => {
        if (holding) {
          holdTime += delta;
          return;
        }
        if (phase === "bridge-fall") {
          bridgeFallProgress = Math.min(1, bridgeFallProgress + delta / 0.42);
          if (bridgeFallProgress === 1) phase = "crossing";
        } else if (phase === "crossing") {
          playerProgress = Math.min(1, playerProgress + delta * width * 0.72 / Math.max(bridgeLength, 1));
          playerX = startX + platformWidth + bridgeLength * playerProgress;
          if (playerProgress === 1) {
            if (bridgeValid) {
              model.score += 1;
              moveToNextPlatform();
            } else {
              phase = "falling";
            }
          }
        } else if (phase === "falling") {
          playerX += delta * width * 0.12;
          playerY += delta * height * 0.8;
          if (playerY > height + 40) return "You fell between the platforms.";
        }
      };
      model.pointerDown = () => {
        if (phase !== "idle") return;
        holding = true;
        holdTime = 0;
      };
      model.pointerUp = () => {
        if (!holding) return;
        holding = false;
        bridgeLength = holdTime * width * 0.62;
        bridgeValid = bridgeLength >= gap && bridgeLength <= gap + platformWidth;
        bridgeFallProgress = 0;
        playerProgress = 0;
        playerX = startX + platformWidth;
        playerY = groundY;
        phase = "bridge-fall";
      };
      model.draw = (ctx, _, __, elapsed) => {
        const y = groundY;
        const platformGradient = ctx.createLinearGradient(0, y, 0, y + 24);
        platformGradient.addColorStop(0, "#83f2ff");
        platformGradient.addColorStop(1, "#2777a1");
        drawRect(ctx, startX, y, platformWidth, 24, platformGradient, "rgba(255,255,255,0.65)", 1);
        const targetGradient = ctx.createLinearGradient(0, y, 0, y + 24);
        targetGradient.addColorStop(0, "#d4c8ff");
        targetGradient.addColorStop(1, "#7257be");
        drawRect(ctx, platformX, y, platformWidth, 24, targetGradient, "rgba(255,255,255,0.5)", 1);
        if (holding || phase !== "idle") {
          const angle = holding ? -Math.PI / 2 : -Math.PI / 2 + bridgeFallProgress * Math.PI / 2;
          const visibleBridgeLength = holding ? holdTime * width * 0.62 : bridgeLength;
          const gradient = ctx.createLinearGradient(0, -6, Math.max(visibleBridgeLength, 1), 6);
          gradient.addColorStop(0, "#fff1a8");
          gradient.addColorStop(0.5, "#ffd75e");
          gradient.addColorStop(1, "#dc8845");
          ctx.save();
          ctx.translate(startX + platformWidth, y);
          ctx.rotate(angle);
          drawRect(ctx, 0, -6, visibleBridgeLength, 12, gradient, "#fff4c4", 1);
          for (let plank = 12; plank < visibleBridgeLength; plank += 18) {
            drawLine(ctx, plank, -5, plank, 5, "rgba(118,77,42,0.55)", 1.5);
          }
          ctx.restore();
        }
        const crossing = phase === "crossing" || phase === "falling";
        const characterX = crossing ? playerX : startX + platformWidth * 0.62;
        const characterY = crossing ? playerY : y;
        const stride = phase === "crossing" ? Math.sin(elapsed / 42) * 5 : 0;
        ctx.save();
        if (phase === "falling") {
          ctx.translate(characterX, characterY - 16);
          ctx.rotate(Math.min(Math.PI / 2, playerProgress + (characterY - y) / 80));
          drawCircle(ctx, 0, -17, 7, "#ffd6ad", "#774e53", 1);
          drawLine(ctx, 0, -10, 0, 7, "#596cd1", 5);
          drawLine(ctx, 0, -2, -8, 4, "#ffd6ad", 3);
          drawLine(ctx, 0, 7, -7, 15, "#343c70", 3);
          drawLine(ctx, 0, 7, 8, 15, "#343c70", 3);
        } else {
          drawCircle(ctx, characterX, characterY - 17, 7, "#ffd6ad", "#774e53", 1);
          drawLine(ctx, characterX, characterY - 10, characterX, characterY + 5, "#596cd1", 5);
          drawLine(ctx, characterX, characterY - 4, characterX - 7, characterY + 1 + stride, "#ffd6ad", 3);
          drawLine(ctx, characterX, characterY - 4, characterX + 7, characterY + 1 - stride, "#ffd6ad", 3);
          drawLine(ctx, characterX, characterY + 5, characterX - 6, characterY + 14 + stride, "#343c70", 3);
          drawLine(ctx, characterX, characterY + 5, characterX + 6, characterY + 14 - stride, "#343c70", 3);
        }
        ctx.restore();
      };
    } else if (id === "mini-putt") {
      let ball = { x: width * 0.2, y: height * 0.74 };
      let hole = { x: width * 0.78, y: height * 0.31 };
      let downPoint = null;
      let aimPoint = null;
      let strokes = 0;
      let movingShot = null;
      function moveHoleToDifferentDirection(previousDirection) {
        const candidates = [];
        let fallback = null;
        let greatestDirectionChange = -1;
        for (let row = 0; row < 5; row++) for (let column = 0; column < 5; column++) {
          const candidate = {
            x: width * (0.12 + column * 0.19),
            y: height * (0.18 + row * 0.16)
          };
          const actualAngle = Math.atan2(candidate.y - ball.y, candidate.x - ball.x);
          if (Math.hypot(candidate.x - ball.x, candidate.y - ball.y) <= 100) continue;
          const directionChange = angleDifference(actualAngle, previousDirection);
          if (directionChange > greatestDirectionChange) {
            fallback = candidate;
            greatestDirectionChange = directionChange;
          }
          if (directionChange > 0.65) candidates.push(candidate);
        }
        hole = candidates.length ? candidates[randomInt(candidates.length)] : fallback;
      }
      model.update = (delta) => {
        if (!movingShot) return;
        movingShot.progress = Math.min(1, movingShot.progress + delta / movingShot.duration);
        const eased = 1 - Math.pow(1 - movingShot.progress, 3);
        ball.x = movingShot.from.x + (movingShot.to.x - movingShot.from.x) * eased;
        ball.y = movingShot.from.y + (movingShot.to.y - movingShot.from.y) * eased;
        if (movingShot.progress < 1) return;
        movingShot = null;
        if (Math.hypot(ball.x - hole.x, ball.y - hole.y) < 38) {
          const previousDirection = Math.atan2(hole.y - ball.y, hole.x - ball.x);
          ball = { ...hole };
          model.score += 1;
          moveHoleToDifferentDirection(previousDirection);
        }
      };
      model.pointerDown = (point) => {
        if (movingShot) return;
        downPoint = point;
        aimPoint = point;
      };
      model.pointerMove = (point) => { if (downPoint) aimPoint = point; };
      model.pointerUp = (point) => {
        if (!downPoint || movingShot) return;
        const dx = (downPoint.x - point.x) * 1.35;
        const dy = (downPoint.y - point.y) * 1.35;
        downPoint = null;
        aimPoint = null;
        strokes += 1;
        const destination = { x: clamp(ball.x + dx, 15, width - 15), y: clamp(ball.y + dy, 15, height - 15) };
        movingShot = {
          from: { ...ball },
          to: destination,
          progress: 0,
          duration: clamp(Math.hypot(dx, dy) / 420, 0.28, 1.1)
        };
      };
      model.draw = (ctx, _, __, elapsed) => {
        drawCircle(ctx, hole.x, hole.y, 23 + Math.sin(elapsed / 140) * 1.5, "#101018", "#8bff89", 4);
        drawLine(ctx, hole.x, hole.y - 22, hole.x, hole.y - 70, "#fff", 2);
        drawRect(ctx, hole.x, hole.y - 70, 22, 14, "#ff62cb");
        drawCircle(ctx, ball.x, ball.y + 8, 15, "rgba(0,0,0,0.28)");
        drawCircle(ctx, ball.x, ball.y, 12, "#fff", "rgba(214,240,255,0.9)", 2);
        drawCircle(ctx, ball.x - 3, ball.y - 4, 3, "rgba(255,255,255,0.9)");
        if (downPoint && aimPoint && !movingShot) {
          drawDottedLine(ctx, ball.x, ball.y, ball.x + (downPoint.x - aimPoint.x), ball.y + (downPoint.y - aimPoint.y), "#ffd75e", 3);
          for (let i = 1; i < 6; i++) {
            const trailX = ball.x + (downPoint.x - aimPoint.x) * i * 0.2;
            const trailY = ball.y + (downPoint.y - aimPoint.y) * i * 0.2;
            drawCircle(ctx, trailX, trailY, 2.2, "#fff7cd");
          }
          drawText(ctx, `SHOT ${strokes + 1}`, cx, height * 0.19, 14, "#fff");
        }
      };
    } else if (id === "risky-inflate") {
      let inflation = 0.12;
      let holding = false;
      let poppedFor = 0;
      const cageX = cx - 52;
      const cageY = height * 0.19;
      const cageHeight = height * 0.62;
      function scatterSpikes() {
        return Array.from({ length: 10 }, () => ({
          x: randomBetween(cageX + 8, cageX + 96),
          y: randomBetween(cageY + 10, cageY + cageHeight - 14),
          angle: randomBetween(0, TAU)
        }));
      }
      let spikes = scatterSpikes();
      let limit = randomBetween(0.66, 0.9);
      model.update = (delta) => {
        if (holding) inflation += delta * 0.47;
        poppedFor = Math.max(0, poppedFor - delta);
      };
      model.pointerDown = () => { holding = true; };
      model.pointerUp = () => {
        if (!holding) return;
        holding = false;
        if (inflation >= limit) poppedFor = 0.32;
        else model.score += Math.floor(inflation * 10);
        inflation = 0.12;
        limit = randomBetween(0.66, 0.9);
        spikes = scatterSpikes();
      };
      model.draw = (ctx, _, __, elapsed) => {
        drawRect(ctx, cageX, cageY, 104, cageHeight, "rgba(25,28,47,0.42)", "rgba(208,220,255,0.7)", 2);
        spikes.forEach((spike) => {
          ctx.save();
          ctx.translate(spike.x, spike.y);
          ctx.rotate(spike.angle);
          ctx.beginPath();
          ctx.moveTo(-7, 5);
          ctx.lineTo(0, -8);
          ctx.lineTo(7, 5);
          ctx.closePath();
          ctx.fillStyle = "#ff6961";
          ctx.fill();
          drawLine(ctx, 0, 5, 0, 10, "rgba(255,111,113,0.65)", 2);
          ctx.restore();
        });
        for (let x = cageX + 16; x < cageX + 104; x += 22) {
          drawLine(ctx, x, cageY + 25, x, cageY + cageHeight, "rgba(198,213,255,0.21)", 1);
        }
        const balloonRadius = 24 + inflation * 75;
        if (poppedFor > 0) {
          for (let i = 0; i < 12; i++) {
            const angle = i * TAU / 12 + elapsed / 90;
            drawLine(ctx, cx + Math.cos(angle) * 10, height * 0.65 + Math.sin(angle) * 10,
              cx + Math.cos(angle) * (30 + poppedFor * 45), height * 0.65 + Math.sin(angle) * (30 + poppedFor * 45),
              "#ffb5d8", 2);
          }
        } else {
          drawLine(ctx, cx, height * 0.65 + balloonRadius * 0.86, cx, height * 0.85, "rgba(255,214,234,0.85)", 1.5);
          drawGlossyCircle(ctx, cx, height * 0.65, balloonRadius, "#ff62cb", "#ffd9ee");
        }
        drawRect(ctx, cx - 54, height * 0.85, 108, 8, "#4a4a60");
        drawRect(ctx, cx - 54, height * 0.85, 108 * Math.min(1, inflation), 8, "#b6a2ff");
        drawText(ctx, holding ? "HOLD" : "RELEASE", cx, height * 0.91, 11, "#fff");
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
      model.draw = (ctx, _, __, elapsed) => {
        drawLine(ctx, playerX - 18, y + Math.sin(elapsed / 90) * 4, playerX - 64, y + Math.sin(elapsed / 90 + 1) * 13, "rgba(85,231,255,0.25)", 10);
        drawLine(ctx, playerX - 14, y, playerX - 48, y + Math.sin(elapsed / 90 + 1) * 8, "#55e7ff", 3);
        drawCircle(ctx, ringX, ringY, 31 + Math.sin(elapsed / 120) * 3, "transparent", "#ffd75e", 5);
        drawCircle(ctx, ringX, ringY, 18, "rgba(255,215,94,0.18)");
        drawCircle(ctx, playerX, y, 16, "#55e7ff", "#d5ffff", 2);
        drawCircle(ctx, playerX - 4, y - 5, 5, "rgba(255,255,255,0.8)");
      };
    } else if (id === "neon-slicer") {
      let shapes = [];
      let spawn = 0;
      let previous = null;
      let trail = [];
      model.update = (delta) => {
        spawn -= delta;
        if (spawn <= 0) {
          shapes.push({ x: randomBetween(28, width - 28), y: height + 24, r: randomBetween(14, 24), vy: randomBetween(220, 330), bomb: Math.random() < 0.2 });
          spawn = 0.62;
        }
        shapes.forEach((shape) => { shape.y -= shape.vy * delta; });
        shapes = shapes.filter((shape) => shape.y > -35);
      };
      model.pointerDown = (point) => { previous = point; trail = [point]; };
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
        trail.push(point);
        if (trail.length > 10) trail.shift();
      };
      model.pointerUp = () => { previous = null; trail = []; };
      model.draw = (ctx, _, __, elapsed) => {
        shapes.forEach((shape) => drawSliceShape(ctx, shape.x, shape.y, shape.r, shape.bomb, elapsed));
        for (let i = 1; i < trail.length; i++) {
          ctx.globalAlpha = i / trail.length;
          drawLine(ctx, trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y, "#e5ffff", Math.max(1, i / 2));
        }
        ctx.globalAlpha = 1;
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
      model.update = (delta, _, now) => {
        for (let i = lines.length - 1; i >= 0; i--) {
          if (lines[i].expiresAt <= now) lines.splice(i, 1);
        }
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
      model.pointerDown = (point, _, now) => {
        drawing = { a: point, b: point, expiresAt: now + 5000 };
        lines.push(drawing);
      };
      model.pointerMove = (point) => { if (drawing) drawing.b = point; };
      model.pointerUp = () => { drawing = null; };
      model.draw = (ctx, _, __, elapsed, now) => {
        lines.forEach((line) => {
          ctx.globalAlpha = clamp((line.expiresAt - now) / 1000, 0, 1);
          drawLine(ctx, line.a.x, line.a.y, line.b.x, line.b.y, "#d4c8ff", 7);
          drawLine(ctx, line.a.x, line.a.y - 2, line.b.x, line.b.y - 2, "rgba(255,255,255,0.65)", 1.5);
        });
        ctx.globalAlpha = 1;
        buckets.forEach((bucket) => {
          drawRect(ctx, bucket.x, bucket.y, bucket.width, height * 0.12, "rgba(30,26,38,0.58)", bucket.color, 3);
          drawLine(ctx, bucket.x + 5, bucket.y + 8, bucket.x + bucket.width - 5, bucket.y + 8, bucket.color, 3);
          for (let i = 0; i < 3; i++) {
            drawCircle(ctx, bucket.x + 8 + ((elapsed / 30 + i * 23) % Math.max(1, bucket.width - 16)), bucket.y - 5, 2, bucket.color);
          }
        });
        particles.forEach((particle) => {
          drawCircle(ctx, particle.x, particle.y, 7, `${sandColors[particle.colorIndex]}66`);
          drawGlossyCircle(ctx, particle.x, particle.y, 4.5, sandColors[particle.colorIndex], "#fff8de");
        });
      };
    } else if (id === "ice-slide") {
      const size = 5;
      const baseMaps = [[2, 20, 23], [3, 4, 12, 17, 20, 24], [3, 7, 10, 14, 15, 23], [5, 14, 21, 24]];
      let walls = new Set();
      let visited = new Set();
      let position = { x: 0, y: 0 };
      let swipeStart = null;
      let lastMap = -1;
      function transformCell(index, transform) {
        let x = index % size;
        let y = Math.floor(index / size);
        if (transform >= 4) x = size - 1 - x;
        for (let turn = 0; turn < transform % 4; turn++) [x, y] = [size - 1 - y, x];
        return y * size + x;
      }
      function generateMap() {
        const mapCount = baseMaps.length * 8;
        let map = randomInt(mapCount);
        if (map === lastMap) map = (map + 1) % mapCount;
        lastMap = map;
        const layout = baseMaps[Math.floor(map / 8)];
        const transform = map % 8;
        walls = new Set(layout.map((cell) => transformCell(cell, transform)));
        const start = transformCell(0, transform);
        position = { x: start % size, y: Math.floor(start / size) };
        visited = new Set([start]);
        model.timerStartedAt = performance.now();
      }
      generateMap();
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
        if (visited.size >= size * size - walls.size) {
          model.score += 1;
          generateMap();
        }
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
      model.draw = (ctx, _, __, elapsed) => {
        const cell = Math.min(width / 5.7, height / 5.7);
        const originX = (width - cell * size) / 2;
        const originY = (height - cell * size) / 2;
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
          const index = y * size + x;
          const px = originX + x * cell;
          const py = originY + y * cell;
          const fill = walls.has(index) ? "#45455d" : visited.has(index) ? "#8bff89" : "#222238";
          drawRect(ctx, px + 3, py + 3, cell - 6, cell - 6, fill, walls.has(index) ? "#717188" : "rgba(255,255,255,0.16)", 1);
          if (visited.has(index) && !walls.has(index)) {
            ctx.globalAlpha = 0.3 + (Math.sin(elapsed / 180 + index) + 1) * 0.1;
            drawCircle(ctx, px + cell / 2, py + cell / 2, cell * 0.16, "#fff");
            ctx.globalAlpha = 1;
          }
          if (position.x === x && position.y === y) drawGlossyCircle(ctx, px + cell / 2, py + cell / 2, cell * 0.25, "#55e7ff", "#e7ffff");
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
      model.draw = (ctx, _, __, elapsed) => {
        const cell = Math.min(width / 4.7, height / 4.7);
        const gap = 7;
        const side = cell * 4 + gap * 3;
        const x0 = (width - side) / 2;
        const y0 = (height - side) / 2;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          const value = board[y][x];
          const xPos = x0 + x * (cell + gap);
          const yPos = y0 + y * (cell + gap);
          const tileColor = value ? `hsl(${Math.min(280, 35 + Math.log2(value) * 26)} 75% 58%)` : "#242438";
          drawRect(ctx, xPos, yPos, cell, cell, tileColor, value ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.09)", 1);
          if (value) drawLine(ctx, xPos + 8, yPos + 5, xPos + cell - 8, yPos + 5, "rgba(255,255,255,0.28)", 2);
          if (value && value >= 32) {
            ctx.globalAlpha = 0.16 + (Math.sin(elapsed / 150) + 1) * 0.12;
            drawCircle(ctx, xPos + cell * 0.8, yPos + cell * 0.2, 5, "#fff");
            ctx.globalAlpha = 1;
          }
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
      model.draw = (ctx, _, __, elapsed) => {
        bullets.forEach((bullet) => {
          drawLine(ctx, bullet.x, bullet.y - bullet.r * 1.5, bullet.x, bullet.y + bullet.r * 0.5, "rgba(255,83,100,0.42)", bullet.r * 0.7);
          drawGlossyCircle(ctx, bullet.x, bullet.y, bullet.r, "#ff5364", "#ffd1c9");
        });
        drawShip(ctx, ship.x, ship.y, elapsed);
      };
    } else if (id === "odd-shade") {
      let odd = randomInt(16);
      let hue = randomInt(360);
      function resetQuestion() { odd = randomInt(16); hue = randomInt(360); }
      model.pointerDown = (point) => {
        const cell = Math.min(width / 4.8, height / 4.8);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        const x = Math.floor((point.x - x0) / cell);
        const y = Math.floor((point.y - y0) / cell);
        if (x < 0 || x > 3 || y < 0 || y > 3) return;
        if (y * 4 + x !== odd) return "Wrong tile.";
        model.score += 1;
        resetQuestion();
      };
      model.draw = (ctx) => {
        const cell = Math.min(width / 4.8, height / 4.8);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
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
      model.draw = (ctx, _, __, elapsed) => {
        const cell = Math.min(width / 4.8, height / 4.8);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        for (let i = 0; i < 16; i++) {
          const active = showing ? lit.includes(i) : selected.has(i);
          const blink = showing ? 0.8 + 0.2 * Math.sin(elapsed / 70) : 1;
          ctx.globalAlpha = active ? blink : 1;
          drawRect(ctx, x0 + (i % 4) * cell + 4, y0 + Math.floor(i / 4) * cell + 4, cell - 8, cell - 8, active ? "#b6a2ff" : "#26263b");
        }
        ctx.globalAlpha = 1;
      };
    } else if (id === "speedrun-16") {
      const numbers = Array.from({ length: 16 }, (_, i) => i + 1);
      function shuffleNumbers() {
        for (let i = numbers.length - 1; i > 0; i--) {
          const j = randomInt(i + 1);
          [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
      }
      shuffleNumbers();
      let next = 1;
      model.score = 0;
      model.pointerDown = (point, _, now) => {
        const cell = Math.min(width / 4.6, height / 4.6);
        const x = Math.floor((point.x - (width - cell * 4) / 2) / cell);
        const y = Math.floor((point.y - (height - cell * 4) / 2) / cell);
        if (x < 0 || x > 3 || y < 0 || y > 3) return;
        const value = numbers[y * 4 + x];
        if (value !== next) return "Wrong number.";
        model.score += 1;
        next += 1;
        if (next === 17) next = 1;
        shuffleNumbers();
        model.timerStartedAt = now;
      };
      model.draw = (ctx, _, __, elapsed) => {
        const cell = Math.min(width / 4.6, height / 4.6);
        const x0 = (width - cell * 4) / 2;
        const y0 = (height - cell * 4) / 2;
        for (let i = 0; i < 16; i++) {
          const x = x0 + (i % 4) * cell;
          const y = y0 + Math.floor(i / 4) * cell;
          drawRect(ctx, x + 3, y + 3, cell - 6, cell - 6, "#29293f");
          drawText(ctx, String(numbers[i]), x + cell / 2, y + cell / 2 + 7, 23, "#fff");
        }
        drawText(ctx, "IN ORDER", cx, height * 0.18, 14, "#b6a2ff");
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
        const radius = Math.min(width, height) * 0.3;
        drawCircle(ctx, cx, cy, radius + 20, "#343950", "#bfc7e8", 3);
        drawCircle(ctx, cx, cy, radius + 12, "#1a1e31", "rgba(255,255,255,0.12)", 2);
        drawDialTicks(ctx, cx, cy, radius - 4, 24, elapsed / 1800);
        drawRing(ctx, cx, cy, radius, `rgba(182,162,255,${0.35 + pulse * 0.65})`, 9);
        drawDotAt(ctx, cx, cy, radius, target, "#ffd75e", 12 + pulse * 4);
        drawNeedle(ctx, cx, cy, radius * 0.86, angle, "#fff");
        drawCircle(ctx, cx, cy, 34, "#303047", "#a9b0d1", 2);
        drawCircle(ctx, cx, cy, 9, "#ffd75e");
        drawCircle(ctx, cx + Math.cos(angle) * radius * 0.69, cy + Math.sin(angle) * radius * 0.69, 6, "#fff");
      };
    }

    return model;
  }

  function drawGameBackdrop(ctx, id, width, height, elapsed) {
    const skin = GAME_SKINS[id];
    const background = ctx.createLinearGradient(0, 0, width * 0.18, height);
    background.addColorStop(0, skin.top);
    background.addColorStop(1, skin.bottom);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    if (skin.scene === "sky") {
      drawSun(ctx, width * 0.78, height * 0.2, Math.min(width, height) * 0.1);
      drawCloud(ctx, (width * 0.2 + elapsed * 0.016) % (width + 120) - 60, height * 0.22, 0.78, "rgba(255,255,255,0.82)");
      drawCloud(ctx, (width * 0.8 - elapsed * 0.009 + width) % (width + 150) - 70, height * 0.4, 0.55, "rgba(255,255,255,0.56)");
      drawHills(ctx, width, height, height * 0.75, "#80cf8b", elapsed * 0.012, 0.035);
      drawHills(ctx, width, height, height * 0.84, "#45a96e", elapsed * 0.02, 0.025);
      drawRect(ctx, 0, height * 0.9, width, height * 0.1, "#347e4b");
      drawRect(ctx, 0, height * 0.9, width, 7, "#b2e46d");
      for (let i = 0; i < 13; i++) {
        const x = (i * 43 + elapsed * 0.035) % width;
        drawLine(ctx, x, height * 0.935, x - 5, height * 0.92, "#c8ed78", 2);
      }
    } else if (skin.scene === "space") {
      for (let i = 0; i < 42; i++) {
        const x = (i * 67.7 + 13) % width;
        const y = (i * 97.3 + 19) % height;
        const pulse = 0.45 + 0.55 * Math.sin(elapsed / 470 + i * 1.7);
        ctx.globalAlpha = 0.22 + pulse * 0.65;
        drawCircle(ctx, x, y, i % 7 === 0 ? 2.2 : 1.2, i % 4 === 0 ? "#b6a2ff" : "#fff");
      }
      ctx.globalAlpha = 0.17;
      drawCircle(ctx, width * 0.82, height * 0.22, Math.min(width, height) * 0.12, "#8b69c8");
      ctx.globalAlpha = 1;
    } else if (skin.scene === "ocean") {
      drawSun(ctx, width * 0.76, height * 0.19, Math.min(width, height) * 0.085);
      drawHills(ctx, width, height, height * 0.52, "rgba(50,193,201,0.18)", elapsed * 0.008, 0.022);
      for (let layer = 0; layer < 4; layer++) {
        const baseY = height * (0.69 + layer * 0.075);
        const amplitude = 10 + layer * 4;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + 8; x += 8) {
          const y = baseY + Math.sin(x / (31 + layer * 6) + elapsed / (430 + layer * 80)) * amplitude;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = ["#187c9b", "#126d92", "#105c81", "#0b476b"][layer];
        ctx.fill();
        ctx.globalAlpha = 0.32;
        for (let x = 0; x < width; x += 72) {
          const y = baseY + Math.sin(x / 37 + elapsed / 420) * amplitude;
          drawLine(ctx, x, y, x + 24, y - 2, "#c5ffff", 1.5);
        }
        ctx.globalAlpha = 1;
      }
    } else if (skin.scene === "canyon" || skin.scene === "desert") {
      drawSun(ctx, width * 0.75, height * 0.18, Math.min(width, height) * 0.09);
      drawMountain(ctx, width * 0.28, height * 0.7, width * 0.47, height * 0.43, "#954c68");
      drawMountain(ctx, width * 0.74, height * 0.71, width * 0.6, height * 0.52, "#743d62");
      drawHills(ctx, width, height, height * 0.81, "#b9615d", elapsed * 0.007, 0.025);
      drawHills(ctx, width, height, height * 0.89, skin.scene === "desert" ? "#dc9a52" : "#8a4c55", elapsed * 0.012, 0.018);
      for (let i = 0; i < 12; i++) {
        const x = (i * 59 + elapsed * 0.015) % width;
        drawCircle(ctx, x, height * (0.69 + (i % 3) * 0.08), 1.6, "rgba(255,226,177,0.6)");
      }
    } else if (skin.scene === "turf") {
      drawSun(ctx, width * 0.8, height * 0.16, Math.min(width, height) * 0.07);
      drawHills(ctx, width, height, height * 0.52, "#4c9e69", elapsed * 0.008, 0.022);
      for (let row = 0; row < 7; row++) {
        const y = height * 0.54 + row * height * 0.07;
        ctx.globalAlpha = row % 2 ? 0.11 : 0.19;
        drawRect(ctx, 0, y, width, height * 0.07, "#b7ed8a");
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 15; i++) {
        const x = (i * 37 + 8) % width;
        drawLine(ctx, x, height * 0.56, x - 3, height * 0.54, "#a9e77d", 1.5);
      }
    } else if (skin.scene === "vault") {
      const glow = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) * 0.65);
      glow.addColorStop(0, "rgba(182,162,255,0.16)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      for (let ring = 0; ring < 5; ring++) {
        ctx.globalAlpha = 0.045 + ring * 0.012;
        drawRing(ctx, width / 2, height / 2, 48 + ring * 43, "#dce3ff", 1);
      }
      ctx.globalAlpha = 0.48;
      for (const [x, y] of [[18, 18], [width - 18, 18], [18, height - 18], [width - 18, height - 18]]) {
        drawCircle(ctx, x, y, 4, "#d9d9e8", "#fff", 1);
      }
      ctx.globalAlpha = 1;
      for (let y = 0; y < height; y += 26) drawLine(ctx, 0, y, width, y, "rgba(255,255,255,0.025)", 1);
    } else if (skin.scene === "neon") {
      const horizon = height * 0.44;
      for (let i = 0; i < 12; i++) {
        const x = (i / 11) * width;
        drawLine(ctx, width / 2 + (x - width / 2) * 0.08, horizon, x, height, "rgba(85,231,255,0.22)", 1);
      }
      for (let i = 0; i < 11; i++) {
        const progress = ((i / 11 + (elapsed * 0.00012) % 1) % 1);
        const y = horizon + progress * progress * (height - horizon);
        drawLine(ctx, 0, y, width, y, "rgba(255,98,203,0.23)", 1);
      }
      ctx.globalAlpha = 0.16;
      for (let i = 0; i < 5; i++) {
        const x = (i * width / 4 + elapsed * 0.045) % width;
        drawCircle(ctx, x, horizon - 18 - (i % 2) * 22, 16, "#ff62cb");
      }
      ctx.globalAlpha = 1;
    } else if (skin.scene === "ice") {
      for (let i = 0; i < 32; i++) {
        const x = (i * 61.3 + Math.sin(elapsed / 900 + i) * 15) % width;
        const y = (i * 83.1 + elapsed * (0.012 + (i % 3) * 0.006)) % height;
        ctx.globalAlpha = 0.28 + (i % 4) * 0.12;
        drawSnowflake(ctx, x, y, i % 5 === 0 ? 5 : 3, elapsed / 800 + i);
      }
      ctx.globalAlpha = 1;
      drawHills(ctx, width, height, height * 0.88, "rgba(222,255,255,0.19)", elapsed * 0.006, 0.02);
    } else if (skin.scene === "city") {
      drawSun(ctx, width * 0.76, height * 0.2, Math.min(width, height) * 0.09);
      for (let i = 0; i < 10; i++) {
        const buildingWidth = width / 9;
        const x = i * buildingWidth - 8;
        const buildingHeight = height * (0.19 + ((i * 17) % 5) * 0.045);
        const y = height * 0.9 - buildingHeight;
        drawRect(ctx, x, y, buildingWidth + 3, buildingHeight, i % 2 ? "#243b69" : "#304b78");
        for (let wy = y + 12; wy < height * 0.88; wy += 21) {
          for (let wx = x + 8; wx < x + buildingWidth - 4; wx += 17) {
            ctx.globalAlpha = 0.28 + 0.35 * Math.sin(elapsed / 700 + wx + wy);
            drawRect(ctx, wx, wy, 4, 7, "#ffe8a0");
          }
        }
      }
      ctx.globalAlpha = 1;
      drawRect(ctx, 0, height * 0.9, width, height * 0.1, "#20243d");
    } else if (skin.scene === "pixel") {
      for (let y = 0; y < height; y += 24) for (let x = 0; x < width; x += 24) {
        const pulse = (Math.sin(x * 0.13 + y * 0.11 + elapsed / 500) + 1) * 0.5;
        ctx.globalAlpha = 0.035 + pulse * 0.055;
        drawRect(ctx, x + 1, y + 1, 21, 21, (x + y) % 3 ? "#ffd75e" : "#ff62cb");
      }
      ctx.globalAlpha = 1;
    } else if (skin.scene === "blueprint") {
      for (let x = 0; x < width; x += 24) drawLine(ctx, x, 0, x, height, "rgba(142,213,255,0.1)", 1);
      for (let y = 0; y < height; y += 24) drawLine(ctx, 0, y, width, y, "rgba(142,213,255,0.1)", 1);
      for (let i = 0; i < 6; i++) {
        const x = (i * 73 + elapsed * 0.02) % width;
        drawCircle(ctx, x, (i * 107) % height, 2, "#a5eaff");
      }
    } else {
      for (let i = 0; i < 22; i++) {
        const x = (i * 59 + elapsed * (i % 2 ? 0.012 : -0.009)) % width;
        const y = (i * 97) % height;
        ctx.globalAlpha = 0.07 + (i % 4) * 0.025;
        drawCircle(ctx, x, y, 14 + (i % 3) * 8, skin.accent);
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawSun(ctx, x, y, radius) {
    const glow = ctx.createRadialGradient(x, y, radius * 0.12, x, y, radius * 1.8);
    glow.addColorStop(0, "rgba(255,244,183,0.95)");
    glow.addColorStop(0.35, "rgba(255,218,139,0.68)");
    glow.addColorStop(1, "rgba(255,190,108,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.8, 0, TAU);
    ctx.fill();
    drawCircle(ctx, x, y, radius * 0.55, "#ffe89b");
  }

  function drawCloud(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 8, 34, 13, 0, 0, TAU);
    ctx.ellipse(-16, 1, 17, 15, 0, 0, TAU);
    ctx.ellipse(2, -6, 21, 20, 0, 0, TAU);
    ctx.ellipse(22, 2, 16, 14, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawHills(ctx, width, height, baseY, color, phase, amplitude) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 8; x += 8) {
      const y = baseY + Math.sin(x / width * TAU * 1.2 + phase) * height * amplitude;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawMountain(ctx, centerX, baseY, mountainWidth, mountainHeight, color) {
    ctx.beginPath();
    ctx.moveTo(centerX - mountainWidth / 2, baseY);
    ctx.lineTo(centerX, baseY - mountainHeight);
    ctx.lineTo(centerX + mountainWidth / 2, baseY);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.globalAlpha = 0.26;
    ctx.beginPath();
    ctx.moveTo(centerX, baseY - mountainHeight);
    ctx.lineTo(centerX + mountainWidth * 0.17, baseY - mountainHeight * 0.52);
    ctx.lineTo(centerX + mountainWidth * 0.02, baseY - mountainHeight * 0.62);
    ctx.lineTo(centerX - mountainWidth * 0.05, baseY - mountainHeight * 0.84);
    ctx.closePath();
    ctx.fillStyle = "#fff1d2";
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawSnowflake(ctx, x, y, radius, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    for (let i = 0; i < 3; i++) {
      ctx.rotate(Math.PI / 3);
      drawLine(ctx, -radius, 0, radius, 0, "rgba(236,255,255,0.8)", 1.2);
    }
    ctx.restore();
  }

  function drawDialTicks(ctx, x, y, radius, count, rotation = 0) {
    for (let i = 0; i < count; i++) {
      const angle = rotation + i * TAU / count;
      const major = i % 3 === 0;
      const inner = radius - (major ? 12 : 7);
      drawLine(
        ctx,
        x + Math.cos(angle) * inner,
        y + Math.sin(angle) * inner,
        x + Math.cos(angle) * radius,
        y + Math.sin(angle) * radius,
        major ? "rgba(245,238,255,0.75)" : "rgba(215,218,244,0.38)",
        major ? 2 : 1
      );
    }
  }

  function drawColorGate(ctx, x, y, radius, rotation, activeColor, elapsed) {
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 0; i < COLORS.length; i++) {
      const start = rotation + i * TAU / COLORS.length + 0.1;
      const end = rotation + (i + 1) * TAU / COLORS.length - 0.1;
      ctx.beginPath();
      ctx.arc(x, y, radius, start, end);
      ctx.strokeStyle = i === activeColor ? COLORS[i] : `${COLORS[i]}66`;
      ctx.lineWidth = i === activeColor ? 19 : 13;
      ctx.stroke();
    }
    ctx.restore();
    drawCircle(ctx, x, y, radius * 0.54, "rgba(15,24,55,0.58)", "rgba(255,255,255,0.14)", 2);
    const glow = 0.2 + (Math.sin(elapsed / 130) + 1) * 0.12;
    drawCircle(ctx, x, y, radius * 0.25, `rgba(255,255,255,${glow})`);
  }

  function drawSliceShape(ctx, x, y, radius, bomb, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(elapsed / (bomb ? 210 : 330));
    if (bomb) {
      const gradient = ctx.createRadialGradient(-radius * 0.28, -radius * 0.34, 2, 0, 0, radius * 1.3);
      gradient.addColorStop(0, "#ffb5a3");
      gradient.addColorStop(0.35, "#ff5364");
      gradient.addColorStop(1, "#921e55");
      drawCircle(ctx, 0, 0, radius, gradient, "#ffb0ac", 2);
      for (let i = 0; i < 8; i++) {
        const angle = i * TAU / 8;
        drawLine(ctx, Math.cos(angle) * radius * 0.62, Math.sin(angle) * radius * 0.62,
          Math.cos(angle) * radius * 0.9, Math.sin(angle) * radius * 0.9, "#ffe4da", 2);
      }
      drawText(ctx, "!", 0, 1, radius * 1.15, "#fff");
    } else {
      const gradient = ctx.createRadialGradient(-radius * 0.3, -radius * 0.35, 1, 0, 0, radius * 1.4);
      gradient.addColorStop(0, "#e4ffff");
      gradient.addColorStop(0.28, "#55e7ff");
      gradient.addColorStop(1, "#4372ec");
      drawCircle(ctx, 0, 0, radius, gradient, "rgba(255,255,255,0.85)", 2);
      drawCircle(ctx, -radius * 0.32, -radius * 0.35, radius * 0.16, "rgba(255,255,255,0.82)");
      drawCircle(ctx, radius * 0.24, radius * 0.2, radius * 0.12, "rgba(182,162,255,0.86)");
    }
    ctx.restore();
  }

  function drawGlossyCircle(ctx, x, y, radius, fill, highlight) {
    const gradient = ctx.createRadialGradient(-radius * 0.32 + x, -radius * 0.4 + y, radius * 0.08, x, y, radius * 1.25);
    gradient.addColorStop(0, highlight);
    gradient.addColorStop(0.28, fill);
    gradient.addColorStop(1, fill);
    drawCircle(ctx, x, y, radius, gradient, "rgba(255,255,255,0.45)", 1.2);
  }

  function drawFlappyPipe(ctx, x, y, width, height, capAtBottom) {
    if (height <= 0) return;
    const body = ctx.createLinearGradient(x, 0, x + width, 0);
    body.addColorStop(0, "#287c36");
    body.addColorStop(0.23, "#75d94c");
    body.addColorStop(0.55, "#4cb33c");
    body.addColorStop(1, "#1c6b36");
    ctx.fillStyle = body;
    ctx.fillRect(x + 4, y, width - 8, height);
    ctx.strokeStyle = "rgba(12,65,35,0.65)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 4, y, width - 8, height);
    ctx.fillStyle = "rgba(231,255,143,0.52)";
    ctx.fillRect(x + 9, y + 2, 4, Math.max(0, height - 4));
    ctx.fillStyle = "rgba(15,76,36,0.3)";
    ctx.fillRect(x + width - 13, y + 2, 5, Math.max(0, height - 4));
    const capY = capAtBottom ? y + height - 16 : y;
    const cap = ctx.createLinearGradient(x, 0, x + width, 0);
    cap.addColorStop(0, "#2a813d");
    cap.addColorStop(0.25, "#9ae95b");
    cap.addColorStop(0.63, "#52bb42");
    cap.addColorStop(1, "#1d6e36");
    ctx.fillStyle = cap;
    ctx.fillRect(x, capY, width, 16);
    ctx.strokeStyle = "rgba(16,70,37,0.72)";
    ctx.strokeRect(x + 1, capY, width - 2, 16);
    ctx.fillStyle = "rgba(255,255,255,0.26)";
    ctx.fillRect(x + 4, capY + 2, width - 8, 2);
  }

  function drawBird(ctx, x, y, elapsed, velocity) {
    const tilt = clamp(velocity / 600, -0.45, 0.55);
    const wing = Math.sin(elapsed / 62) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = "#c87726";
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.lineTo(-27, -7);
    ctx.lineTo(-22, 9);
    ctx.closePath();
    ctx.fill();
    const body = ctx.createRadialGradient(-4, -7, 2, 0, 0, 23);
    body.addColorStop(0, "#fff3ad");
    body.addColorStop(0.42, "#ffd75e");
    body.addColorStop(1, "#ef8f38");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 15, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(141,77,32,0.6)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#fff2bf";
    ctx.beginPath();
    ctx.ellipse(-4, 5 + wing * 0.25, 10, 6 + wing * 0.18, -0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(9, -6, 5.5, 0, TAU);
    ctx.fill();
    drawCircle(ctx, 11, -6, 2.4, "#1c2539");
    ctx.fillStyle = "#ff7351";
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(27, 3);
    ctx.lineTo(15, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPinwheel(ctx, x, y, radius, rotation, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, i * TAU / 8, (i + 1) * TAU / 8);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? "#fa53b1" : "#ffbd5b";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
    drawCircle(ctx, x, y, radius * 0.38, "#fff0cd", "#b94c83", 3);
    drawCircle(ctx, x, y, radius * 0.14, "#c63b77");
    for (let i = 0; i < 4; i++) {
      const angle = elapsed / 500 + i * Math.PI / 2;
      drawCircle(ctx, x + Math.cos(angle) * radius * 0.72, y + Math.sin(angle) * radius * 0.72, 2.5, "#fff5d9");
    }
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

  function drawShip(ctx, x, y, elapsed = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = "#55e7ff";
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(16, 13);
    ctx.lineTo(0, 7);
    ctx.lineTo(-16, 13);
    ctx.closePath();
    const body = ctx.createLinearGradient(-14, 0, 14, 0);
    body.addColorStop(0, "#2875cb");
    body.addColorStop(0.5, "#a9f6ff");
    body.addColorStop(1, "#3876e8");
    ctx.fillStyle = body;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawCircle(ctx, 0, 0, 4, "#fff");
    ctx.globalAlpha = 0.6 + Math.sin(elapsed / 55) * 0.25;
    drawLine(ctx, -6, 12, 0, 22 + Math.sin(elapsed / 40) * 6, "#55e7ff", 3);
    drawLine(ctx, 6, 12, 0, 22 + Math.sin(elapsed / 40 + 1) * 6, "#ff62cb", 3);
    ctx.globalAlpha = 1;
    ctx.restore();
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
