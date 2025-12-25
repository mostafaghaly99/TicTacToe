/**
 * Tic-Tac-Toe Pro Logic
 * Authors: Mostafa Mohamed Ghaly & Youssef Ezzat Mohamed
 */

// --- Game Configuration & State ---
const state = {
    view: 'about', // about, setup, game
    mode: 'pve',   // pve, pvp
    difficulty: 'medium', // easy, medium, hard
    maxRounds: 1,
    currentRound: 1,
    scores: { x: 0, o: 0 },
    board: Array(9).fill(null),
    currentPlayer: 'x', // x starts
    gameActive: false,
    seriesWinner: null
};

// --- DOM Elements ---
const sections = {
    about: document.getElementById('about-section'),
    setup: document.getElementById('setup-section'),
    game: document.getElementById('game-section')
};

const btns = {
    start: document.getElementById('start-btn'),
    launch: document.getElementById('launch-game-btn'),
    back: document.getElementById('back-to-about'),
    quit: document.getElementById('quit-game'),
    nextAction: document.getElementById('next-action-btn')
};

const display = {
    scoreX: document.getElementById('score-x'),
    scoreO: document.getElementById('score-o'),
    currentRound: document.getElementById('current-round'),
    totalRounds: document.getElementById('total-rounds'),
    status: document.getElementById('status-message'),
    board: document.getElementById('board'),
    overlay: document.getElementById('result-overlay'),
    winnerTitle: document.getElementById('winner-title'),
    winnerMsg: document.getElementById('winner-msg')
};

// --- Navigation Logic ---
// --- Navigation Logic ---
function switchSection(target) {
    const current = document.querySelector('section:not(.hidden-section)');

    if (current) {
        current.classList.add('fade-out');
        setTimeout(() => {
            current.classList.add('hidden-section');
            current.classList.remove('fade-out');

            const next = sections[target];
            next.classList.add('fade-out'); // Start hidden
            next.classList.remove('hidden-section');

            // Trigger reflow
            void next.offsetWidth;

            next.classList.remove('fade-out'); // Fade in
            state.view = target;
        }, 500); // Wait for transition
    } else {
        // Initial load or safety fallback
        Object.values(sections).forEach(sec => sec.classList.add('hidden-section'));
        sections[target].classList.remove('hidden-section');
        state.view = target;
    }
}

btns.start.addEventListener('click', () => switchSection('setup'));
btns.back.addEventListener('click', () => switchSection('about'));
btns.quit.addEventListener('click', () => {
    resetSeries();
    display.overlay.classList.add('hidden');
    switchSection('about');
});

// --- Setup Logic ---
// Handle Option Selection
document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const parent = btn.parentElement;
        parent.querySelectorAll('.option-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Logic to update state based on selection
        if (btn.dataset.mode) {
            state.mode = btn.dataset.mode;
            const diffGroup = document.getElementById('difficulty-group');
            diffGroup.style.display = state.mode === 'pvp' ? 'none' : 'block';
        }
        if (btn.dataset.diff) state.difficulty = btn.dataset.diff;
        if (btn.dataset.rounds) state.maxRounds = parseInt(btn.dataset.rounds);
    });
});

btns.launch.addEventListener('click', () => {
    resetSeries();
    switchSection('game');
    initGame();
});

// --- Game Logic ---

function resetSeries() {
    state.currentRound = 1;
    state.scores = { x: 0, o: 0 };
    state.seriesWinner = null;
    updateScoreBoard();
}

function initGame() {
    state.board.fill(null);
    state.currentPlayer = 'x';
    state.gameActive = true;
    display.board.innerHTML = '';

    // Create Board
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.addEventListener('click', handleCellClick);
        display.board.appendChild(cell);
    }

    updateScoreBoard();
    updateStatus();
    display.overlay.classList.add('hidden');
}

function updateScoreBoard() {
    display.scoreX.innerText = state.scores.x;
    display.scoreO.innerText = state.scores.o;
    display.currentRound.innerText = state.currentRound;
    display.totalRounds.innerText = state.maxRounds;

    document.querySelector('.player.p1').classList.toggle('active-turn', state.currentPlayer === 'x');
    document.querySelector('.player.p2').classList.toggle('active-turn', state.currentPlayer === 'o');
}

function updateStatus() {
    display.status.innerText = `دور اللاعب ${state.currentPlayer.toUpperCase()}`;
}

function handleCellClick(e) {
    const idx = e.target.dataset.index;

    if (!state.gameActive || state.board[idx]) return;

    makeMove(idx, state.currentPlayer);

    if (state.gameActive && state.mode === 'pve' && state.currentPlayer === 'o') {
        setTimeout(aiMove, 500); // Artificial delay for realism
    }
}

function makeMove(idx, player) {
    state.board[idx] = player;
    const cell = display.board.children[idx];
    cell.classList.add(player);
    cell.innerText = player.toUpperCase();

    if (checkWin(state.board, player)) {
        endRound(player);
    } else if (state.board.every(c => c !== null)) {
        endRound('draw');
    } else {
        state.currentPlayer = state.currentPlayer === 'x' ? 'o' : 'x';
        updateStatus();
        updateScoreBoard();
    }
}

function checkWin(board, player) {
    const wins = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    const winningCombo = wins.find(combo =>
        combo.every(i => board[i] === player)
    );

    if (winningCombo) {
        if (state.gameActive) { // Only highlight if it's the real board
            winningCombo.forEach(i => display.board.children[i].classList.add('winner'));
        }
        return true;
    }
    return false;
}

function endRound(result) {
    state.gameActive = false;
    let title = "";
    let msg = "";

    if (result === 'draw') {
        title = "تعـــادل!";
        msg = "لا فائز في هذه الجولة";
    } else {
        title = "الجولة انتهت!";
        msg = `الفائز هو ${result.toUpperCase()}`;
        state.scores[result]++;
    }

    updateScoreBoard();

    // Check Series End
    const isSeriesEnd = checkSeriesEnd();

    if (isSeriesEnd) {
        btns.nextAction.innerText = "إنهاء وخروج";
        btns.nextAction.onclick = () => {
            display.overlay.classList.add('hidden');
            switchSection('about');
        };

        let winner = state.scores.x > state.scores.o ? "X" : (state.scores.o > state.scores.x ? "O" : "Draw");
        // Check if one won
        if (state.scores.x === state.scores.o) {
            title = "تعادل في السلسلة!";
            msg = `النتيجة ${state.scores.x} - ${state.scores.o}`;
        } else {
            title = `بطل السلسلة هو ${winner}!`;
            msg = `النتيجة النهائية ${state.scores.x} - ${state.scores.o}`;
        }
    } else {
        btns.nextAction.innerText = "الجولة التالية";
        btns.nextAction.onclick = () => {
            state.currentRound++;
            initGame();
        };
    }

    // Show Overlay
    setTimeout(() => {
        display.winnerTitle.innerText = title;
        display.winnerMsg.innerText = msg;
        display.overlay.classList.remove('hidden');
    }, 500);
}

function checkSeriesEnd() {
    // 1. If played all rounds
    if (state.currentRound >= state.maxRounds) return true;

    // 2. If mathematically impossible to catch up (Majority rule)
    const roundsLeft = state.maxRounds - state.currentRound;
    const leaderScore = Math.max(state.scores.x, state.scores.o);
    const loserScore = Math.min(state.scores.x, state.scores.o);

    if (leaderScore > loserScore + roundsLeft) return true;

    return false;
}

// --- AI Logic ---
function aiMove() {
    if (!state.gameActive) return;

    let idx;
    if (state.difficulty === 'easy') {
        idx = getRandomMove();
    } else if (state.difficulty === 'medium') {
        // 50% chance to be smart, 50% random, or blocking only
        Math.random() > 0.3 ? idx = getBestMove(2) : idx = getRandomMove(); // Reduced depth for medium
    } else {
        idx = getBestMove(Infinity); // Unbeatable
    }

    makeMove(idx, 'o');
}

function getRandomMove() {
    const available = state.board.map((v, i) => v === null ? i : null).filter(v => v !== null);
    return available[Math.floor(Math.random() * available.length)];
}

function getBestMove(depthLimit) {
    // Minimax implementation
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < 9; i++) {
        if (state.board[i] === null) {
            state.board[i] = 'o';
            let score = minimax(state.board, 0, false);
            state.board[i] = null;
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(board, depth, isMaximizing) {
    if (checkWin(board, 'o')) return 10 - depth;
    if (checkWin(board, 'x')) return depth - 10;
    if (board.every(c => c !== null)) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'o';
                let score = minimax(board, depth + 1, false);
                board[i] = null;
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'x';
                let score = minimax(board, depth + 1, true);
                board[i] = null;
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}
