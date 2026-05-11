/* ========================== */
/* BahceSavas - Admin Panel   */
/* ========================== */

const Admin = {
    currentTab: 'dashboard',

    showTab(tab) {
        this.currentTab = tab;
        document.querySelectorAll('.admin-tab').forEach(t => {
            t.classList.toggle('active', t.textContent.toLowerCase().includes(
                tab === 'dashboard' ? 'ozet' :
                tab === 'users' ? 'uye' :
                tab === 'credits' ? 'kredi' :
                tab === 'levels' ? 'seviye' :
                tab === 'ads' ? 'reklam' :
                tab === 'game-settings' ? 'ayar' :
                tab === 'contact' ? 'iletisim' :
                tab === 'shop-mgmt' ? 'magaza' :
                tab === 'stats' ? 'istatistik' : ''
            ));
        });

        const content = document.getElementById('admin-content');

        switch (tab) {
            case 'dashboard': this.renderDashboard(content); break;
            case 'users': this.renderUsers(content); break;
            case 'credits': this.renderCredits(content); break;
            case 'levels': this.renderLevels(content); break;
            case 'ads': this.renderAds(content); break;
            case 'game-settings': this.renderGameSettings(content); break;
            case 'contact': this.renderContact(content); break;
            case 'shop-mgmt': this.renderShopMgmt(content); break;
            case 'stats': this.renderStats(content); break;
        }
    },

    /* ====================== */
    /* DASHBOARD               */
    /* ====================== */
    renderDashboard(container) {
        const users = Storage.getUsers();
        const allUserData = Storage.getAllUserData();
        const totalPlayed = allUserData.reduce((sum, u) => sum + (u.data.stats?.totalGamesPlayed || 0), 0);
        const totalRevenue = allUserData.filter(u => u.data.isPremium).length * 12.99;
        const avgLevel = allUserData.length > 0 ?
            Math.round(allUserData.reduce((sum, u) => sum + (u.data.currentLevel || 1), 0) / allUserData.length) : 1;

        container.innerHTML = `
            <h3 style="margin-bottom: 15px; color: var(--gold);">Yonetim Ozeti</h3>
            <div class="admin-dashboard">
                <div class="dashboard-card">
                    <div class="card-icon">👥</div>
                    <div class="card-value">${users.length}</div>
                    <div class="card-label">Toplam Uye</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-icon">🎮</div>
                    <div class="card-value">${totalPlayed}</div>
                    <div class="card-label">Toplam Oyun</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-icon">📊</div>
                    <div class="card-value">${avgLevel}</div>
                    <div class="card-label">Ort. Seviye</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-icon">💰</div>
                    <div class="card-value">$${totalRevenue.toFixed(2)}</div>
                    <div class="card-label">Tahmini Gelir</div>
                </div>
            </div>

            <div class="revenue-cards">
                <div class="revenue-card">
                    <div class="amount">${allUserData.filter(u => u.data.isPremium).length}</div>
                    <div class="label">Premium Uye</div>
                </div>
                <div class="revenue-card">
                    <div class="amount">${allUserData.reduce((s, u) => s + (u.data.stats?.totalAdsWatched || 0), 0)}</div>
                    <div class="label">Reklam Izleme</div>
                </div>
                <div class="revenue-card">
                    <div class="amount">${Levels.getTotalLevels()}</div>
                    <div class="label">Toplam Seviye</div>
                </div>
            </div>

            <h4 style="margin: 15px 0 10px;">Son Aktiviteler</h4>
            <div style="background: rgba(0,0,0,0.2); border-radius: 8px; padding: 10px;">
                ${allUserData.slice(0, 5).map(u => `
                    <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <span>${u.user.username}</span>
                        <span style="color: var(--text-dim);">Seviye ${u.data.currentLevel || 1}</span>
                    </div>
                `).join('') || '<p style="color: var(--text-dim);">Henuz aktivite yok</p>'}
            </div>
        `;
    },

    /* ====================== */
    /* USERS                   */
    /* ====================== */
    renderUsers(container) {
        const users = Storage.getUsers();
        container.innerHTML = `
            <div class="admin-search">
                <input type="text" placeholder="Uye ara..." id="user-search" oninput="Admin.filterUsers()">
                <button class="btn btn-primary btn-sm" onclick="Admin.showAddUserForm()">+ Ekle</button>
            </div>
            <div id="users-table-container">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Kullanici</th>
                            <th>E-posta</th>
                            <th>Seviye</th>
                            <th>Durum</th>
                            <th>Islem</th>
                        </tr>
                    </thead>
                    <tbody id="users-tbody">
                        ${users.map(u => {
                            const userData = Storage.getUserData(u.username);
                            return `
                                <tr>
                                    <td><strong>${u.username}</strong></td>
                                    <td>${u.email || '-'}</td>
                                    <td>${userData.currentLevel || 1}</td>
                                    <td>
                                        <span class="badge ${u.role === 'admin' ? 'badge-admin' : userData.isPremium ? 'badge-premium' : 'badge-active'}">
                                            ${u.role === 'admin' ? 'Admin' : userData.isPremium ? 'Premium' : 'Aktif'}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="admin-actions">
                                            <button class="btn-icon-sm btn-view" onclick="Admin.viewUser('${u.username}')">👁</button>
                                            <button class="btn-icon-sm btn-edit" onclick="Admin.editUser('${u.username}')">✏️</button>
                                            <button class="btn-icon-sm btn-delete" onclick="Admin.deleteUser('${u.username}')">🗑</button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('') || '<tr><td colspan="5" style="text-align:center; color: var(--text-dim);">Henuz uye yok</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    },

    filterUsers() {
        const search = document.getElementById('user-search').value.toLowerCase();
        const rows = document.querySelectorAll('#users-tbody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(search) ? '' : 'none';
        });
    },

    viewUser(username) {
        const user = Storage.findUser(username);
        const userData = Storage.getUserData(username);
        if (!user) return;

        const html = `
            <h3>Uye Detaylari: ${username}</h3>
            <div style="text-align: left; margin-top: 15px;">
                <p><strong>E-posta:</strong> ${user.email || '-'}</p>
                <p><strong>Rol:</strong> ${user.role || 'user'}</p>
                <p><strong>Seviye:</strong> ${userData.currentLevel || 1}</p>
                <p><strong>Toplam Skor:</strong> ${userData.totalScore || 0}</p>
                <p><strong>Altin:</strong> ${userData.coins || 0}</p>
                <p><strong>Yildiz:</strong> ${userData.stars || 0}</p>
                <p><strong>Can:</strong> ${userData.lives || 0}</p>
                <p><strong>Premium:</strong> ${userData.isPremium ? 'Evet' : 'Hayir'}</p>
                <p><strong>Guclendirici:</strong> Cekic: ${userData.boosters?.hammer || 0}, Takas: ${userData.boosters?.swap || 0}, Renk: ${userData.boosters?.color || 0}, Karistir: ${userData.boosters?.shuffle || 0}</p>
                <p><strong>Oynanan Oyun:</strong> ${userData.stats?.totalGamesPlayed || 0}</p>
                <p><strong>Kazanilan:</strong> ${userData.stats?.totalGamesWon || 0}</p>
                <p><strong>Kaybedilen:</strong> ${userData.stats?.totalGamesLost || 0}</p>
            </div>
            <div style="display: flex; gap: 8px; margin-top: 15px;">
                <button class="btn btn-primary btn-sm" onclick="App.closeModal(); Admin.showGiftForm('${username}')">🎁 Hediye Gonder</button>
                <button class="btn btn-secondary" onclick="App.closeModal()">Kapat</button>
            </div>
        `;
        App.showModal(html);
    },

    editUser(username) {
        const user = Storage.findUser(username);
        const userData = Storage.getUserData(username);
        if (!user) return;

        const html = `
            <h3>Uye Duzenle: ${username}</h3>
            <div class="admin-form" style="border: none; padding: 0;">
                <div class="form-group">
                    <label>E-posta</label>
                    <input type="email" id="edit-email" value="${user.email || ''}">
                </div>
                <div class="form-group">
                    <label>Rol</label>
                    <select id="edit-role">
                        <option value="user" ${user.role !== 'admin' ? 'selected' : ''}>Kullanici</option>
                        <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Altin</label>
                        <input type="number" id="edit-coins" value="${userData.coins || 0}">
                    </div>
                    <div class="form-group">
                        <label>Yildiz</label>
                        <input type="number" id="edit-stars" value="${userData.stars || 0}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Can</label>
                        <input type="number" id="edit-lives" value="${userData.lives || 0}">
                    </div>
                    <div class="form-group">
                        <label>Seviye</label>
                        <input type="number" id="edit-level" value="${userData.currentLevel || 1}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Cekic</label>
                        <input type="number" id="edit-hammer" value="${userData.boosters?.hammer || 0}">
                    </div>
                    <div class="form-group">
                        <label>Takas</label>
                        <input type="number" id="edit-swap" value="${userData.boosters?.swap || 0}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Renk Bombasi</label>
                        <input type="number" id="edit-color" value="${userData.boosters?.color || 0}">
                    </div>
                    <div class="form-group">
                        <label>Karistir</label>
                        <input type="number" id="edit-shuffle" value="${userData.boosters?.shuffle || 0}">
                    </div>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="edit-premium" ${userData.isPremium ? 'checked' : ''}> Premium Uyelik
                    </label>
                </div>
                <div class="form-group" id="premium-duration-group" style="display: ${userData.isPremium ? 'block' : 'none'};">
                    <label>Premium Sure (gun)</label>
                    <input type="number" id="edit-premium-days" value="30" min="1">
                </div>
                <div style="display: flex; gap: 8px; margin-top: 15px;">
                    <button class="btn btn-primary" onclick="Admin.saveUserEdit('${username}')">Kaydet</button>
                    <button class="btn btn-secondary" onclick="App.closeModal()">Iptal</button>
                </div>
            </div>
        `;
        App.showModal(html);

        setTimeout(() => {
            const premCheck = document.getElementById('edit-premium');
            if (premCheck) {
                premCheck.addEventListener('change', () => {
                    document.getElementById('premium-duration-group').style.display = premCheck.checked ? 'block' : 'none';
                });
            }
        }, 100);
    },

    saveUserEdit(username) {
        const email = document.getElementById('edit-email').value;
        const role = document.getElementById('edit-role').value;
        const coins = parseInt(document.getElementById('edit-coins').value) || 0;
        const stars = parseInt(document.getElementById('edit-stars').value) || 0;
        const lives = parseInt(document.getElementById('edit-lives').value) || 0;
        const level = parseInt(document.getElementById('edit-level').value) || 1;
        const isPremium = document.getElementById('edit-premium').checked;
        const hammer = parseInt(document.getElementById('edit-hammer').value) || 0;
        const swap = parseInt(document.getElementById('edit-swap').value) || 0;
        const color = parseInt(document.getElementById('edit-color').value) || 0;
        const shuffle = parseInt(document.getElementById('edit-shuffle').value) || 0;

        Storage.updateUser(username, { email, role });

        const userData = Storage.getUserData(username);
        userData.coins = coins;
        userData.stars = stars;
        userData.lives = lives;
        userData.currentLevel = level;
        userData.isPremium = isPremium;
        userData.boosters = { hammer, swap, color, shuffle };

        if (isPremium) {
            const days = parseInt(document.getElementById('edit-premium-days').value) || 30;
            userData.premiumUntil = Date.now() + (days * 24 * 60 * 60 * 1000);
        } else {
            userData.premiumUntil = null;
        }

        Storage.saveUserData(username, userData);

        App.closeModal();
        App.showToast('Uye guncellendi!');
        this.renderUsers(document.getElementById('admin-content'));
    },

    deleteUser(username) {
        if (confirm(`${username} kullanicisini silmek istediginizden emin misiniz?`)) {
            const users = Storage.getUsers().filter(u => u.username !== username);
            Storage.saveUsers(users);
            Storage.remove('userData_' + username);
            App.showToast('Uye silindi!');
            this.renderUsers(document.getElementById('admin-content'));
        }
    },

    showAddUserForm() {
        const html = `
            <h3>Yeni Uye Ekle</h3>
            <div class="admin-form" style="border: none; padding: 0;">
                <div class="form-group">
                    <label>Kullanici Adi</label>
                    <input type="text" id="add-username" placeholder="kullanici adi">
                </div>
                <div class="form-group">
                    <label>E-posta</label>
                    <input type="email" id="add-email" placeholder="email@ornek.com">
                </div>
                <div class="form-group">
                    <label>Sifre</label>
                    <input type="password" id="add-password" placeholder="sifre">
                </div>
                <div class="form-group">
                    <label>Rol</label>
                    <select id="add-role">
                        <option value="user">Kullanici</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                <div style="display: flex; gap: 8px; margin-top: 15px;">
                    <button class="btn btn-primary" onclick="Admin.addNewUser()">Ekle</button>
                    <button class="btn btn-secondary" onclick="App.closeModal()">Iptal</button>
                </div>
            </div>
        `;
        App.showModal(html);
    },

    addNewUser() {
        const username = document.getElementById('add-username').value.trim();
        const email = document.getElementById('add-email').value.trim();
        const password = document.getElementById('add-password').value;
        const role = document.getElementById('add-role').value;

        if (!username || !password) {
            App.showToast('Kullanici adi ve sifre zorunlu!');
            return;
        }
        if (Storage.findUser(username)) {
            App.showToast('Bu kullanici adi zaten var!');
            return;
        }

        Storage.addUser({ username, email, password, role, createdAt: Date.now() });
        App.closeModal();
        App.showToast('Uye eklendi!');
        this.renderUsers(document.getElementById('admin-content'));
    },

    /* ====================== */
    /* CREDITS / GIFTS         */
    /* ====================== */
    renderCredits(container) {
        const users = Storage.getUsers();
        const giftLog = Storage.get('adminGiftLog') || [];

        container.innerHTML = `
            <h3 style="margin-bottom: 15px; color: var(--gold);">Kredi ve Hediye Yonetimi</h3>

            <div class="admin-form">
                <h4 style="margin-bottom: 10px;">Kullaniciya Hediye Gonder</h4>
                <div class="form-group">
                    <label>Kullanici Sec</label>
                    <select id="gift-user">
                        <option value="">-- Kullanici secin --</option>
                        <option value="__ALL__">*** TUM KULLANICILAR ***</option>
                        ${users.map(u => `<option value="${u.username}">${u.username} (${u.email || 'e-posta yok'})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Hediye Turu</label>
                    <select id="gift-type" onchange="Admin.updateGiftFields()">
                        <option value="coins">💰 Altin</option>
                        <option value="lives">❤️ Can</option>
                        <option value="stars">⭐ Yildiz</option>
                        <option value="hammer">🔨 Cekic</option>
                        <option value="swap">🔄 Takas</option>
                        <option value="color">🌈 Renk Bombasi</option>
                        <option value="shuffle">🔀 Karistir</option>
                        <option value="premium">👑 Premium Uyelik</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group" id="gift-amount-group">
                        <label>Miktar</label>
                        <input type="number" id="gift-amount" value="100" min="1">
                    </div>
                    <div class="form-group" id="gift-price-group">
                        <label>Ucret Turu</label>
                        <select id="gift-price-type">
                            <option value="free">Ucretsiz</option>
                            <option value="paid">Ucretli</option>
                        </select>
                    </div>
                </div>
                <div class="form-group" id="gift-paid-amount-group" style="display: none;">
                    <label>Ucret (TL)</label>
                    <input type="number" id="gift-paid-amount" value="0" min="0" step="0.01">
                </div>
                <div class="form-group" id="gift-premium-days-group" style="display: none;">
                    <label>Premium Sure (gun)</label>
                    <input type="number" id="gift-premium-days" value="30" min="1">
                </div>
                <div class="form-group">
                    <label>Not (opsiyonel)</label>
                    <input type="text" id="gift-note" placeholder="Hediye notu...">
                </div>
                <button class="btn btn-primary" onclick="Admin.sendGift()">🎁 Hediye Gonder</button>
            </div>

            <h4 style="margin: 20px 0 10px;">Hediye Gecmisi</h4>
            <div style="background: rgba(0,0,0,0.2); border-radius: 8px; padding: 10px; max-height: 250px; overflow-y: auto;">
                ${giftLog.length > 0 ? giftLog.slice().reverse().map(g => `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <div>
                            <strong>${g.username === '__ALL__' ? 'Tum Kullanicilar' : g.username}</strong>
                            <div style="font-size: 11px; color: var(--text-dim);">
                                ${g.type === 'premium' ? '👑 Premium ' + (g.days || 30) + ' gun' : g.icon + ' ' + g.amount + ' ' + g.label}
                                ${g.priceType === 'paid' ? ' (Ucretli: ' + g.paidAmount + ' TL)' : ' (Ucretsiz)'}
                                ${g.note ? ' - ' + g.note : ''}
                            </div>
                        </div>
                        <span style="font-size: 11px; color: var(--text-dim);">${new Date(g.date).toLocaleDateString('tr-TR')}</span>
                    </div>
                `).join('') : '<p style="color: var(--text-dim); text-align: center;">Henuz hediye gonderilmemis</p>'}
            </div>
        `;

        setTimeout(() => {
            const priceType = document.getElementById('gift-price-type');
            if (priceType) {
                priceType.addEventListener('change', () => {
                    document.getElementById('gift-paid-amount-group').style.display = priceType.value === 'paid' ? 'block' : 'none';
                });
            }
        }, 100);
    },

    updateGiftFields() {
        const type = document.getElementById('gift-type').value;
        const amountGroup = document.getElementById('gift-amount-group');
        const premiumGroup = document.getElementById('gift-premium-days-group');

        if (type === 'premium') {
            amountGroup.style.display = 'none';
            premiumGroup.style.display = 'block';
        } else {
            amountGroup.style.display = 'block';
            premiumGroup.style.display = 'none';
        }
    },

    showGiftForm(username) {
        this.showTab('credits');
        setTimeout(() => {
            const sel = document.getElementById('gift-user');
            if (sel) sel.value = username;
        }, 100);
    },

    sendGift() {
        const username = document.getElementById('gift-user').value;
        const type = document.getElementById('gift-type').value;
        const amount = parseInt(document.getElementById('gift-amount').value) || 0;
        const priceType = document.getElementById('gift-price-type').value;
        const paidAmount = parseFloat(document.getElementById('gift-paid-amount').value) || 0;
        const premiumDays = parseInt(document.getElementById('gift-premium-days')?.value) || 30;
        const note = document.getElementById('gift-note').value.trim();

        if (!username) {
            App.showToast('Lutfen bir kullanici secin!');
            return;
        }
        if (type !== 'premium' && amount <= 0) {
            App.showToast('Miktar 0\'dan buyuk olmali!');
            return;
        }

        const typeMap = {
            coins: { icon: '💰', label: 'Altin', field: 'coins' },
            lives: { icon: '❤️', label: 'Can', field: 'lives' },
            stars: { icon: '⭐', label: 'Yildiz', field: 'stars' },
            hammer: { icon: '🔨', label: 'Cekic', field: 'boosters.hammer' },
            swap: { icon: '🔄', label: 'Takas', field: 'boosters.swap' },
            color: { icon: '🌈', label: 'Renk Bombasi', field: 'boosters.color' },
            shuffle: { icon: '🔀', label: 'Karistir', field: 'boosters.shuffle' },
            premium: { icon: '👑', label: 'Premium', field: 'isPremium' }
        };

        const info = typeMap[type];
        const targetUsers = username === '__ALL__' ? Storage.getUsers().map(u => u.username) : [username];

        targetUsers.forEach(uname => {
            const userData = Storage.getUserData(uname);
            if (type === 'premium') {
                userData.isPremium = true;
                userData.premiumUntil = Date.now() + (premiumDays * 24 * 60 * 60 * 1000);
            } else if (info.field.startsWith('boosters.')) {
                const boosterKey = info.field.split('.')[1];
                if (!userData.boosters) userData.boosters = {};
                userData.boosters[boosterKey] = (userData.boosters[boosterKey] || 0) + amount;
            } else {
                userData[info.field] = (userData[info.field] || 0) + amount;
            }
            Storage.saveUserData(uname, userData);
        });

        const giftLog = Storage.get('adminGiftLog') || [];
        giftLog.push({
            username,
            type,
            amount,
            days: premiumDays,
            icon: info.icon,
            label: info.label,
            priceType,
            paidAmount,
            note,
            date: Date.now()
        });
        Storage.set('adminGiftLog', giftLog);

        App.showToast(`${info.icon} ${username === '__ALL__' ? 'Tum kullanicilara' : username + ' kullanicisina'} hediye gonderildi!`);
        this.renderCredits(document.getElementById('admin-content'));
    },

    /* ====================== */
    /* ADS MANAGEMENT          */
    /* ====================== */
    renderAds(container) {
        const adConfig = Storage.get('adminAdConfig') || {
            bannerEnabled: true,
            interstitialEnabled: true,
            rewardedEnabled: true,
            bannerPosition: 'bottom',
            interstitialFrequency: 3,
            adSenseId: '',
            adMobBannerId: '',
            adMobInterstitialId: '',
            adMobRewardedId: '',
            customBannerHtml: '',
            customBannerUrl: ''
        };
        const adStats = Ads.getAdStats();

        container.innerHTML = `
            <h3 style="margin-bottom: 15px; color: var(--gold);">Reklam Yonetimi</h3>

            <div class="admin-dashboard">
                <div class="dashboard-card">
                    <div class="card-icon">📺</div>
                    <div class="card-value">${adStats.totalAdsWatched}</div>
                    <div class="card-label">Toplam Izleme</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-icon">📍</div>
                    <div class="card-value">${adStats.adSlots.length}</div>
                    <div class="card-label">Reklam Alani</div>
                </div>
            </div>

            <div class="admin-form">
                <h4 style="margin-bottom: 10px;">Reklam Turleri</h4>
                <div class="form-group">
                    <label><input type="checkbox" id="ad-banner-enabled" ${adConfig.bannerEnabled ? 'checked' : ''}> Banner Reklamlari Aktif</label>
                </div>
                <div class="form-group">
                    <label><input type="checkbox" id="ad-interstitial-enabled" ${adConfig.interstitialEnabled ? 'checked' : ''}> Tam Ekran Reklamlar Aktif</label>
                </div>
                <div class="form-group">
                    <label><input type="checkbox" id="ad-rewarded-enabled" ${adConfig.rewardedEnabled ? 'checked' : ''}> Odullu Reklamlar Aktif</label>
                </div>

                <h4 style="margin: 15px 0 10px;">Banner Ayarlari</h4>
                <div class="form-group">
                    <label>Banner Konumu</label>
                    <select id="ad-banner-position">
                        <option value="top" ${adConfig.bannerPosition === 'top' ? 'selected' : ''}>Ust</option>
                        <option value="bottom" ${adConfig.bannerPosition === 'bottom' ? 'selected' : ''}>Alt</option>
                        <option value="both" ${adConfig.bannerPosition === 'both' ? 'selected' : ''}>Ust ve Alt</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Tam Ekran Reklam Sikligi (her X seviyede 1)</label>
                    <input type="number" id="ad-interstitial-freq" value="${adConfig.interstitialFrequency}" min="1" max="20">
                </div>

                <h4 style="margin: 15px 0 10px;">Reklam Kimlikleri (ID)</h4>
                <div class="form-group">
                    <label>Google AdSense ID</label>
                    <input type="text" id="ad-adsense-id" value="${adConfig.adSenseId}" placeholder="ca-pub-XXXXXXXXXXXXXX">
                </div>
                <div class="form-group">
                    <label>AdMob Banner ID</label>
                    <input type="text" id="ad-admob-banner" value="${adConfig.adMobBannerId}" placeholder="ca-app-pub-XXX/YYY">
                </div>
                <div class="form-group">
                    <label>AdMob Tam Ekran ID</label>
                    <input type="text" id="ad-admob-interstitial" value="${adConfig.adMobInterstitialId}" placeholder="ca-app-pub-XXX/YYY">
                </div>
                <div class="form-group">
                    <label>AdMob Odullu Reklam ID</label>
                    <input type="text" id="ad-admob-rewarded" value="${adConfig.adMobRewardedId}" placeholder="ca-app-pub-XXX/YYY">
                </div>

                <h4 style="margin: 15px 0 10px;">Ozel Reklam Icerigi</h4>
                <div class="form-group">
                    <label>Ozel Banner HTML</label>
                    <textarea id="ad-custom-html" rows="3" placeholder="<a href='...'><img src='...' /></a>">${adConfig.customBannerHtml}</textarea>
                </div>
                <div class="form-group">
                    <label>Ozel Banner Tiklanma URL'si</label>
                    <input type="text" id="ad-custom-url" value="${adConfig.customBannerUrl}" placeholder="https://...">
                </div>

                <button class="btn btn-primary" onclick="Admin.saveAdConfig()">Reklam Ayarlarini Kaydet</button>
            </div>

            <h4 style="margin: 20px 0 10px;">Reklam Alanlari (Acik/Kapali)</h4>
            <table class="admin-table">
                <thead>
                    <tr><th>Alan ID</th><th>Tip</th><th>Konum</th><th>Durum</th><th>Islem</th></tr>
                </thead>
                <tbody>
                    ${adStats.adSlots.map(slot => `
                        <tr>
                            <td><strong>${slot.id}</strong></td>
                            <td>${slot.type}</td>
                            <td>${slot.position}</td>
                            <td><span class="badge ${slot.active ? 'badge-active' : 'badge-inactive'}">${slot.active ? 'Aktif' : 'Pasif'}</span></td>
                            <td><button class="btn-icon-sm ${slot.active ? 'btn-delete' : 'btn-view'}" onclick="Admin.toggleAdSlot('${slot.id}')">${slot.active ? '⏸' : '▶'}</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },

    saveAdConfig() {
        const config = {
            bannerEnabled: document.getElementById('ad-banner-enabled').checked,
            interstitialEnabled: document.getElementById('ad-interstitial-enabled').checked,
            rewardedEnabled: document.getElementById('ad-rewarded-enabled').checked,
            bannerPosition: document.getElementById('ad-banner-position').value,
            interstitialFrequency: parseInt(document.getElementById('ad-interstitial-freq').value) || 3,
            adSenseId: document.getElementById('ad-adsense-id').value.trim(),
            adMobBannerId: document.getElementById('ad-admob-banner').value.trim(),
            adMobInterstitialId: document.getElementById('ad-admob-interstitial').value.trim(),
            adMobRewardedId: document.getElementById('ad-admob-rewarded').value.trim(),
            customBannerHtml: document.getElementById('ad-custom-html').value,
            customBannerUrl: document.getElementById('ad-custom-url').value.trim()
        };
        Storage.set('adminAdConfig', config);

        Ads.adSlots['banner-top'].active = config.bannerEnabled && (config.bannerPosition === 'top' || config.bannerPosition === 'both');
        Ads.adSlots['banner-bottom'].active = config.bannerEnabled && (config.bannerPosition === 'bottom' || config.bannerPosition === 'both');
        Ads.adSlots['interstitial'].active = config.interstitialEnabled;
        Ads.adSlots['rewarded'].active = config.rewardedEnabled;
        Ads.updateAds();

        App.showToast('Reklam ayarlari kaydedildi!');
    },

    toggleAdSlot(slotId) {
        const slot = Ads.adSlots[slotId];
        if (slot) {
            Ads.setAdSlotActive(slotId, !slot.active);
            this.renderAds(document.getElementById('admin-content'));
            App.showToast(`Reklam alani ${slot.active ? 'aktif' : 'pasif'} yapildi!`);
        }
    },

    /* ====================== */
    /* GAME SETTINGS           */
    /* ====================== */
    renderGameSettings(container) {
        const settings = Storage.get('adminGameSettings') || {
            defaultCoins: 500,
            defaultLives: 5,
            maxLives: 5,
            lifeRegenMinutes: 30,
            defaultBoosters: { hammer: 3, swap: 3, color: 3, shuffle: 1 },
            premiumMonthlyPrice: 12.99,
            premiumYearlyPrice: 99.99,
            coinPackages: [
                { coins: 500, price: 4.99 },
                { coins: 1500, price: 9.99 },
                { coins: 5000, price: 24.99 },
                { coins: 15000, price: 49.99 }
            ],
            maintenanceMode: false,
            maintenanceMessage: 'Oyun bakim calismasi nedeniyle gecici olarak kullanilamaz.',
            welcomeMessage: 'BahceSavas\'a hosgeldiniz!',
            dailyRewardCoins: 50,
            dailyRewardEnabled: true
        };

        container.innerHTML = `
            <h3 style="margin-bottom: 15px; color: var(--gold);">Oyun Ayarlari</h3>

            <div class="admin-form">
                <h4 style="margin-bottom: 10px;">Yeni Oyuncu Varsayilanlari</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>Baslangic Altin</label>
                        <input type="number" id="gs-default-coins" value="${settings.defaultCoins}" min="0">
                    </div>
                    <div class="form-group">
                        <label>Baslangic Can</label>
                        <input type="number" id="gs-default-lives" value="${settings.defaultLives}" min="1">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Maks. Can</label>
                        <input type="number" id="gs-max-lives" value="${settings.maxLives}" min="1">
                    </div>
                    <div class="form-group">
                        <label>Can Yenilenme (dk)</label>
                        <input type="number" id="gs-life-regen" value="${settings.lifeRegenMinutes}" min="1">
                    </div>
                </div>

                <h4 style="margin: 15px 0 10px;">Varsayilan Guclendiricilar</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>Cekic</label>
                        <input type="number" id="gs-booster-hammer" value="${settings.defaultBoosters.hammer}" min="0">
                    </div>
                    <div class="form-group">
                        <label>Takas</label>
                        <input type="number" id="gs-booster-swap" value="${settings.defaultBoosters.swap}" min="0">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Renk Bombasi</label>
                        <input type="number" id="gs-booster-color" value="${settings.defaultBoosters.color}" min="0">
                    </div>
                    <div class="form-group">
                        <label>Karistir</label>
                        <input type="number" id="gs-booster-shuffle" value="${settings.defaultBoosters.shuffle}" min="0">
                    </div>
                </div>

                <h4 style="margin: 15px 0 10px;">Premium Fiyatlandirma</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>Aylik Fiyat ($)</label>
                        <input type="number" id="gs-premium-monthly" value="${settings.premiumMonthlyPrice}" min="0" step="0.01">
                    </div>
                    <div class="form-group">
                        <label>Yillik Fiyat ($)</label>
                        <input type="number" id="gs-premium-yearly" value="${settings.premiumYearlyPrice}" min="0" step="0.01">
                    </div>
                </div>

                <h4 style="margin: 15px 0 10px;">Gunluk Odul</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label><input type="checkbox" id="gs-daily-enabled" ${settings.dailyRewardEnabled ? 'checked' : ''}> Gunluk Odul Aktif</label>
                    </div>
                    <div class="form-group">
                        <label>Gunluk Odul Altin</label>
                        <input type="number" id="gs-daily-coins" value="${settings.dailyRewardCoins}" min="0">
                    </div>
                </div>

                <h4 style="margin: 15px 0 10px;">Hos Geldiniz Mesaji</h4>
                <div class="form-group">
                    <input type="text" id="gs-welcome-msg" value="${settings.welcomeMessage}" placeholder="Oyuncuya gosterilecek mesaj">
                </div>

                <h4 style="margin: 15px 0 10px;">Bakim Modu</h4>
                <div class="form-group">
                    <label><input type="checkbox" id="gs-maintenance" ${settings.maintenanceMode ? 'checked' : ''}> Bakim Modu Aktif (Oyun kapali)</label>
                </div>
                <div class="form-group">
                    <label>Bakim Mesaji</label>
                    <input type="text" id="gs-maintenance-msg" value="${settings.maintenanceMessage}">
                </div>

                <button class="btn btn-primary" onclick="Admin.saveGameSettings()">Ayarlari Kaydet</button>
            </div>
        `;
    },

    saveGameSettings() {
        const settings = {
            defaultCoins: parseInt(document.getElementById('gs-default-coins').value) || 500,
            defaultLives: parseInt(document.getElementById('gs-default-lives').value) || 5,
            maxLives: parseInt(document.getElementById('gs-max-lives').value) || 5,
            lifeRegenMinutes: parseInt(document.getElementById('gs-life-regen').value) || 30,
            defaultBoosters: {
                hammer: parseInt(document.getElementById('gs-booster-hammer').value) || 0,
                swap: parseInt(document.getElementById('gs-booster-swap').value) || 0,
                color: parseInt(document.getElementById('gs-booster-color').value) || 0,
                shuffle: parseInt(document.getElementById('gs-booster-shuffle').value) || 0
            },
            premiumMonthlyPrice: parseFloat(document.getElementById('gs-premium-monthly').value) || 12.99,
            premiumYearlyPrice: parseFloat(document.getElementById('gs-premium-yearly').value) || 99.99,
            dailyRewardEnabled: document.getElementById('gs-daily-enabled').checked,
            dailyRewardCoins: parseInt(document.getElementById('gs-daily-coins').value) || 50,
            welcomeMessage: document.getElementById('gs-welcome-msg').value.trim(),
            maintenanceMode: document.getElementById('gs-maintenance').checked,
            maintenanceMessage: document.getElementById('gs-maintenance-msg').value.trim()
        };

        Storage.set('adminGameSettings', settings);

        Storage.defaultData.coins = settings.defaultCoins;
        Storage.defaultData.lives = settings.defaultLives;
        Storage.defaultData.maxLives = settings.maxLives;
        Storage.defaultData.lifeRegenMinutes = settings.lifeRegenMinutes;
        Storage.defaultData.boosters = { ...settings.defaultBoosters };

        App.showToast('Oyun ayarlari kaydedildi!');
    },

    /* ====================== */
    /* CONTACT INFO            */
    /* ====================== */
    renderContact(container) {
        const contact = Storage.get('adminContact') || {
            email: '',
            phone: '',
            website: '',
            instagram: '',
            twitter: '',
            facebook: '',
            youtube: '',
            discord: '',
            telegram: '',
            address: '',
            supportHours: '',
            aboutText: '',
            privacyUrl: '',
            termsUrl: '',
            showInGame: true
        };

        container.innerHTML = `
            <h3 style="margin-bottom: 15px; color: var(--gold);">Iletisim Bilgileri</h3>
            <p style="color: var(--text-dim); margin-bottom: 15px; font-size: 12px;">Bu bilgiler oyun icinde "Hakkinda" ve "Iletisim" bolumlerinde gosterilir.</p>

            <div class="admin-form">
                <h4 style="margin-bottom: 10px;">Temel Iletisim</h4>
                <div class="form-group">
                    <label>E-posta</label>
                    <input type="email" id="ct-email" value="${contact.email}" placeholder="destek@bahcesavas.com">
                </div>
                <div class="form-group">
                    <label>Telefon</label>
                    <input type="text" id="ct-phone" value="${contact.phone}" placeholder="+90 5XX XXX XX XX">
                </div>
                <div class="form-group">
                    <label>Web Sitesi</label>
                    <input type="text" id="ct-website" value="${contact.website}" placeholder="https://bahcesavas.com">
                </div>

                <h4 style="margin: 15px 0 10px;">Sosyal Medya</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>Instagram</label>
                        <input type="text" id="ct-instagram" value="${contact.instagram}" placeholder="@bahcesavas">
                    </div>
                    <div class="form-group">
                        <label>Twitter / X</label>
                        <input type="text" id="ct-twitter" value="${contact.twitter}" placeholder="@bahcesavas">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Facebook</label>
                        <input type="text" id="ct-facebook" value="${contact.facebook}" placeholder="bahcesavas">
                    </div>
                    <div class="form-group">
                        <label>YouTube</label>
                        <input type="text" id="ct-youtube" value="${contact.youtube}" placeholder="@bahcesavas">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Discord</label>
                        <input type="text" id="ct-discord" value="${contact.discord}" placeholder="discord.gg/bahcesavas">
                    </div>
                    <div class="form-group">
                        <label>Telegram</label>
                        <input type="text" id="ct-telegram" value="${contact.telegram}" placeholder="@bahcesavas">
                    </div>
                </div>

                <h4 style="margin: 15px 0 10px;">Destek ve Hukuki</h4>
                <div class="form-group">
                    <label>Destek Saatleri</label>
                    <input type="text" id="ct-support-hours" value="${contact.supportHours}" placeholder="Hafta ici 09:00 - 18:00">
                </div>
                <div class="form-group">
                    <label>Adres</label>
                    <textarea id="ct-address" rows="2" placeholder="Sirket adresi...">${contact.address}</textarea>
                </div>
                <div class="form-group">
                    <label>Hakkimizda Metni</label>
                    <textarea id="ct-about" rows="3" placeholder="Oyun hakkinda bilgi...">${contact.aboutText}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Gizlilik Politikasi URL</label>
                        <input type="text" id="ct-privacy" value="${contact.privacyUrl}" placeholder="https://...">
                    </div>
                    <div class="form-group">
                        <label>Kullanim Sartlari URL</label>
                        <input type="text" id="ct-terms" value="${contact.termsUrl}" placeholder="https://...">
                    </div>
                </div>

                <div class="form-group">
                    <label><input type="checkbox" id="ct-show-in-game" ${contact.showInGame ? 'checked' : ''}> Oyun icinde iletisim bilgilerini goster</label>
                </div>

                <button class="btn btn-primary" onclick="Admin.saveContact()">Iletisim Bilgilerini Kaydet</button>
            </div>
        `;
    },

    saveContact() {
        const contact = {
            email: document.getElementById('ct-email').value.trim(),
            phone: document.getElementById('ct-phone').value.trim(),
            website: document.getElementById('ct-website').value.trim(),
            instagram: document.getElementById('ct-instagram').value.trim(),
            twitter: document.getElementById('ct-twitter').value.trim(),
            facebook: document.getElementById('ct-facebook').value.trim(),
            youtube: document.getElementById('ct-youtube').value.trim(),
            discord: document.getElementById('ct-discord').value.trim(),
            telegram: document.getElementById('ct-telegram').value.trim(),
            address: document.getElementById('ct-address').value.trim(),
            supportHours: document.getElementById('ct-support-hours').value.trim(),
            aboutText: document.getElementById('ct-about').value.trim(),
            privacyUrl: document.getElementById('ct-privacy').value.trim(),
            termsUrl: document.getElementById('ct-terms').value.trim(),
            showInGame: document.getElementById('ct-show-in-game').checked
        };
        Storage.set('adminContact', contact);
        App.showToast('Iletisim bilgileri kaydedildi!');
    },

    /* ====================== */
    /* LEVELS                  */
    /* ====================== */
    renderLevels(container) {
        const levels = Levels.data;
        container.innerHTML = `
            <h3 style="margin-bottom: 10px;">Seviye Yonetimi (${levels.length} seviye)</h3>
            <div class="difficulty-tabs" style="margin-bottom: 10px;">
                <button class="diff-tab active" onclick="Admin.filterAdminLevels('all')">Tumu</button>
                <button class="diff-tab" onclick="Admin.filterAdminLevels('easy')">Kolay</button>
                <button class="diff-tab" onclick="Admin.filterAdminLevels('medium')">Orta</button>
                <button class="diff-tab" onclick="Admin.filterAdminLevels('hard')">Zor</button>
            </div>
            <table class="admin-table" id="levels-table">
                <thead>
                    <tr><th>#</th><th>Zorluk</th><th>Hamle</th><th>Hedefler</th><th>Engel</th></tr>
                </thead>
                <tbody>
                    ${levels.map(l => `
                        <tr data-diff="${l.difficulty}">
                            <td><strong>${l.id}</strong></td>
                            <td>
                                <span class="badge ${l.difficulty === 'easy' ? 'badge-active' : l.difficulty === 'medium' ? 'badge-premium' : 'badge-inactive'}">
                                    ${l.difficulty === 'easy' ? 'Kolay' : l.difficulty === 'medium' ? 'Orta' : 'Zor'}
                                </span>
                            </td>
                            <td>${l.moves}</td>
                            <td>${l.objectives.length} hedef</td>
                            <td>${l.obstacles.length}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },

    filterAdminLevels(diff) {
        const rows = document.querySelectorAll('#levels-table tbody tr');
        rows.forEach(row => {
            row.style.display = (diff === 'all' || row.dataset.diff === diff) ? '' : 'none';
        });
    },

    /* ====================== */
    /* SHOP MANAGEMENT         */
    /* ====================== */
    renderShopMgmt(container) {
        container.innerHTML = `
            <h3 style="margin-bottom: 15px;">Magaza Yonetimi</h3>
            ${Object.entries(Shop.items).map(([tab, items]) => `
                <h4 style="margin: 15px 0 8px; text-transform: capitalize;">
                    ${tab === 'lives' ? '❤️ Canlar' : tab === 'boosters' ? '💣 Guclendiricilar' : tab === 'coins' ? '💰 Altinlar' : '👑 Premium'}
                </h4>
                <table class="admin-table">
                    <thead><tr><th>Urun</th><th>Fiyat</th><th>Deger</th></tr></thead>
                    <tbody>
                        ${items.map(item => `
                            <tr>
                                <td>${item.icon} ${item.name}</td>
                                <td>${item.priceType === 'coins' ? '💰' + item.price : item.price}</td>
                                <td>${item.value || item.duration || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `).join('')}
        `;
    },

    /* ====================== */
    /* STATISTICS               */
    /* ====================== */
    renderStats(container) {
        const allUserData = Storage.getAllUserData();
        const diffCounts = { easy: 0, medium: 0, hard: 0 };
        allUserData.forEach(u => {
            const completed = u.data.completedLevels || {};
            Object.keys(completed).forEach(levelId => {
                const level = Levels.getLevel(parseInt(levelId));
                if (level) diffCounts[level.difficulty]++;
            });
        });

        const totalCompleted = diffCounts.easy + diffCounts.medium + diffCounts.hard;
        const maxBar = Math.max(diffCounts.easy, diffCounts.medium, diffCounts.hard, 1);

        container.innerHTML = `
            <h3 style="margin-bottom: 15px;">Istatistikler</h3>

            <h4 style="margin-bottom: 10px;">Zorluk Dagilimi</h4>
            <div class="chart-bar-container">
                <div class="chart-bar">
                    <span class="chart-bar-label">Kolay</span>
                    <div class="chart-bar-track"><div class="chart-bar-fill green" style="width: ${(diffCounts.easy/maxBar)*100}%">${diffCounts.easy}</div></div>
                </div>
                <div class="chart-bar">
                    <span class="chart-bar-label">Orta</span>
                    <div class="chart-bar-track"><div class="chart-bar-fill orange" style="width: ${(diffCounts.medium/maxBar)*100}%">${diffCounts.medium}</div></div>
                </div>
                <div class="chart-bar">
                    <span class="chart-bar-label">Zor</span>
                    <div class="chart-bar-track"><div class="chart-bar-fill red" style="width: ${(diffCounts.hard/maxBar)*100}%">${diffCounts.hard}</div></div>
                </div>
            </div>

            <h4 style="margin: 20px 0 10px;">Genel Istatistikler</h4>
            <div class="admin-dashboard">
                <div class="dashboard-card">
                    <div class="card-icon">🎯</div>
                    <div class="card-value">${totalCompleted}</div>
                    <div class="card-label">Tamamlanan Seviye</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-icon">🏡</div>
                    <div class="card-value">${Garden.getCompletionPercent()}%</div>
                    <div class="card-label">Bahce Tamamlanma</div>
                </div>
            </div>

            <h4 style="margin: 20px 0 10px;">Oyuncu Performansi</h4>
            <div class="chart-bar-container">
                ${allUserData.slice(0, 10).map(u => {
                    const maxScore = Math.max(...allUserData.map(x => x.data.totalScore || 0), 1);
                    return `
                        <div class="chart-bar">
                            <span class="chart-bar-label">${u.user.username.substring(0, 8)}</span>
                            <div class="chart-bar-track">
                                <div class="chart-bar-fill blue" style="width: ${((u.data.totalScore||0)/maxScore)*100}%">${u.data.totalScore||0}</div>
                            </div>
                        </div>
                    `;
                }).join('') || '<p style="color: var(--text-dim);">Henuz veri yok</p>'}
            </div>
        `;
    }
};
