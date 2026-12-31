
(() => {
    "use strict";

    const byId = id => document.getElementById(id);

    // =====================================================
    // CANVAS AND GLOBAL VARIABLES
    // =====================================================

    const canvas = byId("celebrationCanvas");
    const ctx = canvas ? canvas.getContext("2d") : null;

    const layer = byId("greetingLayer");
    const video = byId("gestureVideo");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let particles = [];
    let animationId = 0;

    let camera = null;
    let cameraLoop = null;
    let gestureFrameInFlight = false;

    let lastGesture = "";
    let lastGestureTime = 0;

    // =====================================================
    // CANVAS RESIZE
    // =====================================================

    function resize() {

        width = window.innerWidth;
        height = window.innerHeight;

        dpr = Math.min(window.devicePixelRatio || 1, 2);

        if (!canvas || !ctx) return;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    resize();

    // =====================================================
    // NOTIFICATION SYSTEM
    // =====================================================

    function notify(message) {

        const toast = byId("toast");

        if (!toast) {
            console.log(message);
            return;
        }

        toast.textContent = message;
        toast.classList.add("visible");

        clearTimeout(toast.timer);

        toast.timer = setTimeout(() => {
            toast.classList.remove("visible");
        }, 3000);
    }

    // =====================================================
    // PARTICLE ENGINE
    // =====================================================

    function particle(
        x, y, vx, vy, color,
        size, life, gravity = 0.045,
        shape = "rect"
    ) {

        particles.push({
            x, y, vx, vy,
            color,
            size,
            life,
            max: life,
            gravity,
            shape,
            rotation: Math.random() * 6,
            spin: (Math.random() - 0.5) * 0.18
        });
    }

    function renderParticles() {

        if (!ctx) return;

        ctx.clearRect(0, 0, width, height);

        particles = particles.filter(p => p.life > 0);

        for (const p of particles) {

            p.x += p.vx;
            p.y += p.vy;

            p.vy += p.gravity;
            p.vx *= 0.992;

            p.life--;
            p.rotation += p.spin;

            ctx.globalAlpha = Math.max(0, p.life / p.max);
            ctx.fillStyle = p.color;

            ctx.save();

            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);

            if (p.shape === "circle") {

                ctx.beginPath();
                ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                ctx.fill();

            } else {

                ctx.fillRect(
                    -p.size / 2,
                    -p.size / 2,
                    p.size,
                    p.size * 1.8
                );
            }

            ctx.restore();
        }

        ctx.globalAlpha = 1;

        if (particles.length) {

            animationId = requestAnimationFrame(renderParticles);

        } else {

            animationId = 0;
            ctx.clearRect(0, 0, width, height);
        }
    }

    function burst(
        x, y, count = 80,
        palette = [
            "#f7d68b",
            "#8deaff",
            "#a99bff",
            "#ff91ad",
            "#ffffff"
        ]
    ) {

        for (let i = 0; i < count; i++) {

            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 5.4;

            particle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                palette[Math.floor(Math.random() * palette.length)],
                1.5 + Math.random() * 3.5,
                55 + Math.random() * 45,
                0.045,
                Math.random() > 0.5 ? "rect" : "circle"
            );
        }

        if (!animationId) renderParticles();
    }

    // =====================================================
    // FIREWORKS
    // =====================================================

    function fireworks() {

        const palette = [
            "#f7d68b",
            "#8deaff",
            "#ffffff",
            "#a99bff",
            "#ff91ad"
        ];

        for (let i = 0; i < 10; i++) {

            setTimeout(() => {

                burst(
                    width * (0.08 + Math.random() * 0.84),
                    height * (0.1 + Math.random() * 0.46),
                    90,
                    palette
                );

            }, i * 180);
        }

        notify("A sky full of possibilities. Happy 2027! 🎆");
    }

    // =====================================================
    // FULL-SCREEN LAUNCH CELEBRATION
    // =====================================================

    const celebrationLayer = byId("celebrationExperience");
    const celebrationStage = byId("celebrationStage");
    const celebrationSky = byId("celebrationSky");
    const celebrationContext = celebrationSky?.getContext("2d") ?? null;
    const celebrationCount = byId("celebrationCount");
    const celebrationMessage = byId("celebrationMessage");
    const celebrationHint = byId("celebrationHint");
    const replayCelebration = byId("replayCelebration");

    let celebrationWidth = 0;
    let celebrationHeight = 0;
    let celebrationDpr = 1;
    let celebrationParticles = [];
    let celebrationRockets = [];
    let celebrationCity = [];
    let celebrationFrameId = 0;
    let celebrationCountdownTimer = null;
    let celebrationTimeouts = [];
    let celebrationCountdownRunning = false;
    let celebrationStarted = false;
    let celebrationOpener = null;

    const celebrationColors = [
        "#ffd36e",
        "#fff1c2",
        "#ff6d9a",
        "#5ce8ff",
        "#9c83ff",
        "#7cffb2"
    ];

    function celebrationRandom(min, max) {
        return min + Math.random() * (max - min);
    }

    function resizeCelebration() {
        if (!celebrationStage || !celebrationSky || !celebrationContext) {
            return;
        }

        const bounds = celebrationStage.getBoundingClientRect();
        celebrationWidth = Math.max(1, bounds.width);
        celebrationHeight = Math.max(1, bounds.height);
        celebrationDpr = Math.min(window.devicePixelRatio || 1, 2);

        celebrationSky.width = Math.round(celebrationWidth * celebrationDpr);
        celebrationSky.height = Math.round(celebrationHeight * celebrationDpr);
        celebrationContext.setTransform(
            celebrationDpr,
            0,
            0,
            celebrationDpr,
            0,
            0
        );

        celebrationCity = [];

        for (let x = 0; x < celebrationWidth; x += 25) {
            celebrationCity.push({
                x,
                width: celebrationRandom(12, 23),
                height: celebrationRandom(18, 65)
            });
        }
    }

    function clearCelebrationTimers() {
        if (celebrationCountdownTimer !== null) {
            clearInterval(celebrationCountdownTimer);
            celebrationCountdownTimer = null;
        }

        celebrationTimeouts.forEach(clearTimeout);
        celebrationTimeouts = [];
    }

    function scheduleCelebration(callback, delay) {
        const timer = setTimeout(() => {
            celebrationTimeouts = celebrationTimeouts.filter(
                scheduledTimer => scheduledTimer !== timer
            );

            if (celebrationLayer?.classList.contains("is-open")) {
                callback();
            }
        }, delay);

        celebrationTimeouts.push(timer);
    }

    function celebrationBurst(
        x,
        y,
        count = 100,
        power = 3.2,
        color
    ) {
        const burstColor = color ||
            celebrationColors[
                Math.floor(Math.random() * celebrationColors.length)
            ];

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = celebrationRandom(0.7, power);

            celebrationParticles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: celebrationRandom(55, 105),
                max: 105,
                size: celebrationRandom(1, 2.8),
                color: burstColor,
                drag: 0.986,
                gravity: 0.035
            });
        }
    }

    function launchCelebrationRocket(
        x = celebrationRandom(celebrationWidth * 0.15, celebrationWidth * 0.85),
        target = celebrationRandom(
            celebrationHeight * 0.18,
            celebrationHeight * 0.58
        )
    ) {
        celebrationRockets.push({
            x,
            y: celebrationHeight + 8,
            target,
            velocity: celebrationRandom(-7, -5),
            color: celebrationColors[
                Math.floor(Math.random() * celebrationColors.length)
            ]
        });
    }

    function formCelebrationText(text, y, size, color = "#ffe3a0") {
        const offscreen = document.createElement("canvas");
        const offscreenContext = offscreen.getContext("2d");

        if (!offscreenContext) return;

        offscreen.width = Math.floor(celebrationWidth);
        offscreen.height = Math.floor(celebrationHeight);
        offscreenContext.fillStyle = color;
        offscreenContext.font = `900 ${size}px Arial`;
        offscreenContext.textAlign = "center";
        offscreenContext.textBaseline = "middle";
        offscreenContext.fillText(text, celebrationWidth / 2, y);

        const pixels = offscreenContext.getImageData(
            0,
            0,
            offscreen.width,
            offscreen.height
        ).data;

        for (let py = 0; py < celebrationHeight; py += 4) {
            for (let px = 0; px < celebrationWidth; px += 4) {
                if (
                    pixels[(py * offscreen.width + px) * 4 + 3] > 120 &&
                    Math.random() > 0.2
                ) {
                    celebrationParticles.push({
                        x: celebrationRandom(
                            celebrationWidth / 2 - 8,
                            celebrationWidth / 2 + 8
                        ),
                        y: celebrationRandom(
                            celebrationHeight * 0.52,
                            celebrationHeight * 0.8
                        ),
                        targetX: px,
                        targetY: py,
                        vx: celebrationRandom(-1, 1),
                        vy: celebrationRandom(-2, 0),
                        life: 240,
                        max: 240,
                        size: celebrationRandom(1, 2),
                        color,
                        forming: true
                    });
                }
            }
        }
    }

    function animateCelebrationCount(value) {
        if (!celebrationCount) return;

        celebrationCount.textContent = String(value);
        celebrationCount.style.opacity = "1";

        if (typeof celebrationCount.animate === "function") {
            celebrationCount.animate(
                [
                    { transform: "scale(.5)", opacity: 0 },
                    { transform: "scale(1.15)", opacity: 1 },
                    { transform: "scale(1)", opacity: 1 }
                ],
                { duration: 650, easing: "ease-out" }
            );
        }
    }

    function beginCelebration() {
        if (
            celebrationCountdownRunning ||
            !celebrationLayer?.classList.contains("is-open")
        ) {
            return;
        }

        clearCelebrationTimers();
        celebrationCountdownRunning = true;
        celebrationStarted = true;
        celebrationParticles = [];
        celebrationRockets = [];

        if (celebrationMessage) celebrationMessage.style.opacity = "0";
        if (celebrationHint) celebrationHint.style.opacity = "0";

        replayCelebration.textContent = "Replay Celebration ↻";

        let count = 3;
        animateCelebrationCount(count);

        celebrationCountdownTimer = setInterval(() => {
            count--;

            if (count > 0) {
                animateCelebrationCount(count);
                launchCelebrationRocket(
                    celebrationWidth / 2,
                    celebrationHeight * 0.45
                );
                return;
            }

            clearInterval(celebrationCountdownTimer);
            celebrationCountdownTimer = null;

            if (celebrationCount) celebrationCount.style.opacity = "0";

            celebrationBurst(
                celebrationWidth / 2,
                celebrationHeight * 0.48,
                230,
                5,
                "#ffe0a0"
            );

            scheduleCelebration(() => {
                celebrationBurst(
                    celebrationWidth / 2,
                    celebrationHeight * 0.48,
                    180,
                    4,
                    "#fff4d4"
                );
            }, 350);

            scheduleCelebration(() => {
                formCelebrationText(
                    "2027",
                    celebrationHeight * 0.46,
                    Math.min(celebrationWidth * 0.2, 145)
                );

                if (celebrationMessage) {
                    celebrationMessage.style.opacity = "1";
                }

                for (let i = 0; i < 7; i++) {
                    scheduleCelebration(() => {
                        launchCelebrationRocket(
                            celebrationRandom(
                                celebrationWidth * 0.12,
                                celebrationWidth * 0.88
                            ),
                            celebrationRandom(
                                celebrationHeight * 0.12,
                                celebrationHeight * 0.48
                            )
                        );
                    }, i * 230);
                }
            }, 900);

            scheduleCelebration(() => {
                celebrationCountdownRunning = false;
            }, 1800);
        }, 1000);
    }

    function renderCelebration(time) {
        celebrationFrameId = 0;

        if (
            !celebrationContext ||
            !celebrationLayer?.classList.contains("is-open")
        ) {
            return;
        }

        const context = celebrationContext;
        context.clearRect(0, 0, celebrationWidth, celebrationHeight);

        for (let i = 0; i < 55; i++) {
            const x = (i * 137.5) % celebrationWidth;
            const y = (i * 79.3) % (celebrationHeight * 0.72);
            context.fillStyle =
                `rgba(190,215,255,${0.15 + 0.25 * Math.sin(time * 0.001 + i)})`;
            context.fillRect(x, y, 1.2, 1.2);
        }

        if (celebrationStarted && Math.random() < 0.025) {
            launchCelebrationRocket();
        }

        for (let i = celebrationRockets.length - 1; i >= 0; i--) {
            const rocket = celebrationRockets[i];
            rocket.y += rocket.velocity;
            rocket.velocity += 0.045;

            context.fillStyle = rocket.color;
            context.beginPath();
            context.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
            context.fill();

            if (rocket.y <= rocket.target || rocket.velocity > 0) {
                celebrationBurst(rocket.x, rocket.y, 85, 3.1, rocket.color);
                celebrationRockets.splice(i, 1);
            }
        }

        for (let i = celebrationParticles.length - 1; i >= 0; i--) {
            const particle = celebrationParticles[i];

            if (particle.forming) {
                particle.x += (particle.targetX - particle.x) * 0.045;
                particle.y += (particle.targetY - particle.y) * 0.045;
                particle.life -= 0.25;
            } else {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vx *= particle.drag;
                particle.vy =
                    particle.vy * particle.drag + particle.gravity;
                particle.life--;
            }

            context.globalAlpha = Math.max(
                0,
                Math.min(1, particle.life / Math.min(particle.max, 75))
            );
            context.fillStyle = particle.color;
            context.shadowBlur = 8;
            context.shadowColor = particle.color;
            context.beginPath();
            context.arc(
                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2
            );
            context.fill();

            if (particle.life <= 0) {
                celebrationParticles.splice(i, 1);
            }
        }

        context.globalAlpha = 1;
        context.shadowBlur = 0;

        const ground = celebrationHeight * 0.84;
        const glow = context.createLinearGradient(0, ground - 35, 0, celebrationHeight);
        glow.addColorStop(0, "rgba(34,91,139,0)");
        glow.addColorStop(1, "rgba(25,75,120,.35)");
        context.fillStyle = glow;
        context.fillRect(
            0,
            ground - 35,
            celebrationWidth,
            celebrationHeight - ground + 35
        );

        context.fillStyle = "#071326";
        celebrationCity.forEach(building => {
            context.fillRect(
                building.x,
                ground - building.height,
                building.width,
                building.height
            );
        });

        context.strokeStyle = "rgba(90,174,224,.55)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(0, ground);
        context.lineTo(celebrationWidth, ground);
        context.stroke();

        celebrationFrameId = requestAnimationFrame(renderCelebration);
    }

    function openCelebration(event) {
        if (!celebrationLayer || !celebrationContext || !celebrationStage) {
            console.error("Celebration animation elements are missing.");
            notify("Celebration animation could not be started.");
            return;
        }

        celebrationOpener = event?.currentTarget instanceof HTMLElement
            ? event.currentTarget
            : null;

        celebrationLayer.classList.add("is-open");
        celebrationLayer.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

        resizeCelebration();

        if (!celebrationFrameId) {
            celebrationFrameId = requestAnimationFrame(renderCelebration);
        }

        beginCelebration();
        byId("closeCelebration")?.focus();
    }

    function closeCelebration() {
        if (!celebrationLayer) return;

        celebrationLayer.classList.remove("is-open");
        celebrationLayer.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        clearCelebrationTimers();
        cancelAnimationFrame(celebrationFrameId);

        celebrationFrameId = 0;
        celebrationCountdownRunning = false;
        celebrationStarted = false;
        celebrationParticles = [];
        celebrationRockets = [];

        if (celebrationCount) celebrationCount.style.opacity = "0";
        if (celebrationMessage) celebrationMessage.style.opacity = "0";
        if (celebrationHint) celebrationHint.style.opacity = "1";

        const focusTarget = celebrationOpener?.isConnected
            ? celebrationOpener
            : byId("launchFireworks");

        focusTarget?.focus();
        celebrationOpener = null;
    }

    byId("launchFireworks")?.addEventListener("click", openCelebration);
    replayCelebration?.addEventListener("click", beginCelebration);
    byId("closeCelebration")?.addEventListener("click", closeCelebration);

    celebrationLayer?.addEventListener("click", event => {
        if (event.target === celebrationLayer) closeCelebration();
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            celebrationLayer?.classList.contains("is-open")
        ) {
            closeCelebration();
        }
    });

    window.addEventListener("resize", resizeCelebration);

    // =====================================================
    // CONFETTI
    // =====================================================

    function confetti() {

        for (let i = 0; i < 8; i++) {

            setTimeout(() => {

                burst(
                    width * (0.08 + Math.random() * 0.84),
                    height * 0.12,
                    48,
                    [
                        "#f7d68b",
                        "#8deaff",
                        "#a99bff",
                        "#ff91ad",
                        "#ffffff"
                    ]
                );

            }, i * 100);
        }

        notify("Confetti, colours and good vibes! 🎊");
    }

    // =====================================================
    // STARDUST
    // =====================================================

    function stardust() {

        for (let i = 0; i < 130; i++) {

            particle(
                Math.random() * width,
                Math.random() * height,
                (Math.random() - 0.5) * 1.1,
                (Math.random() - 0.5) * 1.1,
                "#fff1b9",
                1 + Math.random() * 2.5,
                40 + Math.random() * 45,
                0,
                "circle"
            );
        }

        if (!animationId) renderParticles();

        notify("Stardust mode activated ✨");
    }

    // =====================================================
    // FALLING FLOWERS AND PETALS
    // =====================================================

    function petals() {

        const emojis = [
            "🌸", "🌺", "🌼",
            "🌷", "✿", "✨", "🌹"
        ];

        for (let i = 0; i < 65; i++) {

            const node = document.createElement("span");

            node.className = "falling-petal";

            node.textContent =
                emojis[Math.floor(Math.random() * emojis.length)];

            node.style.left = Math.random() * 100 + "vw";

            node.style.animationDuration =
                (5 + Math.random() * 7) + "s";

            node.style.animationDelay =
                Math.random() * 2 + "s";

            node.style.setProperty(
                "--drift",
                (Math.random() * 240 - 120) + "px"
            );

            document.body.appendChild(node);

            setTimeout(() => node.remove(), 14500);
        }

        notify("A beautiful beginning is in the air 🌸");
    }

    // =====================================================
    // GREETING POPUP
    // =====================================================

    let greetingOpener = null;

    function openGreeting(event) {

        if (!layer) return;

        greetingOpener = event?.currentTarget instanceof HTMLElement
            ? event.currentTarget
            : null;

        layer.classList.add("is-open");

        layer.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        fireworks();

        byId("closeGreeting")?.focus();
    }

    function closeGreeting() {

        if (!layer) return;

        layer.classList.remove("is-open");

        layer.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        const focusTarget = greetingOpener?.isConnected
            ? greetingOpener
            : byId("finalGreeting");

        focusTarget?.focus();
        greetingOpener = null;
    }

    byId("openGreeting")?.addEventListener("click", openGreeting);

    byId("finalGreeting")?.addEventListener("click", openGreeting);

    byId("closeGreeting")?.addEventListener("click", closeGreeting);

    layer?.addEventListener("click", e => {

        if (e.target === layer) closeGreeting();

    });

    document.addEventListener("keydown", e => {

        if (
            e.key === "Escape" &&
            layer?.classList.contains("is-open")
        ) {
            closeGreeting();
        }

    });

    // =====================================================
    // BUTTON EVENTS
    // =====================================================

    byId("fireworkAction")?.addEventListener("click", fireworks);

    byId("confettiAction")?.addEventListener("click", confetti);

    byId("petalAction")?.addEventListener("click", petals);

    byId("stardustAction")?.addEventListener("click", stardust);

    // =====================================================
    // ROBOT NEW YEAR BANNER ANIMATION
    // =====================================================

    const botStage = byId("newYearBotStage");
    const botButton = byId("sendNewYearBot");

    let botTimer = null;

    function sendNewYearBot() {

        if (!botStage) {

            notify("Robot animation HTML element not found!");

            console.error("newYearBotStage missing");

            return;
        }

        clearTimeout(botTimer);

        botStage.classList.remove("is-running");

        // Force animation restart.
        void botStage.offsetWidth;

        botStage.classList.add("is-running");

        notify(
            "🤖 Cognivexa Innovations wishes you Happy New Year 2027!"
        );

        // Keep the 32-second animation visible with a short safety margin.
        botTimer = setTimeout(() => {

            botStage.classList.remove("is-running");

        }, 33000);
    }

    botButton?.addEventListener("click", sendNewYearBot);

    // =====================================================
    // CURSOR GLOW
    // =====================================================

    const glow = byId("cursorGlow");

    if (glow && window.matchMedia("(pointer:fine)").matches) {

        window.addEventListener("pointermove", e => {

            glow.style.left = e.clientX + "px";
            glow.style.top = e.clientY + "px";

        });

    } else if (glow) {

        glow.style.display = "none";
    }

    // =====================================================
    // GSAP SCROLL ANIMATIONS
    // =====================================================

    function initMotion() {

        if (!window.gsap) {

            document.querySelectorAll(".reveal").forEach(el => {

                el.style.opacity = "1";
                el.style.transform = "none";

            });

            return;
        }

        if (window.ScrollTrigger) {

            gsap.registerPlugin(ScrollTrigger);
        }

        gsap.from(".hero-content > *", {

            y: 25,
            opacity: 0,
            duration: 0.85,
            stagger: 0.09,
            ease: "power3.out",
            delay: 0.15

        });

        if (window.ScrollTrigger) {

            gsap.utils.toArray(".reveal").forEach(el => {

                gsap.to(el, {

                    y: 0,
                    opacity: 1,
                    duration: 0.75,
                    ease: "power2.out",

                    scrollTrigger: {

                        trigger: el,
                        start: "top 88%",
                        once: true

                    }

                });

            });

        } else {

            document.querySelectorAll(".reveal").forEach(el => {

                el.style.opacity = "1";
                el.style.transform = "none";

            });
        }
    }

    if (document.readyState === "complete") {

        initMotion();

    } else {

        window.addEventListener("load", initMotion, { once: true });

    }

    // =====================================================
    // OPTIONAL AI HAND GESTURE
    // =====================================================

    async function startGesture() {

        if (!navigator.mediaDevices?.getUserMedia) {

            const status = byId("aiStatus");

            if (status) {
                status.textContent =
                    "CAMERA ACCESS IS NOT AVAILABLE IN THIS BROWSER OR CONTEXT";
            }

            notify("Camera access is not supported.");

            return;
        }

        if (!video) {

            notify("Gesture video element is missing.");

            return;
        }

        const toggle = byId("gestureToggle");

        if (toggle) toggle.disabled = true;

        try {

            camera = await navigator.mediaDevices.getUserMedia({

                video: {

                    facingMode: "user",
                    width: 320,
                    height: 240

                },

                audio: false

            });

            video.srcObject = camera;

            await video.play();

            video.closest(".gesture-panel")?.classList.add("camera-active");
            const status = byId("aiStatus");

            if (toggle) {

                toggle.textContent = "Disable hand gestures";
                toggle.disabled = false;

            }

            if (status) {

                status.textContent =
                    "CAMERA ACTIVE · OPEN PALM = FIREWORKS · FIST = CONFETTI";

            }

            cameraLoop = setInterval(sendGestureFrame, 500);

            notify("Gesture control ready. Show your hand ✋");

        } catch (error) {

            console.error("Camera error:", error);

            camera?.getTracks().forEach(track => track.stop());
            camera = null;
            video.srcObject = null;
            video.closest(".gesture-panel")?.classList.remove("camera-active");

            if (toggle) {
                toggle.textContent = "Activate Hand Gestures";
                toggle.disabled = false;
            }

            const status = byId("aiStatus");

            if (status) {

                status.textContent = error.name === "NotAllowedError"
                    ? "CAMERA PERMISSION DENIED · ALLOW CAMERA ACCESS AND TRY AGAIN"
                    : "CAMERA COULD NOT START · CHECK CAMERA AVAILABILITY";

            }

            notify(error.name === "NotAllowedError"
                ? "Please allow camera access."
                : "Could not start the camera.");
        }
    }

    function stopGesture(statusMessage = "AI MODULE READY · CAMERA IS OFF") {

        clearInterval(cameraLoop);

        cameraLoop = null;

        if (camera) {

            camera.getTracks().forEach(track => track.stop());

        }

        camera = null;

        if (video) video.srcObject = null;
        video?.closest(".gesture-panel")?.classList.remove("camera-active");
        lastGesture = "";
        lastGestureTime = 0;

        const toggle = byId("gestureToggle");
        const status = byId("aiStatus");

        if (toggle) {

            toggle.textContent = "Activate hand gestures";

        }

        if (status) {

            status.textContent = statusMessage;
        }
    }

    async function sendGestureFrame() {

        if (gestureFrameInFlight || !video || !video.videoWidth) return;

        const frame = document.createElement("canvas");

        frame.width = 320;
        frame.height = 240;

        const frameContext = frame.getContext("2d");

        if (!frameContext) {
            stopGesture("GESTURE CAPTURE FAILED · RELOAD THE PAGE AND TRY AGAIN");
            return;
        }

        gestureFrameInFlight = true;

        try {

            frameContext.drawImage(video, 0, 0, 320, 240);

            const response = await fetch("/api/gesture", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    frame: frame.toDataURL("image/jpeg", 0.5)

                })
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("Gesture service error:", response.status, data);
                stopGesture(response.status === 503
                    ? "GESTURE MODULE UNAVAILABLE · RUN THE APP WITH ITS AI VIRTUAL ENVIRONMENT"
                    : `GESTURE SERVICE ERROR · HTTP ${response.status}`);
                notify("Gesture recognition service is unavailable.");
                return;
            }

            const gesture = data.gesture;

            const now = Date.now();

            if (gesture === "open_palm" || gesture === "fist") {

                const status = byId("aiStatus");

                if (status) {

                    status.textContent =
                        gesture === "open_palm"
                            ? "OPEN PALM DETECTED · FIREWORKS"
                            : "CLOSED FIST DETECTED · CONFETTI";

                }

                if (
                    gesture !== lastGesture ||
                    now - lastGestureTime > 3500
                ) {

                    lastGesture = gesture;

                    lastGestureTime = now;

                    if (gesture === "open_palm") {

                        fireworks();

                    } else {

                        confetti();

                    }
                }

            } else if (gesture === "no_hand") {

                const status = byId("aiStatus");

                if (status) {

                    status.textContent = "SHOW YOUR HAND TO THE CAMERA";

                }

            } else if (gesture === "other") {

                const status = byId("aiStatus");

                if (status) {
                    status.textContent =
                        "HAND DETECTED · SHOW AN OPEN PALM OR A CLOSED FIST";
                }
            }

        } catch (error) {

            console.error("Gesture request failed:", error);
            stopGesture(
                "GESTURE SERVER CONNECTION FAILED · CHECK THAT FLASK IS RUNNING"
            );
            notify("Gesture recognition stopped because the service could not be reached.");

        } finally {

            gestureFrameInFlight = false;

        }
    }

    byId("gestureToggle")?.addEventListener("click", () => {

        camera ? stopGesture() : startGesture();

    });

    window.addEventListener("beforeunload", () => {

        if (camera) {

            camera.getTracks().forEach(track => track.stop());

        }

    });

    // =====================================================
    // INITIALIZE
    // =====================================================

    console.log(
        "✨ Cognivexa Innovations New Year 2027 Website Loaded Successfully!"
    );

})();
