# ÇİFTE MÜHÜR: Oyun Tasarım Belgesi

Birinci şahıs, hikaye odaklı psikolojik ve doğaüstü korku. HTML5 / Three.js, klavye ve fare. Hedef süre 75-90 dakika. "Çifte Mühür" çalışma adıdır.

**Durum:** Üç perde ve üç final baştan sona oynanabilir. Süreler hedeftir; insanla oyun testi yapılmadı.

---

## 1. Kimlik

**Tek cümle:** Bir vakıf arşivcisi, yangında kaybolan kardeşini ararken İstanbul'un altındaki bir mührün, insanların sesini ve suretini sakladığını öğrenir.

**Oyuncuya hissettirmek istediğimiz:** *Duyulmaktan* korkmak. Tehlike ekranda belirmeden önce radyoda, kapının ardında, vapur düdüğünün örttüğü o birkaç saniyede vardır.

**Tasarım sütunları**

1. **Şehir seni örter, onu da.** Düdük ve gök gürültüsü senin sesini saklar, onun adımlarını da.
2. **Işık bilgi verir, bedel ister.** Mavi alev geçmişi gösterir; yağ yakar, gerilimi artırır.
3. **Hata öldürmez, iz bırakır.** Ceza gürültü, karanlık ve çatlak olarak döner.
4. **Tanıdık olan yanlıştır.** Kardeşinin sesi, senin yüzün, doğru görünen saat.

**Yapmadıklarımız:** ani çığlıkla korkutma, silah, takip oku, tek hamlede ölüm.

**Mekân katmanları**

| Katman | Malzeme | Ses | Işık |
|---|---|---|---|
| Modern | yanık ahşap, asfalt, sokak lambası | yağmur, uzak trafik, vapur | sodyum sarısı |
| Osmanlı | cumba, kilim, çini, muvakkithane | saat tıkırtısı, çan | gaz lambası |
| Bizans | tuğla, sütun, su | damla, uzun yankı | ışıksız, yansıma |

## 2. Karakterler

**Kerem Yalçın (38).** Restoratör ve vakıf arşivcisi. İşi, kaybolanı *aslına uygun* biçimde geri getirmek. İki yıldır kardeşini de böyle geri getirmeye çalışıyor. İç sesi kısa ve gözlemcidir; korktuğunda malzeme adları sayar.

**Defne Yalçın (kaybolduğunda 31).** Ses arşivcisi. Konağın radyo kayıtlarını topluyordu. Kerem'e hiç "abi" demedi, hep "Kerem" dedi. Bu ayrıntı bir oyun kuralıdır: "abi" diyen ses Defne değildir.

**Defne'nin gerçeği (2. Perde sonu).** Yangında ölmedi, mührün zayıfladığını fark edip kendi *sesini* mühre verdi. Karakoncolos'un onun sesiyle konuşabilmesinin nedeni budur. Zarfı gönderen, sesten arta kalan irade.

## 3. Ekipman

### 3.1 Mavi alevli gaz lambası
- **Sarı alev:** yürüyüş ışığı, saniyede 0,12 yağ.
- **Mavi alev:** geçmiş katmanı, saniyede 1,4 yağ. Yanmış yazılar okunur, silüetler görünür, yıkıntılar katıldığını yitirir.
- **Yağ biterse kilitlenme yok:** lamba kapalıyken yağ yavaşça %12'ye kadar dolar ("fitil dipte kalanı emer").
- Yanan lamba yakın mesafede Karakoncolos'a, her mesafede Sarnıç Bekçisi'ne seni gösterir.

### 3.2 80'ler cep radyosu
- 87,5-108,0 MHz taranır. Sinyal gücü, frekansa ve bulunduğun odaya bağlıdır.
- Kayıtlar sinyal korundukça ilerler; zayıf sinyalde altyazının harfleri bozulur.
- Tehlike yaklaştıkça parazit artar. Radyo hem dedektör hem gürültü kaynağıdır.
- **104,5 deniz hava raporu:** açıkken düdükten önce uyarı tonu duyulur.

### 3.3 Pirinç pusula ve nazar boncuğu
- Pusula, Defne'nin izini gösterir. Bir varlık yaklaştığında ibre titrer, sonra ona döner.
- Nazar beş çatlak taşır. Üçüncü çatlakta halüsinasyon başlar, beşincide Kerem son checkpoint'te uyanır ve nazar üç çatlağa iner.
- Çatlama nedenleri: yakalanmak, yanlış cevap, uzun süren azami gerilim, ebced hatası.

### 3.4 Akıl
- 0-100. Yakalanınca, varlıklar yakındayken ve Mühürlü Kadın'a bakınca düşer; 2. Perde'de yanan kandillerin yanında yavaşça toparlanır.
- 50'nin altında görüntü bozulmaya başlar. 20'nin altı üçüncü finalin eşiğidir.
- 3. Perde'de toparlanmaz.

## 4. Varlıklar

### 4.1 Karakoncolos (Gece Hamalı): işitme
Kış gecelerinin varlığı, burada sırtında küfesiyle eski bir Balat hamalı. İnsanları tanıdık sesle çağırır ve soru sorar. Anadolu anlatılarındaki kural korunur: **cevabın içinde "kara" geçmelidir.**

| Durum | Davranış | Çıkış |
|---|---|---|
| Gezinme | odalar arasında dolaşır, ara sıra taklit eder | gürültü duyarsa |
| Yoklama | sese yürür, varınca 7 sn dinler | yeni ses yoksa gezinme |
| Av | son duyduğu yere hızla gider | 5 sn sessizlik |
| Kapı yoklaması | kapıyı çalar, soru sorar | cevap, sessizlik veya hata |
| Çekilme | bir süre yok olur | süre dolunca |

**Kapı yoklamasının üç yolu**
- *"Kara" içeren cevap:* hemen gider, uzun süre dönmez. Bilgi ödülü.
- *Susmak:* süre boyunca ses çıkarmamak gerekir. Beceri ödülü.
- *Yanlış cevap:* nazar çatlar, kapı açılır.

**Gürültü penceresi:** düdük (4,5 sn) veya gök gürültüsü (3,2 sn) sırasında sesin erimi %15'e iner. Aynı anda o %35 hızlanır ve adımları duyulmaz.

### 4.2 Sarnıç Bekçisi (Mühürlü Suret): görme
Yüzü mühürle kapatılmış, belden aşağısı suda bir Bizans sureti.
- Uyanıklığı ışıkla dolar: doğrudan fener hızlı, mavi alev yavaş, karanlık boşaltır.
- **Göz teması** onu yaklaştırır. Bakışı kesip karanlıkta kalmak durdurur.
- Suda hızlı yürümek halka yayar; halkalar ona yönünü verir.
- Karakoncolos'un tersidir: orada susmak yetiyordu, burada görünmemek gerekir.

### 4.3 Mühürlü Kadın (Lanetli Ziyaretçi): katman
- Yalnızca mavi alevde görünür, ama alev sönünce yok olmaz; yalnızca durur.
- Bakıldıkça yaklaşır ve gerilim basar. Bakılmazken yerinde kalır.
- Oyuncunun en güvendiği aracı tehdide çevirir: geçmişi görmek için ona da bakman gerekir.

### 4.4 Üç tehdidin sırası (3. Perde)
Her odada tek tehdit etkindir; üçü aynı anda hiç gelmez.

| Oda | Tehdit | Baskı | Çıkış |
|---|---|---|---|
| Ters Saat Kulesi | Karakoncolos | Üç kapıdan ikisi duvar. Taklit ses ve pusula yanlış kapıyı gösterir, radyo parazitle dolar. | Radyo yalnız gerçek kapının önünde susar. |
| Dişli Katı | Sarnıç Bekçisi | Uyanık olduğu sürece çıkış parmaklığı iner. | Işıksız geçmek; kapanırsa çıkrıkla kaldırmak. |
| Çifte Mühür Odası | Mühürlü Kadın | Mavi alevde belirir, bakıldıkça akıl düşer. | Bakmamak ya da bilerek bakmak: üçüncü finalin yolu. |

## 5. Hikaye

### 1. Perde: Balat Konağı (yaklaşık 15 dk)

| Dakika | Vuruş | Öğretilen |
|---|---|---|
| 0-2 | Yağmurlu sokak, eşikteki zarf. El yazısı Defne'nin, damga dünden. | hareket, etkileşim |
| 2-5 | Cumbalı Antre. Lamba ve radyo. Duvardaki yanık yazı. İlk kayıt. | mavi alev, radyo |
| 5-7 | Mutfak: gazete kupürü, 02:15. Sokak kapısından "Abi, kapıyı aç." | çeldirici, taklit |
| 7-9 | Yıkıntının içinden geçmişe basarak arşiv odası. Defter ve anahtar. | katman geçişi |
| 9-10 | İlk kapı yoklaması. | "kara" kuralı |
| 10-13 | Muvakkithane ve Yangın Saati. | bulmaca, baskı |
| 13-15 | Kuyu: çıkrığı düdüklerin örttüğü anlarda çevir. İniş. | gürültü penceresi sınavı |

### 2. Perde: Mühürlü Sular
1. **Merdiven Sahanlığı.** Yarım restorasyon fişi. İmza Kerem'in, ama buraya hiç inmediğini söylüyor.
2. **Çinili Niş.** Ebced şifresi. Kandiller aklı toparlar, hata onları söndürür.
3. **Sarnıç Eşiği.** Su, heykeller ve Bekçi. Vana kolu burada. Bekçi görünmediği sırada yer değiştirir.
4. **Sunak Havuzu.** Su yansıması. İsteğe bağlı olarak Defne'nin ritüeli mavi alevde izlenir (`defneRitualSeen`). Hizalama bitince Mühürlü Kadın kapağın yanında belirir.

### 3. Perde: Kül ve Ayna
Kule göğe değil suya iner. Üç oda 4.4'teki sırayla geçilir, sonunda sunak okunur ve karar verilir.

### Finaller
Karar menüden değil, sunağın üç nesnesinden biri basılı tutularak verilir. Değerlendirmeyi `evaluateEnding(state)` yapar; öncelik açık eylemdedir.

| Kimlik | Final | Kesin koşul | Sonuç |
|---|---|---|---|
| `renew` | Mührü Tazelemek (Kabulleniş) | envanterde nazar ya da fotoğraf var ve ses taşına bırakıldı (`nazarOffered`) | Sarnıç içeriden mühürlenir. Radyoda yalnız sis ve düdük kalır. |
| `break` | Mührü Kırmak (Yüzleşme) | `defneRitualSeen`, üç bulmaca tamam ve halka ters çevrildi (`ritualReversed`) | Kerem kaçar. Boğaz sisinde gece vardiyası başlar. |
| `cycle` | Kendi Suretini Vermek (gerçek final) | `blueFlameDepleted` ve akıl 20'nin altında, aynada tamamlandı | Defne çıkar. Masada alıcısı yazılmamış bir zarf durur. |

`renew` her zaman açıktır. `cycle` de her zaman ulaşılabilir: ayna alevi ve aklı birlikte tüketir. `break` yalnız ritüeli izleyene açılır.

**Perdeler arası taşınanlar:** eşyalar, belgeler, çözülen bulmacalar, nazar (en çok 3 çatlak), akıl, `defneRitualSeen`, istatistikler.

## 6. Bulmacalar

**Ortak kurallar**
- Her çözüm için en az üç ipucu, en az iki farklı duyudan gelir.
- Hata cezası gürültü, ışık veya nazardır. İlerleme silinmez.
- Kapılar arkadan kilitlenmez; her odanın girişi sessiz checkpoint'tir.
- Üçüncü hatadan sonra Kerem yüksek sesle düşünür. Destek kademelidir, cevap söylenmez.

### 6.1 Yangın Saati (Cumbalı Antre → Muvakkithane → Kuyu İnişi)

| İpucu | Yer | Verdiği |
|---|---|---|
| Gazete kupürü | Mutfak | 02:15 (çeldirici; duran saatten okunmuş) |
| Defne'nin 2. kaydı | Radyo 97,3 | saat 47 dakika geri kalıyordu |
| Mavi alev yazısı | Muvakkithane doğu duvarı | kadran ters yöne çevrilmeli |

**Çözüm:** 02:15 + 47 dk = **03:02**, geriye sararak varılır (son 10 dakika kesintisiz geri yönde).

| Deneme | Tepki |
|---|---|
| Yanlış vakit | çan, radyo paraziti, kapı yoklaması |
| 02:15 | aynı ceza ve Kerem'in özel yorumu: "Gazetenin saati bu." |
| 03:02 ama ileri sararak | aynı ceza, dişlilerin kavramadığı söylenir |

Kadran bulunduğu yerde kalır.

### 6.2 Ebced ve Çini Şifresi (Merdiven Sahanlığı → Çinili Niş → Sarnıç Eşiği)
Üç çini sütununa birer harf yerleştirilir, toplam **25** olmalıdır.

| İpucu | Verdiği |
|---|---|
| Kısmi ebced tablosu | harf değerleri; 9'un satırı kırık |
| Tablonun altındaki not | birinci sütun: vav (6) |
| Mavi alev kazıntısı | üçüncü sütun: ye (10), toplam 25 |

**Çözüm:** 25 - 6 - 10 = 9, yani **vav, tı, ye**. Kırık satır, sıradan çıkarılır (8 ha, 10 ye). Hatada nazar çatlar ve üç kandilden biri söner; doğru sütun yerinde kalır. Toplamı 25 eden başka üçlüler de yanlıştır; Kerem bunu ayrıca söyler. Kandiller mavi alevle yeniden yakılır.

### 6.3 Su Yansıması (Sarnıç Eşiği → Sunak Havuzu → Çifte Mühür Odası)
1. **Damlayı kes:** üç oluktan doğru vanayı kapat, su durulsun.
2. **Bronz levha:** mavi alevi levhaya tut; yansıma gölgeleri suya düşürür.
3. **Hizala:** üç sütun gölgesini tek çizgide birleştir (6 derece tolerans, 2 sn tut).

Doğrudan sarı alev Bekçi'yi uyandırır. Suda koşmak suyu yeniden bulandırır, gölgeler yerinde kalır. Tamamlanınca Mühürlü Kadın belirir. Kapak yalnız mavi alevde görünür; ona inerken yere bakmak gerekir.

## 7. Bölüm tasarımı: 1. Perde

```
                 Kuyu İnişi (açık avlu)
                       |  yangın saatiyle açılır
                  Muvakkithane
                       |  anahtar
  ========= Taşlık Sofa (koridor) =========
     | sürgü           | kemer          |
  Arşiv Odası --- Cumbalı Antre ---- Mutfak
       (yıkıntı:       |  anahtar
        mavi alev)   Sokak
```

- **Halka:** Antre, Mutfak ve Taşlık bir çember oluşturur; Karakoncolos atlatılabilir. Arşivin sürgüsü açılınca ikinci halka doğar.
- **Güvenli oda:** Arşiv, sürgü açılana kadar Karakoncolos'a kapalıdır.
- **Saklanma:** Kuyu ve sokak dışında her odada bir dolap.
- **Işık dili:** sıcak ışık etkileşimi, soğuk ışık çıkışı gösterir.

## 8. Ses

Her ses Web Audio ile sentezlenir. Öncelik sırası: varlık, oyuncunun kendi sesi, ipucu, ortam.

| Ses | Oyundaki işi |
|---|---|
| Vapur düdüğü | gürültü penceresi; önce uzak bir gemi çanı duyulur |
| Gök gürültüsü | gürültü penceresi; önce şimşek görünür |
| Yağmur | içeride boğuk, avluda açık; konumu anlatır |
| Radyo paraziti | yakınlık göstergesi |
| Nazar çatlaması | hatanın kalıcı izi |
| Saat tıkırtısı | Muvakkithane'nin yeri |

Önemli seslerin hepsinin altyazısı vardır. Gürültü seviyesi HUD'da da gösterilir.

## 9. Erişilebilirlik
Altyazı ve ses betimlemeleri, parlaklık ve fare hassasiyeti ayarı, belge okurken duran zaman, renge tek başına yüklenmeyen bilgi, titreşim ve parlama azaltma seçeneği.

## 10. Kapsam ve riskler

| Risk | Önlem |
|---|---|
| Karakoncolos sinir bozucu olabilir | dönüş süreleri `CONFIG.kara` içinde; oyun testinde ayarlanmalı |
| Yağ yönetimi keşfi boğabilir | yavaş dolum, bol bidon |
| "Kara" kuralı kaçırılabilir | defterde yazılı; susmak her zaman geçerli |
| Defne'nin sesi sentetik | üretimde seslendirme kaydı ile değiştirilmeli |
| 3. Perde'de üç tehdit karmaşıklaşabilir | aynı anda en çok iki etkin tehdit |

**Yol haritası:** (1) oyun testi ve denge, (2) seslendirme kaydı, (3) zayıf donanımda performans ölçümü, (4) oyun kolu desteği.
