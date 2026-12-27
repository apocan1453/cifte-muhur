// 3. Perde metinleri: Kül ve Ayna, epiloglar
(function () {
  const S2 = CM.STORY[2];
  CM.STORY[3] = {
    ownDocs: ["kule_levha", "vardiya", "zarflar"],
    docs: Object.assign({}, S2.docs, {
      kule_levha: {
        baslik: "Ters kulenin levhası", tur: "Levha",
        metin: `Bu kule göğe değil suya iner. Vakti yukarıdakiler sorar, aşağıdakiler öder.

Üç kapıdan biri merdivendir, ikisi duvar. Seni çağıran kapıya gitme.

Pusula burada kendi sahibini değil, onu arayanı gösterir. Telsizin parazitine kulak ver: gerçek kapının önünde susar.`
      },
      vardiya: {
        baslik: "Vardiya çizelgesi", tur: "Defter yaprağı",
        metin: `Ses mührü: her yüz yılda bir kişi.
Suret mührü: boş.

Not: Suret, alevi sönene kadar aynaya bakan ve kendini artık tanımayan birinden alınır. Aklı yerinde olandan alınmaz, taş kabul etmez.

Not 2: Ses mührünü bir hatıra oyalar. Boncuk olur, fotoğraf olur. Gerçekten sevilmiş olsun.`
      },
      zarflar: {
        baslik: "Bir tomar zarf", tur: "Mektup",
        metin: `Hepsi aynı el yazısıyla. Hepsinde aynı cümle: “Zarf eşikte.”

Alıcıların adları farklı, meslekleri aynı. Restoratör. Restoratör. Restoratör.

En alttaki zarfta alıcı adı yok.`
      }
    }),
    radio: [
      {
        id: "gercek", freq: 88.4, rooms: ["kule"], doc: null, loop: true, who: "DEFNE (radyo)",
        lines: [[0.4, "Kerem. Bu kapı."], [5, "Ötekiler sana abi diyecek."]], dur: 10
      },
      {
        id: "canli3", freq: 88.4, rooms: ["disli", "cifte_muhur"], doc: null, loop: true, who: "DEFNE (radyo)",
        lines: [[0.5, "Sesim bitiyor Kerem. Ne seçersen seç, benim için seçme."], [8, "Bir şey bırakabilirsin. Geri söyleyebilirsin. Ya da yerime geçebilirsin."]], dur: 26
      }
    ],
    sorular: S2.sorular,
    taklit: ["Abi, buradan.", "Abi, kapı bu. Çabuk.", "Abi, pusulana bak. Beni gösteriyor.", "Abi, neden radyoyu dinliyorsun? Ben buradayım."],
    dusunce: Object.assign({}, S2.dusunce, {
      kuleGiris: "Üç kapı. Pusula birini gösteriyor. Pusulaya ilk kez güvenmiyorum.",
      duvar: "Kapının arkası duvar. Taze örülmüş, harcı ıslak.",
      yol: "Parazit sustu. Merdiven burada.",
      disli: "Dişlilerin arasında bir heykel. Parmaklığın ipi onun bileğine bağlı.",
      gateKapandi: "Parmaklık indi. Kenardaki çıkrık onu kaldırır.",
      gateAcildi: "Parmaklık kalktı. Bu kez ışığı kapalı tutmalıyım.",
      muhur: "İki taş, bir halka, bir ayna. Buradan yukarı yol yok, yalnızca karar var.",
      halkaRituel: "Halka dönmüyor. Bu ritüelin nasıl yapıldığını görmedim, tersini söyleyemem.",
      halkaEksik: "Halka dönmüyor. Üç mühürden biri hâlâ kapalı.",
      aynaBak: "Aynada yalnızca kendimi görüyorum. Mavi alevle bakarsam başkasını göreceğim.",
      aynaAlev: "Alev sönmeden ayna karar vermez. Bakmaya devam edersem yağ bitecek.",
      aynaAkil: "Kendimi hâlâ tanıyorum. Bakmayı sürdürürsem bu da geçecek.",
      alevBitti: "Mavi alev bitti. Fitil kül oldu; bir daha yanmayacak.",
      aynaHazir: "Aynadaki adam lambayı benden önce indirdi."
    }),
    epilog: {
      renew: {
        ad: "Mührü Tazelemek", alt: "Kabulleniş",
        metin: [
          "Hatırayı ses taşına bıraktım. Taş onu suyu içer gibi aldı.",
          "Defne'nin sesi bir kez daha adımı söyledi, sonra söylemeyi bıraktı. Sarnıcın kapakları içeriden, birer birer kapandı.",
          "Ben de içerideydim. Bunu bilerek bırakmıştım.",
          "Yukarıda biri radyoyu bulursa 88,4'te kayıt yok artık. Yalnızca sis, bir de vapur düdüğü."
        ]
      },
      break: {
        ad: "Mührü Kırmak", alt: "Yüzleşme",
        metin: [
          "Defne'nin sözlerini sondan başa söyledim. Halka ters yöne döndü ve taş aldığını geri verdi. Hepsini birden.",
          "Kuyudan çıktığımda sabah olmak üzereydi. Arkamdan gelen ayak seslerini saymadım.",
          "Şimdi Boğaz'da gece vardiyasındayım. Sisli gecelerde düdüğü ben çekiyorum; her düdükte şehrin altında bir şey yürüyor ve kimse duymuyor.",
          "Dün gece boş güvertede bir yolcu omzuma dokundu. “Abi,” dedi, “saat kaç?”"
        ]
      },
      cycle: {
        ad: "Kendi Suretini Vermek", alt: "Döngü",
        metin: [
          "Aynadaki adam gülümsedi. Ben gülümsememiştim.",
          "Yüzüm taşa geçerken acımadı. Bir belgenin kopyasını çıkarmak gibiydi; aslı arşivde kalıyor.",
          "Defne sabaha karşı kuyudan çıktı. İki yıl hiç konuşmamış birinin sesiyle bir taksi çevirdi.",
          "Vakıftaki masanın üstünde bir zarf duruyor. Alıcı adı yok, mürekkebi kurumamış. El yazısı benim."
        ]
      }
    }
  };
})();
