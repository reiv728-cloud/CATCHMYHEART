// ==================== ENHANCED ROMANTIC GAME - JAVASCRIPT ====================

// Canvas setup with optimization
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const bgMusic = document.getElementById('bgMusic');

// Performance optimization
ctx.imageSmoothingEnabled = false;

// Game state
let gameRunning = false;
let score = 0;
let combo = 0;
let lastCatchTime = 0;
let musicPlaying = false;
let hearts = [];
let heartTrails = [];
let particles = [];
let playerImg = new Image();
playerImg.src = '563790696_778117611864002_3808604450273586793_n.jpg';

// Frame rate control
let lastFrameTime = 0;
const targetFPS = 60;
const frameDelay = 1000 / targetFPS;

// Achievement system
let gamesPlayed = parseInt(localStorage.getItem('gamesPlayed') || '0');
let highestCombo = parseInt(localStorage.getItem('highestCombo') || '0');
let totalHeartsCaught = parseInt(localStorage.getItem('totalHeartsCaught') || '0');

// Audio Context for sound effects
let audioContext;

function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Sound Effects
function playPopSound() {
    if (!audioContext) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.frequency.value = 800;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.2);
}

function playWhooshSound() {
    if (!audioContext) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.frequency.setValueAtTime(400, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
    osc.type = 'sawtooth';
    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.3);
}

function playChimeSound() {
    if (!audioContext) return;
    const frequencies = [523.25, 659.25, 783.99];
    frequencies.forEach((freq, i) => {
        setTimeout(() => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.connect(gain);
            gain.connect(audioContext.destination);
            
            osc.frequency.value = freq;
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.2, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
            
            osc.start(audioContext.currentTime);
            osc.stop(audioContext.currentTime + 0.8);
        }, i * 150);
    });
}

// Romantic messages (20 messages for more love!)
const romanticMessages = [
    "You make every day brighter 💕",
    "Your smile is my favorite view 😍",
    "Every heartbeat whispers your name 💓",
    "I'm lucky to love you 💫",
    "You're my peace in chaos 💭",
    "You're the best thing that ever happened to me 💐",
    "Forever starts with you 💍",
    "You're my favorite person, always 🥹",
    "I'll never stop choosing you 🌹",
    "You caught all my hearts… now you have mine 💖",
    "You're the reason I believe in love 💝",
    "My world is better with you in it 🌎",
    "You're my always and forever 💫",
    "Every moment with you is a blessing 🙏",
    "You complete me in every way 💗",
    "I fall for you more each day 📈❤️",
    "You're my favorite hello and hardest goodbye 👋💕",
    "Thank you for being mine 🥰",
    "You're my dream come true ✨",
    "I love you more than words can say 💌"
];

// Player with smooth movement
const player = {
    x: 0,
    y: 0,
    width: 75,
    height: 75,
    speed: 10,
    velocity: 0,
    acceleration: 1.0,
    friction: 0.88,
    maxSpeed: 10,
    scaleX: 1,
    scaleY: 1,
    targetScaleX: 1,
    targetScaleY: 1
};

// Controls
const keys = { left: false, right: false };

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

// Heart Class
class FallingHeart {
    constructor() {
        this.x = Math.random() * (canvas.width - 50) + 25;
        this.y = -50;
        this.size = 38;
        this.speed = 2.2 + Math.random() * 1.3;
        this.emoji = ['💖', '💕', '💗', '💓', '💝'][Math.floor(Math.random() * 5)];
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.04 + Math.random() * 0.03;
        this.rotation = 0;
    }

    update() {
        this.y += this.speed;
        this.wobble += this.wobbleSpeed;
        this.x += Math.sin(this.wobble) * 1.8;
        this.rotation += 0.02;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Sparkle effect on heart
        ctx.shadowColor = 'rgba(255, 105, 180, 0.8)';
        ctx.shadowBlur = 15;
        
        ctx.font = `${this.size}px Arial`;
        ctx.fillText(this.emoji, 0, 0);
        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }

    collidesWith(player) {
        return this.x > player.x - 40 &&
               this.x < player.x + player.width + 40 &&
               this.y > player.y - 40 &&
               this.y < player.y + player.height;
    }
}

// Heart Trail Particle
class HeartTrail {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 12 + Math.random() * 8;
        this.opacity = 0.6;
        this.emoji = '💕';
    }

    update() {
        this.opacity -= 0.02;
        this.y -= 1;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.font = `${this.size}px Arial`;
        ctx.fillText(this.emoji, this.x, this.y);
        ctx.restore();
    }

    isDead() {
        return this.opacity <= 0;
    }
}

// Canvas setup
function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 130;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Skip intro
function skipIntro() {
    document.getElementById('cinematicIntro').style.display = 'none';
    document.getElementById('gameUI').style.display = 'block';
    initAudio();
    startGame();
}

// Start game
function startGame() {
    gameRunning = true;
    score = 0;
    combo = 0;
    hearts = [];
    heartTrails = [];
    particles = [];
    
    // Reset player state for smooth start
    player.velocity = 0;
    player.scaleX = 1;
    player.scaleY = 1;
    player.targetScaleX = 1;
    player.targetScaleY = 1;
    
    updateHeartMeter();

    // Start music
    bgMusic.volume = 0.25;
    bgMusic.play().then(() => {
        musicPlaying = true;
    }).catch(e => console.log('Music blocked'));

    gameLoop();
}

// Restart game
function restartGame() {
    document.getElementById('victoryScreen').style.display = 'none';
    document.getElementById('loveLetter').style.display = 'none';
    document.getElementById('gameUI').style.display = 'block';
    startGame();
}

// Show victory
function showVictory() {
    gameRunning = false;
    document.getElementById('gameUI').style.display = 'none';
    document.getElementById('victoryScreen').style.display = 'flex';
    playChimeSound();
    createVictorySparkles();
    
    // Save stats
    gamesPlayed++;
    totalHeartsCaught += 10;
    if (combo > highestCombo) {
        highestCombo = combo;
        localStorage.setItem('highestCombo', highestCombo);
    }
    localStorage.setItem('gamesPlayed', gamesPlayed);
    localStorage.setItem('totalHeartsCaught', totalHeartsCaught);
    
    // Check for achievements
    checkAchievements();
}

// Show love letter
function showLoveLetter() {
    document.getElementById('loveLetter').style.display = 'flex';
}

// Close letter
function closeLetter() {
    document.getElementById('loveLetter').style.display = 'none';
    
    // Show post-credits if played more than once
    if (gamesPlayed > 1) {
        setTimeout(() => {
            document.getElementById('postCredits').style.display = 'flex';
        }, 500);
    }
}

function closeCredits() {
    document.getElementById('postCredits').style.display = 'none';
}

// Show achievement notification
function showAchievement(title, text) {
    const popup = document.getElementById('achievementPopup');
    document.getElementById('achievementTitle').textContent = title;
    document.getElementById('achievementText').textContent = text;
    
    popup.classList.add('show');
    
    setTimeout(() => {
        popup.classList.remove('show');
    }, 4000);
}

// Check and award achievements
function checkAchievements() {
    // First time playing
    if (gamesPlayed === 1) {
        setTimeout(() => {
            showAchievement('First Love 💖', 'You played my game!');
        }, 1000);
    }
    
    // Played 3 times
    if (gamesPlayed === 3) {
        setTimeout(() => {
            showAchievement('Dedicated Heart 💕', 'You played it 3 times! I love you!');
        }, 1000);
    }
    
    // Perfect combo (10x or higher)
    if (combo >= 10) {
        showAchievement('Combo Master! 🔥', `${combo}x Combo! You\'re amazing!`);
    }
    
    // Caught 50 total hearts across all games
    if (totalHeartsCaught >= 50 && totalHeartsCaught - 10 < 50) {
        showAchievement('Heartcatcher 💖', '50 hearts caught total!');
    }
}

// Toggle music
function toggleMusic() {
    const btn = document.getElementById('musicToggle');
    if (musicPlaying) {
        bgMusic.pause();
        musicPlaying = false;
        btn.querySelector('.music-icon').textContent = '🔇';
    } else {
        bgMusic.play();
        musicPlaying = true;
        btn.querySelector('.music-icon').textContent = '🎵';
    }
}

// Pause game
function pauseGame() {
    gameRunning = false;
    document.getElementById('pauseOverlay').style.display = 'flex';
}

function resumeGame() {
    document.getElementById('pauseOverlay').style.display = 'none';
    gameRunning = true;
    gameLoop();
}

// Update heart meter
function updateHeartMeter() {
    const fill = document.getElementById('heartMeterFill');
    const text = document.getElementById('heartMeterText');
    const percentage = (score / 10) * 100;
    fill.style.width = percentage + '%';
    text.textContent = `${score} / 10`;
}

// Show message
function showMessage(message) {
    const popup = document.getElementById('messagePopup');
    popup.textContent = message;
    popup.classList.add('show');
    setTimeout(() => {
        popup.classList.remove('show');
    }, 2500);
}

// Spawn heart
function spawnHeart() {
    if (gameRunning && Math.random() < 0.018 && hearts.length < 4) {
        hearts.push(new FallingHeart());
    }
}

// Update player with smooth movement
function updatePlayer() {
    // Apply acceleration based on input
    if (keys.left) {
        player.velocity -= player.acceleration;
    }
    if (keys.right) {
        player.velocity += player.acceleration;
    }
    
    // Apply friction when no input
    if (!keys.left && !keys.right) {
        player.velocity *= player.friction;
        // Stop completely if velocity is very small
        if (Math.abs(player.velocity) < 0.1) {
            player.velocity = 0;
        }
    }
    
    // Clamp velocity to max speed
    if (player.velocity > player.maxSpeed) player.velocity = player.maxSpeed;
    if (player.velocity < -player.maxSpeed) player.velocity = -player.maxSpeed;
    
    // Update position with smooth velocity
    player.x += player.velocity;
    
    // Keep player in bounds with smooth bounce
    if (player.x < 0) {
        player.x = 0;
        player.velocity *= -0.3; // Soft bounce
    }
    if (player.x > canvas.width - player.width) {
        player.x = canvas.width - player.width;
        player.velocity *= -0.3; // Soft bounce
    }
    
    // Create heart trail when moving
    if (Math.abs(player.velocity) > 1 && Math.random() < 0.3) {
        heartTrails.push(new HeartTrail(player.x + player.width / 2, player.y + player.height / 2));
    }
    
    // Squash and stretch based on velocity
    const speed = Math.abs(player.velocity);
    if (speed > 5) {
        player.targetScaleX = 1.1;
        player.targetScaleY = 0.9;
    } else if (speed > 2.5) {
        player.targetScaleX = 1.05;
        player.targetScaleY = 0.95;
    } else {
        player.targetScaleX = 1;
        player.targetScaleY = 1;
    }
    
    // Smooth scale interpolation
    player.scaleX += (player.targetScaleX - player.scaleX) * 0.2;
    player.scaleY += (player.targetScaleY - player.scaleY) * 0.2;
}

// Draw player with shadow and glow
function drawPlayer() {
    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;
    
    // Draw shadow
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.ellipse(centerX, player.y + player.height + 10, player.width / 2, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff69b4';
    ctx.fill();
    ctx.restore();
    
    // Draw floating glow
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, player.width / 2 + 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 105, 180, 0.2)';
    ctx.filter = 'blur(10px)';
    ctx.fill();
    ctx.restore();
    
    // Draw circular player with image and squash/stretch
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(player.scaleX, player.scaleY);
    ctx.translate(-centerX, -centerY);
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, player.width / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
    ctx.restore();

    // Draw pink border with scale
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(player.scaleX, player.scaleY);
    ctx.translate(-centerX, -centerY);
    
    ctx.strokeStyle = '#ff69b4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, player.width / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Draw outer glow with scale
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(player.scaleX, player.scaleY);
    ctx.translate(-centerX, -centerY);
    
    ctx.strokeStyle = 'rgba(255, 105, 180, 0.4)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(centerX, centerY, player.width / 2 + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
}

// Create sparkles
function createSparkles(x, y) {
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.style.position = 'absolute';
            sparkle.style.left = x + (Math.random() - 0.5) * 50 + 'px';
            sparkle.style.top = y + (Math.random() - 0.5) * 50 + 'px';
            sparkle.style.width = '6px';
            sparkle.style.height = '6px';
            sparkle.style.background = 'white';
            sparkle.style.borderRadius = '50%';
            sparkle.style.pointerEvents = 'none';
            sparkle.style.zIndex = '70';
            sparkle.style.boxShadow = '0 0 10px rgba(255, 255, 255, 0.8)';
            
            document.getElementById('game-container').appendChild(sparkle);

            let opacity = 1;
            let yPos = parseFloat(sparkle.style.top);
            const interval = setInterval(() => {
                yPos -= 3;
                opacity -= 0.03;
                sparkle.style.top = yPos + 'px';
                sparkle.style.opacity = opacity;
                if (opacity <= 0) {
                    clearInterval(interval);
                    sparkle.remove();
                }
            }, 20);
        }, i * 30);
    }
}

// Floating score
class FloatingScore {
    constructor(x, y, combo) {
        this.x = x;
        this.y = y;
        this.combo = combo;
        this.opacity = 1;
        this.life = 60; // 1 second at 60fps
    }

    update() {
        this.y -= 2;
        this.life--;
        this.opacity = this.life / 60;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.font = '16px "Press Start 2P"';
        ctx.fillStyle = '#dc143c';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        const text = this.combo > 1 ? `${this.combo}x!` : '+1';
        ctx.strokeText(text, this.x, this.y);
        ctx.fillText(text, this.x, this.y);
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

function createFloatingScore(x, y, combo) {
    particles.push(new FloatingScore(x, y, combo));
}

// Confetti system for victory
class Confetti {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.pieces = [];
        this.colors = ['#ff69b4', '#ff1493', '#dc143c', '#ffb6c1', '#ffc0cb', '#ffff00'];
        this.emojis = ['💖', '💕', '💗', '💓', '💝', '✨', '⭐', '💫'];
    }

    resize() {
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = this.canvas.offsetHeight;
    }

    createPiece() {
        return {
            x: Math.random() * this.canvas.width,
            y: -20,
            size: 8 + Math.random() * 12,
            speedY: 2 + Math.random() * 3,
            speedX: (Math.random() - 0.5) * 2,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 5,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            emoji: this.emojis[Math.floor(Math.random() * this.emojis.length)],
            isEmoji: Math.random() > 0.5
        };
    }

    update() {
        // Add new pieces
        if (this.pieces.length < 50 && Math.random() < 0.3) {
            this.pieces.push(this.createPiece());
        }

        // Update and draw
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.pieces.length - 1; i >= 0; i--) {
            const p = this.pieces[i];
            p.y += p.speedY;
            p.x += p.speedX;
            p.rotation += p.rotationSpeed;

            // Remove if off screen
            if (p.y > this.canvas.height + 20) {
                this.pieces.splice(i, 1);
                continue;
            }

            // Draw
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);

            if (p.isEmoji) {
                this.ctx.font = `${p.size}px Arial`;
                this.ctx.fillText(p.emoji, -p.size / 2, p.size / 2);
            } else {
                this.ctx.fillStyle = p.color;
                this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            }

            this.ctx.restore();
        }
    }

    start() {
        this.resize();
        const animate = () => {
            if (document.getElementById('victoryScreen').style.display === 'flex') {
                this.update();
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
}

let confettiSystem;

// Victory sparkles
function createVictorySparkles() {
    const container = document.getElementById('victorySparkles');
    setInterval(() => {
        if (document.getElementById('victoryScreen').style.display === 'flex') {
            const sparkle = document.createElement('div');
            sparkle.style.position = 'absolute';
            sparkle.style.left = Math.random() * 100 + '%';
            sparkle.style.bottom = '0';
            sparkle.style.width = '4px';
            sparkle.style.height = '4px';
            sparkle.style.background = 'white';
            sparkle.style.borderRadius = '50%';
            sparkle.style.animation = 'sparkleFloat 4s linear';
            container.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 4000);
        }
    }, 150);

    // Start confetti
    const confettiCanvas = document.getElementById('confettiCanvas');
    confettiSystem = new Confetti(confettiCanvas);
    confettiSystem.start();
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update player
    updatePlayer();

    // Spawn hearts
    spawnHeart();

    // Update and draw heart trails
    for (let i = heartTrails.length - 1; i >= 0; i--) {
        heartTrails[i].update();
        heartTrails[i].draw();
        if (heartTrails[i].isDead()) {
            heartTrails.splice(i, 1);
        }
    }

    // Update and draw floating score particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }

    // Update and draw hearts
    for (let i = hearts.length - 1; i >= 0; i--) {
        hearts[i].update();
        hearts[i].draw();

        // Check collision
        if (hearts[i].collidesWith(player)) {
            const currentTime = Date.now();
            
            // Combo system - if caught within 2 seconds
            if (currentTime - lastCatchTime < 2000) {
                combo++;
            } else {
                combo = 1;
            }
            lastCatchTime = currentTime;
            
            // Update combo UI
            const comboCounter = document.getElementById('comboCounter');
            const comboNumber = document.getElementById('comboNumber');
            if (combo > 1) {
                comboCounter.style.display = 'block';
                comboNumber.textContent = combo + 'x';
                
                // Check for combo achievements
                if (combo === 5) {
                    showAchievement('Combo Streak! 💫', '5x Combo! Keep going!');
                }
                if (combo === 10) {
                    showAchievement('Perfect Harmony! 🎯', '10x Combo! Amazing!');
                }
            } else {
                comboCounter.style.display = 'none';
            }
            
            // Show message with combo
            let message = romanticMessages[score] || "I love you! 💖";
            if (combo > 1) {
                message += ` (${combo}x COMBO! 💕)`;
            }
            showMessage(message);
            
            createSparkles(hearts[i].x, hearts[i].y);
            createFloatingScore(hearts[i].x, hearts[i].y, combo);
            playPopSound();
            hearts.splice(i, 1);
            score++;
            updateHeartMeter();

            if (score >= 10) {
                setTimeout(showVictory, 1000);
            }
        }
        // Remove if off screen
        else if (hearts[i].isOffScreen()) {
            playWhooshSound();
            hearts.splice(i, 1);
            combo = 0; // Reset combo on miss
            document.getElementById('comboCounter').style.display = 'none';
        }
    }

    // Draw player
    drawPlayer();

    // Continue loop
    requestAnimationFrame(gameLoop);
}

// ==================== CREATE AMBIENT EFFECTS ====================

// Create pixel stars
function createPixelStars() {
    const container = document.getElementById('pixelStars');
    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.className = 'pixel-star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 2 + 's';
        star.style.animationDuration = (1.5 + Math.random()) + 's';
        container.appendChild(star);
    }
}

// Create pixel clouds
function createPixelClouds() {
    const container = document.getElementById('pixelClouds');
    const cloudShapes = [
        '☁️',
        '⛅',
        '🌤️'
    ];
    
    for (let i = 0; i < 8; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'pixel-cloud';
        cloud.textContent = cloudShapes[Math.floor(Math.random() * cloudShapes.length)];
        cloud.style.top = (10 + Math.random() * 40) + '%';
        cloud.style.left = '-100px';
        cloud.style.animationDelay = (i * 5) + 's';
        cloud.style.animationDuration = (25 + Math.random() * 15) + 's';
        container.appendChild(cloud);
    }
}

// Create bokeh particles
function createBokeh() {
    const container = document.getElementById('bokehContainer');
    for (let i = 0; i < 15; i++) {
        const bokeh = document.createElement('div');
        bokeh.className = 'bokeh';
        bokeh.style.width = (30 + Math.random() * 70) + 'px';
        bokeh.style.height = bokeh.style.width;
        bokeh.style.left = Math.random() * 100 + '%';
        bokeh.style.bottom = '0';
        bokeh.style.animationDelay = Math.random() * 20 + 's';
        bokeh.style.animationDuration = (15 + Math.random() * 10) + 's';
        container.appendChild(bokeh);
    }
}

// Create floating petals
function createPetals() {
    const container = document.getElementById('petalsContainer');
    for (let i = 0; i < 20; i++) {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.textContent = ['🌸', '🌺', '🌼', '💮'][Math.floor(Math.random() * 4)];
        petal.style.left = Math.random() * 100 + '%';
        petal.style.animationDelay = Math.random() * 18 + 's';
        petal.style.animationDuration = (14 + Math.random() * 8) + 's';
        container.appendChild(petal);
    }
}

// Create background hearts
function createBgHearts() {
    const container = document.getElementById('bgHearts');
    for (let i = 0; i < 25; i++) {
        const heart = document.createElement('div');
        heart.className = 'bg-heart';
        heart.textContent = ['💖', '💕', '💗', '💓', '💝'][Math.floor(Math.random() * 5)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDelay = Math.random() * 15 + 's';
        heart.style.animationDuration = (12 + Math.random() * 6) + 's';
        container.appendChild(heart);
    }
}

// Create light rays
function createLightRays() {
    const container = document.getElementById('lightRays');
    for (let i = 0; i < 8; i++) {
        const ray = document.createElement('div');
        ray.className = 'light-ray';
        ray.style.left = (i * 12.5) + '%';
        ray.style.animationDelay = (i * 1.5) + 's';
        ray.style.animationDuration = (10 + Math.random() * 4) + 's';
        container.appendChild(ray);
    }
}

// ==================== LOADING SCREEN ====================
const loadingMessages = [
    "Preparing hearts for my baby...",
    "Adding sparkles and magic...",
    "Loading our love story...",
    "Making everything perfect for you...",
    "Almost ready, my love...",
    "Get ready to catch my heart! 💖"
];

let loadingProgress = 0;
const loadingScreen = document.getElementById('loadingScreen');
const loadingBarFill = document.getElementById('loadingBarFill');
const loadingMessage = document.getElementById('loadingMessage');

function simulateLoading() {
    let messageIndex = 0;
    const loadInterval = setInterval(() => {
        loadingProgress += 16.67; // 6 steps to 100%
        loadingBarFill.style.width = loadingProgress + '%';
        
        if (messageIndex < loadingMessages.length - 1) {
            messageIndex++;
            loadingMessage.textContent = loadingMessages[messageIndex];
        }
        
        if (loadingProgress >= 100) {
            clearInterval(loadInterval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 500);
            }, 500);
        }
    }, 400);
}

// Start loading when page loads
window.addEventListener('load', () => {
    // Ensure player image is loaded
    if (playerImg.complete) {
        simulateLoading();
    } else {
        playerImg.onload = simulateLoading;
    }
});

// Initialize all effects
createPixelStars();
createPixelClouds();
createBokeh();
createPetals();
createBgHearts();
createLightRays();
