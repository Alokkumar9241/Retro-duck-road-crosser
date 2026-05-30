const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Dynamic Resolution Setup (Mobile Friendly)
canvas.width = 400;
canvas.height = 500;

const GAME_HEIGHT = canvas.height;
const SCREEN_WIDTH = canvas.width;
const LANE_START = 70; 
const STEP = 40; 

// Game States
const MAIN_MENU = 0, GAME_PLAYING = 1, GAME_OVER = 2, LEVEL_WIN = 3;
let gameState = MAIN_MENU;
let level = 1;
let cars = [];

// --- DUCK CLASS ---
class Duck {
    constructor() {
        this.width = 24;
        this.height = 24;
        this.reset();
    }
    reset() {
        this.x = SCREEN_WIDTH / 2 - this.width / 2;
        this.y = 470; 
    }
    move(dx, dy) {
        this.x += dx;
        this.y += dy;
        // Boundaries
        if (this.x < 0) this.x = 0;
        if (this.x > SCREEN_WIDTH - this.width) this.x = SCREEN_WIDTH - this.width;
        if (this.y > 470) this.y = 470;
        if (this.y < 0) this.y = 0;
    }
    draw() {
        ctx.fillStyle = "#fff200"; // Yellow
        ctx.fillRect(this.x, this.y, this.width, this.height);
        // Beak
        ctx.fillStyle = "#ff7f27"; // Orange
        ctx.fillRect(this.x + this.width - 4, this.y + 4, 4, 4);
    }
}
const duck = new Duck();

// --- CAR CLASS ---
class Car {
    constructor(lanes, minSpeed, maxSpeed) {
        this.width = 60;
        this.height = 22;
        this.y = lanes[Math.floor(Math.random() * lanes.length)] + 9;
        this.speed = Math.floor(Math.random() * (maxSpeed - minSpeed + 1)) + minSpeed;
        this.direction = Math.random() < 0.5 ? 1 : -1;
        
        const colors = ["#ed1c24", "#00a2e8", "#a349a4", "#ff7f27"];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.x = this.direction === 1 ? -Math.random() * SCREEN_WIDTH : SCREEN_WIDTH + Math.random() * SCREEN_WIDTH;
    }
    update() {
        this.x += this.speed * this.direction;
        if (this.direction === 1 && this.x > SCREEN_WIDTH) this.x = -this.width;
        else if (this.direction === -1 && this.x < -this.width) this.x = SCREEN_WIDTH;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

// Lanes system
const lanes = [110, 150, 190, 230, 270, 310, 350, 390, 430];

function spawnCars(lvl) {
    let activeCars = [];
    if (lvl === 1) return activeCars;

    let numCars = lvl <= 7 ? 5 + (lvl - 2) * 2 : 5 + (7 - 2) * 2;
    
    let minSpeed, maxSpeed;
    if (lvl <= 10) {
        minSpeed = Math.max(1, Math.floor(0.8 + (lvl * 0.12)));
        maxSpeed = Math.max(2, Math.floor(1.4 + (lvl * 0.15)));
    } else {
        minSpeed = Math.max(1, Math.floor(0.8 + (10 * 0.12)));
        maxSpeed = Math.max(2, Math.floor(1.4 + (10 * 0.15)));
    }

    for (let i = 0; i < numCars; i++) {
        activeCars.push(new Car(lanes, minSpeed, maxSpeed));
    }
    return activeCars;
}

// --- ROAD DIVIDER LINES ---
function drawRoadLines() {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    lanes.forEach(y => {
        let lineY = y - 10; 
        if (lineY > LANE_START && lineY < GAME_HEIGHT - 50) {
            ctx.beginPath();
            ctx.setLineDash([15, 15]); 
            ctx.moveTo(0, lineY);
            ctx.lineTo(SCREEN_WIDTH, lineY);
            ctx.stroke();
        }
    });
    ctx.setLineDash([]); // Reset
}

// --- INPUT HANDLING (Click & Touch) ---
function handleAction(action) {
    if (gameState === GAME_PLAYING) {
        if (action === "up") duck.move(0, -STEP);
        if (action === "down") duck.move(0, STEP);
        if (action === "left") duck.move(-STEP, 0);
        if (action === "right") duck.move(STEP, 0);
    }
}

// Button Events
document.getElementById("btnUp").addEventListener("click", () => handleAction("up"));
document.getElementById("btnDown").addEventListener("click", () => handleAction("down"));
document.getElementById("btnLeft").addEventListener("click", () => handleAction("left"));
document.getElementById("btnRight").addEventListener("click", () => handleAction("right"));

// Canvas Tap Events for Menu Buttons
canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (gameState === MAIN_MENU) {
        if (clickX >= 100 && clickX <= 300 && clickY >= 280 && clickY <= 340) {
            level = 1;
            cars = spawnCars(level);
            duck.reset();
            gameState = GAME_PLAYING;
        }
    } else if (gameState === GAME_OVER) {
        if (clickX >= 100 && clickX <= 300 && clickY >= 280 && clickY <= 340) {
            cars = spawnCars(level);
            duck.reset();
            gameState = GAME_PLAYING;
        }
    } else if (gameState === LEVEL_WIN) {
        if (clickX >= 100 && clickX <= 300 && clickY >= 280 && clickY <= 340) {
            level++;
            if (level > 20) {
                gameState = MAIN_MENU;
            } else {
                cars = spawnCars(level);
                duck.reset();
                gameState = GAME_PLAYING;
            }
        }
    }
});

// Keyboard Support for PC Users
window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") handleAction("up");
    if (e.key === "ArrowDown" || e.key === "s") handleAction("down");
    if (e.key === "ArrowLeft" || e.key === "a") handleAction("left");
    if (e.key === "ArrowRight" || e.key === "d") handleAction("right");
});

// --- CORE GAME LOOP ---
function gameLoop() {
    ctx.fillStyle = "#141414";
    ctx.fillRect(0, 0, SCREEN_WIDTH, GAME_HEIGHT);

    if (gameState === MAIN_MENU) {
        ctx.fillStyle = "#0f0f1e";
        ctx.fillRect(0, 0, SCREEN_WIDTH, GAME_HEIGHT);
        
        ctx.fillStyle = "#fff200";
        ctx.font = "bold 26px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("RETRO DUCK CROSSER", SCREEN_WIDTH / 2, GAME_HEIGHT / 3);
        
        ctx.fillStyle = "#ffffff";
        ctx.font = "14px sans-serif";
        ctx.fillText("Web Arcade Edition", SCREEN_WIDTH / 2, GAME_HEIGHT / 3 + 30);

        ctx.fillStyle = "#00a2e8";
        ctx.fillRect(100, 280, 200, 60);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("START GAME", SCREEN_WIDTH / 2, 315);

    } else {
        ctx.fillStyle = "#323232";
        ctx.fillRect(0, 0, SCREEN_WIDTH, GAME_HEIGHT);

        drawRoadLines();

        // Draw Safe Zones (Green Lanes)
        ctx.fillStyle = "#22b14c";
        ctx.fillRect(0, 0, SCREEN_WIDTH, LANE_START);
        ctx.fillRect(0, GAME_HEIGHT - 50, SCREEN_WIDTH, 50);

        // --- FIXED: ADDED START & FINISH TEXT ---
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)"; // Light transparent text look
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("FINISH", SCREEN_WIDTH / 2, 42); 
        ctx.fillText("START", SCREEN_WIDTH / 2, GAME_HEIGHT - 18);

        if (gameState === GAME_PLAYING) {
            cars.forEach(car => car.update());

            // --- INFLATED COLLISION LOGIC ---
            let dPad = 2;
            cars.forEach(car => {
                if (duck.x - dPad < car.x + car.width + 4 &&
                    duck.x + duck.width + dPad > car.x - 4 &&
                    duck.y - dPad < car.y + car.height + 2 &&
                    duck.y + duck.height + dPad > car.y - 2) {
                    gameState = GAME_OVER;
                }
            });

            if (duck.y < LANE_START) gameState = LEVEL_WIN;
        }

        cars.forEach(car => car.draw());
        duck.draw();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`LEVEL: ${level}/20`, 15, 35);

        if (gameState === GAME_OVER || gameState === LEVEL_WIN) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
            ctx.fillRect(0, 0, SCREEN_WIDTH, GAME_HEIGHT);
            ctx.textAlign = "center";

            if (gameState === GAME_OVER) {
                ctx.fillStyle = "#ed1c24";
                ctx.font = "bold 32px sans-serif";
                ctx.fillText("GAME OVER", SCREEN_WIDTH / 2, GAME_HEIGHT / 2 - 20);

                ctx.fillStyle = "#ed1c24";
                ctx.fillRect(100, 280, 200, 60);
                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 18px sans-serif";
                ctx.fillText("RETRY", SCREEN_WIDTH / 2, 315);
            } else if (gameState === LEVEL_WIN) {
                ctx.fillStyle = "#22b14c";
                ctx.font = "bold 32px sans-serif";
                let winMsg = level < 20 ? `LEVEL ${level} WIN!` : "GAME COMPLETED! 🎉";
                ctx.fillText(winMsg, SCREEN_WIDTH / 2, GAME_HEIGHT / 2 - 20);

                ctx.fillStyle = "#22b14c";
                ctx.fillRect(100, 280, 200, 60);
                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 18px sans-serif";
                let btnTxt = level < 20 ? "NEXT LEVEL" : "MAIN MENU";
                ctx.fillText(btnTxt, SCREEN_WIDTH / 2, 315);
            }
        }
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
