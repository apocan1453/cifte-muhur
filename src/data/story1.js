// 1. Perde metinleri. Kod içermez; yazar bu dosyayı tek başına düzenleyebilir.
CM.STORY[1] = {
  intro: [
    "İki yıl önce Balat'ta bir konak yandı.",
    "Kardeşim Defne içerideydi. Külün içinden ne o çıktı, ne de ondan bir iz.",
    "Bu sabah vakıftaki masamda bir not vardı. Tek satır: “Zarf eşikte.”",
    "Yazı Defne'nindi. Mürekkep kurumamıştı."
  ],

  docs: {
    zarf: {
      baslik: "Eşikteki zarf", tur: "Mektup",
      metin: `Kerem,

Bunu okuyorsan konağın kapısındasın. İçinde sokak kapısının anahtarı, anneannemin nazarı ve senin tamir edip bana verdiğin pusula var. Pusula kuzeyi göstermez artık. Beni gösterir.

Nazar çatlarsa oyalanma. Beşinci çatlaktan sonrasını bilmiyorum.

Radyom antrede kaldı. Bulursan 88,4'ü aç.

Defne

(Zarfın üstündeki damga dünün tarihini taşıyor.)`
    },
    kupur: {
      baslik: "Gazete kupürü", tur: "Gazete",
      metin: `BALAT'TA TARİHÎ KONAK KÜL OLDU

Balat sırtlarındaki Muvakkit Konağı dün gece tamamen yandı. Ekipler alevlerin saat 02:15'te yükseldiğini belirtti. Bu saat, konağın içinde durmuş hâlde bulunan yangın saatinden okundu.

Konakta ses kaydı yaptığı öğrenilen D. Yalçın'a (31) ulaşılamadı.

(Kenarda Defne'nin kalemi: “Saate bakmışlar. Saatin doğru olup olmadığına bakmamışlar.”)`
    },
    defter: {
      baslik: "Defne'nin defteri", tur: "Defter",
      metin: `Hamal her gece geliyor. Küfesinde ne taşıdığını sormadım.

Görmüyor, duyuyor. Vapur düdüğünde ya da gök gürlediğinde seni duyamaz. Ama o sırada sen de onun adımını duyamazsın.

Kapıyı çalıp soru sorarsa cevabının içinde “kara” geçsin. Eskiler Karakoncolos'u böyle savarmış. Aklına bir şey gelmezse sus, kıpırdama.

Benim sesimle konuşmayı öğrendi. Bir şeyi öğrenemedi: Ben Kerem'e hiç “abi” demedim.

Saat hakkındaki kaydı 97,3'e bıraktım. Yalnız muvakkithanenin yakınında çeker.`
    },
    muvakkit: {
      baslik: "Muvakkit talimatı, 1894", tur: "Levha",
      metin: `YANGIN SAATİNİN KULLANILIŞI

Kadran, yangının hakiki vaktine getirilir. Sonra kol çekilir. Vakit doğruysa kuyunun kapısı açılır.

Kol yanlış vakitte çekilirse çan yine vurur, fakat kapıya hamal gelir.

Kadran bırakıldığı yerde kalır. Saat utanmaz, insan utanır.`
    },
    tulumbaci: {
      baslik: "Tulumbacı defterinden", tur: "Defter yaprağı",
      metin: `Temmuz 1894. Zelzeleden sonra Balat'ta kuyudan ses geldiğini söylediler. Üç kişi indik.

Aşağıda su, suyun içinde sütunlar, sütunların ucunda iki taş var. Birinden ses geliyordu. Ötekinde yüz yoktu.

İki kişi çıktık.

Yukarıda üçüncü arkadaşın sesi hâlâ bizi çağırıyordu.`
    },
    foto: {
      baslik: "Yanık fotoğraf", tur: "Fotoğraf",
      metin: `Defne ile ben, Fener iskelesi. Onun elinde radyo, benim elimde pusula.

Yangında her şey kenarından yanar. Bu fotoğraf ortasından yanmış: yalnızca benim yüzüm yok.

(Fotoğrafı yanıma aldım.)`
    },
    kitabe: {
      baslik: "Kuyu bileziğindeki kitabe", tur: "Taş",
      metin: `Taşın yarısı Yunanca, yarısı Osmanlıca. İki ayrı el, birbirinden sekiz yüz yıl uzakta aynı cümleyi kazımış:

“Ses birinci mühürdür, suret ikinci. Birini veren ötekini de borçlanır.”`
    },
    kayit1: {
      baslik: "Kayıt 1 (88,4)", tur: "Radyo dökümü",
      metin: `“Kayıt bir. Kerem, lambanın alevini maviye çevir. Ev o zaman yanmamış hâlini hatırlıyor.

Batıdaki odam yıkıntının arkasında. Mavi alevde o yıkıntı yok. İçinden yürüyebilirsin.

Gazeteyi mutfakta bıraktım. Yazdığı saate güvenme.”`
    },
    kayit2: {
      baslik: "Kayıt 2 (97,3)", tur: "Radyo dökümü",
      metin: `“Kayıt iki. Gazete yangının saatini duran saatten okudu.

Ama o saat geri kalıyordu. Tam kırk yedi dakika. Yangın, kadranın gösterdiğinden kırk yedi dakika sonra başladı.

Kadranı o vakte getir. Nasıl çevireceğin duvarda yazıyor, ışığını değiştir.”`
    },
    mavi_yon: {
      baslik: "Duvardaki yanık yazı", tur: "Mavi alevde",
      metin: `İLERİ SARAN, ÖLÜYE YETİŞEMEZ.
KADRANI TERS YÖNE ÇEVİR.
VAKTE GERİDEN GEL.`
    }
  },

  radio: [
    {
      id: "kayit1", freq: 88.4, rooms: ["antre", "mutfak", "taslik", "arsiv"], doc: "kayit1", who: "DEFNE (radyo)",
      lines: [
        [0.5, "Kayıt bir. Kerem, lambanın alevini maviye çevir."],
        [5, "Ev o zaman yanmamış hâlini hatırlıyor."],
        [9.5, "Batıdaki odam yıkıntının arkasında. Mavi alevde o yıkıntı yok."],
        [14.5, "İçinden yürüyebilirsin."],
        [18, "Gazeteyi mutfakta bıraktım. Yazdığı saate güvenme."]
      ], dur: 23
    },
    {
      id: "kayit2", freq: 97.3, rooms: ["muvakkithane", "taslik"], doc: "kayit2", who: "DEFNE (radyo)",
      lines: [
        [0.5, "Kayıt iki. Gazete yangının saatini duran saatten okudu."],
        [5.5, "Ama o saat geri kalıyordu. Tam kırk yedi dakika."],
        [11, "Yangın, kadranın gösterdiğinden kırk yedi dakika sonra başladı."],
        [16.5, "Kadranı o vakte getir."],
        [20, "Nasıl çevireceğin duvarda yazıyor. Işığını değiştir."]
      ], dur: 25
    },
    {
      id: "deniz", freq: 104.5, rooms: null, doc: null, loop: true, who: "DENİZ HAVA RAPORU",
      lines: [
        [0.5, "Boğaz'da görüş elli metrenin altında."],
        [7, "Vapurlar düdükle seyrediyor. Her düdükten önce işaret verilecektir."],
        [15, "Haliç'te bekleyen gemi yok. Haliç'te bekleyen kimse yok."]
      ], dur: 26
    }
  ],

  sorular: [
    { soru: "Nereden gelirsin?", kara: "Karaköy'den.", diger: "Fener'den." },
    { soru: "Nereye gidersin?", kara: "Karacaahmet'e.", diger: "Eve, Balat'a." },
    { soru: "Elinde ne taşırsın?", kara: "Kara bir fener.", diger: "Mavi bir alev." },
    { soru: "Bu gece ne yedin?", kara: "Karalahana.", diger: "Bir lokma ekmek." },
    { soru: "Kardeşin ne giymişti?", kara: "Kara bir palto.", diger: "Beyaz bir kazak." }
  ],

  taklit: [
    "Abi? Orada mısın?",
    "Abi, üşüdüm. Kapıyı aç.",
    "Işığını gördüm abi. Neden saklanıyorsun?",
    "Abi... yangın söndü. Çıkabilirsin.",
    "Abi, bana bir şey söyle. Ne olursa."
  ],

  dusunce: {
    sokakKilit: "Kilitli. Zarfta bir şey olmalı.",
    muvKilit: "Muvakkithane kilitli. Anahtar Defne'nin odasında olmalı.",
    kuyuKilit: "Kol yok, kilit yok. Bu kapı yangın saatine bağlı.",
    arsivSurgu: "İçeriden sürgülenmiş.",
    yikinti: "Tavan çökmüş. Buradan geçilmez. Bu ışıkta geçilmez.",
    taklit1: "Defne'nin sesi. Ama Defne bana hiç öyle seslenmezdi.",
    kapiSus: "Gitti. Nefesimi ne kadardır tutuyorum?",
    kapiKara: "Kelimeyi duydu ve sustu. Defter haklıymış.",
    kapiYanlis: "Kapı... Kapı açılıyor.",
    yanlisVakit: "Yanlış vakit. Çan yine de vurdu.",
    celdirici: "02:15 gazetenin saati. Gazete bu kadrana bakıp yazdı.",
    yanlisYon: "Vakit doğru ama dişliler kavramadı. Yanlış yönden geldim.",
    ipucu1: "Gazetenin saati, saatin geri kalışı, çevirme yönü. Üçünü birleştirmeliyim.",
    ipucu2: "İkiyi çeyrek geçe değil. Üstüne kırk yedi dakika koymam gerek.",
    cozuldu: "Üçü iki geçe. Kuyu açıldı. Bu çanı o da duymuştur.",
    kuyu: "Çıkrık paslı, bütün mahalle duyar. Düdüğü beklersem yalnız ben duyarım.",
    yakalandi: "Buradaydı. Küfesinin içinden birileri fısıldıyordu.",
    yagBitti: "Yağ bitti. Fitil biraz dinlenirse dipte kalanı emer.",
    dolap: "Kıpırdama. Nefesini tut.",
    foto: "Yüzüm yok."
  },

  final: [
    "Zincir gerildi, sonra sustu.",
    "Kuyu taşları bir yerden sonra tuğlaya döndü. Tuğla suya.",
    "Yukarıda biri kapağı kapattı ve Defne'nin sesiyle iyi geceler diledi.",
    "Radyo kendiliğinden açıldı. 88,4. Bu kez kayıt değildi.",
    "“Kerem. Sakın ışığını heykellere tutma.”"
  ]
};
