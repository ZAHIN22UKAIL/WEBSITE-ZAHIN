document.addEventListener("DOMContentLoaded", () => {
    const dtBox = document.getElementById("datetime");
    const modal = document.getElementById("popupModal");
    const openPopupBtn = document.getElementById("openPopupBtn");
    const closePopupBtn = document.getElementById("closePopupBtn");
    const okPopupBtn = document.getElementById("okPopupBtn");
    const greetingMessage = document.getElementById("greetingMessage");

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const navbar = document.querySelector(".navbar");

    const openGameNavBtn = document.getElementById("openGameNavBtn");
    const gameModal = document.getElementById("gameModal");
    const closeGameModalBtn = document.getElementById("closeGameModalBtn");
    const gameFrame = document.getElementById("gameFrame");

    function updateDateTime() {
        if (!dtBox) return;

        const now = new Date();
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        const dayName = days[now.getDay()];
        const dayNum = String(now.getDate()).padStart(2, "0");
        const monthName = months[now.getMonth()];
        const year = now.getFullYear();

        const hours24 = now.getHours();
        const ampm = hours24 >= 12 ? "PM" : "AM";
        let hours12 = hours24 % 12 || 12;

        const hh = String(hours12).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        const ss = String(now.getSeconds()).padStart(2, "0");

        dtBox.textContent = `${dayName}, ${dayNum} ${monthName} ${year} | ${hh}:${mm}:${ss} ${ampm}`;
    }

    function setDynamicGreeting() {
        if (!greetingMessage) return;
        const hour = new Date().getHours();
        let greeting = "Selamat Datang";

        if (hour < 12) greeting = "Selamat Pagi";
        else if (hour < 18) greeting = "Selamat Petang";
        else greeting = "Selamat Malam";

        greetingMessage.textContent = `${greeting}! Terima kasih kerana melawat portfolio rasmi Muhammad Zahin Ukail.`;
    }

    function openModal() {
        if (!modal) return;
        setDynamicGreeting();
        modal.style.display = "flex";
    }

    function closeModal() {
        if (!modal) return;
        modal.style.display = "none";
    }

    function openGameModal(e) {
        if (e) e.preventDefault();
        if (!gameModal || !gameFrame) return;

        gameFrame.src = "tangkap-buah/index.html";
        gameModal.classList.add("active");
        gameModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (navLinks) navLinks.classList.remove("active");
    }

    function closeGameModal() {
        if (!gameModal || !gameFrame) return;
        gameModal.classList.remove("active");
        gameModal.setAttribute("aria-hidden", "true");
        gameFrame.removeAttribute("src");
        document.body.style.overflow = "";
    }

    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Navbar scroll & mobile menu
    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));
        document.querySelectorAll(".nav-links a").forEach((link) => {
            link.addEventListener("click", () => navLinks.classList.remove("active"));
        });
    }

    if (navbar) {
        window.addEventListener("scroll", () => {
            navbar.classList.toggle("scrolled", window.scrollY > 50);
        });
    }

    // Pop-up events
    setDynamicGreeting();
    setTimeout(openModal, 1500);

    if (openPopupBtn) openPopupBtn.addEventListener("click", openModal);
    if (closePopupBtn) closePopupBtn.addEventListener("click", closeModal);
    if (okPopupBtn) okPopupBtn.addEventListener("click", closeModal);

    // Game modal events
    if (openGameNavBtn) openGameNavBtn.addEventListener("click", openGameModal);
    if (closeGameModalBtn) closeGameModalBtn.addEventListener("click", closeGameModal);

    window.addEventListener("click", (event) => {
        if (event.target === modal) closeModal();
        if (event.target === gameModal) closeGameModal();
    });

    // ===== TANGKAP BUAH (AKTIF JIKA ELEMEN CANVAS WUJUD) =====
    const canvas = document.getElementById("canvas");
    const scoreText = document.getElementById("score");
    const levelText = document.getElementById("level");
    const bestText = document.getElementById("best");
    const livesBox = document.getElementById("lives");
    const panel = document.getElementById("panel");
    const panelTitle = document.getElementById("panel-title");
    const panelText = document.getElementById("panel-text");
    const startBtn = document.getElementById("start-btn");

    if (canvas && scoreText && levelText && bestText && livesBox && panel && panelTitle && panelText && startBtn) {
        const ctx = canvas.getContext("2d");

        const MAX_LIVES = 3;
        const ITEM_SIZE = 60;
        const BASKET_SPEED = 600;
        const BOMB_CHANCE = 0.2;
        const POINTS_PER_LEVEL = 100;

        const FRUITS = [
            { name: "epal", points: 10 },
            { name: "oren", points: 10 },
            { name: "pisang", points: 15 },
            { name: "tembikai", points: 20 }
        ];

        const images = {};
        for (const name of ["latar", "bakul", "bom", "epal", "oren", "pisang", "tembikai"]) {
            images[name] = new Image();
            images[name].src = "images/" + name + ".png";
        }

        const basket = { x: 340, y: 405, width: 120, height: 80 };
        const keys = { left: false, right: false };
        let items = [];
        let score = 0;
        let level = 1;
        let lives = MAX_LIVES;
        let best = Number(localStorage.getItem("tangkapBuahBest")) || 0;
        let playing = false;
        let spawnTimer = 0;
        let lastTime = 0;

        function startGame() {
            items = [];
            score = 0;
            level = 1;
            lives = MAX_LIVES;
            spawnTimer = 0;
            basket.x = (canvas.width - basket.width) / 2;
            playing = true;
            panel.hidden = true;
            updateInfo();
            lastTime = performance.now();
            requestAnimationFrame(gameLoop);
        }

        function gameLoop(time) {
            if (!playing) return;

            const seconds = Math.min(Math.max(time - lastTime, 0) / 1000, 0.05);
            lastTime = time;

            moveBasket(seconds);
            spawnItems(seconds);
            moveItems(seconds);
            draw();

            requestAnimationFrame(gameLoop);
        }

        function moveBasket(seconds) {
            if (keys.left) basket.x -= BASKET_SPEED * seconds;
            if (keys.right) basket.x += BASKET_SPEED * seconds;
            keepBasketInside();
        }

        function keepBasketInside() {
            basket.x = Math.max(0, Math.min(canvas.width - basket.width, basket.x));
        }

        function spawnItems(seconds) {
            spawnTimer -= seconds;
            if (spawnTimer > 0) return;

            const isBomb = Math.random() < BOMB_CHANCE;
            const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];

            items.push({
                name: isBomb ? "bom" : fruit.name,
                points: isBomb ? 0 : fruit.points,
                isBomb: isBomb,
                x: Math.random() * (canvas.width - ITEM_SIZE),
                y: -ITEM_SIZE,
                speed: 130 + level * 25 + Math.random() * 50
            });

            spawnTimer = Math.max(0.45, 1.2 - level * 0.1);
        }

        function moveItems(seconds) {
            for (const item of items) {
                item.y += item.speed * seconds;

                if (isCaught(item)) {
                    item.done = true;
                    if (item.isBomb) {
                        loseLife();
                    } else {
                        addScore(item.points);
                    }
                } else if (item.y > canvas.height) {
                    item.done = true;
                    if (!item.isBomb) loseLife();
                }
            }

            items = items.filter((item) => !item.done);
        }

        function isCaught(item) {
            const centerX = item.x + ITEM_SIZE / 2;
            const bottom = item.y + ITEM_SIZE;
            return (
                centerX > basket.x &&
                centerX < basket.x + basket.width &&
                bottom > basket.y + 30 &&
                item.y < basket.y + 30
            );
        }

        function addScore(points) {
            score += points;
            level = Math.floor(score / POINTS_PER_LEVEL) + 1;
            updateInfo();
        }

        function loseLife() {
            if (lives === 0) return;
            lives--;
            updateInfo();
            if (lives === 0) endGame();
        }

        function endGame() {
            playing = false;
            const newRecord = score > best;
            if (newRecord) {
                best = score;
                localStorage.setItem("tangkapBuahBest", best);
            }
            updateInfo();
            panelTitle.textContent = newRecord ? "Rekod baharu!" : "Game tamat";
            panelText.textContent = "Skor anda " + score + ", sampai tahap " + level + ".";
            startBtn.textContent = "Main lagi";
            panel.hidden = false;
            startBtn.focus();
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (images.latar.complete) {
                ctx.drawImage(images.latar, 0, 0, canvas.width, canvas.height);
            }
            for (const item of items) {
                if (images[item.name].complete) {
                    ctx.drawImage(images[item.name], item.x, item.y, ITEM_SIZE, ITEM_SIZE);
                }
            }
            if (images.bakul.complete) {
                ctx.drawImage(images.bakul, basket.x, basket.y, basket.width, basket.height);
            }
        }

        function updateInfo() {
            scoreText.textContent = score;
            levelText.textContent = level;
            bestText.textContent = best;
            livesBox.setAttribute("aria-label", lives + " nyawa");
            livesBox.innerHTML = "";
            for (let i = 0; i < MAX_LIVES; i++) {
                const heart = document.createElement("img");
                heart.src = "images/nyawa.png";
                heart.alt = "";
                if (i >= lives) heart.className = "lost";
                livesBox.appendChild(heart);
            }
        }

        document.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") keys.left = true;
            if (event.key === "ArrowRight") keys.right = true;
        });

        document.addEventListener("keyup", (event) => {
            if (event.key === "ArrowLeft") keys.left = false;
            if (event.key === "ArrowRight") keys.right = false;
        });

        function followPointer(event) {
            const box = canvas.getBoundingClientRect();
            const scale = canvas.width / box.width;
            basket.x = (event.clientX - box.left) * scale - basket.width / 2;
            keepBasketInside();
        }

        canvas.addEventListener("pointermove", followPointer);
        canvas.addEventListener("pointerdown", followPointer);
        startBtn.addEventListener("click", startGame);

        updateInfo();
        window.addEventListener("load", draw);
    }
});