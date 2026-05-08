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
                tab === 'levels' ? 'seviye' :
                tab === 'ads' ? 'reklam' :
                tab === 'shop-mgmt' ? 'magaza' :
                tab === 'stats' ? 'istatistik' : ''
            ));
        });

        const content = document.getElementById('admin-content');

        switch (tab) {
            case 'dashboard': this.renderDashboard(content); break;
            case 'users': this.renderUsers(content); break;
            case 'levels': this.renderLevels(content); break;
            case 'ads': this.renderAds(content); break;
            case 'shop-mgmt': this.renderShopMgmt(content); break;
            case 'stats': this.renderStats(content); break;
        }
    },

    renderDashboard(container) {
        const users = Storage.getUsers();
        const gameData = Storage.getGameData();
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
                <p><strong>Oynanan Oyun:</strong> ${userData.stats?.totalGamesPlayed || 0}</p>
                <p><strong>Kazanilan:</strong> ${userData.stats?.totalGamesWon || 0}</p>
                <p><strong>Kaybedilen:</strong> ${userData.stats?.totalGamesLost || 0}</p>
            </div>
            <button class="btn btn-secondary" style="margin-top: 15px;" onclick="App.closeModal()">Kapat</button>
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
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="edit-premium" ${userData.isPremium ? 'checked' : ''}> Premium
                    </label>
                </div>
                <div style="display: flex; gap: 8px; margin-top: 15px;">
                    <button class="btn btn-primary" onclick="Admin.saveUserEdit('${username}')">Kaydet</button>
                    <button class="btn btn-secondary" onclick="App.closeModal()">Iptal</button>
                </div>
            </div>
        `;
        App.showModal(html);
    },

    saveUserEdit(username) {
        const email = document.getElementById('edit-email').value;
        const role = document.getElementById('edit-role').value;
        const coins = parseInt(document.getElementById('edit-coins').value) || 0;
        const stars = parseInt(document.getElementById('edit-stars').value) || 0;
        const lives = parseInt(document.getElementById('edit-lives').value) || 0;
        const level = parseInt(document.getElementById('edit-level').value) || 1;
        const isPremium = document.getElementById('edit-premium').checked;

        Storage.updateUser(username, { email, role });

        const userData = Storage.getUserData(username);
        userData.coins = coins;
        userData.stars = stars;
        userData.lives = lives;
        userData.currentLevel = level;
        userData.isPremium = isPremium;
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

    renderLevels(container) {
        const levels = Levels.data;
        const gameData = Storage.getGameData();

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
                    <tr>
                        <th>#</th>
                        <th>Zorluk</th>
                        <th>Hamle</th>
                        <th>Hedefler</th>
                        <th>Engel</th>
                    </tr>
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
            if (diff === 'all' || row.dataset.diff === diff) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    renderAds(container) {
        const adStats = Ads.getAdStats();

        container.innerHTML = `
            <h3 style="margin-bottom: 15px;">Reklam Yonetimi</h3>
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

            <h4 style="margin: 15px 0 10px;">Reklam Alanlari</h4>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Alan ID</th>
                        <th>Tip</th>
                        <th>Konum</th>
                        <th>Durum</th>
                        <th>Islem</th>
                    </tr>
                </thead>
                <tbody>
                    ${adStats.adSlots.map(slot => `
                        <tr>
                            <td><strong>${slot.id}</strong></td>
                            <td>${slot.type}</td>
                            <td>${slot.position}</td>
                            <td>
                                <span class="badge ${slot.active ? 'badge-active' : 'badge-inactive'}">
                                    ${slot.active ? 'Aktif' : 'Pasif'}
                                </span>
                            </td>
                            <td>
                                <button class="btn-icon-sm ${slot.active ? 'btn-delete' : 'btn-view'}"
                                    onclick="Admin.toggleAdSlot('${slot.id}')">
                                    ${slot.active ? '⏸' : '▶'}
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <h4 style="margin: 15px 0 10px;">Reklam Icerikleri</h4>
            <div style="background: rgba(0,0,0,0.2); border-radius: 8px; padding: 10px;">
                ${Ads.adContent.map(ad => `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <div>
                            <strong>${ad.title}</strong>
                            <div style="font-size: 12px; color: var(--text-dim);">${ad.desc}</div>
                        </div>
                        <span class="badge badge-active">${ad.type}</span>
                    </div>
                `).join('')}
            </div>
        `;
    },

    toggleAdSlot(slotId) {
        const slot = Ads.adSlots[slotId];
        if (slot) {
            Ads.setAdSlotActive(slotId, !slot.active);
            this.renderAds(document.getElementById('admin-content'));
            App.showToast(`Reklam alani ${slot.active ? 'aktif' : 'pasif'} yapildi!`);
        }
    },

    renderShopMgmt(container) {
        container.innerHTML = `
            <h3 style="margin-bottom: 15px;">Magaza Yonetimi</h3>
            ${Object.entries(Shop.items).map(([tab, items]) => `
                <h4 style="margin: 15px 0 8px; text-transform: capitalize;">
                    ${tab === 'lives' ? '❤️ Canlar' : tab === 'boosters' ? '💣 Guclendiricilar' : tab === 'coins' ? '💰 Altinlar' : '👑 Premium'}
                </h4>
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Urun</th>
                            <th>Fiyat</th>
                            <th>Deger</th>
                        </tr>
                    </thead>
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

    renderStats(container) {
        const users = Storage.getUsers();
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
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill green" style="width: ${(diffCounts.easy/maxBar)*100}%">${diffCounts.easy}</div>
                    </div>
                </div>
                <div class="chart-bar">
                    <span class="chart-bar-label">Orta</span>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill orange" style="width: ${(diffCounts.medium/maxBar)*100}%">${diffCounts.medium}</div>
                    </div>
                </div>
                <div class="chart-bar">
                    <span class="chart-bar-label">Zor</span>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill red" style="width: ${(diffCounts.hard/maxBar)*100}%">${diffCounts.hard}</div>
                    </div>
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
