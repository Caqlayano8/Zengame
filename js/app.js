/* ============================= */
/* BahceSavas - Main App Controller */
/* ============================= */

const App = {
    currentScreen: 'splash-screen',
    lifeTimer: null,

    init() {
        Audio.init();
        Levels.init();
        GameEngine.init();
        Ads.init();

        this.setupAuth();
        this.startSplash();
        this.startLifeRegeneration();

        document.addEventListener('click', () => Audio.resume(), { once: true });
        document.addEventListener('touchstart', () => Audio.resume(), { once: true });

        window.addEventListener('resize', () => {
            if (this.currentScreen === 'game-screen' && GameEngine.currentLevel) {
                GameEngine.resizeCanvas();
                GameEngine.render();
            }
        });
    },

    startSplash() {
        const fill = document.getElementById('loading-fill');
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setTimeout(() => {
                    const gameData = Storage.getGameData();
                    if (gameData.user) {
                        this.loginSuccess(gameData.user);
                    } else {
                        this.showScreen('auth-screen');
                    }
                }, 500);
            }
            fill.style.width = progress + '%';
        }, 200);
    },

    setupAuth() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const guestBtn = document.getElementById('guest-login');

        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
                document.getElementById(tab.dataset.tab + '-form').classList.add('active');
            });
        });

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;

            if (!username || !password) {
                this.showToast('Kullanici adi ve sifre gerekli!');
                return;
            }

            const user = Storage.findUser(username);
            if (!user) {
                this.showToast('Kullanici bulunamadi!');
                return;
            }
            if (user.password !== password) {
                this.showToast('Yanlis sifre!');
                return;
            }

            this.loginSuccess(user);
        });

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('reg-username').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;
            const password2 = document.getElementById('reg-password2').value;

            if (!username || !email || !password) {
                this.showToast('Tum alanlar zorunlu!');
                return;
            }
            if (password !== password2) {
                this.showToast('Sifreler eslesmiyor!');
                return;
            }
            if (password.length < 4) {
                this.showToast('Sifre en az 4 karakter olmali!');
                return;
            }
            if (Storage.findUser(username)) {
                this.showToast('Bu kullanici adi zaten mevcut!');
                return;
            }

            const newUser = {
                username,
                email,
                password,
                role: 'user',
                createdAt: Date.now()
            };

            Storage.addUser(newUser);

            // Create default admin if first user
            if (Storage.getUsers().length === 1) {
                newUser.role = 'admin';
                Storage.saveUsers([newUser]);
            }

            this.showToast('Kayit basarili! Giris yapiliyor...');
            this.loginSuccess(newUser);
        });

        guestBtn.addEventListener('click', () => {
            const guestUser = {
                username: 'Misafir_' + Math.floor(Math.random() * 10000),
                email: '',
                role: 'user',
                isGuest: true,
                createdAt: Date.now()
            };
            this.loginSuccess(guestUser);
        });
    },

    loginSuccess(user) {
        const gameData = Storage.getGameData();
        gameData.user = user;
        gameData.lastLogin = Date.now();

        // Load user-specific data if exists
        if (!user.isGuest) {
            const userData = Storage.getUserData(user.username);
            if (userData && userData.currentLevel > 1) {
                Object.assign(gameData, userData);
                gameData.user = user;
            }
        }

        Storage.saveGameData(gameData);

        // Show/hide admin button
        const adminBtn = document.getElementById('admin-btn');
        if (adminBtn) {
            adminBtn.style.display = user.role === 'admin' ? 'block' : 'none';
        }

        this.updateMenuStats();
        this.showScreen('main-menu');

        const austinMessages = [
            'Tekrar hosgeldin! Bahcen seni bekliyor!',
            'Hadi yeni bulmacalar cozelim!',
            'Bugun bahcemize ne ekleyelim?',
            'Harika bir gun! Oynamaya hazir misin?',
            'Merhaba! Bahceni guzellestirmek icin hazir misin?',
        ];
        const msg = austinMessages[Math.floor(Math.random() * austinMessages.length)];
        document.getElementById('austin-menu-bubble').textContent = msg;
    },

    logout() {
        const gameData = Storage.getGameData();
        if (gameData.user && !gameData.user.isGuest) {
            Storage.saveUserData(gameData.user.username, gameData);
        }

        const freshData = JSON.parse(JSON.stringify(Storage.defaultData));
        Storage.saveGameData(freshData);
        this.showScreen('auth-screen');
        this.showToast('Basariyla cikis yapildi!');
    },

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenId;

            if (screenId === 'level-select') this.renderLevelSelect();
            if (screenId === 'garden-screen') Garden.renderGarden();
            if (screenId === 'shop-screen') Shop.renderShop();
            if (screenId === 'admin-screen') Admin.showTab('dashboard');
            if (screenId === 'settings-screen') this.loadContactInfo();
            if (screenId === 'main-menu') {
                this.updateMenuStats();
                Ads.updateAds();
            }

            Audio.playButtonClick();
        }
    },

    updateMenuStats() {
        const gameData = Storage.getGameData();
        document.getElementById('menu-coins').textContent = gameData.coins;
        document.getElementById('menu-stars').textContent = gameData.stars;
        document.getElementById('menu-lives').textContent = this.getEffectiveLives(gameData);
        document.getElementById('menu-username').textContent = gameData.user?.username || 'Oyuncu';
        document.getElementById('menu-user-level').textContent = 'Seviye ' + (gameData.currentLevel || 1);

        const heartsDisplay = document.getElementById('hearts-display');
        if (gameData.lives <= 1) {
            heartsDisplay.classList.add('warning');
        } else {
            heartsDisplay.classList.remove('warning');
        }

        // Update level select stats
        const lsStars = document.getElementById('ls-stars');
        const lsLives = document.getElementById('ls-lives');
        if (lsStars) lsStars.textContent = gameData.stars;
        if (lsLives) lsLives.textContent = this.getEffectiveLives(gameData);
    },

    getEffectiveLives(gameData) {
        if (gameData.infiniteLivesUntil && Date.now() < gameData.infiniteLivesUntil) {
            return '∞';
        }
        return gameData.lives;
    },

    renderLevelSelect(filter = 'all') {
        const gameData = Storage.getGameData();
        const levels = Levels.getLevelsByDifficulty(filter);
        const container = document.getElementById('level-map');

        container.innerHTML = levels.map(level => {
            const completed = gameData.completedLevels[level.id];
            const isUnlocked = level.id <= gameData.currentLevel;
            const isCurrent = level.id === gameData.currentLevel;

            let className = 'level-node ';
            if (isCurrent) className += 'current';
            else if (completed) className += 'completed';
            else if (isUnlocked) className += 'unlocked';
            else className += 'locked';

            const stars = completed ? '⭐'.repeat(completed.stars) + '☆'.repeat(3 - completed.stars) : '';

            return `
                <div class="${className}" onclick="${isUnlocked ? `App.playLevel(${level.id})` : ''}">
                    <span>${level.id}</span>
                    <span class="level-stars">${stars}</span>
                    <span class="level-diff-badge ${level.difficulty}"></span>
                </div>
            `;
        }).join('');
    },

    filterLevels(diff) {
        document.querySelectorAll('.diff-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.diff === diff);
        });
        this.renderLevelSelect(diff);
    },

    playLevel(levelNum) {
        const gameData = Storage.getGameData();

        if (gameData.infiniteLivesUntil && Date.now() > gameData.infiniteLivesUntil) {
            gameData.infiniteLivesUntil = null;
            Storage.saveGameData(gameData);
        }

        const effectiveLives = this.getEffectiveLives(gameData);
        if (effectiveLives !== '∞' && gameData.lives <= 0) {
            document.getElementById('no-lives-overlay').classList.add('active');
            this.updateNoLivesTimer();
            return;
        }

        if (effectiveLives !== '∞') {
            gameData.lives--;
            gameData.lastLifeLoss = Date.now();
            Storage.saveGameData(gameData);
        }

        GameEngine.startLevel(levelNum);
    },

    updateNoLivesTimer() {
        const gameData = Storage.getGameData();
        const timerEl = document.getElementById('nl-timer');

        const update = () => {
            if (!gameData.lastLifeLoss) {
                timerEl.textContent = '00:00';
                return;
            }

            const elapsed = Date.now() - gameData.lastLifeLoss;
            const regenTime = gameData.lifeRegenMinutes * 60 * 1000;
            const remaining = regenTime - (elapsed % regenTime);

            const mins = Math.floor(remaining / 60000);
            const secs = Math.floor((remaining % 60000) / 1000);
            timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        };

        update();
        if (this._noLivesInterval) clearInterval(this._noLivesInterval);
        this._noLivesInterval = setInterval(update, 1000);
    },

    startLifeRegeneration() {
        setInterval(() => {
            const gameData = Storage.getGameData();
            if (gameData.lives < gameData.maxLives && gameData.lastLifeLoss) {
                const elapsed = Date.now() - gameData.lastLifeLoss;
                const regenTime = gameData.lifeRegenMinutes * 60 * 1000;
                const livesToAdd = Math.floor(elapsed / regenTime);

                if (livesToAdd > 0) {
                    gameData.lives = Math.min(gameData.maxLives, gameData.lives + livesToAdd);
                    gameData.lastLifeLoss = Date.now();
                    Storage.saveGameData(gameData);
                    this.updateMenuStats();
                }
            }
        }, 30000);
    },

    showShop(tab) {
        this.showScreen('shop-screen');
        if (tab) this.showShopTab(tab);
    },

    showShopTab(tab) {
        Shop.renderShop(tab);
    },

    showLeaderboard() {
        this.showScreen('leaderboard-screen');
        this.showLBTab('weekly');
    },

    showLBTab(tab) {
        document.querySelectorAll('.lb-tab').forEach(t => {
            t.classList.toggle('active', t.textContent.toLowerCase().includes(
                tab === 'weekly' ? 'hafta' : 'tum'
            ));
        });

        const users = Storage.getUsers();
        const allUserData = users.map(u => ({
            username: u.username,
            data: Storage.getUserData(u.username)
        }));

        allUserData.sort((a, b) => (b.data.totalScore || 0) - (a.data.totalScore || 0));

        // Add current user if guest
        const gameData = Storage.getGameData();
        if (gameData.user?.isGuest) {
            allUserData.push({
                username: gameData.user.username,
                data: gameData
            });
            allUserData.sort((a, b) => (b.data.totalScore || 0) - (a.data.totalScore || 0));
        }

        // Add demo entries if list is short
        const demoUsers = [
            { username: 'SuperOyuncu', data: { totalScore: 15000, currentLevel: 30 } },
            { username: 'BahceSever', data: { totalScore: 12500, currentLevel: 25 } },
            { username: 'PuzzleMaster', data: { totalScore: 10000, currentLevel: 20 } },
            { username: 'GreenThumb', data: { totalScore: 8500, currentLevel: 18 } },
            { username: 'FlowerKing', data: { totalScore: 7000, currentLevel: 15 } },
        ];

        const finalList = [...allUserData];
        if (finalList.length < 5) {
            demoUsers.forEach(d => {
                if (!finalList.find(u => u.username === d.username)) {
                    finalList.push(d);
                }
            });
            finalList.sort((a, b) => (b.data.totalScore || 0) - (a.data.totalScore || 0));
        }

        const container = document.getElementById('leaderboard-list');
        container.innerHTML = finalList.slice(0, 20).map((entry, idx) => {
            const rank = idx + 1;
            const isTop3 = rank <= 3;
            const medals = ['', '🥇', '🥈', '🥉'];
            const isCurrentUser = entry.username === gameData.user?.username;

            return `
                <div class="lb-entry ${isTop3 ? 'top-3' : ''}" style="${isCurrentUser ? 'border: 2px solid var(--gold);' : ''}">
                    <div class="lb-rank">${isTop3 ? medals[rank] : rank}</div>
                    <span class="lb-name">${entry.username} ${isCurrentUser ? '(Sen)' : ''}</span>
                    <span class="lb-score">${entry.data.totalScore || 0}</span>
                </div>
            `;
        }).join('');
    },

    showSettings() {
        this.showScreen('settings-screen');
        const gameData = Storage.getGameData();
        document.getElementById('setting-sfx').checked = gameData.settings.sfx;
        document.getElementById('setting-music').checked = gameData.settings.music;
        document.getElementById('setting-notif').checked = gameData.settings.notifications;
        document.getElementById('setting-vibration').checked = gameData.settings.vibration;
        document.getElementById('setting-lang').value = gameData.settings.language;

        document.getElementById('setting-sfx').onchange = (e) => {
            gameData.settings.sfx = e.target.checked;
            Audio.setEnabled('sfx', e.target.checked);
            Storage.saveGameData(gameData);
        };
        document.getElementById('setting-music').onchange = (e) => {
            gameData.settings.music = e.target.checked;
            Audio.setEnabled('music', e.target.checked);
            Storage.saveGameData(gameData);
        };
        document.getElementById('setting-notif').onchange = (e) => {
            gameData.settings.notifications = e.target.checked;
            Storage.saveGameData(gameData);
        };
        document.getElementById('setting-vibration').onchange = (e) => {
            gameData.settings.vibration = e.target.checked;
            Storage.saveGameData(gameData);
        };
        document.getElementById('setting-lang').onchange = (e) => {
            gameData.settings.language = e.target.value;
            Storage.saveGameData(gameData);
        };
    },

    loadContactInfo() {
        const contact = Storage.get('adminContact');
        const section = document.getElementById('contact-info-section');
        const content = document.getElementById('contact-info-content');
        if (!contact || !contact.showInGame || !section || !content) {
            if (section) section.style.display = 'none';
            return;
        }

        const hasAnyInfo = contact.email || contact.phone || contact.website ||
            contact.instagram || contact.twitter || contact.facebook ||
            contact.aboutText;

        if (!hasAnyInfo) {
            section.style.display = 'none';
            return;
        }

        section.style.display = 'block';
        let html = '';

        if (contact.aboutText) {
            html += `<p style="margin-bottom: 10px; color: var(--text-dim); font-size: 13px;">${contact.aboutText}</p>`;
        }

        const items = [];
        if (contact.email) items.push(`<div style="padding: 6px 0;"><span style="color: var(--text-dim);">E-posta:</span> <a href="mailto:${contact.email}" style="color: var(--gold);">${contact.email}</a></div>`);
        if (contact.phone) items.push(`<div style="padding: 6px 0;"><span style="color: var(--text-dim);">Telefon:</span> <span style="color: white;">${contact.phone}</span></div>`);
        if (contact.website) items.push(`<div style="padding: 6px 0;"><span style="color: var(--text-dim);">Web:</span> <a href="${contact.website}" target="_blank" style="color: var(--gold);">${contact.website}</a></div>`);
        if (contact.supportHours) items.push(`<div style="padding: 6px 0;"><span style="color: var(--text-dim);">Destek:</span> <span style="color: white;">${contact.supportHours}</span></div>`);

        if (items.length > 0) {
            html += items.join('');
        }

        const socials = [];
        if (contact.instagram) socials.push(`<a href="https://instagram.com/${contact.instagram.replace('@','')}" target="_blank" style="color: #E1306C;">Instagram</a>`);
        if (contact.twitter) socials.push(`<a href="https://twitter.com/${contact.twitter.replace('@','')}" target="_blank" style="color: #1DA1F2;">Twitter</a>`);
        if (contact.facebook) socials.push(`<a href="https://facebook.com/${contact.facebook}" target="_blank" style="color: #4267B2;">Facebook</a>`);
        if (contact.youtube) socials.push(`<a href="https://youtube.com/${contact.youtube.replace('@','')}" target="_blank" style="color: #FF0000;">YouTube</a>`);
        if (contact.discord) socials.push(`<a href="https://${contact.discord}" target="_blank" style="color: #7289DA;">Discord</a>`);
        if (contact.telegram) socials.push(`<a href="https://t.me/${contact.telegram.replace('@','')}" target="_blank" style="color: #0088cc;">Telegram</a>`);

        if (socials.length > 0) {
            html += `<div style="margin-top: 8px; display: flex; flex-wrap: wrap; gap: 10px; font-size: 13px;">${socials.join('')}</div>`;
        }

        const links = [];
        if (contact.privacyUrl) links.push(`<a href="${contact.privacyUrl}" target="_blank" style="color: var(--text-dim); font-size: 11px;">Gizlilik Politikasi</a>`);
        if (contact.termsUrl) links.push(`<a href="${contact.termsUrl}" target="_blank" style="color: var(--text-dim); font-size: 11px;">Kullanim Sartlari</a>`);

        if (links.length > 0) {
            html += `<div style="margin-top: 10px; display: flex; gap: 15px;">${links.join('')}</div>`;
        }

        content.innerHTML = html;
    },

    resetProgress() {
        if (confirm('Tum ilerlemeniz silinecek! Emin misiniz?')) {
            const gameData = Storage.getGameData();
            const user = gameData.user;
            const freshData = JSON.parse(JSON.stringify(Storage.defaultData));
            freshData.user = user;
            Storage.saveGameData(freshData);
            if (user && !user.isGuest) {
                Storage.saveUserData(user.username, freshData);
            }
            this.showToast('Ilerleme sifirlandi!');
            this.updateMenuStats();
        }
    },

    watchAd(rewardType) {
        document.querySelectorAll('.modal-overlay').forEach(o => o.classList.remove('active'));
        Ads.showRewardedAd(rewardType).then(() => {
            this.updateMenuStats();
        });
    },

    buyExtraMoves() {
        const gameData = Storage.getGameData();
        if (gameData.coins < 100) {
            this.showToast('Yeterli altinin yok!');
            return;
        }
        gameData.coins -= 100;
        Storage.saveGameData(gameData);
        GameEngine.moves += 5;
        GameEngine.updateUI();
        document.getElementById('level-failed-overlay').classList.remove('active');
        this.showToast('+5 hamle eklendi!');
        this.updateMenuStats();
    },

    askFriendForLife() {
        this.showToast('Arkadasindan can istegi gonderildi!');
        // Simulated
        setTimeout(() => {
            const gameData = Storage.getGameData();
            gameData.lives = Math.min(gameData.maxLives, gameData.lives + 1);
            Storage.saveGameData(gameData);
            this.updateMenuStats();
            this.showToast('Arkadasin sana 1 can gonderdi!');
        }, 2000);
    },

    showModal(html) {
        document.getElementById('modal-body').innerHTML = html;
        document.getElementById('modal-overlay').classList.add('active');
    },

    closeModal() {
        document.getElementById('modal-overlay').classList.remove('active');
    },

    closeOverlay(id) {
        document.getElementById(id).classList.remove('active');
        if (this._noLivesInterval) clearInterval(this._noLivesInterval);
    },

    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
