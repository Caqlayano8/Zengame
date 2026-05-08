/* ====================== */
/* BahceSavas - Shop/Store */
/* ====================== */

const Shop = {
    items: {
        lives: [
            { id: 'life_1', name: '1 Can', icon: '❤️', desc: '1 ekstra can', price: 100, priceType: 'coins', value: 1 },
            { id: 'life_3', name: '3 Can', icon: '❤️❤️❤️', desc: '3 ekstra can', price: 250, priceType: 'coins', value: 3 },
            { id: 'life_5', name: '5 Can', icon: '💖', desc: '5 ekstra can + bonus', price: 400, priceType: 'coins', value: 5 },
            { id: 'life_full', name: 'Tam Can', icon: '💝', desc: 'Canlari tamamen doldur', price: 500, priceType: 'coins', value: 99 },
            { id: 'life_infinite', name: 'Sinirsiz Can (1 saat)', icon: '♾️', desc: '1 saat boyunca sinirsiz can', price: 800, priceType: 'coins', value: -1 },
        ],
        boosters: [
            { id: 'hammer_3', name: '3x Cekic', icon: '🔨', desc: 'Tek parcayi kir', price: 200, priceType: 'coins', booster: 'hammer', value: 3 },
            { id: 'hammer_5', name: '5x Cekic', icon: '🔨🔨', desc: 'Daha fazla cekic', price: 300, priceType: 'coins', booster: 'hammer', value: 5 },
            { id: 'swap_3', name: '3x Degistir', icon: '🔄', desc: 'Iki parcayi degistir', price: 200, priceType: 'coins', booster: 'swap', value: 3 },
            { id: 'swap_5', name: '5x Degistir', icon: '🔄🔄', desc: 'Daha fazla degistirme', price: 300, priceType: 'coins', booster: 'swap', value: 5 },
            { id: 'color_3', name: '3x Renk Bombasi', icon: '🎨', desc: 'Tum ayni renkleri sil', price: 250, priceType: 'coins', booster: 'color', value: 3 },
            { id: 'color_5', name: '5x Renk Bombasi', icon: '🎨🎨', desc: 'Daha fazla renk bombasi', price: 400, priceType: 'coins', booster: 'color', value: 5 },
            { id: 'shuffle_3', name: '3x Karistir', icon: '🔀', desc: 'Tahtayi karistir', price: 300, priceType: 'coins', booster: 'shuffle', value: 3 },
            { id: 'mega_pack', name: 'Mega Paket', icon: '🎁', desc: 'Her guclendirici x5', price: 800, priceType: 'coins', booster: 'all', value: 5 },
        ],
        coins: [
            { id: 'coin_500', name: '500 Altin', icon: '💰', desc: '500 altin satin al', price: '$0.99', priceType: 'money', value: 500 },
            { id: 'coin_1500', name: '1.500 Altin', icon: '💰💰', desc: '1500 altin + %10 bonus', price: '$2.99', priceType: 'money', value: 1650 },
            { id: 'coin_5000', name: '5.000 Altin', icon: '💎', desc: '5000 altin + %25 bonus', price: '$7.99', priceType: 'money', value: 6250 },
            { id: 'coin_10000', name: '10.000 Altin', icon: '💎💎', desc: '10000 altin + %50 bonus', price: '$14.99', priceType: 'money', value: 15000 },
            { id: 'coin_50000', name: '50.000 Altin', icon: '👑', desc: '50000 altin + %100 bonus', price: '$49.99', priceType: 'money', value: 100000 },
        ],
        premium: [
            { id: 'premium_weekly', name: 'Haftalik Premium', icon: '👑', desc: 'Reklamsiz + 2x altin + sinirsiz can', price: '$4.99', priceType: 'money', duration: 'weekly' },
            { id: 'premium_monthly', name: 'Aylik Premium', icon: '👑👑', desc: 'Reklamsiz + 3x altin + sinirsiz can + ozel guclendirici', price: '$12.99', priceType: 'money', duration: 'monthly' },
            { id: 'premium_yearly', name: 'Yillik Premium', icon: '💎👑', desc: 'Tum ozellikler + ozel bahce tasarimlari + VIP destek', price: '$79.99', priceType: 'money', duration: 'yearly' },
            { id: 'starter_pack', name: 'Baslangic Paketi', icon: '🎁', desc: '5000 altin + 20 can + 10x her guclendirici', price: '$9.99', priceType: 'money', oneTime: true },
            { id: 'vip_pack', name: 'VIP Paketi', icon: '🏆', desc: '25000 altin + sinirsiz can (7 gun) + 50x guclendirici', price: '$29.99', priceType: 'money', oneTime: true },
        ]
    },

    renderShop(tab = 'lives') {
        const container = document.getElementById('shop-content');
        const gameData = Storage.getGameData();

        document.getElementById('shop-coins').textContent = gameData.coins;

        document.querySelectorAll('.shop-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.shop === tab);
        });

        const items = this.items[tab] || [];

        container.innerHTML = items.map(item => {
            const isPremium = tab === 'premium';
            const priceText = item.priceType === 'coins' ? `💰 ${item.price}` : item.price;
            return `
                <div class="shop-item ${isPremium ? 'premium' : ''}">
                    <div class="shop-item-icon">${item.icon}</div>
                    <div class="shop-item-info">
                        <div class="shop-item-name">${item.name}</div>
                        <div class="shop-item-desc">${item.desc}</div>
                    </div>
                    <button class="shop-item-price" onclick="Shop.buyItem('${tab}', '${item.id}')">${priceText}</button>
                </div>
            `;
        }).join('');
    },

    buyItem(tab, itemId) {
        const item = this.items[tab]?.find(i => i.id === itemId);
        if (!item) return;

        const gameData = Storage.getGameData();

        if (item.priceType === 'coins') {
            if (gameData.coins < item.price) {
                App.showToast('Yeterli altinin yok!');
                this.showInsufficientCoinsModal();
                return;
            }

            gameData.coins -= item.price;
            gameData.stats.totalCoinsSpent += item.price;

            if (tab === 'lives') {
                if (item.value === -1) {
                    gameData.infiniteLivesUntil = Date.now() + 60 * 60 * 1000;
                    App.showToast('1 saat sinirsiz can aktif!');
                } else if (item.value === 99) {
                    gameData.lives = gameData.maxLives;
                    App.showToast('Canlar dolduruldu!');
                } else {
                    gameData.lives = Math.min(gameData.maxLives + 5, gameData.lives + item.value);
                    App.showToast(`+${item.value} can eklendi!`);
                }
            } else if (tab === 'boosters') {
                if (item.booster === 'all') {
                    ['hammer', 'swap', 'color', 'shuffle'].forEach(b => {
                        gameData.boosters[b] += item.value;
                    });
                    App.showToast('Mega paket aktif! Tum guclendiricilar eklendi!');
                } else {
                    gameData.boosters[item.booster] += item.value;
                    App.showToast(`+${item.value} ${item.name} eklendi!`);
                }
            }

            Audio.playCoinCollect();
        } else {
            this.showPurchaseModal(item);
            return;
        }

        Storage.saveGameData(gameData);
        this.renderShop(tab);
        App.updateMenuStats();
    },

    showInsufficientCoinsModal() {
        const html = `
            <h3>Altinin Yetersiz!</h3>
            <p style="margin: 15px 0; color: var(--text-dim);">Daha fazla altin almak ister misin?</p>
            <div style="display: flex; flex-direction: column; gap: 8px;">
                <button class="btn btn-gold" onclick="App.closeModal(); App.showShopTab('coins');">💰 Altin Satin Al</button>
                <button class="btn btn-secondary" onclick="App.watchAd('free-coins')">🎬 Reklam izle, 50 altin kazan</button>
                <button class="btn btn-secondary" onclick="App.closeModal()">Vazgec</button>
            </div>
        `;
        App.showModal(html);
    },

    showPurchaseModal(item) {
        const html = `
            <div style="font-size: 50px; margin-bottom: 10px;">${item.icon}</div>
            <h3>${item.name}</h3>
            <p style="margin: 10px 0; color: var(--text-dim);">${item.desc}</p>
            <div style="font-size: 24px; font-weight: 900; color: var(--gold); margin: 15px 0;">${item.price}</div>
            <p style="font-size: 12px; color: var(--text-dim); margin-bottom: 15px;">Bu bir demo uygulamadir. Gercek odeme islemi yapilmayacaktir.</p>
            <div style="display: flex; flex-direction: column; gap: 8px;">
                <button class="btn btn-gold" onclick="Shop.completePurchase('${item.id}')">Satin Al</button>
                <button class="btn btn-secondary" onclick="App.closeModal()">Vazgec</button>
            </div>
        `;
        App.showModal(html);
    },

    completePurchase(itemId) {
        const gameData = Storage.getGameData();
        let found = null;

        for (const tab in this.items) {
            const item = this.items[tab].find(i => i.id === itemId);
            if (item) { found = item; break; }
        }

        if (!found) return;

        if (found.id.startsWith('coin_')) {
            gameData.coins += found.value;
            App.showToast(`+${found.value} altin eklendi!`);
        } else if (found.id.startsWith('premium_')) {
            gameData.isPremium = true;
            gameData.premiumUntil = Date.now() +
                (found.duration === 'weekly' ? 7 * 24 * 60 * 60 * 1000 :
                 found.duration === 'monthly' ? 30 * 24 * 60 * 60 * 1000 :
                 365 * 24 * 60 * 60 * 1000);
            App.showToast('Premium aktif! Reklamsiz deneyimin baslasin!');
        } else if (found.id === 'starter_pack') {
            gameData.coins += 5000;
            gameData.lives += 20;
            ['hammer', 'swap', 'color', 'shuffle'].forEach(b => { gameData.boosters[b] += 10; });
            App.showToast('Baslangic paketi aktif!');
        } else if (found.id === 'vip_pack') {
            gameData.coins += 25000;
            gameData.infiniteLivesUntil = Date.now() + 7 * 24 * 60 * 60 * 1000;
            ['hammer', 'swap', 'color', 'shuffle'].forEach(b => { gameData.boosters[b] += 50; });
            App.showToast('VIP paketi aktif!');
        }

        Audio.playCoinCollect();
        Storage.saveGameData(gameData);
        App.closeModal();
        App.updateMenuStats();
    }
};
