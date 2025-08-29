const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const grid = 20; // ukuran tiap kotak
let count = 0;
let snake = [{x: 8, y: 8}];
let dx = 1, dy = 0;
let food = {x: 15, y: 15};
let score = 0;
let running = false;
let speed = 10
let rafId = null; // requestAnimationFrame ID

// 🎮 Keyboard control
document.addEventListener('keydown', (e) => {
    // Movement dengan Arrow Keys
    if((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && dy === 0){ 
        dx = 0; dy = -1; 
    }
    if((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && dy === 0){ 
        dx = 0; dy = 1; 
    }
    if((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && dx === 0){ 
        dx = -1; dy = 0; 
    }
    if((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && dx === 0){ 
        dx = 1; dy = 0; 
    }

    // Control tambahan
    if(e.key === 'p' || e.key === 'P'){ pauseGame(); }
    if(e.key === 'r' || e.key === 'R'){ restartGame(); }
    if(e.key === 's' || e.key === 'S'){ startGame(); }
});

// 🎮 Button click handlers
document.getElementById('btnStart')?.addEventListener('click', startGame);
document.getElementById('btnPause')?.addEventListener('click', pauseGame);
document.getElementById('btnRestart')?.addEventListener('click', restartGame);

// === GAME LOOP ===
function gameLoop() {
    if (!running) return;

    rafId = requestAnimationFrame(gameLoop);
    if (++count < speed) return; // slow down
    count = 0;
    
    // Clear background
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Move snake
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};

    // Check collision
    if(head.x < 0 || head.x >= canvas.width / grid || head.y < 0 || head.y >= canvas.height / grid || snake.some(s => s.x === head.x && s.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    // Check eat food
    if(head.x === food.x && head.y === food.y){
        score++;
        food = {x: Math.floor(Math.random()* (canvas.width/grid)), y: Math.floor(Math.random()* (canvas.height/grid))};
    } else {
        snake.pop();
    }

    // Draw food
    ctx.fillStyle = 'red';
    ctx.fillRect(food.x*grid, food.y*grid, grid-1, grid-1);

    // Draw snake
    ctx.fillStyle = 'lime';
    snake.forEach(s => ctx.fillRect(s.x*grid, s.y*grid, grid-1, grid-1));
}

// === CONTROL FUNCTIONS ===
function startGame() {
    if (!running) {
        running = true;
        rafId = requestAnimationFrame(gameLoop);
    }
}

function pauseGame() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
}

function restartGame() {
    pauseGame();
    snake = [{x: 8, y: 8}];
    dx = 1; dy = 0;
    score = 0;
    food = {x: Math.floor(Math.random()*20), y: Math.floor(Math.random()*20)};
    running = true;
    rafId = requestAnimationFrame(gameLoop);
}

function gameOver() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    alert('Game Over! Score: ' + score);

    // Kirim skor ke server Flask
    fetch('/score', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({score})
    })
    .then(res => res.json())
    .then(data => console.log('High Scores:', data.high_scores));

    // Reset snake
    restartGame();
}
