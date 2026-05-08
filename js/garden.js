/* =============================== */
/* BahceSavas - Garden Renovation  */
/* =============================== */

const Garden = {
    items: [
        { id: 'fountain', name: 'Fiskiye', icon: '⛲', cost: 3, category: 'decoration', description: 'Guzel bir fiskiye' },
        { id: 'bench', name: 'Bank', icon: '🪑', cost: 2, category: 'furniture', description: 'Oturmak icin bank' },
        { id: 'tree', name: 'Agac', icon: '🌳', cost: 2, category: 'nature', description: 'Golgeli bir agac' },
        { id: 'flowers', name: 'Cicek Tarhı', icon: '🌺', cost: 1, category: 'nature', description: 'Renkli cicekler' },
        { id: 'lamp', name: 'Bahce Lambasi', icon: '🏮', cost: 2, category: 'decoration', description: 'Isik veren lamba' },
        { id: 'statue', name: 'Heykel', icon: '🗿', cost: 4, category: 'decoration', description: 'Dekoratif heykel' },
        { id: 'pond', name: 'Havuz', icon: '🏊', cost: 5, category: 'water', description: 'Yuzme havuzu' },
        { id: 'swing', name: 'Salincak', icon: '🎪', cost: 3, category: 'furniture', description: 'Eglenceli salincak' },
        { id: 'gazebo', name: 'Camlik', icon: '⛺', cost: 4, category: 'structure', description: 'Golge camlik' },
        { id: 'bbq', name: 'Mangal', icon: '🔥', cost: 3, category: 'furniture', description: 'Mangal alani' },
        { id: 'greenhouse', name: 'Sera', icon: '🏡', cost: 5, category: 'structure', description: 'Bitki serasi' },
        { id: 'pathway', name: 'Yuruyus Yolu', icon: '🛤️', cost: 2, category: 'decoration', description: 'Tas yuruyus yolu' },
        { id: 'birdhouse', name: 'Kus Evi', icon: '🐦', cost: 2, category: 'nature', description: 'Kuslar icin ev' },
        { id: 'rose_garden', name: 'Gul Bahcesi', icon: '🌹', cost: 3, category: 'nature', description: 'Kokulu guller' },
        { id: 'playground', name: 'Oyun Alani', icon: '🎠', cost: 4, category: 'structure', description: 'Cocuk oyun alani' },
        { id: 'waterfall', name: 'Selale', icon: '💧', cost: 6, category: 'water', description: 'Mini selale' },
        { id: 'hedge', name: 'Cit', icon: '🌿', cost: 1, category: 'nature', description: 'Yesil cit' },
        { id: 'sundial', name: 'Gunes Saati', icon: '☀️', cost: 3, category: 'decoration', description: 'Antik gunes saati' },
    ],

    storyTasks: [
        { id: 1, text: 'Bahceye hosgeldin! Ilk olarak bir fiskiye koyalim.', requiredItem: 'fountain', austinSays: 'Harika bir fiskiye! Bahcemiz canlanmaya basladi!' },
        { id: 2, text: 'Simdi biraz yesil katalim. Bir agac dikelim!', requiredItem: 'tree', austinSays: 'Bu agac golgesi cok guzel olacak!' },
        { id: 3, text: 'Oturacak bir yer lazim. Bank koyalim.', requiredItem: 'bench', austinSays: 'Artik oturup dinlenebiliriz!' },
        { id: 4, text: 'Cicekler olmadan bahce olmaz!', requiredItem: 'flowers', austinSays: 'Ne guzel cicekler! Kelebekleri cekecek!' },
        { id: 5, text: 'Gece icin aydinlatma gerekli.', requiredItem: 'lamp', austinSays: 'Gecelerimiz artik isikli!' },
        { id: 6, text: 'Bir heykel bahcemize zarafet katacak.', requiredItem: 'statue', austinSays: 'Cok sik gorunuyor!' },
        { id: 7, text: 'Yazin serinlemek icin havuz!', requiredItem: 'pond', austinSays: 'Havuzumuz haziir! Simdi parti zamani!' },
        { id: 8, text: 'Salincak kuralim eglenceli olur!', requiredItem: 'swing', austinSays: 'Yuhuu! Salincak cok eglenceli!' },
        { id: 9, text: 'Bir camlik olsa ne guzel olur.', requiredItem: 'gazebo', austinSays: 'Camlikta oturup cay icmek harika!' },
        { id: 10, text: 'Mangal zamani! Mangal alani kuralim.', requiredItem: 'bbq', austinSays: 'Mangal partisi! Herkesi davet edelim!' },
        { id: 11, text: 'Bitkilere ozel bir sera yapalim.', requiredItem: 'greenhouse', austinSays: 'Serada her mevsim cicek yetistirebiliriz!' },
        { id: 12, text: 'Bahcede yuruyus yolu olsun.', requiredItem: 'pathway', austinSays: 'Artik bahcede rahatca gezeritz!' },
        { id: 13, text: 'Kuslara da ev yapalim!', requiredItem: 'birdhouse', austinSays: 'Kus sesleri bahceye hayat katacak!' },
        { id: 14, text: 'Gul bahcesi kurma zamani!', requiredItem: 'rose_garden', austinSays: 'Guller kokusu harika!' },
        { id: 15, text: 'Cocuklar icin oyun alani!', requiredItem: 'playground', austinSays: 'Cocuklar cok sevinecek!' },
        { id: 16, text: 'Mini selale bahcenin krali olacak!', requiredItem: 'waterfall', austinSays: 'Selale muhteeem! Su sesi cok huzurlu!' },
        { id: 17, text: 'Cicaklara cit cekecekelim.', requiredItem: 'hedge', austinSays: 'Bahce artik daha duzenli!' },
        { id: 18, text: 'Son dokunuj: Gunes saati!', requiredItem: 'sundial', austinSays: 'Bahcemiz mukemmel! Her sey tamam!' },
    ],

    renderGarden() {
        const gameData = Storage.getGameData();
        const scene = document.getElementById('garden-scene');
        const tasksContainer = document.getElementById('garden-tasks');
        const austinBubble = document.getElementById('austin-garden-bubble');

        document.getElementById('garden-stars').textContent = gameData.stars;

        scene.innerHTML = '';
        this.items.forEach(item => {
            const built = gameData.gardenItems[item.id];
            const div = document.createElement('div');
            div.className = 'garden-item' + (built ? ' built' : '');
            div.innerHTML = `
                <span class="item-icon">${built ? item.icon : '❓'}</span>
                <span class="item-name">${built ? item.name : '???'}</span>
                ${built ? '' : `<span class="item-cost">⭐ ${item.cost}</span>`}
            `;
            if (!built) {
                div.onclick = () => this.buildItem(item);
            }
            scene.appendChild(div);
        });

        const currentTask = this.getCurrentTask(gameData);
        tasksContainer.innerHTML = '';

        if (currentTask) {
            const taskItem = this.items.find(i => i.id === currentTask.requiredItem);
            const div = document.createElement('div');
            div.className = 'garden-task';
            div.innerHTML = `
                <span class="task-icon">${taskItem ? taskItem.icon : '🔨'}</span>
                <div class="task-info">
                    <div class="task-name">${currentTask.text}</div>
                    <div class="task-cost">⭐ ${taskItem ? taskItem.cost : 0} yildiz gerekli</div>
                </div>
                <button class="task-btn" onclick="Garden.buildItem(Garden.items.find(i => i.id === '${currentTask.requiredItem}'))">Yap!</button>
            `;
            tasksContainer.appendChild(div);

            austinBubble.textContent = currentTask.text;
        } else {
            austinBubble.textContent = gameData.storyProgress >= this.storyTasks.length ?
                'Bahcemiz mukemmel! Tebrikler!' :
                'Yildiz toplamak icin bulmaca coz!';

            const unbuiltItems = this.items.filter(item => !gameData.gardenItems[item.id]);
            unbuiltItems.slice(0, 3).forEach(item => {
                const div = document.createElement('div');
                div.className = 'garden-task';
                div.innerHTML = `
                    <span class="task-icon">${item.icon}</span>
                    <div class="task-info">
                        <div class="task-name">${item.name}</div>
                        <div class="task-cost">⭐ ${item.cost} yildiz</div>
                    </div>
                    <button class="task-btn" onclick="Garden.buildItem(Garden.items.find(i => i.id === '${item.id}'))">Yap!</button>
                `;
                tasksContainer.appendChild(div);
            });
        }
    },

    getCurrentTask(gameData) {
        if (gameData.storyProgress < this.storyTasks.length) {
            return this.storyTasks[gameData.storyProgress];
        }
        return null;
    },

    buildItem(item) {
        const gameData = Storage.getGameData();

        if (gameData.gardenItems[item.id]) {
            App.showToast('Bu oge zaten yapildi!');
            return;
        }

        if (gameData.stars < item.cost) {
            App.showToast(`Yeterli yildizin yok! ${item.cost} yildiz gerekli.`);
            return;
        }

        gameData.stars -= item.cost;
        gameData.gardenItems[item.id] = {
            builtAt: Date.now(),
            level: 1
        };

        const currentTask = this.getCurrentTask(gameData);
        if (currentTask && currentTask.requiredItem === item.id) {
            gameData.storyProgress++;
            App.showToast(currentTask.austinSays);
            gameData.coins += 100;
        } else {
            App.showToast(`${item.name} yapildi!`);
        }

        Storage.saveGameData(gameData);
        Audio.playStarEarn();
        this.renderGarden();
        App.updateMenuStats();
    },

    getCompletionPercent() {
        const gameData = Storage.getGameData();
        const built = Object.keys(gameData.gardenItems).length;
        return Math.round((built / this.items.length) * 100);
    }
};
