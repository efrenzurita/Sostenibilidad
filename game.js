// --- CONFIGURACIÓN INICIAL ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const screamerImage = document.getElementById('screamerImage');
const victoryImage = document.getElementById('victoryImage');
const restartButton = document.getElementById('restartButton');

let gameOver = false;
let score = 0;

// --- OBJETOS DE JUEGO (Jugador, Controles) ---
const player = {
    x: 100,
    y: 500,
    width: 40,
    height: 60,
    color: 'red',
    speed: 5,
    velocityX: 0,
    velocityY: 0,
    jumping: false,
    grounded: false
};

const keys = {
    right: false,
    left: false,
    up: false
};

const gravity = 0.6;
const friction = 0.8;

// --- ESTRUCTURA DEL NIVEL (Plataformas, Monedas, Meta, Enemigos) ---
let platforms, coins, goal, enemies;

// Función para inicializar o reiniciar el nivel
function initLevel() {
    gameOver = false;
    score = 0;
    
    player.x = 100;
    player.y = 500;
    player.velocityX = 0;
    player.velocityY = 0;

    platforms = [
        { x: 0, y: 580, width: canvas.width, height: 20, color: 'green' },
        { x: 150, y: 480, width: 150, height: 20, color: 'green' },
        { x: 400, y: 400, width: 200, height: 20, color: 'green' },
        { x: 100, y: 300, width: 150, height: 20, color: 'green' },
        { x: 500, y: 200, width: 250, height: 20, color: 'green' }
    ];

    coins = [
        { x: 200, y: 440, size: 20, color: 'gold', collected: false },
        { x: 500, y: 360, size: 20, color: 'gold', collected: false },
        { x: 150, y: 260, size: 20, color: 'gold', collected: false },
        { x: 600, y: 160, size: 20, color: 'gold', collected: false }
    ];

    enemies = [
        { x: 410, y: 360, width: 40, height: 40, color: '#FF5733', speed: 1, direction: 1, minX: 410, maxX: 550 },
        { x: 510, y: 160, width: 40, height: 40, color: '#FF5733', speed: 2, direction: 1, minX: 510, maxX: 700 }
    ];

    goal = { x: 700, y: 140, width: 50, height: 60, color: 'purple' };
}

// --- FUNCIONES DE DIBUJO ---
function drawPlayer() { ctx.fillStyle = player.color; ctx.fillRect(player.x, player.y, player.width, player.height); }
function drawPlatforms() { platforms.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.width, p.height); }); }
function drawGoal() { ctx.fillStyle = goal.color; ctx.fillRect(goal.x, goal.y, goal.width, goal.height); }
function drawScore() { ctx.fillStyle = 'black'; ctx.font = '24px Arial'; ctx.fillText(`Monedas: ${score} / ${coins.length}`, 20, 40); }
function drawCoins() { coins.forEach(c => { if (!c.collected) { ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.x + c.size / 2, c.y + c.size / 2, c.size / 2, 0, Math.PI * 2); ctx.fill(); } }); }
function drawEnemies() { enemies.forEach(enemy => { ctx.fillStyle = enemy.color; ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height); }); }

// --- LÓGICA DE ACTUALIZACIÓN DEL JUEGO ---
function updateEnemies() {
    enemies.forEach(enemy => {
        enemy.x += enemy.speed * enemy.direction;
        if (enemy.x <= enemy.minX || enemy.x + enemy.width >= enemy.maxX) {
            enemy.direction *= -1;
        }
    });
}

function update() {
    if (gameOver) return;

    // Movimiento y física del jugador
    if (keys.right) player.velocityX = player.speed;
    else if (keys.left) player.velocityX = -player.speed;
    else player.velocityX *= friction;
    if (keys.up && !player.jumping && player.grounded) {
        player.velocityY = -15;
        player.jumping = true;
        player.grounded = false;
    }
    player.velocityY += gravity;
    player.x += player.velocityX;
    player.y += player.velocityY;

    // Colisiones con plataformas
    player.grounded = false;
    platforms.forEach(platform => {
        if (player.x < platform.x + platform.width && player.x + player.width > platform.x && player.y < platform.y + platform.height && player.y + player.height > platform.y) {
            if (player.velocityY >= 0 && player.y + player.height - player.velocityY <= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.jumping = false;
                player.grounded = true;
            }
        }
    });

    // Colisiones con monedas
    coins.forEach(coin => {
        if (!coin.collected && player.x < coin.x + coin.size && player.x + player.width > coin.x && player.y < coin.y + coin.size && player.y + player.height > coin.y) {
            coin.collected = true;
            score++;
        }
    });

    // Colisiones con enemigos
    enemies.forEach((enemy, index) => {
        if (player.x < enemy.x + enemy.width && player.x + player.width > enemy.x && player.y < enemy.y + enemy.height && player.y + player.height > enemy.y) {
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= enemy.y) {
                enemies.splice(index, 1);
                player.velocityY = -8;
            } else {
                loseGame();
            }
        }
    });

    // Condición de Victoria
    if (score === coins.length && player.x < goal.x + goal.width && player.x + player.width > goal.x && player.y < goal.y + goal.height && player.y + player.height > goal.y) {
        winGame();
    }
    
    // Condición de Derrota (caída)
    if (player.y + player.height > canvas.height) {
        loseGame();
    }

    // Actualizar enemigos
    updateEnemies();
    
    // Limpiar y redibujar todo
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPlatforms();
    drawCoins();
    drawGoal();
    drawEnemies();
    drawPlayer();
    drawScore();

    requestAnimationFrame(update);
}

// --- FUNCIONES DE ESTADO DEL JUEGO (Victoria, Derrota, Reinicio) ---
function winGame() {
    if(gameOver) return;
    gameOver = true;
    victoryImage.style.display = 'block';
    restartButton.style.display = 'block';
    canvas.style.display = 'none';
}

function loseGame() {
    if(gameOver) return;
    gameOver = true;
    screamerImage.style.display = 'block';
    restartButton.style.display = 'block';
    canvas.style.display = 'none';
}

function restartGame() {
    screamerImage.style.display = 'none';
    victoryImage.style.display = 'none';
    restartButton.style.display = 'none';
    canvas.style.display = 'block';
    initLevel();
    requestAnimationFrame(update);
}

// --- MANEJO DE EVENTOS (Teclado y Clic) ---
document.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true; else if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true; else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') keys.up = true; });
document.addEventListener('keyup', (e) => { if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false; else if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false; else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') keys.up = false; });
restartButton.addEventListener('click', restartGame);

// --- MANEJO DE EVENTOS TÁCTILES PARA MÓVIL ---
const leftBtn = document.getElementById('left-btn');
const rightBtn = document.getElementById('right-btn');
const jumpBtn = document.getElementById('jump-btn');

leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.left = true; });
leftBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.left = false; });
rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.right = true; });
rightBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.right = false; });
jumpBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.up = true; });
jumpBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.up = false; });

// --- INICIAR EL JUEGO ---
initLevel();
update();