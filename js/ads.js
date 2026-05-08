/* ====================== */
/* BahceSavas - Ad System  */
/* ====================== */

const Ads = {
    adSlots: {
        'banner-top': { type: 'banner', position: 'top', active: true },
        'banner-bottom': { type: 'banner', position: 'bottom', active: true },
        'game-strip': { type: 'strip', position: 'game', active: true },
        'interstitial': { type: 'fullscreen', position: 'between-levels', active: true },
        'rewarded': { type: 'rewarded', position: 'various', active: true },
    },

    adContent: [
        { id: 'ad1', title: 'Premium\'a gec!', desc: 'Reklamsiz oyna, 2x altin kazan!', type: 'internal' },
        { id: 'ad2', title: 'Ozel Teklif!', desc: '500 altin + 10 can sadece $4.99!', type: 'internal' },
        { id: 'ad3', title: 'VIP Paket', desc: 'Sinirsiz can + 25000 altin!', type: 'internal' },
        { id: 'ad4', title: 'Mega Guclendirici Paketi', desc: 'Tum guclendiricilar x10!', type: 'internal' },
        { id: 'ad5', title: 'Yeni Sezon!', desc: 'Ozel bahce itemlari geldi!', type: 'internal' },
    ],

    rewardedAdRewards: {
        'double-coins': { coins: 0, multiplier: 2, desc: '2x altin kazandin!' },
        'extra-moves': { moves: 5, desc: '+5 hamle kazandin!' },
        'free-life': { lives: 1, desc: '+1 can kazandin!' },
        'free-coins': { coins: 50, desc: '+50 altin kazandin!' },
        'free-booster': { booster: 'hammer', count: 1, desc: '+1 cekic kazandin!' },
    },

    init() {
        this.updateAds();
    },

    updateAds() {
        const gameData = Storage.getGameData();
        if (gameData.isPremium) {
            this.hideAllAds();
            return;
        }

        const topBanner = document.getElementById('ad-banner-top');
        const bottomBanner = document.getElementById('ad-banner-bottom');
        const gameAd = document.getElementById('game-ad');

        if (topBanner) topBanner.style.display = this.adSlots['banner-top'].active ? 'block' : 'none';
        if (bottomBanner) bottomBanner.style.display = this.adSlots['banner-bottom'].active ? 'block' : 'none';
        if (gameAd) gameAd.style.display = this.adSlots['game-strip'].active ? 'block' : 'none';

        this.rotateBannerContent();
    },

    hideAllAds() {
        document.querySelectorAll('.ad-banner, .game-ad-strip').forEach(el => {
            el.style.display = 'none';
        });
    },

    rotateBannerContent() {
        const ad = this.adContent[Math.floor(Math.random() * this.adContent.length)];
        const banners = document.querySelectorAll('.ad-banner .ad-content p');
        banners.forEach(p => {
            p.textContent = `${ad.title} - ${ad.desc}`;
        });
    },

    showRewardedAd(rewardType) {
        return new Promise((resolve) => {
            const html = `
                <div style="text-align: center;">
                    <div style="font-size: 50px; margin-bottom: 10px;">📺</div>
                    <h3>Reklam Izle</h3>
                    <p style="margin: 15px 0; color: var(--text-dim);">
                        Reklam izleyerek odul kazan!
                    </p>
                    <div class="ad-preview" style="
                        background: linear-gradient(135deg, #1a1a2e, #16213e);
                        border: 2px solid rgba(255,215,0,0.3);
                        border-radius: 12px;
                        padding: 30px;
                        margin: 15px 0;
                    ">
                        <div style="font-size: 30px; margin-bottom: 10px;">🎬</div>
                        <p style="font-weight: 700;">Reklam Oynuyor...</p>
                        <div style="
                            width: 100%;
                            height: 6px;
                            background: rgba(255,255,255,0.1);
                            border-radius: 3px;
                            margin-top: 10px;
                            overflow: hidden;
                        ">
                            <div id="ad-progress" style="
                                width: 0%;
                                height: 100%;
                                background: var(--gold);
                                border-radius: 3px;
                                transition: width 0.1s linear;
                            "></div>
                        </div>
                        <p style="font-size: 12px; color: var(--text-dim); margin-top: 5px;">
                            <span id="ad-timer">5</span> saniye
                        </p>
                    </div>
                </div>
            `;

            App.showModal(html);

            let countdown = 5;
            const timer = setInterval(() => {
                countdown--;
                const progress = document.getElementById('ad-progress');
                const timerEl = document.getElementById('ad-timer');
                if (progress) progress.style.width = ((5 - countdown) / 5 * 100) + '%';
                if (timerEl) timerEl.textContent = countdown;

                if (countdown <= 0) {
                    clearInterval(timer);
                    App.closeModal();
                    this.grantReward(rewardType);
                    resolve(true);
                }
            }, 1000);
        });
    },

    grantReward(rewardType) {
        const reward = this.rewardedAdRewards[rewardType];
        if (!reward) return;

        const gameData = Storage.getGameData();

        if (reward.coins) {
            gameData.coins += reward.coins;
        }
        if (reward.lives) {
            gameData.lives = Math.min(gameData.maxLives + 5, gameData.lives + reward.lives);
        }
        if (reward.moves && GameEngine.currentLevel) {
            GameEngine.moves += reward.moves;
            GameEngine.updateUI();
        }
        if (reward.booster) {
            gameData.boosters[reward.booster] += reward.count;
        }

        gameData.stats.totalAdsWatched++;
        Storage.saveGameData(gameData);
        App.updateMenuStats();

        Audio.playCoinCollect();
        App.showToast(reward.desc);
    },

    showInterstitial() {
        const gameData = Storage.getGameData();
        if (gameData.isPremium) return Promise.resolve();

        return new Promise(resolve => {
            const html = `
                <div style="text-align: center;">
                    <div style="font-size: 40px; margin-bottom: 10px;">📢</div>
                    <h3>Reklam</h3>
                    <div style="
                        background: linear-gradient(135deg, rgba(255,215,0,0.1), rgba(255,152,0,0.1));
                        border: 1px solid rgba(255,215,0,0.3);
                        border-radius: 12px;
                        padding: 30px;
                        margin: 15px 0;
                    ">
                        <p style="font-size: 18px; font-weight: 700;">Premium'a gec!</p>
                        <p style="color: var(--text-dim); margin: 5px 0;">Reklamsiz deneyim icin</p>
                    </div>
                    <button class="btn btn-secondary" id="close-interstitial" disabled>
                        Kapat (<span id="inter-timer">3</span>)
                    </button>
                </div>
            `;

            App.showModal(html);

            let countdown = 3;
            const timer = setInterval(() => {
                countdown--;
                const timerEl = document.getElementById('inter-timer');
                if (timerEl) timerEl.textContent = countdown;
                if (countdown <= 0) {
                    clearInterval(timer);
                    const btn = document.getElementById('close-interstitial');
                    if (btn) {
                        btn.disabled = false;
                        btn.textContent = 'Kapat';
                        btn.onclick = () => {
                            App.closeModal();
                            resolve();
                        };
                    }
                }
            }, 1000);
        });
    },

    getAdStats() {
        const gameData = Storage.getGameData();
        return {
            totalAdsWatched: gameData.stats.totalAdsWatched,
            adSlots: Object.entries(this.adSlots).map(([key, slot]) => ({
                id: key,
                ...slot
            }))
        };
    },

    setAdSlotActive(slotId, active) {
        if (this.adSlots[slotId]) {
            this.adSlots[slotId].active = active;
            this.updateAds();
        }
    }
};
