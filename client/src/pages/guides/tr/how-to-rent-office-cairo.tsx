import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  PullQuote,
  GuideImage,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";
import { localHref } from "@/lib/i18n";

// Turkish twin of the how-to-rent guide (14 Dec 2026, batch 2, draft for
// native review). Same structure, figures and images as the English and
// Arabic guides. Primary keyword: "Mısır'da ofis kiralama süreci". Formal
// business Turkish, "siz" form, PLACES in Latin letters with apostrophe
// suffixes, Western digits, "EGP" after figures.
const guide = findGuide("how-to-rent-office-cairo")!;
const tr = (p: string) => localHref(p, "tr");

const WORD_COUNT = 1600;

/** FAQ built only from facts in this guide. */
export const HOW_TO_RENT_FAQ_TR = [
  {
    question: "Kahire'de ofis kiralama süreci ne kadar sürer?",
    answer:
      "İhtiyaç listesinden imzalı kira sözleşmesine kadar 7 adımı sırasıyla uygulamak genellikle 4–8 hafta sürer. Kaba inşaat (core & shell) bir birimin tadilatı ise ayrıca 8–14 hafta alır; bu süreyi kapsayan bir kirasız dönem için pazarlık edin.",
  },
  {
    question: "Bir ofis kira sözleşmesinde neler pazarlık edilebilir?",
    answer:
      "İlan edilen kiranın yanı sıra dört kalem. Kirasız dönem (genellikle 1–4 ay), yıllık kira artışı (kurumsal binalarda çoğu zaman %5–7'ye indirilebilir), hizmet bedeli tavanı (yılda %8–10) ve mülk sahibinin tadilat katkısı (m² başına 1.000–3.000 EGP). Bu dört kalem birlikte toplam kira maliyetini %20–40 değiştirir.",
  },
  {
    question: "Mısır'da kira sözleşmesini tescil ettirmek gerekir mi?",
    answer:
      "Ticari kira sözleşmeleri imzayla birlikte geçerlidir, ancak kiracı sözleşmeyi her zaman ilgili tapu ve noterlik (Şehr-i Akari) ofisinde tescil ettirmelidir. Tescil ücreti toplam sözleşme bedelinin yaklaşık %0,5'idir. Tescilli sözleşme, bina satılsa bile geçerliliğini korur ve olası bir uyuşmazlıkta size hukuki dayanak sağlar.",
  },
  {
    question: "Kısa listede kaç bina olmalı?",
    answer:
      "Seçtiğiniz 2–3 bölgeye yayılan 6–10 bina hedefleyin. 5'ten az binada pazarlık gücünüzü artıracak karşılaştırma fiyatlarınız olmaz; 10'dan fazlası ise karar vermeden önce sizi yorar.",
  },
];

export default function HowToRentGuideTr() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(HOW_TO_RENT_FAQ_TR)} />

      <p className="lead">
        Mısır'da ofis kiralama süreci, düzenli bir yol izlerseniz basit,
        izlemezseniz pahalıdır. Bu rehber, PLACES'in müşterileriyle gerçekte
        uyguladığı 7 adımlık süreci ve kiracıların çoğunun farkında olmadan
        vazgeçtiği dört pazarlık kalemini adım adım anlatır.
      </p>

      <p>
        İster şirketinin ilk ofisini kiralayan bir kurucu, ister Kahire'de
        büyüyen bir şirketin gayrimenkul sorumlusu olun, aşağıdaki süreç on iki
        ay sonra pişman olacağınız bir kira sözleşmesi imzalamanızı önler.
      </p>

      <StatCallout
        value="7 adım"
        label="İlk ihtiyaç listesinden imzalı kira sözleşmesine"
        caption="Herhangi bir adımda acele etmek, 3–5 yıllık kira süresi boyunca maliyeti katlar. Adımları sırasıyla uygulamak 4–8 hafta sürer ve daha iyi pazarlık sayesinde toplam kira maliyetinden genellikle %15–30 tasarruf sağlar."
      />

      <h2 id="step-1-requirements">Adım 1. İhtiyaçlarınızı netleştirin</h2>

      <p>
        Aramada kaybedilen her hafta, hedef belirlenmeden aramaya başlanmasından
        kaynaklanır. Herhangi bir emlak danışmanıyla konuşmadan önce şunları
        yazın.
      </p>

      <ul>
        <li>
          <strong>Bugünkü, 12 ay sonraki ve 36 ay sonraki çalışan sayısı.</strong>{" "}
          Kahire'de kira sözleşmeleri 3 ila 5 yıl sürer; bu yüzden
          sözleşmenin başlangıcına göre değil, sonuna göre plan yapın.
        </li>
        <li>
          <strong>Gerçekte ihtiyaç duyduğunuz toplam m².</strong> Emin
          değilseniz,{" "}
          <Link href={tr("/guides/office-size-guide")}>
            ofis büyüklüğü rehberimize
          </Link>{" "}
          bakın; rol türüne ve hibrit çalışma oranına göre çalışan başına m²
          oranlarını verir.
        </li>
        <li>
          <strong>Uygun bölgeler.</strong> Ekibinizin çoğu nerede yaşıyor?
          Müşterileriniz nerede? Müşterileriniz Kahire'de faaliyet gösteren bir
          şirketin merkezinin nerede olmasını bekler? Seçenekleri 6 değil, 2–3
          bölgeye indirin.
        </li>
        <li>
          <strong>Toplam bütçe.</strong> Aylık kira + hizmet bedelleri +
          faturalar + tadilat maliyetinin amortismanı + otopark. 1,5 milyon EGP
          tadilat gerektiren "ucuz" bir kira ucuz değildir.
        </li>
        <li>
          <strong>Taşınma tarihi.</strong> Kahire'de mülk sahipleri, yarın
          taşınmanız gereken birimlerde nadiren pazarlık eder. Altı haftalık
          bir süre size gerçek pazarlık gücü verir.
        </li>
        <li>
          <strong>Olmazsa olmazlar ve olsa iyi olurlar.</strong> Özel otopark?
          Yedek jeneratör? Fiber internet? Bina sertifikaları? Hepsini yazın ve
          her kalemi olmazsa olmaz veya olsa iyi olur diye sınıflandırın.
        </li>
      </ul>

      <p>
        Yazılı bir ihtiyaç listesi, danışmanı size "mevcut her seçeneği"
        gönderen bir satıcıdan, yalnızca ihtiyaçlarınıza gerçekten uyan
        binaları gösteren bir filtreye dönüştürür.
      </p>

      <h2 id="step-2-shortlist-districts">Adım 2. Önce bölgeleri seçin, binaları sonra</h2>

      <p>
        Kahire'de altı gerçek ofis bölgesi vardır.{" "}
        <Link href={tr("/admin/new-cairo")}>Yeni Kahire</Link>,{" "}
        <Link href={tr("/admin/sheikh-zayed")}>Şeyh Zayed</Link>,{" "}
        <Link href={tr("/admin/6th-october")}>6 Ekim</Link>,{" "}
        <Link href={tr("/admin/downtown-cairo")}>Kahire şehir merkezi</Link>,{" "}
        <Link href={tr("/admin/sheraton")}>Şeraton</Link> ve{" "}
        <Link href={tr("/admin/maadi")}>Maadi</Link>. Her bölgenin farklı bir
        kiracı profili, farklı bir fiyat dilimi ve farklı artıları ile
        eksileri vardır.
      </p>

      <p>
        İhtiyaçlarınızı{" "}
        <Link href={tr("/guides/office-rental-prices-cairo-2026")}>
          bölgelere göre 2026 kira fiyatları rehberiyle
        </Link>{" "}
        karşılaştırın ve belirli binaları seçmeden önce seçenekleri 2–3
        bölgeye indirin. Aksi halde, baştan size uygun olmayan bölgelerdeki
        birimleri karşılaştırarak vakit kaybedersiniz.
      </p>

      <h2 id="step-3-shortlist-buildings">Adım 3. Doğru bir kısa liste hazırlayın</h2>

      <p>
        Seçtiğiniz bölgelere yayılan{" "}
        <strong>6–10 binalık bir kısa liste</strong> hedefleyin. 5'ten az bina,
        pazarlık konumunuzu güçlendirecek karşılaştırma fiyatlarınız olmadığı
        anlamına gelir; 10'dan fazlası ise karar vermeden önce yorulacağınız
        anlamına gelir.
      </p>

      <p>Kısa listedeki her bina için şunları kaydedin.</p>

      <ul>
        <li>m² başına aylık talep edilen kira + hizmet bedelleri + para birimi</li>
        <li>Mevcut kat alanları + toplam mevcut birim</li>
        <li>Teslim durumu (kaba inşaat, yarı bitmiş, tam bitmiş)</li>
        <li>Özel otopark sayısı (birim başına veya m² başına)</li>
        <li>Binanın yaşı + son büyük yenileme tarihi</li>
        <li>
          Binada alışılmış yıllık artış oranı (yılda %5 ile %12 arasındaki fark,
          5 yılda çok büyüktür)
        </li>
        <li>Mülk sahibinin türü (geliştirici, kurumsal gayrimenkul fonu, aile)</li>
      </ul>

      <p>
        Mülk sahibinin türü, kiracıların çoğunun sandığından daha önemlidir.
        Yeni Kahire'deki kurumsal mülk sahipleri standart sözleşmelerinde daha
        az esnektir, ancak yükümlülüklerini daha düzenli yerine getirirler.
        Şehir merkezindeki ve Zamalek'teki aile mülk sahipleri ise sıkı
        pazarlık eder, ancak bakım ve onarımlarda ne yapacakları daha zor
        öngörülür.
      </p>

      <h2 id="step-4-site-visits">Adım 4. Ziyaretler ve gerçekte neye bakmalı</h2>

      <p>
        Kısa listenizdeki her binayı kendiniz ziyaret edin; fotoğraflara bakarak
        ofis kiralamayın. Ziyarette sıkıcı görünen ayrıntıları kontrol edin.
      </p>

      <ul>
        <li>
          <strong>Sabah 9'da ve akşam 5'te asansör bekleme süresi.</strong>{" "}
          Şu anda 4 dakika veya daha fazlaysa, bina dolduğunda 6 dakikayı
          aşacaktır.
        </li>
        <li>
          <strong>Havalandırma ve klima gürültüsü.</strong> Eski binalardaki
          merkezi klima sistemleri çoğu zaman kalabalık açık ofisleri
          karşılayamaz. Boş bir birime girin ve dinleyin.
        </li>
        <li>
          <strong>Doğal ışık + manzara.</strong> İkincil görünebilir, ancak
          çalışanların şirkette kalması üzerinde çoğu insanın sandığından daha
          güçlü bir etkendir.
        </li>
        <li>
          <strong>Tuvaletlerin kalitesi + sayısı.</strong> 15 kişiye bir tuvalet
          pratik asgaridir; daha azı günlük sıkıntı demektir.
        </li>
        <li>
          <strong>Yedek jeneratör + yakıt düzenlemesi.</strong> Kahire'nin çoğu
          bölgesinde elektrik artık istikrarlıdır, ancak kesintiler için bir
          jeneratör işletme sözleşmesi prestijli binalarda olağandır.
        </li>
        <li>
          <strong>Fiber ve iletişim altyapısı.</strong> Binayı hangi internet
          sağlayıcılarının kapsadığını sorun. Eski binalarda kendi fiber
          hattınızı kendi masrafınızla çektirmeyi bekleyin.
        </li>
        <li>
          <strong>Ortak alanlar.</strong> Girişler, resepsiyon ve koridorlar.
          Mülk sahibi ortak alanların bakımını iyi yapmıyorsa, biriminize daha
          iyi bakmasını beklemeyin.
        </li>
      </ul>

      <h2 id="step-5-negotiate">Adım 5. Dört kalem için pazarlık edin</h2>

      <p>
        Kiracıların çoğu, tasarruf edebilecekleri parayı burada kaybeder. İlan
        edilen kira tüm dikkati çeker, ancak dört kalem daha toplam kira
        maliyetini %20–40 değiştirir.
      </p>

      <GuideImage
        src="/images/general-office.jpg"
        alt="Kahire'de bir ziyaret sırasında ofis iç mekânı"
        caption="Seçeneklerin %80'i ziyaretlerde elenir. Sabah 9'daki asansör bekleme süresi, boş bir birimdeki klima gürültüsü ve tuvalet sayısı, herhangi bir broşürden daha fazlasını anlatır."
      />

      <h3>Kalem 1. Kirasız dönem</h3>

      <p>
        Kahire'de mülk sahipleri kira sözleşmesinin başında genellikle{" "}
        <HighlightNumber>1–4 aylık</HighlightNumber> kirasız dönem verir, ancak
        bunu istemeniz şartıyla. Elde edilmesi en kolay ödündür ve sözleşme
        süresine göre{" "}
        <HighlightNumber>efektif kiranın %2–7'sine</HighlightNumber> denk
        gelir. 3 yıllık bir sözleşmede 3 ay, 5 yıllık bir sözleşmede 4 ay
        kirasız dönem isteyin.
      </p>

      <h3>Kalem 2. Yıllık artış</h3>

      <p>
        Mülk sahiplerinin çoğu{" "}
        <HighlightNumber>%10–12 yıllık artışı</HighlightNumber> "olağan oran"
        olarak sunar. Değildir; bu açılış teklifidir. Kurumsal düzeydeki
        binalarda genellikle{" "}
        <HighlightNumber>%5–7</HighlightNumber>'ye kadar indirebilirsiniz.
        Daha küçük binalarda artış çoğu zaman tavanlı olarak enflasyona
        bağlanır. 3 yıldan uzun her sözleşmede artış için tavan isteyin.
      </p>

      <KeyInsight label="Kritik an">
        Dört pazarlık kalemi, yani kirasız dönem, yıllık artış, hizmet
        bedelleri ve mülk sahibinin tadilat katkısı, birlikte toplam kira
        maliyetini{" "}
        <HighlightNumber>%20–40</HighlightNumber> değiştirir. Kiracıların
        çoğu yalnızca ilan edilen kira için pazarlık eder. Bu bölümü iki kez
        okuyun.
      </KeyInsight>

      <h3>Kalem 3. Hizmet bedelleri</h3>

      <p>
        Hizmet bedellerine tavan koydurun. Kahire'deki ofis kira
        sözleşmelerinin çoğu bugünkü bedeli belirtir, ancak mülk sahibinin
        bunu her yıl tavansız artırmasına izin verir. Hizmet bedelindeki
        artış için yılda %8–10'luk bir tavanın sözleşmeye yazılmasını sağlayın
        veya birkaç yıl için sabit bir bedel pazarlığı yapın.
      </p>

      <h3>Kalem 4. Mülk sahibinin tadilat katkısı</h3>

      <p>
        Kaba inşaat birimlerde, kurumsal mülk sahiplerinin çoğu 3 yıl veya daha
        uzun bir sözleşme karşılığında kiracının tadilatına m² başına
        1.000–3.000 EGP katkı sağlar. Bu ilan edilmez; istemeniz gerekir. 200
        m²'lik bir birimde bu, mülk sahibinin tadilatınız için ödediği{" "}
        <HighlightNumber>600.000 EGP</HighlightNumber>'ye kadar bir tutar
        demektir. Yalnızca bu bile büyüyen bir şirket için satın alma ile
        kiralama hesabını çoğu zaman kiralama lehine çevirir (
        <Link href={tr("/guides/buy-vs-rent-office-cairo")}>
          ayrıntılı analiz burada
        </Link>
        ).
      </p>

      <h2 id="step-6-due-diligence">Adım 6. İmzadan önce durum tespiti</h2>

      <p>
        Binayı seçip ticari koşullarda ilke olarak anlaştıktan sonra, imzadan
        önce hukuki ve teknik incelemeyi yapın.
      </p>

      <ul>
        <li>
          <strong>Mülkiyetin doğrulanması.</strong> Mülk sahibinin birime
          gerçekten sahip olduğundan emin olun. Mısır'da bu, tapu ve noterlik
          kurumu Şehr-i Akari (Al-Shahr Al-Aqari) üzerinden yapılır; aranan
          belge, mülk sahibi adına tescilli bir satış sözleşmesidir.
        </li>
        <li>
          <strong>Bina ruhsatı + kullanım sınıfı.</strong>{" "}
          Binanın "idari" kullanım için ruhsatlı olduğunu (yalnızca konut veya
          dükkân amaçlı ticari kullanım için değil) teyit edin. Ofis olarak
          kiralanan bir konut binası, yetkili makamların yaptırımlarıyla
          karşılaşabilir.
        </li>
        <li>
          <strong>Mevcut kiracının durumu.</strong> Birim doluysa, mevcut
          kiracının tahliye tarihini yazılı olarak alın. Kahire'de mülk
          sahipleri tahliye tarihleri konusunda zaman zaman gereğinden fazla
          söz verir.
        </li>
        <li>
          <strong>Yapısal inceleme + elektromekanik inceleme.</strong> 200
          m²'den büyük birimlerde veya eski binalarda 15.000–30.000 EGP
          karşılığında bağımsız bir mühendis tutun; mülk sahibinin size
          söylemeyeceklerini o söyler.
        </li>
      </ul>

      <h2 id="step-7-sign-and-register">Adım 7. İmzalayın ve tescil ettirin</h2>

      <p>
        Mısır'da ticari kira sözleşmeleri imzayla birlikte geçerlidir, ancak{" "}
        <strong>kiracı kira sözleşmesini her zaman tescil ettirmelidir</strong>{" "}
        (ilgili Şehr-i Akari ofisinde). Tescil:
      </p>

      <ul>
        <li>Toplam sözleşme bedelinin yaklaşık %0,5'i tutarındadır</li>
        <li>
          Mülk sahibi binayı satmaya kalkarsa kiracıyı korur; tescilli kira
          sözleşmesi mülkiyet devrinden sonra da geçerliliğini korur
        </li>
        <li>
          Kira, bakım veya tahliye konusunda ileride çıkabilecek her
          uyuşmazlıkta size hukuki dayanak sağlar
        </li>
      </ul>

      <p>
        Bazı mülk sahipleri, kira gelirini kayıt dışı tutmak için kiracıyı
        tescilden vazgeçirmeye çalışır. Tescilde ısrar etmeniz için tam da
        bu yeterli bir nedendir.
      </p>

      <PullQuote attribution="PLACES danışmanlık ekibi">
        Kahire'deki ticari kira sözleşmelerinde gördüğümüz en büyük hata,
        mülk sahibinin standart sözleşmesini değiştirmeden imzalamaktır. Bu
        sözleşmelerin hepsi tek taraflıdır; yaklaşık 20 değişiklik için
        pazarlık etmeyi bekleyin.
      </PullQuote>

      <h2 id="mistakes">Kaçınılması gereken yaygın hatalar</h2>

      <p>Kahire'de sık sık gördüğümüz dört hata.</p>

      <ol>
        <li>
          <strong>Mülk sahibinin standart sözleşmesini değiştirmeden
          imzalamak.</strong>{" "}
          Sözleşme mülk sahibi lehine olacaktır. İmzadan önce bir avukata
          inceletin ve standart bir ticari kira sözleşmesinde yaklaşık 20
          değişiklik için pazarlık etmeyi bekleyin.
        </li>
        <li>
          <strong>Tadilat takvimini göz ardı etmek.</strong> Kaba inşaat bir
          birimin tadilatı 8–14 hafta sürer. Kira, teslim tarihinden değil imza
          tarihinden başlıyorsa boş bir alan için kira ödersiniz. Tadilat
          süresini kapsayan bir kirasız dönem için pazarlık edin.
        </li>
        <li>
          <strong>Tadilat bütçesini düşük tahmin etmek.</strong> Kahire'de
          tadilat maliyeti, kalite ve teknik özelliklere göre m² başına 3.500
          ile 12.000 EGP arasındadır. Ayrıntılar{" "}
          <Link href={tr("/guides/office-fit-out-costs-cairo")}>
            tadilat maliyetleri rehberinde
          </Link>
          .
        </li>
        <li>
          <strong>Net bir erken fesih maddesi olmadan imzalamak.</strong>{" "}
          Çalışan sayısı 18 ayda ikiye katlanan bir şirketin bir çıkış yoluna
          ihtiyacı vardır. 5 yıllık bir sözleşmede ikinci veya üçüncü yılın
          sonunda erken fesih maddesi için pazarlık edin.
        </li>
      </ol>

      <h2 id="faq">Sıkça sorulan sorular</h2>

      {HOW_TO_RENT_FAQ_TR.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">Sonraki adımlar</h2>

      <p>Şu anda ofis arıyorsanız:</p>

      <ol>
        <li>
          <Link href={tr("/listings")}>
            PLACES'teki mevcut ofislere göz atın
          </Link>{" "}
          ve hedeflediğiniz bölgeye göre filtreleyin.
        </li>
        <li>
          Pazarlıktan önce talep edilen kiraları piyasayla karşılaştırmak için{" "}
          <Link href={tr("/guides/office-rental-prices-cairo-2026")}>
            2026 kira fiyatları rehberini
          </Link>{" "}
          okuyun.
        </li>
        <li>
          <Link href={tr("/contact")}>
            Bir PLACES danışmanıyla görüşün
          </Link>
          , bize ihtiyaçlarınızı anlatın; süreci baştan sona biz yürütelim.
        </li>
      </ol>

      <p>
        <Link href={tr("/services/tenant-representation")}>
          PLACES ile kiracı temsilciliği ücretsizdir
        </Link>
        , çünkü ücretimizi kira sözleşmesi imzalandıktan sonra mülk sahibi
        öder. Böylece şirketiniz, hiçbir maliyet olmadan kendi tarafında
        pazarlık eden bir danışmana sahip olur.
      </p>
    </GuideLayout>
  );
}
