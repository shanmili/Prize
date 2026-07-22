// --- GLOBAL TOURNAMENT STATE ---
let completedGames = 0; // 0 to 5

// DOM Setup
const scenes = document.querySelectorAll('.scene');
function showScene(id) {
    scenes.forEach(s => s.classList.remove('active'));
    setTimeout(() => document.getElementById(id).classList.add('active'), 100);
}

// Audio & Effects
function spawnConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = ''; 
    const colors = ['#ff2f92', '#00e5c7', '#33ff77', '#f4e8cf'];
    for (let i = 0; i < 150; i++) {
        const isCash = Math.random() > 0.70; 
        const conf = document.createElement('div');
        conf.className = isCash ? 'cash' : 'confetti';
        if(!isCash) conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.animationDuration = (Math.random() * 3 + 2) + 's';
        conf.style.animationDelay = (Math.random() * 1.5) + 's';
        container.appendChild(conf);
    }
    playConfettiSound();
}

function playConfettiSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [784, 988, 1175];

    notes.forEach((freq, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        const start = audioCtx.currentTime + index * 0.07;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
    });
}

function playGunshotSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 1.5, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioCtx.createBufferSource(); noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 800;
    const gainNode = audioCtx.createGain(); gainNode.gain.setValueAtTime(1.5, audioCtx.currentTime); gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
    noise.connect(filter); filter.connect(gainNode); gainNode.connect(audioCtx.destination);
    noise.start();
}

function eliminatePlayer() {
    document.body.style.backgroundColor = "var(--red)";
    playGunshotSound();
    setTimeout(() => {
        document.body.style.backgroundColor = "var(--dark)";
        showScene('scene-eliminated');
    }, 150);
}

// --- PUZZLE LOGIC ---
const btnNextGame = document.getElementById('next-game-btn');
function updatePuzzleAndShow() {
    if (completedGames > 0) {
        document.getElementById(`piece-${completedGames}`).classList.add('collected');
    }
    if (completedGames === 5) {
        btnNextGame.innerText = "OPEN PRIZE";
        btnNextGame.style.backgroundColor = "var(--gold)";
        btnNextGame.style.color = "var(--dark)";
    } else {
        btnNextGame.innerText = `START GAME ${completedGames + 1}`;
    }
    showScene('scene-puzzle');
}

btnNextGame.addEventListener('click', () => {
    if (completedGames === 0) startGame1();
    else if (completedGames === 1) startGame2();
    else if (completedGames === 2) startGame3();
    else if (completedGames === 3) startGame4();
    else if (completedGames === 4) startGame5();
    else if (completedGames === 5) showScene('scene-gift');
});

// --- START (INVITATION) ---
let cardFlipped = false;
document.getElementById('invite-card').addEventListener('click', () => {
    if (!cardFlipped) {
        document.getElementById('symbols').style.display = 'none';
        document.getElementById('invite-msg').style.display = 'block';
        document.getElementById('card-hint').innerText = 'CLICK TO ENTER';
        cardFlipped = true;
    } else {
        updatePuzzleAndShow(); 
    }
});

// --- GAME 1: CATCH BULBASAUR ---
let bulbaScore = 0;
let bulbaTime = 12;
let bulbaTimer, bulbaJumpTimer;
const bulbasaur = document.getElementById('bulbasaur');

function startGame1() {
    showScene('scene-game-1');
    bulbaScore = 0;
    bulbaTime = 12;
    document.getElementById('bulba-score').innerText = `SCORE: ${bulbaScore}/5`;
    document.getElementById('bulba-timer').innerText = `TIME: ${bulbaTime}`;
    bulbasaur.style.display = 'none';

    clearInterval(bulbaTimer);
    clearInterval(bulbaJumpTimer);

    bulbaTimer = setInterval(() => {
        bulbaTime--;
        document.getElementById('bulba-timer').innerText = `TIME: ${bulbaTime}`;
        if (bulbaTime <= 0) {
            clearInterval(bulbaTimer);
            clearInterval(bulbaJumpTimer);
            bulbasaur.style.display = 'none';
            eliminatePlayer();
        }
    }, 1000);

    bulbaJumpTimer = setInterval(moveBulbasaur, 900);
    moveBulbasaur();
}

function moveBulbasaur() {
    const board = document.getElementById('bulba-board');
    const maxX = board.clientWidth - 128;
    const maxY = board.clientHeight - 104;
    
    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * maxY);

    bulbasaur.style.left = randomX + 'px';
    bulbasaur.style.top = randomY + 'px';
    bulbasaur.style.display = 'block';
}

bulbasaur.addEventListener('mousedown', () => {
    bulbaScore++;
    document.getElementById('bulba-score').innerText = `SCORE: ${bulbaScore}/5`;
    bulbasaur.style.display = 'none';

    if (bulbaScore >= 5) {
        clearInterval(bulbaTimer);
        clearInterval(bulbaJumpTimer);
        bulbasaur.style.display = 'none';
        completedGames = 1;
        setTimeout(updatePuzzleAndShow, 800);
    } else {
        moveBulbasaur();
    }
});

// --- GAME 2: DALGONA ---
let dClicks = 0; let dTime = 10; let dTimer, dOver = false;
function startGame2() {
    showScene('scene-game-2');
    dClicks = 0; dTime = 10; dOver = false;
    document.getElementById('dalgona-progress').style.width = '0%';
    document.getElementById('dalgona-timer-display').innerText = `TIME: ${dTime}`;
    
    dTimer = setInterval(() => {
        if(dOver) return;
        dTime--;
        document.getElementById('dalgona-timer-display').innerText = `TIME: ${dTime}`;
        if(dTime <= 0) { dOver = true; clearInterval(dTimer); eliminatePlayer(); }
    }, 1000);
}

document.getElementById('dalgona-star').addEventListener('mousedown', (e) => {
    if(dOver) return;
    e.stopPropagation(); 
    dClicks++;
    document.getElementById('dalgona-progress').style.width = (dClicks * 10) + '%';
    if(dClicks >= 10) {
        dOver = true; clearInterval(dTimer);
        completedGames = 2; setTimeout(updatePuzzleAndShow, 1000);
    }
});

document.getElementById('dalgona-cookie').addEventListener('mousedown', () => {
    if(dOver) return;
    dOver = true; clearInterval(dTimer);
    document.getElementById('dalgona-crack').classList.add('broken');
    setTimeout(eliminatePlayer, 500);
});

// --- GAME 3: SEGREGATE THE POISON ---
let poisonScore = 0;
let poisonTime = 15;
let poisonTimer = null;
let currentItemData = null;
let poisonOver = false;

const sortingItems = [
    { icon: '🌿', type: 'med' },
    { icon: '🍵', type: 'med' },
    { icon: '🌱', type: 'med' },
    { icon: '☠️', type: 'poi' },
    { icon: '🧪', type: 'poi' },
    { icon: '🐍', type: 'poi' }
];

function startGame3() {
    showScene('scene-game-3');
    poisonScore = 0;
    poisonTime = 15;
    poisonOver = false;
    document.getElementById('poison-score').innerText = `SORTED: ${poisonScore}/5`;
    document.getElementById('poison-timer').innerText = `TIME: ${poisonTime}`;

    clearInterval(poisonTimer);
    poisonTimer = setInterval(() => {
        if(poisonOver) return;
        poisonTime--;
        document.getElementById('poison-timer').innerText = `TIME: ${poisonTime}`;
        if (poisonTime <= 0) {
            poisonOver = true;
            clearInterval(poisonTimer);
            eliminatePlayer();
        }
    }, 1000);

    spawnNextItem();
}

function spawnNextItem() {
    if(poisonOver) return;
    const randomIndex = Math.floor(Math.random() * sortingItems.length);
    currentItemData = sortingItems[randomIndex];
    document.getElementById('current-item').innerText = currentItemData.icon;
}

function checkSort(playerChoice) {
    if(poisonOver) return;

    if (playerChoice === currentItemData.type) {
        poisonScore++;
        document.getElementById('poison-score').innerText = `SORTED: ${poisonScore}/5`;

        if (poisonScore >= 5) {
            poisonOver = true;
            clearInterval(poisonTimer);
            completedGames = 3;
            setTimeout(updatePuzzleAndShow, 800);
        } else {
            spawnNextItem();
        }
    } else {
        poisonOver = true;
        clearInterval(poisonTimer);
        eliminatePlayer();
    }
}

document.getElementById('btn-med').addEventListener('click', () => checkSort('med'));
document.getElementById('btn-poi').addEventListener('click', () => checkSort('poi'));

// --- GAME 4: CRYPTO TRADING ---
let cFunds = 100, cCoins = 0, cPrice = 50;
let cTime = 45, cTimer, cPriceTimer, cOver = false;

function startGame4() {
    showScene('scene-game-4');
    cFunds = 100; cCoins = 0; cPrice = 50;
    cTime = 45; cOver = false;
    updateCryptoUI();
    
    cTimer = setInterval(() => {
        if(cOver) return;
        cTime--;
        document.getElementById('crypto-timer-display').innerText = `TIME: ${cTime}`;
        if(cTime <= 0) { cOver = true; clearInterval(cTimer); clearInterval(cPriceTimer); eliminatePlayer(); }
    }, 1000);

    cPriceTimer = setInterval(() => {
        if(cOver) return;
        cPrice = Math.floor(Math.random() * 140) + 10;
        document.getElementById('crypto-price').innerText = cPrice;
    }, 1200);
}

function updateCryptoUI() {
    document.getElementById('crypto-funds').innerText = cFunds;
    document.getElementById('crypto-coins').innerText = cCoins;
    document.getElementById('crypto-price').innerText = cPrice;
}

document.getElementById('btn-buy').addEventListener('click', () => {
    if(cOver) return;
    if(cFunds >= cPrice) {
        cFunds -= cPrice;
        cCoins++;
        updateCryptoUI();
    }
});

document.getElementById('btn-sell').addEventListener('click', () => {
    if(cOver) return;
    if(cCoins >= 1) {
        cCoins--;
        cFunds += cPrice;
        updateCryptoUI();
        if(cFunds >= 500) {
            cOver = true; clearInterval(cTimer); clearInterval(cPriceTimer);
            completedGames = 4; setTimeout(updatePuzzleAndShow, 1000);
        }
    }
});

// --- GAME 5: BLOW OUT THE CANDLES ---
let candleScore = 0;
let candleTime = 20;
let candleTimer = null;
let candleSpawnInterval = null;
let candleOver = false;

function startGame5() {
    showScene('scene-game-5');
    candleScore = 0;
    candleTime = 20;
    candleOver = false;
    document.getElementById('candle-score').innerText = `EXTINGUISHED: ${candleScore}/8`;
    document.getElementById('candle-timer').innerText = `TIME: ${candleTime}`;
    
    const board = document.getElementById('candle-board');
    board.innerHTML = '';

    clearInterval(candleTimer);
    clearInterval(candleSpawnInterval);

    candleTimer = setInterval(() => {
        if(candleOver) return;
        candleTime--;
        document.getElementById('candle-timer').innerText = `TIME: ${candleTime}`;
        if (candleTime <= 0) {
            candleOver = true;
            clearInterval(candleTimer);
            clearInterval(candleSpawnInterval);
            eliminatePlayer();
        }
    }, 1000);

    candleSpawnInterval = setInterval(spawnPlayableCandle, 1100);
    spawnPlayableCandle();
}

function spawnPlayableCandle() {
    if(candleOver) return;
    const board = document.getElementById('candle-board');
    if (board.children.length >= 4) return;

    const maxX = board.clientWidth - 45;
    const maxY = board.clientHeight - 60;
    
    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * maxY);

    const candleEl = document.createElement('div');
    candleEl.className = 'playable-candle';
    candleEl.style.left = randomX + 'px';
    candleEl.style.top = randomY + 'px';

    const flameEl = document.createElement('div');
    flameEl.className = 'playable-flame';
    
    const waxEl = document.createElement('div');
    waxEl.className = 'playable-wax';

    candleEl.appendChild(flameEl);
    candleEl.appendChild(waxEl);

    candleEl.addEventListener('mousedown', () => {
        if(candleOver) return;
        candleEl.remove();
        candleScore++;
        document.getElementById('candle-score').innerText = `EXTINGUISHED: ${candleScore}/8`;

        if (candleScore >= 8) {
            candleOver = true;
            clearInterval(candleTimer);
            clearInterval(candleSpawnInterval);
            board.innerHTML = '';
            completedGames = 5;
            setTimeout(updatePuzzleAndShow, 800);
        }
    });

    board.appendChild(candleEl);

    setTimeout(() => {
        if(candleEl.parentNode) {
            candleEl.remove();
        }
    }, 2500);
}

// --- THE GIFT & FINAL SCENES ---
document.getElementById('gift-wrapper').addEventListener('click', () => {
    document.getElementById('gift-wrapper').classList.add('open');
    setTimeout(() => {
        showScene('scene-letter');
        spawnConfetti(); 
    }, 1000);
});

// --- CARD FLIP LOGIC ---
const flipContainer = document.getElementById('flip-container');
flipContainer.addEventListener('click', () => {
    flipContainer.classList.toggle('flipped');
});

const cardXBtn = document.getElementById('card-x-btn');
cardXBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    document.body.style.backgroundColor = "var(--cream)";
    document.getElementById('confetti-container').innerHTML = '';
    playGunshotSound();
    setTimeout(() => {
        document.body.style.backgroundColor = "var(--dark)";
        showScene('scene-eliminated');
    }, 150);
});