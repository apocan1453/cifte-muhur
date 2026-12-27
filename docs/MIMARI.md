# Çifte Mühür: mimari özet

"Çifte Mühür" çalışma adıdır; `index.html`, `src/ui/ui.js` (menü başlığı) ve `docs/GDD.md` içinde değiştirilebilir.

## Kararlar

| Karar | Gerekçe |
|---|---|
| Klasik `<script>` modülleri, tek `CM` ad alanı | ES modülleri `file://` altında yüklenmez. Bu yapı `index.html` çift tıklanınca sunucusuz, derlemesiz çalışır. |
| Three.js r160 (UMD), CDN'den | UMD paketi olan son sürüm ailesi. CDN'e ulaşılamazsa `vendor/three.min.js` denenir; bu dosyayı koyarsan oyun internetsiz de çalışır. |
| Mantık DOM ve Three.js bilmez | `src/core`, `src/data`, `src/logic` tek başına çalışır; `tests/test.html` perdeyi render olmadan baştan sona oynar. |
| Tek yönlü akış | girdi → `Sim.update(dt)` → olaylar → ses, arayüz, görüntü. Görüntü katmanı durumu okur, değiştirmez. |
| Prosedürel doku ve ses | Harici varlık yok; dokular canvas'ta, sesler Web Audio'da üretilir. |

## Dosyalar

```
index.html                 giriş noktası, ekran iskeleti
css/style.css              arayüz
src/config.js              CONFIG: kalite, lamba, ses eşikleri, düşman, ritim
src/core/util.js           matematik, olay yayıcı, RNG
src/core/save.js           localStorage: checkpoint, ayarlar, final bayrakları
src/core/save-schema.js    SAVE_KEY, migrateSave, perde geçişi
src/data/story2.js, story3.js, level2.js, level3.js   2. ve 3. Perde metin ve mekânları
src/data/story1.js         1. Perde metinleri, radyo kayıtları, Karakoncolos soruları
src/data/level1.js         odalar, duvarlar, kapılar, eşyalar, etkileşimler, hedefler
src/logic/space.js         çarpışma, görüş hattı, A* yol bulma
src/logic/equipment.js     lamba, radyo, nazar, gürültü pencereleri
src/logic/fireclock.js     yangın saati bulmacası
src/logic/karakoncolos.js  işitme odaklı düşman ve kapı yoklaması
src/logic/act23.js         çekirdek kurallar: Bekçi, Mühürlü Kadın, ebced, yansıma
src/logic/acts.js          Act2, Act3, mekânsal varlık YZ'si, evaluateEnding
src/logic/sim.js           hepsini birleştiren simülasyon
src/render/textures.js     prosedürel dokular
src/render/world.js        sahne kurulumu, katmanlar
src/render/deepworld.js    sarnıç ve kule sahneleri (World'ü genişletir)
src/render/view.js         kamera, ışık, düşman modeli, post-process
src/audio/audio.js         Web Audio sentezi
src/audio/sfx23.js         yeni sesler ve epilog sesi
src/ui/epilogue.js         üç finalin çizimi
src/ui/ui.js               HUD, belge, günlük, menü
src/main.js                girdi ve ana döngü
tests/test.html            mantık testleri ve render'sız tam perde koşusu
tests/tests23.js           kayıt, final ve 1-2-3 zinciri testleri
tests/bot.js               geliştirici konsolu için, oyunu gerçek tuşlarla süren bot
build.ps1                  hepsini dist/cifte-muhur.html tek dosyasına gömer
```

## Döngü

```
requestAnimationFrame
  dt = min(şimdi - önceki, 0.05)
  menü / belge / günlük / duraklatma açıksa: simülasyon durur, görüntü çizilir
  Sim.update(dt, girdi)
    Ambience   düdük ve gök gürültüsü penceresi
    Oyuncu     hareket, adım gürültüsü, saklanma, nefes
    Lamba      yağ, katman geçişi
    Radyo      sinyal, kayıt ilerlemesi, parazit
    Karakoncolos + kapı yoklaması
    Nazar      gerilim, çatlak
    Oda        giriş yapıldıysa sessiz checkpoint
  View.update(sim, dt) → Audio.update(sim, dt) → UI.update(sim, dt)
```

## Kayıt

| Anahtar | İçerik |
|---|---|
| `istanbul_horror_save_v1` | tek ilerleme kaydı: zorunlu alanlar ve isteğe bağlı `runtime` |
| `muhur.meta.v1` | biten perdeler ve görülen finaller; kayıt sıfırlanınca silinmez |
| `muhur.ayar.v1` | kalite, ses, hassasiyet, parlaklık |
| `muhur.checkpoint.v1` | eski sürüm; yeni kayıt yoksa okunur ve taşınır |

- `runtime`, kapılar ve kadran gibi ayrıntıları taşıyan `Sim.state` kopyasıdır. Yoksa ya da bozuksa oyun zorunlu alanlardan yeniden kurulur. İkisi çelişirse zorunlu alanlar kazanır.
- `migrateSave(raw)` her girdide geçerli bir kayıt döndürür: boş, bozuk metin, eksik alan, yanlış tür, eski biçim.
- `checkpointId` beş değerlidir; aradaki odalar en yakınına eşlenir, kesin oda `runtime.room` içindedir.

## Durum geçişleri

| Nereden | Olay | Nereye | Kayıt |
|---|---|---|---|
| menü | Başla / Devam et | `act` neyse o | - |
| 1. Perde | kuyuya iniş | 2. Perde, sahanlık | `transition(state, 2)` |
| 2. Perde | kapaktan iniş | 3. Perde, kule | `transition(state, 3)` |
| 3. Perde | sunakta karar | `evaluateEnding` -> epilog | `endingReached` |
| epilog | Karardan önceye dön | son checkpoint | final bayrakları temizlenir |
| oyun | beşinci çatlak | son checkpoint | nazar 3 çatlağa iner |

## Perde eklentileri

`Sim`, 2. ve 3. Perde'de `ext` taşır (`CM.ACTS[act]`). Kancalar: `update`, `hear`, `tryDoor`, `key`, `turn`, `confirm`, `panel`, `jam`, `onBlueOut`, `leaveMode`. 1. Perde'de `ext` yoktur ve bu kancalar hiç çalışmaz.