/* ================================ */
/* BahceSavas - Match-3 Game Engine */
/* ================================ */

const GameEngine = {
    canvas: null,
    ctx: null,
    boardSize: 8,
    cellSize: 0,
    board: [],
    selectedCell: null,
    isSwapping: false,
    isProcessing: false,
    isPaused: false,
    animationId: null,
    currentLevel: null,
    moves: 0,
    score: 0,
    combo: 0,
    objectives: [],
    particles: [],
    swapAnim: null,
    fallingPieces: [],
    matchedCells: [],
    scorePopups: [],
    comboText: null,

    PIECES: {
        RED:    { id: 1, color: '#FF4444', shadow: '#CC0000', emoji: '🔴', gradient: ['#FF6666','#CC0000'] },
        BLUE:   { id: 2, color: '#4488FF', shadow: '#0044CC', emoji: '🔵', gradient: ['#66AAFF','#0044CC'] },
        GREEN:  { id: 3, color: '#44CC44', shadow: '#008800', emoji: '🟢', gradient: ['#66EE66','#008800'] },
        YELLOW: { id: 4, color: '#FFCC00', shadow: '#CC9900', emoji: '🟡', gradient: ['#FFEE44','#CC9900'] },
        PURPLE: { id: 5, color: '#CC44FF', shadow: '#8800CC', emoji: '🟣', gradient: ['#DD66FF','#8800CC'] },
        ORANGE: { id: 6, color: '#FF8844', shadow: '#CC4400', emoji: '🟠', gradient: ['#FFAA66','#CC4400'] },
    },

    POWERUPS: {
        ROCKET_H: { id: 10, name: 'Yatay Roket', emoji: '🚀' },
        ROCKET_V: { id: 11, name: 'Dikey Roket', emoji: '🚀' },
        BOMB:     { id: 12, name: 'Bomba', emoji: '💣' },
        RAINBOW:  { id: 13, name: 'Gokkusagi', emoji: '🌈' },
    },

    OBSTACLES: {
        ICE:   { id: 20, name: 'Buz', layers: 1 },
        CHAIN: { id: 21, name: 'Zincir', layers: 2 },
        STONE: { id: 22, name: 'Tas', layers: 1 },
    },

    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.setupTouchEvents();
    },

    setupTouchEvents() {
        let touchStartX, touchStartY, isDragging = false;

        const getCell = (x, y) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            const cx = (x - rect.left) * scaleX;
            const cy = (y - rect.top) * scaleY;
            const col = Math.floor(cx / this.cellSize);
            const row = Math.floor(cy / this.cellSize);
            if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize) {
                return { row, col };
            }
            return null;
        };

        this.canvas.addEventListener('mousedown', (e) => {
            if (this.isProcessing || this.isPaused) return;
            const cell = getCell(e.clientX, e.clientY);
            if (cell) this.handleCellClick(cell);
            touchStartX = e.clientX;
            touchStartY = e.clientY;
            isDragging = true;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (!isDragging || this.isProcessing || this.isPaused) return;
            const dx = e.clientX - touchStartX;
            const dy = e.clientY - touchStartY;
            if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
                const cell = getCell(touchStartX, touchStartY);
                if (cell && this.selectedCell) {
                    let targetRow = this.selectedCell.row;
                    let targetCol = this.selectedCell.col;
                    if (Math.abs(dx) > Math.abs(dy)) {
                        targetCol += dx > 0 ? 1 : -1;
                    } else {
                        targetRow += dy > 0 ? 1 : -1;
                    }
                    if (targetRow >= 0 && targetRow < this.boardSize &&
                        targetCol >= 0 && targetCol < this.boardSize) {
                        this.trySwap(this.selectedCell, { row: targetRow, col: targetCol });
                    }
                    isDragging = false;
                }
            }
        });

        this.canvas.addEventListener('mouseup', () => { isDragging = false; });

        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.isProcessing || this.isPaused) return;
            const touch = e.touches[0];
            const cell = getCell(touch.clientX, touch.clientY);
            if (cell) this.handleCellClick(cell);
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            isDragging = true;
        }, { passive: false });

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!isDragging || this.isProcessing || this.isPaused) return;
            const touch = e.touches[0];
            const dx = touch.clientX - touchStartX;
            const dy = touch.clientY - touchStartY;
            if (Math.abs(dx) > 20 || Math.abs(dy) > 20) {
                if (this.selectedCell) {
                    let targetRow = this.selectedCell.row;
                    let targetCol = this.selectedCell.col;
                    if (Math.abs(dx) > Math.abs(dy)) {
                        targetCol += dx > 0 ? 1 : -1;
                    } else {
                        targetRow += dy > 0 ? 1 : -1;
                    }
                    if (targetRow >= 0 && targetRow < this.boardSize &&
                        targetCol >= 0 && targetCol < this.boardSize) {
                        this.trySwap(this.selectedCell, { row: targetRow, col: targetCol });
                    }
                    isDragging = false;
                }
            }
        }, { passive: false });

        this.canvas.addEventListener('touchend', () => { isDragging = false; });
    },

    handleCellClick(cell) {
        if (this.activeBooster) {
            this.applyBooster(cell);
            return;
        }

        if (!this.selectedCell) {
            this.selectedCell = cell;
            Audio.playButtonClick();
        } else {
            const dr = Math.abs(this.selectedCell.row - cell.row);
            const dc = Math.abs(this.selectedCell.col - cell.col);
            if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
                this.trySwap(this.selectedCell, cell);
            } else {
                this.selectedCell = cell;
                Audio.playButtonClick();
            }
        }
    },

    startLevel(levelNum) {
        const level = Levels.getLevel(levelNum);
        if (!level) return;

        this.currentLevel = level;
        this.moves = level.moves;
        this.score = 0;
        this.combo = 0;
        this.selectedCell = null;
        this.isProcessing = false;
        this.isPaused = false;
        this.particles = [];
        this.scorePopups = [];
        this.activeBooster = null;
        this.boardSize = level.boardSize || 8;

        this.objectives = level.objectives.map(obj => ({
            ...obj,
            current: 0
        }));

        this.generateBoard();
        this.removeInitialMatches();

        document.getElementById('game-level-num').textContent = 'Seviye ' + levelNum;
        const diffEl = document.getElementById('game-difficulty');
        diffEl.textContent = level.difficulty === 'easy' ? 'Kolay' :
                            level.difficulty === 'medium' ? 'Orta' : 'Zor';
        diffEl.className = 'game-difficulty ' + level.difficulty;

        this.renderObjectives();

        const gameData = Storage.getGameData();
        gameData.stats.totalGamesPlayed++;
        Storage.saveGameData(gameData);

        App.showScreen('game-screen');

        // Delay canvas resize until screen is visible
        requestAnimationFrame(() => {
            this.resizeCanvas();
            this.updateUI();
            this.render();
            this.gameLoop();
        });
    },

    resizeCanvas() {
        const container = document.querySelector('.game-board-container');
        const maxW = Math.min(container.clientWidth - 20, 500) || 400;
        const maxH = Math.min(container.clientHeight - 20, 500) || 400;
        const size = Math.min(maxW, maxH) || 400;
        this.cellSize = Math.floor(size / this.boardSize);
        this.canvas.width = this.cellSize * this.boardSize;
        this.canvas.height = this.cellSize * this.boardSize;
    },

    generateBoard() {
        const pieceKeys = Object.keys(this.PIECES);
        const numColors = this.currentLevel.colors || 6;
        const usedKeys = pieceKeys.slice(0, numColors);

        this.board = [];
        for (let r = 0; r < this.boardSize; r++) {
            this.board[r] = [];
            for (let c = 0; c < this.boardSize; c++) {
                const key = usedKeys[Math.floor(Math.random() * usedKeys.length)];
                this.board[r][c] = {
                    type: this.PIECES[key].id,
                    powerup: null,
                    obstacle: null,
                    obstacleLayer: 0,
                    offsetY: 0,
                    scale: 1,
                    alpha: 1
                };
            }
        }

        if (this.currentLevel.obstacles) {
            this.currentLevel.obstacles.forEach(obs => {
                if (obs.row < this.boardSize && obs.col < this.boardSize) {
                    this.board[obs.row][obs.col].obstacle = obs.type;
                    this.board[obs.row][obs.col].obstacleLayer = obs.layers || 1;
                }
            });
        }
    },

    removeInitialMatches() {
        let hasMatches = true;
        let iterations = 0;
        while (hasMatches && iterations < 100) {
            hasMatches = false;
            iterations++;
            for (let r = 0; r < this.boardSize; r++) {
                for (let c = 0; c < this.boardSize; c++) {
                    if (c >= 2 &&
                        this.board[r][c].type === this.board[r][c-1].type &&
                        this.board[r][c].type === this.board[r][c-2].type) {
                        this.board[r][c].type = this.getRandomPieceType();
                        hasMatches = true;
                    }
                    if (r >= 2 &&
                        this.board[r][c].type === this.board[r-1][c].type &&
                        this.board[r][c].type === this.board[r-2][c].type) {
                        this.board[r][c].type = this.getRandomPieceType();
                        hasMatches = true;
                    }
                }
            }
        }
    },

    getRandomPieceType() {
        const pieceKeys = Object.keys(this.PIECES);
        const numColors = this.currentLevel ? (this.currentLevel.colors || 6) : 6;
        const usedKeys = pieceKeys.slice(0, numColors);
        const key = usedKeys[Math.floor(Math.random() * usedKeys.length)];
        return this.PIECES[key].id;
    },

    getPieceById(id) {
        for (const key in this.PIECES) {
            if (this.PIECES[key].id === id) return this.PIECES[key];
        }
        return null;
    },

    async trySwap(cell1, cell2) {
        if (this.isProcessing) return;
        this.isProcessing = true;
        this.selectedCell = null;

        Audio.playSwap();
        await this.animateSwap(cell1, cell2);

        const temp = { ...this.board[cell1.row][cell1.col] };
        this.board[cell1.row][cell1.col] = { ...this.board[cell2.row][cell2.col] };
        this.board[cell2.row][cell2.col] = temp;

        const matches = this.findMatches();
        if (matches.length > 0) {
            this.moves--;
            this.combo = 0;
            await this.processMatches(matches);
            this.checkGameState();
        } else {
            Audio.playInvalidSwap();
            await this.animateSwap(cell2, cell1);
            const temp2 = { ...this.board[cell1.row][cell1.col] };
            this.board[cell1.row][cell1.col] = { ...this.board[cell2.row][cell2.col] };
            this.board[cell2.row][cell2.col] = temp2;
        }

        this.isProcessing = false;
        this.updateUI();
    },

    async animateSwap(cell1, cell2) {
        return new Promise(resolve => {
            const frames = 12;
            let frame = 0;
            const dx = (cell2.col - cell1.col) * this.cellSize;
            const dy = (cell2.row - cell1.row) * this.cellSize;

            const animate = () => {
                frame++;
                const t = frame / frames;
                const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

                this.swapAnim = {
                    cell1, cell2,
                    offset1: { x: dx * eased, y: dy * eased },
                    offset2: { x: -dx * eased, y: -dy * eased }
                };

                this.render();

                if (frame < frames) {
                    requestAnimationFrame(animate);
                } else {
                    this.swapAnim = null;
                    resolve();
                }
            };
            requestAnimationFrame(animate);
        });
    },

    findMatches() {
        const matched = [];

        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize - 2; c++) {
                const type = this.board[r][c].type;
                if (type === 0) continue;
                let len = 1;
                while (c + len < this.boardSize && this.board[r][c + len].type === type) len++;
                if (len >= 3) {
                    const match = { cells: [], direction: 'horizontal', length: len };
                    for (let i = 0; i < len; i++) {
                        match.cells.push({ row: r, col: c + i });
                    }
                    matched.push(match);
                    c += len - 1;
                }
            }
        }

        for (let c = 0; c < this.boardSize; c++) {
            for (let r = 0; r < this.boardSize - 2; r++) {
                const type = this.board[r][c].type;
                if (type === 0) continue;
                let len = 1;
                while (r + len < this.boardSize && this.board[r + len][c].type === type) len++;
                if (len >= 3) {
                    const match = { cells: [], direction: 'vertical', length: len };
                    for (let i = 0; i < len; i++) {
                        match.cells.push({ row: r + i, col: c });
                    }
                    matched.push(match);
                    r += len - 1;
                }
            }
        }

        return matched;
    },

    async processMatches(matches) {
        this.combo++;
        let points = 0;
        const allCells = new Set();

        matches.forEach(match => {
            match.cells.forEach(cell => {
                allCells.add(`${cell.row},${cell.col}`);
            });

            if (match.length === 4) {
                const lastCell = match.cells[match.cells.length - 1];
                const powerup = match.direction === 'horizontal' ?
                    this.POWERUPS.ROCKET_H.id : this.POWERUPS.ROCKET_V.id;
                this.board[lastCell.row][lastCell.col].powerup = powerup;
                Audio.playPowerUp();
            } else if (match.length >= 5) {
                const midCell = match.cells[Math.floor(match.cells.length / 2)];
                this.board[midCell.row][midCell.col].powerup = this.POWERUPS.RAINBOW.id;
                Audio.playPowerUp();
            }
        });

        allCells.forEach(key => {
            const [r, c] = key.split(',').map(Number);
            const cell = this.board[r][c];

            if (cell.powerup) {
                this.triggerPowerup(r, c, cell.powerup);
                cell.powerup = null;
            }

            if (cell.obstacle) {
                cell.obstacleLayer--;
                if (cell.obstacleLayer <= 0) {
                    cell.obstacle = null;
                }
            }

            this.updateObjectives(cell.type);
            points += 10 * this.combo;
            this.addParticles(c * this.cellSize + this.cellSize/2, r * this.cellSize + this.cellSize/2,
                this.getPieceById(cell.type)?.color || '#fff');
        });

        Audio.playMatch();
        if (this.combo >= 2) Audio.playCombo(this.combo);

        this.score += points;
        this.updateScoreObjectives();
        this.addScorePopup(points);

        if (this.combo >= 3) {
            this.showComboText(this.combo);
        }

        allCells.forEach(key => {
            const [r, c] = key.split(',').map(Number);
            if (!this.board[r][c].powerup) {
                this.board[r][c].type = 0;
                this.board[r][c].alpha = 0;
            }
        });

        await this.animateRemoval();
        await this.dropPieces();
        await this.fillBoard();

        const newMatches = this.findMatches();
        if (newMatches.length > 0) {
            await this.processMatches(newMatches);
        } else {
            this.combo = 0;
        }
    },

    triggerPowerup(row, col, powerupId) {
        Audio.playExplosion();

        if (powerupId === this.POWERUPS.ROCKET_H.id) {
            for (let c = 0; c < this.boardSize; c++) {
                if (c !== col) {
                    this.updateObjectives(this.board[row][c].type);
                    this.board[row][c].type = 0;
                    this.addParticles(c * this.cellSize + this.cellSize/2,
                        row * this.cellSize + this.cellSize/2, '#FF8844');
                    this.score += 15;
                }
            }
        } else if (powerupId === this.POWERUPS.ROCKET_V.id) {
            for (let r = 0; r < this.boardSize; r++) {
                if (r !== row) {
                    this.updateObjectives(this.board[r][col].type);
                    this.board[r][col].type = 0;
                    this.addParticles(col * this.cellSize + this.cellSize/2,
                        r * this.cellSize + this.cellSize/2, '#4488FF');
                    this.score += 15;
                }
            }
        } else if (powerupId === this.POWERUPS.BOMB.id) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = row + dr;
                    const nc = col + dc;
                    if (nr >= 0 && nr < this.boardSize && nc >= 0 && nc < this.boardSize) {
                        if (nr !== row || nc !== col) {
                            this.updateObjectives(this.board[nr][nc].type);
                            this.board[nr][nc].type = 0;
                            this.addParticles(nc * this.cellSize + this.cellSize/2,
                                nr * this.cellSize + this.cellSize/2, '#FFCC00');
                            this.score += 20;
                        }
                    }
                }
            }
        } else if (powerupId === this.POWERUPS.RAINBOW.id) {
            const targetType = this.getRandomPieceType();
            for (let r = 0; r < this.boardSize; r++) {
                for (let c = 0; c < this.boardSize; c++) {
                    if (this.board[r][c].type === targetType) {
                        this.updateObjectives(this.board[r][c].type);
                        this.board[r][c].type = 0;
                        this.addParticles(c * this.cellSize + this.cellSize/2,
                            r * this.cellSize + this.cellSize/2, '#CC44FF');
                        this.score += 25;
                    }
                }
            }
        }
    },

    updateObjectives(pieceType) {
        this.objectives.forEach(obj => {
            if (obj.type === 'collect' && obj.pieceType === pieceType) {
                obj.current = Math.min(obj.current + 1, obj.target);
            } else if (obj.type === 'clear_all') {
                obj.current = Math.min(obj.current + 1, obj.target);
            }
        });
        this.renderObjectives();
    },

    updateScoreObjectives() {
        this.objectives.forEach(obj => {
            if (obj.type === 'score') {
                obj.current = this.score;
            }
        });
        this.renderObjectives();
    },

    renderObjectives() {
        const container = document.getElementById('game-objectives');
        container.innerHTML = this.objectives.map(obj => {
            const piece = this.getPieceById(obj.pieceType);
            const icon = piece ? piece.emoji : (obj.type === 'score' ? '🏆' : '💎');
            const completed = obj.current >= obj.target;
            return `<div class="objective-item ${completed ? 'completed' : ''}">
                <span class="objective-icon">${icon}</span>
                <span class="objective-count">${obj.current}/${obj.target}</span>
            </div>`;
        }).join('');
    },

    async animateRemoval() {
        return new Promise(resolve => {
            let frame = 0;
            const frames = 8;
            const animate = () => {
                frame++;
                this.render();
                if (frame < frames) {
                    requestAnimationFrame(animate);
                } else {
                    resolve();
                }
            };
            requestAnimationFrame(animate);
        });
    },

    async dropPieces() {
        const drops = [];
        for (let c = 0; c < this.boardSize; c++) {
            let emptyRow = this.boardSize - 1;
            for (let r = this.boardSize - 1; r >= 0; r--) {
                if (this.board[r][c].type !== 0) {
                    if (r !== emptyRow) {
                        drops.push({ fromRow: r, toRow: emptyRow, col: c });
                        this.board[emptyRow][c] = { ...this.board[r][c] };
                        this.board[r][c] = { type: 0, powerup: null, obstacle: null, obstacleLayer: 0, offsetY: 0, scale: 1, alpha: 1 };
                        this.board[emptyRow][c].offsetY = (r - emptyRow) * this.cellSize;
                    }
                    emptyRow--;
                }
            }
        }

        if (drops.length === 0) return;

        return new Promise(resolve => {
            let frame = 0;
            const frames = 10;
            const animate = () => {
                frame++;
                const t = frame / frames;
                const eased = 1 - Math.pow(1 - t, 3);

                for (let r = 0; r < this.boardSize; r++) {
                    for (let c = 0; c < this.boardSize; c++) {
                        if (this.board[r][c].offsetY !== 0) {
                            this.board[r][c].offsetY *= (1 - eased);
                            if (Math.abs(this.board[r][c].offsetY) < 0.5) {
                                this.board[r][c].offsetY = 0;
                            }
                        }
                    }
                }

                this.render();

                if (frame < frames) {
                    requestAnimationFrame(animate);
                } else {
                    for (let r = 0; r < this.boardSize; r++) {
                        for (let c = 0; c < this.boardSize; c++) {
                            this.board[r][c].offsetY = 0;
                        }
                    }
                    resolve();
                }
            };
            requestAnimationFrame(animate);
        });
    },

    async fillBoard() {
        for (let c = 0; c < this.boardSize; c++) {
            for (let r = 0; r < this.boardSize; r++) {
                if (this.board[r][c].type === 0) {
                    this.board[r][c] = {
                        type: this.getRandomPieceType(),
                        powerup: null,
                        obstacle: null,
                        obstacleLayer: 0,
                        offsetY: -(r + 1) * this.cellSize,
                        scale: 1,
                        alpha: 1
                    };
                }
            }
        }

        return new Promise(resolve => {
            let frame = 0;
            const frames = 12;
            const animate = () => {
                frame++;
                const t = frame / frames;
                const eased = 1 - Math.pow(1 - t, 2);

                for (let r = 0; r < this.boardSize; r++) {
                    for (let c = 0; c < this.boardSize; c++) {
                        if (this.board[r][c].offsetY < 0) {
                            this.board[r][c].offsetY *= (1 - eased);
                            if (Math.abs(this.board[r][c].offsetY) < 0.5) {
                                this.board[r][c].offsetY = 0;
                            }
                        }
                    }
                }

                this.render();

                if (frame < frames) {
                    requestAnimationFrame(animate);
                } else {
                    for (let r = 0; r < this.boardSize; r++) {
                        for (let c = 0; c < this.boardSize; c++) {
                            this.board[r][c].offsetY = 0;
                        }
                    }
                    resolve();
                }
            };
            requestAnimationFrame(animate);
        });
    },

    addParticles(x, y, color) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8 - 3,
                life: 1,
                color,
                size: Math.random() * 4 + 2
            });
        }
    },

    addScorePopup(points) {
        this.scorePopups.push({
            text: '+' + points,
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            life: 1,
            vy: -2
        });
    },

    showComboText(combo) {
        const texts = ['', '', 'SUPER!', 'HARIKA!', 'MUHTESEM!', 'INANILMAZ!', 'EFSANE!'];
        this.comboText = {
            text: texts[Math.min(combo, 6)] || 'EFSANE!',
            life: 1
        };
    },

    updateParticles() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2;
            p.life -= 0.03;
            return p.life > 0;
        });

        this.scorePopups = this.scorePopups.filter(p => {
            p.y += p.vy;
            p.life -= 0.02;
            return p.life > 0;
        });

        if (this.comboText) {
            this.comboText.life -= 0.015;
            if (this.comboText.life <= 0) this.comboText = null;
        }
    },

    checkGameState() {
        const allDone = this.objectives.every(obj => obj.current >= obj.target);

        if (allDone) {
            this.levelComplete();
        } else if (this.moves <= 0) {
            this.levelFailed();
        }
    },

    levelComplete() {
        const gameData = Storage.getGameData();
        const levelNum = this.currentLevel.id;

        let stars = 1;
        if (this.score >= this.currentLevel.star2Score) stars = 2;
        if (this.score >= this.currentLevel.star3Score) stars = 3;

        const coinsEarned = 50 + (this.moves * 10) + (stars * 25);

        gameData.completedLevels[levelNum] = {
            stars: Math.max(stars, (gameData.completedLevels[levelNum]?.stars || 0)),
            bestScore: Math.max(this.score, (gameData.completedLevels[levelNum]?.bestScore || 0))
        };

        gameData.coins += coinsEarned;
        gameData.stars += stars;
        gameData.totalScore += this.score;
        gameData.stats.totalGamesWon++;
        gameData.stats.totalCoinsEarned += coinsEarned;

        if (levelNum >= gameData.currentLevel) {
            gameData.currentLevel = levelNum + 1;
        }

        Storage.saveGameData(gameData);

        if (gameData.user) {
            Storage.saveUserData(gameData.user.username, gameData);
        }

        Audio.playLevelComplete();
        this.showConfetti();

        document.getElementById('lc-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('lc-level').textContent = `Seviye ${levelNum} Tamamlandi!`;
        document.getElementById('lc-score').textContent = this.score;
        document.getElementById('lc-moves').textContent = this.moves;
        document.getElementById('lc-earned-stars').textContent = stars;
        document.getElementById('lc-coins').textContent = coinsEarned;

        setTimeout(() => {
            document.getElementById('level-complete-overlay').classList.add('active');
        }, 500);
    },

    levelFailed() {
        const gameData = Storage.getGameData();
        gameData.stats.totalGamesLost++;
        gameData.lives = Math.max(0, gameData.lives - 1);
        gameData.lastLifeLoss = Date.now();
        Storage.saveGameData(gameData);

        Audio.playLevelFail();

        document.getElementById('lf-message').textContent = 'Hamlelerin bitti! Hedeflere ulasamadin.';

        setTimeout(() => {
            document.getElementById('level-failed-overlay').classList.add('active');
        }, 500);
    },

    nextLevel() {
        document.getElementById('level-complete-overlay').classList.remove('active');
        const nextLevelNum = this.currentLevel.id + 1;
        const nextLevel = Levels.getLevel(nextLevelNum);
        if (nextLevel) {
            this.startLevel(nextLevelNum);
        } else {
            App.showToast('Tum seviyeleri tamamladin!');
            this.quitGame();
        }
    },

    restartLevel() {
        document.getElementById('level-failed-overlay').classList.remove('active');
        document.getElementById('pause-overlay').classList.remove('active');
        const gameData = Storage.getGameData();
        if (gameData.lives > 0) {
            this.startLevel(this.currentLevel.id);
        } else {
            document.getElementById('no-lives-overlay').classList.add('active');
        }
    },

    quitGame() {
        document.getElementById('level-complete-overlay').classList.remove('active');
        document.getElementById('level-failed-overlay').classList.remove('active');
        document.getElementById('pause-overlay').classList.remove('active');
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        App.showScreen('level-select');
        App.updateMenuStats();
    },

    pauseGame() {
        this.isPaused = true;
        document.getElementById('pause-overlay').classList.add('active');
    },

    resumeGame() {
        this.isPaused = false;
        document.getElementById('pause-overlay').classList.remove('active');
        this.gameLoop();
    },

    activeBooster: null,

    useBooster(type) {
        const gameData = Storage.getGameData();
        if (gameData.boosters[type] <= 0) {
            App.showToast('Bu guclendirici bitti! Magazadan satin alabilirsin.');
            return;
        }

        if (this.activeBooster === type) {
            this.activeBooster = null;
            document.querySelectorAll('.booster-btn').forEach(b => b.classList.remove('active'));
            return;
        }

        this.activeBooster = type;
        document.querySelectorAll('.booster-btn').forEach(b => b.classList.remove('active'));
        document.getElementById('booster-' + type).classList.add('active');
        App.showToast('Bir hucre sec!');
    },

    applyBooster(cell) {
        const type = this.activeBooster;
        const gameData = Storage.getGameData();

        if (type === 'hammer') {
            this.board[cell.row][cell.col].type = 0;
            this.addParticles(cell.col * this.cellSize + this.cellSize/2,
                cell.row * this.cellSize + this.cellSize/2, '#FF4444');
            Audio.playExplosion();
            this.score += 5;
        } else if (type === 'swap') {
            if (!this._swapBoosterFirst) {
                this._swapBoosterFirst = cell;
                App.showToast('Simdi degistirilecek ikinci hucreyi sec!');
                return;
            }
            const c1 = this._swapBoosterFirst;
            const temp = { ...this.board[c1.row][c1.col] };
            this.board[c1.row][c1.col] = { ...this.board[cell.row][cell.col] };
            this.board[cell.row][cell.col] = temp;
            this._swapBoosterFirst = null;
            Audio.playSwap();
        } else if (type === 'color') {
            const targetType = this.board[cell.row][cell.col].type;
            for (let r = 0; r < this.boardSize; r++) {
                for (let c = 0; c < this.boardSize; c++) {
                    if (this.board[r][c].type === targetType) {
                        this.board[r][c].type = 0;
                        this.addParticles(c * this.cellSize + this.cellSize/2,
                            r * this.cellSize + this.cellSize/2, '#CC44FF');
                        this.score += 15;
                    }
                }
            }
            Audio.playExplosion();
        } else if (type === 'shuffle') {
            const types = [];
            for (let r = 0; r < this.boardSize; r++) {
                for (let c = 0; c < this.boardSize; c++) {
                    if (this.board[r][c].type > 0) {
                        types.push(this.board[r][c].type);
                    }
                }
            }
            for (let i = types.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [types[i], types[j]] = [types[j], types[i]];
            }
            let idx = 0;
            for (let r = 0; r < this.boardSize; r++) {
                for (let c = 0; c < this.boardSize; c++) {
                    if (this.board[r][c].type > 0) {
                        this.board[r][c].type = types[idx++];
                    }
                }
            }
        }

        gameData.boosters[type]--;
        gameData.stats.totalPowerUpsUsed++;
        Storage.saveGameData(gameData);

        this.activeBooster = null;
        document.querySelectorAll('.booster-btn').forEach(b => b.classList.remove('active'));
        this.updateBoosterUI();

        setTimeout(async () => {
            await this.dropPieces();
            await this.fillBoard();
            const matches = this.findMatches();
            if (matches.length > 0) {
                await this.processMatches(matches);
            }
            this.render();
        }, 100);
    },

    updateBoosterUI() {
        const gameData = Storage.getGameData();
        document.getElementById('hammer-count').textContent = gameData.boosters.hammer;
        document.getElementById('swap-count').textContent = gameData.boosters.swap;
        document.getElementById('color-count').textContent = gameData.boosters.color;
        document.getElementById('shuffle-count').textContent = gameData.boosters.shuffle;
    },

    updateUI() {
        document.getElementById('game-moves').textContent = this.moves;
        document.getElementById('game-score').textContent = this.score;
        this.updateBoosterUI();

        if (this.moves <= 5) {
            document.getElementById('game-moves').style.color = '#FF4444';
        } else {
            document.getElementById('game-moves').style.color = '';
        }
    },

    showConfetti() {
        const container = document.createElement('div');
        container.className = 'confetti-container';
        document.body.appendChild(container);

        const colors = ['#FF4444', '#4488FF', '#44CC44', '#FFCC00', '#CC44FF', '#FF8844'];
        for (let i = 0; i < 50; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.left = Math.random() * 100 + '%';
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.animationDelay = Math.random() * 2 + 's';
            piece.style.animationDuration = (2 + Math.random() * 2) + 's';
            piece.style.width = (5 + Math.random() * 10) + 'px';
            piece.style.height = (5 + Math.random() * 10) + 'px';
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
            container.appendChild(piece);
        }

        setTimeout(() => container.remove(), 4000);
    },

    gameLoop() {
        if (this.isPaused) return;
        this.updateParticles();
        this.render();
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    },

    render() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        ctx.fillStyle = 'rgba(15, 52, 96, 0.8)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize; c++) {
                const x = c * cs;
                const y = r * cs;
                ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
                ctx.fillRect(x, y, cs, cs);

                if (this.selectedCell && this.selectedCell.row === r && this.selectedCell.col === c) {
                    ctx.strokeStyle = 'rgba(255,215,0,0.8)';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(x + 2, y + 2, cs - 4, cs - 4);
                }
            }
        }

        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize; c++) {
                const cell = this.board[r][c];
                if (cell.type === 0) continue;

                let drawX = c * cs;
                let drawY = r * cs + (cell.offsetY || 0);

                if (this.swapAnim) {
                    if (this.swapAnim.cell1.row === r && this.swapAnim.cell1.col === c) {
                        drawX += this.swapAnim.offset1.x;
                        drawY += this.swapAnim.offset1.y;
                    } else if (this.swapAnim.cell2.row === r && this.swapAnim.cell2.col === c) {
                        drawX += this.swapAnim.offset2.x;
                        drawY += this.swapAnim.offset2.y;
                    }
                }

                const piece = this.getPieceById(cell.type);
                if (piece) {
                    this.drawPiece(ctx, drawX, drawY, cs, piece, cell);
                }

                if (cell.obstacle) {
                    this.drawObstacle(ctx, drawX, drawY, cs, cell);
                }
            }
        }

        this.particles.forEach(p => {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        });

        this.scorePopups.forEach(p => {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = '#FFD700';
            ctx.font = `bold ${24 * (2 - p.life)}px 'Fredoka One'`;
            ctx.textAlign = 'center';
            ctx.fillText(p.text, p.x, p.y);
            ctx.globalAlpha = 1;
        });

        if (this.comboText) {
            ctx.globalAlpha = this.comboText.life;
            ctx.fillStyle = '#FFD700';
            ctx.font = `bold 36px 'Fredoka One'`;
            ctx.textAlign = 'center';
            ctx.strokeStyle = 'rgba(0,0,0,0.5)';
            ctx.lineWidth = 3;
            ctx.strokeText(this.comboText.text, this.canvas.width / 2, this.canvas.height / 2);
            ctx.fillText(this.comboText.text, this.canvas.width / 2, this.canvas.height / 2);
            ctx.globalAlpha = 1;
        }
    },

    drawPiece(ctx, x, y, size, piece, cell) {
        const padding = 4;
        const radius = Math.max(1, (size - padding * 2) / 2);
        const cx = x + size / 2;
        const cy = y + size / 2;

        ctx.globalAlpha = cell.alpha !== undefined ? cell.alpha : 1;

        const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, 0, cx, cy, radius);
        grad.addColorStop(0, piece.gradient[0]);
        grad.addColorStop(1, piece.gradient[1]);

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx - radius * 0.25, cy - radius * 0.25, radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fill();

        if (cell.powerup) {
            ctx.font = `${size * 0.4}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let emoji = '💣';
            if (cell.powerup === this.POWERUPS.ROCKET_H.id) emoji = '➡️';
            else if (cell.powerup === this.POWERUPS.ROCKET_V.id) emoji = '⬇️';
            else if (cell.powerup === this.POWERUPS.RAINBOW.id) emoji = '🌈';
            ctx.fillText(emoji, cx, cy);

            ctx.beginPath();
            ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    },

    drawObstacle(ctx, x, y, size, cell) {
        const padding = 2;

        if (cell.obstacle === this.OBSTACLES.ICE.id) {
            ctx.fillStyle = 'rgba(173, 216, 230, 0.5)';
            ctx.fillRect(x + padding, y + padding, size - padding * 2, size - padding * 2);
            ctx.strokeStyle = 'rgba(135, 206, 250, 0.8)';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + padding, y + padding, size - padding * 2, size - padding * 2);
        } else if (cell.obstacle === this.OBSTACLES.CHAIN.id) {
            ctx.strokeStyle = `rgba(169, 169, 169, ${0.4 + cell.obstacleLayer * 0.3})`;
            ctx.lineWidth = 3;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(x + size * 0.3 + i * size * 0.2, y + size * 0.5,
                    size * 0.15, 0, Math.PI * 2);
                ctx.stroke();
            }
        } else if (cell.obstacle === this.OBSTACLES.STONE.id) {
            ctx.fillStyle = 'rgba(128, 128, 128, 0.7)';
            ctx.fillRect(x + padding, y + padding, size - padding * 2, size - padding * 2);
            ctx.strokeStyle = 'rgba(96, 96, 96, 0.9)';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + padding, y + padding, size - padding * 2, size - padding * 2);
        }
    }
};
