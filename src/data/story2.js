// 2. Perde metinleri: Mühürlü Sular
(function () {
  const S1 = CM.STORY[1];
  CM.STORY[2] = {
    ownDocs: ["fis", "kazinti", "bekci", "suyolu", "kayit3", "rituel"],
    docs: Object.assign({}, S1.docs, {
      fis: {
        baslik: "Restorasyon fişi (yarım)", tur: "Vakıf arşivi",
        metin: `Eser: Sarnıç nişi, üç sütunlu çini pano
Restoratör: K. Yalçın

Harf değerleri (ebced):
elif 1, be 2, cim 3, dal 4, he 5, vav 6, ze 7, ha 8,
[bu satır yırtılmış]
ye 10

Birinci sütun: VAV, yerinde.
İkinci sütun: okunamadı.
Üçüncü sütun: okunamadı.

(İmza benim. Bu nişe daha önce hiç inmedim.)`
      },
      kazinti: { baslik: "Duvardaki gizli kazıntı", tur: "Mavi alevde", metin: `ÜÇ SÜTUNUN TOPLAMI YİRMİ BEŞTİR.
SONUNCUSU YE'DİR.
ORTADAKİNİ SAYAN BULUR.` },
      bekci: {
        baslik: "Sütundaki kitabe", tur: "Taş",
        metin: `“Yüzünü mühürledik ki bizi tanımasın.

Ona ışık tutma, gözünü dikme. Karanlıkta seni taş sanır; suyu incitmezsen geri döner.

Sarı ateş onu çağırır.”`
      },
      suyolu: {
        baslik: "Su yolcusunun notu", tur: "Defter yaprağı",
        metin: `Üç oluk var. Damlayan yalnız ortadakidir. Ötekileri açarsan su bulanır, bir şey göremezsin.

Su durulunca mavi alevi bronz levhaya tut. Üç sütunun gölgesi suya düşer. Gölgeleri tek çizgiye getir, sonra levhayı yeniden yak.

Kapak kuzeydoğudadır. Onu da yalnız mavi alev gösterir. Yanında duran kadına bakma.`
      },
      kayit3: {
        baslik: "Kayıt 3 (93,6)", tur: "Radyo dökümü",
        metin: `“Kayıt üç. Kerem, fişi görürsen şaşırma. Buraya ilk gelişin değil.

Sunakta mavi alevi yüksek tut ve geçmişi sonuna kadar izle. Beni kimsenin götürmediğini görmen gerek.

Görmeden aşağı inersen, orada yalnızca iki kapın kalır.”`
      },
      rituel: {
        baslik: "Sunağın geçmişi", tur: "Mavi alevde",
        metin: `Defne sunağın başında. Yalnız. Elini kimse tutmuyor.

Radyoyu suya bırakıyor ve taşa kendi sesini okuyor: adını, çocukluğumuzu, bana hiç söylemediği bir özrü. Her cümlede sesi biraz daha kısılıyor.

Yangın yukarıda saat 03:02'de başlıyor. O, 02:15'te susmuş oluyor.

Kaybolmadı. Kalmayı seçti.

Sözleri tersinden söylenirse taş aldığını geri verir. Şimdi hepsini biliyorum.`
      }
    }),
    radio: [
      {
        id: "kayit3", freq: 93.6, rooms: ["sahanlik", "cinili_nis", "sarnic_esigi"], doc: "kayit3", who: "DEFNE (radyo)",
        lines: [
          [0.5, "Kayıt üç. Kerem, fişi görürsen şaşırma. Buraya ilk gelişin değil."],
          [6.5, "Sunakta mavi alevi yüksek tut ve geçmişi sonuna kadar izle."],
          [12, "Beni kimsenin götürmediğini görmen gerek."],
          [16.5, "Görmeden aşağı inersen, orada yalnızca iki kapın kalır."]
        ], dur: 22
      },
      {
        id: "canli2", freq: 88.4, rooms: ["sarnic_esigi", "sunak_havuzu"], doc: null, loop: true, who: "DEFNE (radyo)",
        lines: [[0.5, "Kerem. Işığını heykellere tutma."], [6, "Suda yavaş yürü. Su onun kulağı."], [12, "Sana dönerse gözünü kaçır, lambayı kapat, bekle."]], dur: 24
      }
    ],
    sorular: S1.sorular, taklit: S1.taklit,
    dusunce: Object.assign({}, S1.dusunce, {
      inis: "Kuyunun dibi. Yukarıdaki kapak kapandı; geri yol yok, su var.",
      esikKilit: "Taş kapı üç çini sütununa bağlı. Harfleri bulmam gerek.",
      ebcedEksik: "Üç sütun da dolmadan mühür basmaz.",
      ebcedYanlis: "Boncuk çatladı. Kandillerden biri söndü.",
      ebced25: "Toplam tuttu ama harfler yanlış. İkisini zaten biliyorum: biri fişte, biri duvarda.",
      ebcedIpucu: "Yirmi beşten altıyı ve onu çıkar. Yırtık satır sekizle onun arasında.",
      ebcedTamam: "Vav, tı, ye. Yirmi beş. Taş kapı yerinden oynadı.",
      kandil: "Kandil mavi yandı. Sarıdan daha sessiz.",
      kandilMavi: "Sönük. Mavi alev onu yeniden tutuşturabilir.",
      bekciTetik: "Heykelin başı bana döndü. Işığı üstünden çekmeliyim.",
      bekciUyandi: "Taş dönmüştü. Şimdi yürüyor. Işığı söndür, bakma.",
      bekciYakaladi: "Soğuk bir el alnıma bir şey bastı. Mühür değildi, mühür yeriydi.",
      kol: "Bronz vana kolu. Oluklardan birine ait.",
      vanaKol: "Milin başı çıplak. Bunu çevirecek kol sarnıçta bir yerde olmalı.",
      vanaYanlis: "Yanlış oluk. Su bulandı.",
      vanaDogru: "Damla kesildi. Su ilk kez susuyor.",
      levhaKuru: "Bronz levha. Su hâlâ damlıyor, yansıma tutmuyor.",
      levha: "Levha mavi alevi tuttu. Üç sütunun gölgesi suya düştü.",
      levhaSari: "Sarı alev levhada parladı. Arkamda su kıpırdadı.",
      sutunKuru: "Sütun kaidesinin üstünde dönüyor. Gölgesini görmeden çeviremem.",
      hizaTamam: "Üç gölge tek çizgi. Suda benim arkamda bir kadın duruyor.",
      kadinDegdi: "Yüzündeki mührün altından nefes geliyordu.",
      kapak: "Kapak yalnız mavi alevde var. Aşağıya bakarak inmeliyim, ona değil.",
      kapakBak: "Ona bakarken elim kapağı bulamıyor.",
      rituelYarim: "Görüntü dağıldı. Alevi yüksek tutup sonuna kadar izlemeliyim."
    }),
    final: [
      "Kapağın altında merdiven yukarı değil, aşağı uzanıyordu ve basamaklarında saat rakamları vardı.",
      "Muvakkitler kuleyi ters yapmış. Çan en dipte.",
      "Kadın kapağın kenarında durdu. Beni izlemedi. Kapağı üstümden nazikçe kapattı."
    ]
  };
})();
