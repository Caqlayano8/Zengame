/* ============================ */
/* BahceSavas - Level Definitions */
/* ============================ */

const Levels = {
    data: [],

    init() {
        this.generateLevels();
    },

    generateLevels() {
        this.data = [];

        // Level 1-10: Easy tutorial levels
        this.addLevel(1, 'easy', 25, 5, { objectives: [{ type: 'score', target: 500, pieceType: null }], colors: 4, star2Score: 800, star3Score: 1200 });
        this.addLevel(2, 'easy', 25, 5, { objectives: [{ type: 'collect', target: 10, pieceType: 1 }], colors: 4, star2Score: 1000, star3Score: 1500 });
        this.addLevel(3, 'easy', 22, 5, { objectives: [{ type: 'collect', target: 8, pieceType: 2 }], colors: 4, star2Score: 900, star3Score: 1400 });
        this.addLevel(4, 'easy', 22, 5, { objectives: [{ type: 'collect', target: 10, pieceType: 1 }, { type: 'collect', target: 10, pieceType: 3 }], colors: 5, star2Score: 1200, star3Score: 1800 });
        this.addLevel(5, 'easy', 20, 6, { objectives: [{ type: 'score', target: 1000, pieceType: null }], colors: 5, star2Score: 1500, star3Score: 2200 });
        this.addLevel(6, 'easy', 20, 6, { objectives: [{ type: 'collect', target: 15, pieceType: 4 }], colors: 5, star2Score: 1200, star3Score: 1800 });
        this.addLevel(7, 'easy', 18, 6, { objectives: [{ type: 'collect', target: 12, pieceType: 2 }, { type: 'collect', target: 12, pieceType: 5 }], colors: 5, star2Score: 1500, star3Score: 2000 });
        this.addLevel(8, 'easy', 18, 7, { objectives: [{ type: 'score', target: 1500, pieceType: null }], colors: 5, star2Score: 2000, star3Score: 2800 });
        this.addLevel(9, 'easy', 16, 7, { objectives: [{ type: 'collect', target: 20, pieceType: 3 }], colors: 5, star2Score: 1800, star3Score: 2500 });
        this.addLevel(10, 'easy', 16, 7, { objectives: [{ type: 'collect', target: 15, pieceType: 1 }, { type: 'score', target: 1000, pieceType: null }], colors: 5, star2Score: 2000, star3Score: 3000 });

        // Level 11-20: Easy-Medium transition
        this.addLevel(11, 'easy', 20, 8, { objectives: [{ type: 'collect', target: 20, pieceType: 6 }], colors: 6, star2Score: 2000, star3Score: 3000 });
        this.addLevel(12, 'medium', 18, 8, { objectives: [{ type: 'collect', target: 18, pieceType: 1 }, { type: 'collect', target: 18, pieceType: 4 }], colors: 6, star2Score: 2500, star3Score: 3500 });
        this.addLevel(13, 'medium', 18, 8, { objectives: [{ type: 'score', target: 2500, pieceType: null }], colors: 6, star2Score: 3000, star3Score: 4000 });
        this.addLevel(14, 'medium', 16, 8, { objectives: [{ type: 'collect', target: 25, pieceType: 2 }], colors: 6, star2Score: 2500, star3Score: 3500, obstacles: [{ row: 2, col: 2, type: 20, layers: 1 }, { row: 2, col: 5, type: 20, layers: 1 }, { row: 5, col: 2, type: 20, layers: 1 }, { row: 5, col: 5, type: 20, layers: 1 }] });
        this.addLevel(15, 'medium', 16, 8, { objectives: [{ type: 'collect', target: 20, pieceType: 3 }, { type: 'collect', target: 20, pieceType: 5 }], colors: 6, star2Score: 3000, star3Score: 4000 });
        this.addLevel(16, 'medium', 15, 8, { objectives: [{ type: 'score', target: 3000, pieceType: null }], colors: 6, star2Score: 3500, star3Score: 5000, obstacles: [{ row: 3, col: 3, type: 20, layers: 1 }, { row: 3, col: 4, type: 20, layers: 1 }, { row: 4, col: 3, type: 20, layers: 1 }, { row: 4, col: 4, type: 20, layers: 1 }] });
        this.addLevel(17, 'medium', 15, 8, { objectives: [{ type: 'collect', target: 30, pieceType: 1 }], colors: 6, star2Score: 3000, star3Score: 4500 });
        this.addLevel(18, 'medium', 14, 8, { objectives: [{ type: 'collect', target: 22, pieceType: 4 }, { type: 'collect', target: 22, pieceType: 6 }], colors: 6, star2Score: 3500, star3Score: 5000 });
        this.addLevel(19, 'medium', 14, 8, { objectives: [{ type: 'score', target: 3500, pieceType: null }], colors: 6, star2Score: 4000, star3Score: 5500, obstacles: [{ row: 1, col: 1, type: 21, layers: 2 }, { row: 1, col: 6, type: 21, layers: 2 }, { row: 6, col: 1, type: 21, layers: 2 }, { row: 6, col: 6, type: 21, layers: 2 }] });
        this.addLevel(20, 'medium', 14, 8, { objectives: [{ type: 'collect', target: 25, pieceType: 2 }, { type: 'collect', target: 25, pieceType: 3 }, { type: 'score', target: 2000, pieceType: null }], colors: 6, star2Score: 4000, star3Score: 6000 });

        // Level 21-35: Medium levels with obstacles
        for (let i = 21; i <= 35; i++) {
            const moves = Math.max(10, 22 - Math.floor(i / 3));
            const objectives = this.generateObjectives(i, 'medium');
            const obstacles = this.generateObstacles(i, 'medium');
            this.addLevel(i, 'medium', moves, 8, {
                objectives,
                colors: 6,
                star2Score: 3000 + i * 100,
                star3Score: 4500 + i * 150,
                obstacles
            });
        }

        // Level 36-50: Hard levels
        for (let i = 36; i <= 50; i++) {
            const moves = Math.max(8, 18 - Math.floor(i / 5));
            const objectives = this.generateObjectives(i, 'hard');
            const obstacles = this.generateObstacles(i, 'hard');
            this.addLevel(i, 'hard', moves, 8, {
                objectives,
                colors: 6,
                star2Score: 4000 + i * 120,
                star3Score: 6000 + i * 180,
                obstacles
            });
        }

        // Level 51-60: Extra hard bonus levels
        for (let i = 51; i <= 60; i++) {
            const moves = Math.max(8, 15 - Math.floor(i / 8));
            const objectives = this.generateObjectives(i, 'hard');
            const obstacles = this.generateObstacles(i, 'hard');
            this.addLevel(i, 'hard', moves, 8, {
                objectives,
                colors: 6,
                star2Score: 5000 + i * 150,
                star3Score: 8000 + i * 200,
                obstacles
            });
        }
    },

    addLevel(id, difficulty, moves, boardSize, config) {
        this.data.push({
            id,
            difficulty,
            moves,
            boardSize,
            objectives: config.objectives,
            colors: config.colors || 6,
            star2Score: config.star2Score,
            star3Score: config.star3Score,
            obstacles: config.obstacles || []
        });
    },

    generateObjectives(level, difficulty) {
        const objectives = [];
        const pieceTypes = [1, 2, 3, 4, 5, 6];

        if (difficulty === 'medium') {
            if (level % 3 === 0) {
                objectives.push({ type: 'score', target: 2000 + level * 80, pieceType: null });
            }
            const numCollect = level % 2 === 0 ? 2 : 1;
            for (let i = 0; i < numCollect; i++) {
                const pt = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
                objectives.push({ type: 'collect', target: 15 + Math.floor(level / 3) * 2, pieceType: pt });
            }
        } else {
            if (level % 4 === 0) {
                objectives.push({ type: 'score', target: 3500 + level * 100, pieceType: null });
            }
            const numCollect = level % 3 === 0 ? 3 : 2;
            for (let i = 0; i < numCollect; i++) {
                const pt = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
                objectives.push({ type: 'collect', target: 20 + Math.floor(level / 4) * 3, pieceType: pt });
            }
        }

        return objectives;
    },

    generateObstacles(level, difficulty) {
        const obstacles = [];
        const numObs = difficulty === 'medium' ?
            Math.min(6, Math.floor(level / 5)) :
            Math.min(10, Math.floor(level / 3));

        const obstacleTypes = [20, 21, 22];

        for (let i = 0; i < numObs; i++) {
            let row, col;
            do {
                row = Math.floor(Math.random() * 6) + 1;
                col = Math.floor(Math.random() * 6) + 1;
            } while (obstacles.some(o => o.row === row && o.col === col));

            const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
            obstacles.push({
                row, col, type,
                layers: type === 21 ? 2 : 1
            });
        }

        return obstacles;
    },

    getLevel(id) {
        return this.data.find(l => l.id === id) || null;
    },

    getLevelsByDifficulty(diff) {
        if (diff === 'all') return this.data;
        return this.data.filter(l => l.difficulty === diff);
    },

    getTotalLevels() {
        return this.data.length;
    }
};
