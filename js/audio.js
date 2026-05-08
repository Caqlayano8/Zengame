/* ========================== */
/* BahceSavas - Audio Manager */
/* ========================== */

const Audio = {
    ctx: null,
    enabled: { sfx: true, music: true },

    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('AudioContext not available');
        }
    },

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playTone(freq, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled.sfx || !this.ctx) return;
        this.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = volume;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    },

    playMatch() {
        this.playTone(523, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(659, 0.1, 'sine', 0.2), 50);
        setTimeout(() => this.playTone(784, 0.15, 'sine', 0.2), 100);
    },

    playCombo(level) {
        const baseFreq = 523 + (level * 100);
        this.playTone(baseFreq, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(baseFreq * 1.25, 0.1, 'sine', 0.3), 80);
        setTimeout(() => this.playTone(baseFreq * 1.5, 0.2, 'sine', 0.3), 160);
    },

    playPowerUp() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.playTone(400 + i * 150, 0.1, 'square', 0.15), i * 40);
        }
    },

    playSwap() {
        this.playTone(400, 0.08, 'sine', 0.15);
        setTimeout(() => this.playTone(500, 0.08, 'sine', 0.15), 60);
    },

    playInvalidSwap() {
        this.playTone(200, 0.15, 'sawtooth', 0.1);
    },

    playLevelComplete() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.2), i * 150);
        });
    },

    playLevelFail() {
        this.playTone(400, 0.3, 'sawtooth', 0.15);
        setTimeout(() => this.playTone(300, 0.3, 'sawtooth', 0.15), 200);
        setTimeout(() => this.playTone(200, 0.5, 'sawtooth', 0.1), 400);
    },

    playButtonClick() {
        this.playTone(600, 0.05, 'sine', 0.1);
    },

    playCoinCollect() {
        this.playTone(800, 0.08, 'sine', 0.15);
        setTimeout(() => this.playTone(1000, 0.08, 'sine', 0.15), 50);
        setTimeout(() => this.playTone(1200, 0.1, 'sine', 0.15), 100);
    },

    playStarEarn() {
        this.playTone(700, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(900, 0.1, 'sine', 0.2), 100);
        setTimeout(() => this.playTone(1100, 0.2, 'sine', 0.2), 200);
    },

    playExplosion() {
        if (!this.ctx || !this.enabled.sfx) return;
        this.resume();
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.2;
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start();
    },

    setEnabled(type, value) {
        this.enabled[type] = value;
    }
};
