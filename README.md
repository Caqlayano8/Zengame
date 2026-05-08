# BahceSavas - Bahce Macerasi

Gardenscapes tarzinda profesyonel bir Match-3 bulmaca ve bahce renovasyon oyunu.

## Ozellikler

### Oyun Mekanikleri
- Match-3 bulmaca mekanigi (Canvas tabanli)
- Animasyonlu parca eslestirme ve dusurme
- Guclendiriciler: Cekic, Degistir, Renk Bombasi, Karistir
- Power-up'lar: Roket (yatay/dikey), Bomba, Gokkusagi
- Combo sistemi (2x, 3x, 4x+ combolar)
- Parca efektleri ve havai fisek animasyonlari

### Seviye Sistemi
- 60+ seviye
- 3 zorluk derecesi: Kolay, Orta, Zor
- Farkli hedefler: Skor toplama, belirli parcalari toplama
- Engeller: Buz, Zincir, Tas
- Yildiz sistemi (1-3 yildiz)

### Bahce Renovasyon
- 18 farkli bahce ogesi
- Hikaye sistemi (Austin karakteri)
- Gozle gorulur bahce ilerleme

### Uyelik & Kullanici Sistemi
- Kayit / Giris
- Misafir modu
- Profil ve istatistikler
- Skor tablosu

### Magaza & Ekonomi
- Can satin alma (altin ile)
- Guclendirici paketleri
- Altin satin alma (gercek para simule)
- Premium uyelik (haftalik/aylik/yillik)
- Ozel paketler (Baslangic, VIP)

### Reklam Sistemi
- Banner reklamlar (ust/alt)
- Oyun ici reklam seridi
- Tam ekran reklamlar (seviye arasi)
- Odullu reklamlar (can, altin, hamle kazanma)
- Premium kullanicilar icin reklamsiz deneyim

### Yonetim Paneli
- Ozet panosu (toplam uye, oyun, gelir)
- Uye yonetimi (ekleme, duzenleme, silme)
- Seviye yonetimi (60+ seviye goruntuleme)
- Reklam yonetimi (alan aktif/pasif)
- Magaza yonetimi
- Istatistik ve grafikler

### Teknik Ozellikler
- PWA destegi (mobil cihazlara yukleme)
- Service Worker (offline calisma)
- Responsive tasarim (tum ekran boyutlari)
- Dokunmatik ve fare destegi
- Web Audio API ses efektleri
- LocalStorage veri kaydi
- Canvas 2D oyun render

## Kurulum

1. Dosyalari bir web sunucusuna yukleyin
2. `index.html` dosyasini tarayicida acin
3. Mobil cihazlarda "Ana ekrana ekle" ile PWA olarak yukleyin

### Yerel Gelistirme

```bash
# Basit HTTP sunucu ile:
cd gardenscapes-game
python3 -m http.server 8080
# veya
npx serve .
```

## Teknolojiler

- HTML5 Canvas
- Vanilla JavaScript (ES6+)
- CSS3 (Animations, Flexbox, Grid)
- Web Audio API
- Service Worker / PWA
- LocalStorage

## Platform Destegi

- Android (Chrome, Firefox)
- iOS (Safari, Chrome)
- Desktop (tum modern tarayicilar)
- PWA olarak yuklenebilir
