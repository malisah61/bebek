// İçerik ve referans verileri. Kaynaklar: KAYNAK dizisi.
const HOW={kucak:'Kucakta',emme:'Emerek / biberonla',dokun:'Yatağında, elim üstünde',yan:'Yatağında, ben yanındayken',kendi:'Kendiliğinden',araba:'Arabada / pusette'};
const DIAPER={cis:'Çiş',kaka:'Kaka',ikisi:'Çiş + kaka'};
const MOOD={1:'Sakin',2:'Mızmız',3:'Çok huysuz / yapışkan'};
// Uyanıklık süresi (dk): pratik aralıklar, klinik norm DEĞİL. [ay üst sınırı, alt, üst]
const WAKE=[[1,35,60],[3,45,90],[5,75,135],[7,120,180],[10,150,210],[13,180,270],[18,240,330],[99,300,360]];

const WHO={ // Kiloya göre yaş, WHO LMS, 0-24 ay
e:[[.3487,3.3464,.14602],[.2297,4.4709,.13395],[.1970,5.5675,.12385],[.1738,6.3762,.11727],[.1553,7.0023,.11316],[.1395,7.5105,.11080],[.1257,7.9340,.10958],[.1134,8.2970,.10902],[.1021,8.6151,.10882],[.0917,8.9014,.10881],[.0820,9.1649,.10891],[.0730,9.4122,.10906],[.0644,9.6479,.10925],[.0563,9.8749,.10949],[.0487,10.0953,.10976],[.0413,10.3108,.11007],[.0343,10.5228,.11041],[.0275,10.7319,.11079],[.0211,10.9385,.11119],[.0148,11.1430,.11164],[.0087,11.3462,.11211],[.0029,11.5486,.11261],[-.0028,11.7504,.11314],[-.0083,11.9514,.11369],[-.0137,12.1515,.11426]],
k:[[.3809,3.2322,.14171],[.1714,4.1873,.13724],[.0962,5.1282,.13],[.0402,5.8458,.12619],[-.0050,6.4237,.12402],[-.0430,6.8985,.12274],[-.0756,7.2970,.12204],[-.1039,7.6422,.12178],[-.1288,7.9487,.12181],[-.1507,8.2254,.12199],[-.17,8.48,.12223],[-.1872,8.7192,.12247],[-.2024,8.9481,.12268],[-.2158,9.1699,.12283],[-.2278,9.3870,.12294],[-.2384,9.6008,.12299],[-.2478,9.8124,.12303],[-.2562,10.0226,.12306],[-.2637,10.2315,.12309],[-.2703,10.4393,.12315],[-.2762,10.6464,.12323],[-.2815,10.8534,.12335],[-.2862,11.0608,.1235],[-.2903,11.2688,.12369],[-.2941,11.4775,.1239]]};

// Gelişim basamakları: CDC "Learn the Signs" listelerinden Türkçe özet (çocukların ≥%75'i o yaşta yapar)
const MS={
2:{Sosyal:['Konuşunca ya da kucağa alınca sakinleşir','Yüzüne bakar','Seni görünce mutlu görünür','Sen gülünce ya da konuşunca gülümser'],Dil:['Ağlama dışında sesler çıkarır','Yüksek sese tepki verir'],Zihin:['Hareket ederken seni izler','Bir oyuncağa birkaç saniye bakar'],Hareket:['Yüzüstüyken başını kaldırır','İki kolunu ve iki bacağını oynatır','Ellerini kısa süre açar']},
4:{Sosyal:['Dikkatini çekmek için gülümser','Güldürmeye çalışınca kıkırdar','Bakarak, kıpırdayarak ya da ses çıkararak ilgi ister'],Dil:['“Aaa”, “ooo” gibi sesler çıkarır','Konuşunca sesle karşılık verir','Sesinin geldiği yöne döner'],Zihin:['Açken memeyi / biberonu görünce ağzını açar','Ellerini ilgiyle inceler'],Hareket:['Kucaktayken başını dik tutar','Eline verilen oyuncağı tutar','Oyuncaklara doğru kolunu sallar','Ellerini ağzına götürür','Yüzüstü dirseklerine yaslanıp kalkar']},
6:{Sosyal:['Tanıdık kişileri bilir','Aynada kendine bakmayı sever','Güler'],Dil:['Seninle sırayla ses çıkarır','Dudaklarını titreterek ses yapar','Çığlığa benzer neşeli sesler çıkarır'],Zihin:['Nesneleri ağzıyla keşfeder','İstediği oyuncağa uzanır','Doyunca dudaklarını kapatır'],Hareket:['Yüzüstünden sırtüstüne döner','Yüzüstü kollarını düz uzatıp kalkar','Otururken ellerine yaslanır']},
9:{Sosyal:['Yabancılara karşı çekingen ya da yapışkandır','Mutlu, üzgün, şaşkın gibi farklı yüz ifadeleri gösterir','Adı söylenince bakar','Sen gidince tepki verir (bakar, uzanır, ağlar)','Ce-e oyununda güler'],Dil:['“Mamama”, “bababa” gibi heceler söyler','Kucak için kollarını kaldırır'],Zihin:['Düşüp gözden kaybolan şeyi arar','İki nesneyi birbirine vurur'],Hareket:['Kendi başına oturur duruma geçer','Nesneyi bir elinden ötekine geçirir','Yiyeceği parmaklarıyla kendine çeker','Desteksiz oturur']},
12:{Sosyal:['Seninle el çırpma gibi oyunlar oynar'],Dil:['“Bay bay” yapar','Anne ya da babaya özel bir adla seslenir','“Hayır”ı anlar (durur, duraksar)'],Zihin:['Kaba bir şey koyar','Sakladığını gördüğü şeyi arar'],Hareket:['Tutunup ayağa kalkar','Eşyalara tutunarak yürür','Senin tuttuğun açık bardaktan içer','Küçük parçaları baş ve işaret parmağıyla alır']},
15:{Sosyal:['Oynarken başka çocukları taklit eder','Sevdiği nesneyi sana gösterir','Heyecanlanınca el çırpar','Oyuncağına sarılır','Sana sevgi gösterir'],Dil:['Anne / baba dışında 1–2 kelime dener','Adı söylenen tanıdık nesneye bakar','Hareketle birlikte verilen isteği yapar','İstemek ya da yardım için işaret eder'],Zihin:['Telefon, bardak, kitap gibi şeyleri amacına uygun kullanmaya çalışır','En az iki küçük nesneyi üst üste koyar'],Hareket:['Kendi başına birkaç adım atar','Parmaklarıyla bir şeyler yer']},
18:{Sosyal:['Uzaklaşır ama yakında mısın diye bakar','İlginç bir şeyi göstermek için işaret eder','Yıkaman için ellerini uzatır','Seninle birkaç kitap sayfasına bakar','Giyinirken kolunu ya da ayağını uzatır'],Dil:['Anne / baba dışında 3 ya da daha çok kelime dener','Hareketsiz söylenen tek adımlı isteği yapar'],Zihin:['Süpürmek gibi işleri taklit eder','Arabayı itmek gibi basit oyun kurar'],Hareket:['Tutunmadan yürür','Karalama yapar','Bardaktan içer (dökebilir)','Parmaklarıyla kendi yer','Kaşık kullanmayı dener','Koltuğa yardımsız çıkıp iner']},
24:{Sosyal:['Başkası üzülünce fark eder','Yeni bir durumda yüzüne bakıp tepkini ölçer'],Dil:['Sorunca kitaptaki şeyleri gösterir','En az iki kelimeyi yan yana söyler','En az iki vücut bölümünü gösterir','Öpücük atma, baş sallama gibi yeni hareketler kullanır'],Zihin:['Bir eliyle tutarken ötekini kullanır (kapak açmak gibi)','Düğme, anahtar gibi parçaları kullanmayı dener','Birden çok oyuncakla birlikte oynar'],Hareket:['Topa tekme atar','Koşar','Birkaç basamak çıkar','Kaşıkla yer']}};

const PLAY={2:'Yüz yüze konuş, sesini taklit et. Uyanıkken ve başındayken kısa kısa yüzüstü süre ver.',4:'Çıkardığı sese karşılık ver, sıra bekle. Uzanabileceği yere güvenli bir oyuncak koy.',6:'Yerde bol süre. Aynaya birlikte bakın, gördüklerini adlandır.',9:'Ce-e oyna: “gider ve geri gelir” fikrini oyunla öğrenir. Yanından ayrılırken gizlice gitme, kısaca vedalaş.',12:'Saklama–bulma oyunları, birlikte kitap. Yeni becerisini gündüz bol bol denemesine izin ver.',15:'İki basit seçenek sun, yaptığını kelimeye dök. “Topu buldun!”',18:'Duyguyu adlandır: “Kızdın, çünkü bitti.” Kısa ve öngörülebilir geçişler kur.',24:'Birlikte hayali oyun. Uyku öncesi iki seçenek ver: “Bu kitap mı, şu mu?”'};

// Atak haftaları: beklenen doğum tarihinden itibaren. Araştırma desteği tartışmalı, uygulamada öyle etiketleniyor.
const LEAPS=[5,8,12,17,26,36,44,53,61,72];
// Uykuyu etkileyebilen gelişim dönemleri [başlangıç hf, bitiş hf, ad, ne oluyor, ne yap, kanıt]
const PHASES=[
[2,9,'Ağlamanın yoğun olduğu haftalar','Ağlama çoğu bebekte ilk 6 hafta civarında en yoğundur, sonra azalır. Akşamları artabilir.','Kucakla, ten tene temas, loş ortam. Bu dönemde kucağa almak şımartmaz.','güçlü'],
[6,16,'Gece–gündüz ritmi oturuyor','İç saat gelişiyor, en uzun uyku yavaş yavaş geceye kayıyor.','Sabah gün ışığı, gündüz canlı ortam, gece loş ışık ve sessiz bakım.','güçlü'],
[14,22,'Uyku yapısı olgunlaşıyor (“4. ay”)','Uyku evreleri yetişkininkine yaklaşıyor, evre aralarında uyanmak kolaylaşıyor. Her bebekte bozulma olmaz.','Her gece aynı kısa rutin. Uyanınca aynı sakin karşılık.','orta'],
[30,48,'Emekleme ve ayrılık kaygısı','Yeni hareket becerileri ve senin gittiğini fark etmesi gece uyanmalarını geçici artırabilir.','Gündüz bol hareket ve ce-e. Gece kısa ve tutarlı güven ver: “Buradayım.”','orta'],
[48,62,'Ayağa kalkma, ilk adımlar','Yatakta ayağa kalkabilir. Gündüz uykusu sayısı değişebilir.','Yatırmayı gündüz oyunla çalış. İkinci gündüz uykusunu acele bırakma.','orta'],
[74,92,'Bağımsızlık ve yakınlık ihtiyacı birlikte','“Ben yaparım” ile “gitme” yan yana. Uykuya itiraz artabilir.','İki seçenek sun, sınırı sıcak ve kısa tut, rutini değiştirme.','orta']];

const ROUTINE=[
['Ilık banyo ya da silme','8',"Her akşam banyo şart değil; ılık bir bezle silmek de aynı işareti verir. Banyoda yanından bir an bile ayrılma."],
['Losyon / masaj, pijama','6','Yavaş ve sıcak eller. Yüzünü çevirir, gerilir ya da ağlarsa ara ver: ipucunu izle.'],
['Beslenme','12','Işık loş, acele yok. Diş çıktıysa ardından ağız temizliği.'],
['Ninni ya da kitap, kucaklaşma','8','Her akşam aynı ninni ve aynı cümle. Telefonu bırak: işe yarayan asıl şey senin sakin varlığın.'],
['Yatağına, sırtüstü','2','Uykulu ama henüz uyanıkken dene. Olmazsa kucağında uyut ve sırtüstü yatır; yarın yine denersin.']];

const SAFE=['Her uykuda sırtüstü (1 yaşına kadar)','Sert, düz, eğimsiz yüzey ve gergin çarşaf','Yatakta yastık, battaniye, oyuncak, yan koruma yok','Kendi yatağında, senin odanda (en az ilk 6 ay)','Oda rahat serinlikte; ensesi terli değil, başı açık','Koltukta / kanepede bebekle uyuyakalma riski varsa yer değiştir'];

const NIGHT=[
['Önce dinle','Gözü kapalı mırıldanıyor ya da kıpırdanıyorsa uyuyor olabilir. Yarım dakika izle. <b>Ağlıyorsa bekleme, 4. adıma geç.</b>'],
['Sesini duyur','Işığı açma. Alçak sesle her gece aynı cümle: “Buradayım, uyku zamanı.”'],
['Dokun','Elini göğsüne ya da karnına koy, nefesini yavaşlat. Sırtüstü kalsın.'],
['Kucağına al','Ağlıyorsa hemen al. Sakinleşene kadar tut; bu geri adım değil, güvenin kendisi.'],
['İhtiyacına bak','Aç mı, bezi mi dolu, üşümüş ya da terlemiş mi, ateşi var mı? Besleme gerekiyorsa besle.'],
['Yatağına bırak','Sakinleşince sırtüstü yatır, elini kısa süre üzerinde tut. Yine ağlarsa yine al.']];

// Şefkatli plan. min: düzeltilmiş ay
const PLAN=[
{d:[1,3],min:0,t:'Tanı ve ritmi kur',w:'Önce bebeğinin kendi düzenini görelim. Bu günlerin kaydı karşılaştırma noktan olacak.',s:['Uyku ve uyanmaları kaydet, başka bir şeyi değiştirme','Sabah benzer saatte perdeyi aç, gün ışığı gör','Güvenli uyku listesini kontrol et','Gözünü kaçırma, esneme, kaş kızarması: uyku işaretlerini not et']},
{d:[4,7],min:0,t:'Aynı üç–dört adım, her akşam',w:'Rastgele atamalı bir çalışmada düzenli akşam rutini, 7–18 aylık bebeklerde uykuya dalmayı ve gece uyanmalarını yaklaşık iki haftada iyileştirdi.',s:['Rutini her akşam aynı sırayla yap (Rutini başlat)','Son yarım saat: loş ışık, ekran kapalı','Banyodan sonra yarım saat içinde ışık kapansın','İki bakım veren de aynı sırayı kullansın']},
{d:[8,10],min:6,t:'Doğru yatma saatini bul',w:'Uykusu gelmeden yatırılan bebek yatakta mücadele eder. Saati, gerçekten uykuya daldığı saate yaklaştırıp sonra yavaşça öne alacağız.',s:['Uygulamanın önerdiği yatırma saatini kullan','Yatırınca “Uykuya hazırlanıyor”, dalınca “Uyudu”ya bas','Sabah kalkış saatini sabit tut','Kolay dalıyorsa uygulama saati 15 dakika öne alır']},
{d:[11,14],min:6,t:'Yanında kalarak desteği azalt',w:'Amaç yalnız bırakmak değil: uykuya senin yanında, biraz daha az yardımla geçmeyi denemek.',s:['1. gece: kucakta sakinleştir, çok uykulu yatır, elin üstünde','2. gece: yatağında, elin üstünde ve sesinle','3.–4. gece: yatağının yanında otur, gerekirse dokun','Ağlarsa hemen karşılık ver, gerekirse kucağına al ve bir önceki basamağa dön']}];

const KAYNAK=[
['Akşam rutini','Mindell ve ark. 2009, Sleep. 405 anne–çocuk, rastgele atamalı. Bebeklerde uykuya dalma 20,8 → 12,4 dk, gece uyanması 1,6 → 1,0. Sınırı: anne bildirimi, üç hafta, bebek ürünü üreticisiyle bağlantılı çalışma.','https://pmc.ncbi.nlm.nih.gov/articles/PMC2675894'],
['Duyarlı ebeveynlik ve uyku','INSIGHT 2016, Pediatrics. Rastgele atamalı; duyarlı ebeveynlik eğitimi ilk yılda gece uykusu süresini olumlu etkiledi.','https://pmc.ncbi.nlm.nih.gov/articles/PMC4925087'],
['Yatarken duygusal olarak orada olmak','Teti ve ark. 2010. Hangi yöntemin seçildiği değil, annenin yatarkenki duygusal ulaşılabilirliği daha az uyku bölünmesiyle ilişkiliydi. Gözlemsel.','https://pure.psu.edu/en/publications/maternal-emotional-availability-at-bedtime-predicts-infant-sleep-/'],
['Gece karşılık vermek ve bağlanma','Higley ve Dozier 2009. Güvenli bağlanan çiftlerde anneler gece ağlayan bebeği genellikle kucağına alıp yatıştırıyordu. Küçük (44 çift) ve gözlemsel: neden–sonuç göstermez.','https://pmc.ncbi.nlm.nih.gov/articles/PMC3422632'],
['Uyku eğitimi bağlanmayı bozuyor mu?','Gradisar ve ark. 2016, Pediatrics. 43 bebek (6–16 ay). Kademeli yanıt ve yatma saatini kaydırma uykuya dalmayı kısalttı; 12 ay sonra bağlanmada fark bulunmadı. Küçük çalışma. Bu uygulama ağlatmaya dayanmayan yolu seçer; bu bir değer tercihi, öteki yöntemin zararlı olduğunun kanıtı değil.','https://pubmed.ncbi.nlm.nih.gov/27221288/'],
['Gece uyanmak normal mi?','Pennestri ve ark. 2018, Pediatrics. 12 aylıkların %28’i 6 saat, %43’ü 8 saat kesintisiz uyumuyordu; gelişimle ilişki bulunmadı.','https://healthenews.mcgill.ca/parents-shouldnt-worry-if-their-infant-doesnt-sleep-through-the-night-by-6-12-months-of-age/'],
['Toplam uyku','AASM 2016: 4–12 ay 12–16 saat, 1–2 yaş 11–14 saat (gündüz uykusu dahil). 4 aydan küçükler için öneri yok, çünkü normal aralık çok geniş.','https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308'],
['Güvenli uyku','Amerikan Pediatri Akademisi 2022.','https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/a-parents-guide-to-safe-sleep.aspx'],
['Gelişim basamakları','CDC “Learn the Signs. Act Early.” Tarama testi yerine geçmez.','https://www.cdc.gov/act-early/milestones'],
['Atak haftaları','van de Rijt ve Plooij’nin kuramı. Bağımsız tekrar çalışmaları az ve tartışmalı; kesin takvim gibi okunmamalı.','https://en.wikipedia.org/wiki/The_Wonder_Weeks'],
['Kilo eğrileri','Dünya Sağlık Örgütü büyüme standartları (0–24 ay).','https://www.cdc.gov/growthcharts/who-data-files.htm'],
['Ateş eşikleri','Amerikan Pediatri Akademisi, HealthyChildren.','https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/Fever-and-Your-Baby.aspx']];
