/* ================================ */
/* BahceSavas - Storage Manager     */
/* ================================ */

const Storage = {
    PREFIX: 'bahcesavas_',

    defaultData: {
        user: null,
        coins: 500,
        stars: 0,
        lives: 5,
        maxLives: 5,
        lastLifeLoss: null,
        lifeRegenMinutes: 30,
        currentLevel: 1,
        completedLevels: {},
        totalScore: 0,
        gardenItems: {},
        gardenLevel: 1,
        boosters: {
            hammer: 3,
            swap: 3,
            color: 3,
            shuffle: 1
        },
        isPremium: false,
        settings: {
            sfx: true,
            music: true,
            notifications: true,
            vibration: true,
            language: 'tr'
        },
        stats: {
            totalGamesPlayed: 0,
            totalGamesWon: 0,
            totalGamesLost: 0,
            totalMatchesMade: 0,
            totalPowerUpsUsed: 0,
            longestStreak: 0,
            totalCoinsEarned: 0,
            totalCoinsSpent: 0,
            totalAdsWatched: 0,
            playTimeMinutes: 0
        },
        achievements: [],
        storyProgress: 0,
        lastLogin: null
    },

    get(key) {
        try {
            const val = localStorage.getItem(this.PREFIX + key);
            return val ? JSON.parse(val) : null;
        } catch (e) {
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
        } catch (e) {
            console.warn('Storage full');
        }
    },

    remove(key) {
        localStorage.removeItem(this.PREFIX + key);
    },

    getGameData() {
        let data = this.get('gameData');
        if (!data) {
            data = JSON.parse(JSON.stringify(this.defaultData));
            this.set('gameData', data);
        }
        // Merge missing keys from defaults
        for (const key in this.defaultData) {
            if (!(key in data)) {
                data[key] = JSON.parse(JSON.stringify(this.defaultData[key]));
            }
        }
        // Expire premium if past premiumUntil timestamp
        if (data.isPremium && data.premiumUntil && Date.now() > data.premiumUntil) {
            data.isPremium = false;
            data.premiumUntil = null;
            this.set('gameData', data);
        }
        return data;
    },

    saveGameData(data) {
        this.set('gameData', data);
    },

    getUsers() {
        return this.get('users') || [];
    },

    saveUsers(users) {
        this.set('users', users);
    },

    addUser(user) {
        const users = this.getUsers();
        users.push(user);
        this.saveUsers(users);
    },

    findUser(username) {
        const users = this.getUsers();
        return users.find(u => u.username === username);
    },

    updateUser(username, updates) {
        const users = this.getUsers();
        const idx = users.findIndex(u => u.username === username);
        if (idx !== -1) {
            users[idx] = { ...users[idx], ...updates };
            this.saveUsers(users);
        }
    },

    getAllUserData() {
        const users = this.getUsers();
        const allData = [];
        users.forEach(u => {
            const userData = this.get('userData_' + u.username);
            allData.push({
                user: u,
                data: userData || JSON.parse(JSON.stringify(this.defaultData))
            });
        });
        return allData;
    },

    getUserData(username) {
        return this.get('userData_' + username) || JSON.parse(JSON.stringify(this.defaultData));
    },

    saveUserData(username, data) {
        this.set('userData_' + username, data);
    },

    clearAll() {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(this.PREFIX)) {
                keys.push(key);
            }
        }
        keys.forEach(k => localStorage.removeItem(k));
    },

    exportData() {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(this.PREFIX)) {
                data[key] = localStorage.getItem(key);
            }
        }
        return JSON.stringify(data);
    },

    importData(jsonStr) {
        try {
            const data = JSON.parse(jsonStr);
            for (const key in data) {
                localStorage.setItem(key, data[key]);
            }
            return true;
        } catch (e) {
            return false;
        }
    }
};
