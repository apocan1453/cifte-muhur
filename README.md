# Çifte Mühür

İstanbul'da geçen, üç perdelik birinci şahıs psikolojik korku oyunu. Restoratör Kerem Yalçın, iki yıl önce kaybolan kardeşi Defne'nin izini Balat'ta yanmış bir konakta sürüyor. İz, konağın altındaki sarnıca iniyor.

Gerilim ani korkutmalardan değil sesten, karanlıktan ve saklanmaktan geliyor. Üç varlık, üç bulmaca ve üç final var.

> Şimşek çakmaları ve ani sesler içerir. Kulaklık önerilir.

## Oynamak

- **Tarayıcıda:** [apocan1453.github.io/cifte-muhur](https://apocan1453.github.io/cifte-muhur/)
- **İndirerek:** [cifte-muhur.html dosyasını indir](https://github.com/apocan1453/cifte-muhur/releases/latest/download/cifte-muhur.html), Chrome veya Edge ile aç. Kurulum gerekmez.

Three.js CDN'den yüklendiği için internet bağlantısı gerekir. Oyun klavye ve fare ister, telefonda oynanmaz.

## Kontroller

| Tuş | İşlev |
|---|---|
| W A S D, fare | Yürü, bak |
| Shift / C | Koş (gürültülü) / çömel (sessiz) |
| E | Etkileşim; çıkrık, sunak ve kapakta basılı tut |
| F / Q | Lamba / mavi alev |
| R | Radyo |
| Tekerlek, Z X | Frekans |
| Boşluk | Dolapta nefesini tut |
| 1 2 3 | Kapıdaki sese cevap |
| J | Günlük |
| Esc | Duraklat |

Oyun her oda eşiğinde kendiliğinden kaydeder. Kayıt yalnızca kendi tarayıcında durur.

## Geliştirmek

Derleme adımı yok: depoyu indirip `index.html` dosyasını aç. Tek dosyalık sürümü üretmek için:

```
powershell -ExecutionPolicy Bypass -File build.ps1
```

Mantık testleri `tests/test.html` içinde, tarayıcıda açınca çalışır.

- [docs/MIMARI.md](docs/MIMARI.md): modüller, kayıt şeması, perde geçişleri
- [docs/GDD.md](docs/GDD.md): oyun tasarım belgesi (**bulmaca çözümlerini ve finalleri açık eder**)

## Teknik

Three.js ve Web Audio API. Dokular ve sesler kodla üretilir; dışarıdan model, doku veya ses dosyası kullanılmaz. Konuşmalar şimdilik altyazılı mırıltıdır, seslendirme yoktur.
