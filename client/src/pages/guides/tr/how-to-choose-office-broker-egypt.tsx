import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  PullQuote,
  ComparisonPanel,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";
import { localHref } from "@/lib/i18n";

// Turkish twin of the broker guide (14 Dec 2026, pilot, draft for native
// review). Translated from the English guide (source of truth for facts).
// Primary keyword: "Mısır'da emlak danışmanı seçimi". Formal business Turkish,
// "siz" form, PLACES in Latin letters with apostrophe suffixes, Western digits.
const guide = findGuide("how-to-choose-office-broker-egypt")!;
const tr = (p: string) => localHref(p, "tr");

const WORD_COUNT = 1500;

export const BROKER_FAQ_TR = [
  {
    question: "Mısır'da ofis kiralarken emlak danışmanına ücret ödemem gerekir mi?",
    answer:
      "Genellikle hayır. Mısır'da ofis kiralamalarında danışmanlık ücretini genellikle mülk sahibi öder. PLACES ile kiracı temsilciliği, ofisi kiralayan şirket için ücretsizdir; ücretimizi kira sözleşmesi imzalandıktan sonra mülk sahibi öder.",
  },
  {
    question: "Mısır'da emlak danışmanı ne kadar komisyon alır?",
    answer:
      "Satışlarda komisyon genellikle işlem bedelinin %1,5 ile %2,5'i arasındadır. Geliştiriciden yapılan satışlarda komisyonu genellikle geliştirici, ikinci el satışlarda genellikle satıcı, kiralamalarda ise kiralama ücretini genellikle mülk sahibi öder. İşe başlamadan önce ücreti kimin ödeyeceğini her zaman yazılı olarak kararlaştırın.",
  },
  {
    question: "Emlak danışmanı ile gayrimenkul müşaviri arasındaki fark nedir?",
    answer:
      "Emlak danışmanı (broker) işlemin tamamlanmasına odaklanır. Gayrimenkul müşaviri ise ayrıca piyasa analizi sunar, tüm piyasadaki seçenekleri karşılaştırır ve pazarlık ile hukuki inceleme sürecinde yanınızda olur. Kahire'de iyi bir ofis danışmanı her ikisini de yapar.",
  },
  {
    question: "Ofis için uzman bir danışman mı yoksa genel bir emlak şirketi mi seçmeliyim?",
    answer:
      "Ofis için uzman bir danışman seçin. Mısır'daki emlak şirketlerinin çoğu konut satışı üzerine kuruludur. Ofis uzmanı ise bina teknik özelliklerini, hizmet bedellerini, kira sözleşmesi koşullarını ve her iş bölgesinde hangi geliştiricilerin ofis stoku olduğunu bilir.",
  },
  {
    question: "Doğrudan mülk sahibi veya geliştiriciyle görüşebilir miyim?",
    answer:
      "Evet, ancak mülk sahibinin veya geliştiricinin satış ekibi sizin için değil, onlar için çalışır. Tüm piyasayı karşılaştırma imkânını ve pazarlık gücünüzü kaybedersiniz. Kiracı kendi danışmanına genellikle hiçbir ücret ödemediği için doğrudan görüşmek nadiren tasarruf sağlar.",
  },
];

export default function HowToChooseOfficeBrokerEgyptGuideTr() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(BROKER_FAQ_TR)} />

      <p className="lead">
        Mısır'da emlak danışmanı seçimi, ofis arayan bir şirket için ilk ve en
        önemli karardır. Ofis alanında uzman bir emlak danışmanı şirketiniz
        için uygun ofisi bulur, seçenekleri karşılaştırır, koşulları pazarlık
        eder ve süreci imzaya kadar yürütür. Ofis kiralamalarında danışmanlık
        ücretini genellikle mülk sahibi öder; bu nedenle kendi danışmanıyla
        çalışan bir şirket bu hizmet için çoğu zaman hiçbir ücret ödemez. Asıl
        karar, sizin için çalışan, ofisleri iyi tanıyan ve tüm piyasayı kapsayan
        bir danışman seçmektir.
      </p>

      <p>
        Bu rehber, bir ofis danışmanının ne yaptığını, Mısır'da komisyonu kimin
        ödediğini, anlaşmadan önce sormanız gereken soruları ve başka bir
        danışman aramanız gerektiğini gösteren uyarı işaretlerini açıklar.
        Rehberi, Kahire'de yalnızca idari ofisler alanında çalışan ticari
        gayrimenkul danışmanlık şirketi PLACES hazırlamıştır.
      </p>

      <StatCallout
        value="0 EGP"
        label="Bir şirketin Kahire'de ofis kiralamak için kendi danışmanına genellikle ödediği tutar"
        caption="Ofis kiralamalarında danışmanlık ücretini genellikle mülk sahibi öder. Geliştiriciden alımlarda genellikle geliştirici, ikinci el satışlarda ise satıcı öder."
      />

      <h2 id="what-does-a-broker-do">Bir ofis emlak danışmanı ne yapar?</h2>

      <p>
        İyi bir ofis danışmanı, ihtiyaç tanımından anahtar teslimine kadar tüm
        arama sürecini sizin adınıza yürütür.
      </p>

      <ul>
        <li>
          <strong>İhtiyacınızı net bir talebe dönüştürür.</strong> Bugünkü ve üç
          yıl sonraki çalışan sayısı, m² cinsinden alan, bölgeler, bütçe ve
          taşınma tarihi.{" "}
          <Link href={tr("/guides/office-size-guide")}>Ofis büyüklüğü rehberimiz</Link>{" "}
          m² ihtiyacının nasıl hesaplandığını gösterir.
        </li>
        <li>
          <strong>Yalnızca kendi ilanlarını değil, tüm piyasayı tarar.</strong>{" "}
          Geliştiriciler, mülk sahipleri, ilana çıkmamış ve yakında boşalacak
          birimler.
        </li>
        <li>
          <strong>Kısa liste hazırlar ve ziyaretleri ayarlar;</strong> fiyatları,
          hizmet bedellerini ve tadilat durumunu yan yana karşılaştırır.
        </li>
        <li>
          <strong>Pazarlık eder.</strong> Kira, kirasız dönem, yıllık artış,
          hizmet bedeli tavanı ve mülk sahibinin tadilat katkısı.
        </li>
        <li>
          <strong>Belgeleri kontrol eder.</strong> İmzadan önce mülkiyeti,
          binanın idari kullanım ruhsatını ve kira sözleşmesi koşullarını
          inceler.
        </li>
      </ul>

      <h2 id="broker-agent-advisor">Broker, aracı veya danışman, Mısır'da fark nedir?</h2>

      <p>
        Mısır'da bu kelimeler birbirinin yerine kullanılır. Önemli olan,{" "}
        <strong>kişinin kimin için çalıştığıdır</strong>. Mülk sahibinin
        aracısı, mülk sahibinin binasını mülk sahibinin koşullarıyla doldurmak
        için ücret alır. Sizin danışmanınız, yani kiracı temsilcisi, tüm
        piyasayı karşılaştırır ve sizin adınıza mülk sahibiyle pazarlık eder.
      </p>

      <ComparisonPanel
        left={{
          label: "Mülk sahibinin danışmanı",
          points: [
            "Kiralamakla görevlendirildiği binaları gösterir",
            "En yüksek kirayı ve en uzun taahhüdü hedefler",
            "İşlemi hızla kapatması için mülk sahibinden ücret alır",
            "Binanın zayıf yönlerini söylemek için pek bir nedeni yoktur",
          ],
        }}
        right={{
          label: "Sizin danışmanınız (kiracı temsilcisi)",
          tone: "accent",
          points: [
            "Tüm piyasadaki binaları karşılaştırır",
            "Sizin için en düşük toplam maliyeti ve en güvenli koşulları hedefler",
            "Ücretini genellikle yine mülk sahibi öder, size maliyeti yoktur",
            "İmzadan önce binanın sorunlarını size söyler",
          ],
        }}
      />

      <p>
        PLACES kiracının tarafında çalışır. Nasıl çalıştığını{" "}
        <Link href={tr("/services/tenant-representation")}>kiracı temsilciliği</Link>{" "}
        sayfamızda görebilirsiniz.
      </p>

      <h2 id="who-pays-the-broker">Mısır'da emlak danışmanının ücretini kim öder?</h2>

      <p>
        Kısaca, ücreti genellikle alanı satan veya kiraya veren taraf öder.
        Uygulamada durum şöyledir.
      </p>

      <ul>
        <li>
          <strong>Ofis kiralamaları.</strong> Kiralama ücretini genellikle mülk
          sahibi öder. Ofisi kiralayan şirket kendi danışmanına çoğu zaman
          hiçbir ücret ödemez.
        </li>
        <li>
          <strong>Geliştiriciden alım.</strong> Danışman komisyonunu genellikle
          geliştirici öder; alıcı ek bir ücret ödemez.
        </li>
        <li>
          <strong>İkinci el satış.</strong> Genellikle satıcı öder; ücret bazen
          satıcının ve alıcının danışmanları arasında paylaşılır.
        </li>
      </ul>

      <p>
        Satışlarda Mısır'daki komisyonlar genellikle işlem bedelinin{" "}
        <HighlightNumber>%1,5 ile %2,5'i</HighlightNumber> arasındadır. Bazı
        danışmanlar yatırım danışmanlığı için ayrıca sabit bir ücret de alır; bu
        sonradan eklenmemeli, en baştan kararlaştırılmalıdır.
      </p>

      <KeyInsight label="Yazılı olarak kararlaştırın">
        Danışman işe başlamadan önce ücreti kimin ödeyeceğini, tutarını ve ne
        zaman ödeneceğini yazılı olarak kararlaştırın. Bunu yazıya dökmeyi
        reddeden bir danışman, ilk uyarı işaretidir.
      </KeyInsight>

      <h2 id="questions-to-ask">Ofis danışmanıyla anlaşmadan önce sormanız gereken 8 soru</h2>

      <ol>
        <li>
          <strong>Özellikle ofisler alanında ne kadar süredir çalışıyorsunuz?</strong>{" "}
          Konut deneyimi; hizmet bedelleri, kat alanları ve ticari kira
          sözleşmesi koşulları konusunda yeterli değildir.
        </li>
        <li>
          <strong>Bu işlemde ücretinizi kim ödüyor ve ne kadar?</strong> Açık
          ve yazılı bir cevap almalısınız.
        </li>
        <li>
          <strong>Bana göstereceğiniz binalardan herhangi birinde mülk sahibini
          temsil ediyor musunuz?</strong> Ediyorsa, çıkar çatışmasını nasıl
          yönetiyorsunuz?
        </li>
        <li>
          <strong>Bana tüm piyasayı mı, yoksa yalnızca kendi ilanlarınızı mı
          göstereceksiniz?</strong>
        </li>
        <li>
          <strong>Hangi geliştiricilerle doğrudan çalışıyorsunuz?</strong>{" "}
          Doğrudan ilişki, daha erken erişim ve daha iyi pazarlık anlamına
          gelir.
        </li>
        <li>
          <strong>Hedeflediğim bölgede son zamanlarda hangi işlemleri
          tamamladınız?</strong> Yalnızca bina listesi değil, benzer işlemler
          isteyin.
        </li>
        <li>
          <strong>Kira sözleşmem için nasıl pazarlık edeceksiniz?</strong> İyi
          bir danışman pazarlık kalemlerini sayar; kirasız aylar, yıllık artış,
          hizmet bedeli tavanı, tadilat katkısı ve erken çıkış maddesi.
        </li>
        <li>
          <strong>İmzadan sonra ne olacak?</strong> Tadilat koordinasyonu, kira
          sözleşmesinin tescili ve yenileme hatırlatmaları, danışmanın sizinle
          uzun vadeli çalışmayı planladığını gösterir.
        </li>
      </ol>

      <h2 id="red-flags">Danışman seçerken uyarı işaretleri</h2>

      <ul>
        <li>Hiçbir şey göstermeden kiracıdan peşin ücret ister.</li>
        <li>Ücretini kimin ödediğini veya ne kadar olduğunu söylemez.</li>
        <li>Yalnızca tek bir geliştiricinin veya mülk sahibinin binalarını gösterir.</li>
        <li>"Birim kaçmadan" diyerek sizi hızla imzaya zorlar.</li>
        <li>Yakındaki benzer ofislerin hangi kirayla kiralandığını gösteremez.</li>
        <li>
          Kayıtlı bir şirketi, ofis adresi veya doğrulayabileceğiniz bir
          geçmişi olmadan tek başına çalışır.
        </li>
      </ul>

      <PullQuote attribution="PLACES danışmanlık ekibi">
        En ucuz danışman nadiren en düşük ücreti alandır. En ucuz danışman,
        pazarlığıyla kira sözleşmenizin toplam maliyetinden %15-30 düşürendir.
      </PullQuote>

      <h2 id="specialist-or-general">Uzman ofis danışmanı mı, genel emlak şirketi mi?</h2>

      <p>
        Mısır'ın büyük emlak şirketlerinin çoğu, site (compound) içinde konut
        satarak büyümüştür. Ofis ise farklı bir üründür; alıcılar ve kiracılar
        m² fiyatını, hizmet bedellerini, otopark oranını, jeneratör kapsamını,
        tadilat durumunu ve kira sözleşmesi koşullarını karşılaştırır. Uzman bir
        ofis danışmanı ayrıca hangi{" "}
        <Link href={tr("/developers")}>geliştiricilerin</Link> her iş bölgesinde
        ofis stoku olduğunu ve benzer birimlerin{" "}
        <Link href={tr("/guides/office-rental-prices-cairo-2026")}>2026'da gerçekte hangi kirayla</Link>{" "}
        kiralandığını bilir.
      </p>

      <p>
        Şirketiniz{" "}
        <Link href={tr("/admin/business-park")}>iş parkları</Link>,{" "}
        <Link href={tr("/admin/business-building")}>ofis binaları</Link> ve{" "}
        <Link href={tr("/admin/mixed-use")}>karma kullanımlı projeler</Link>{" "}
        arasında seçim yapıyorsa, uzman bir danışman size yalnızca hangisinde
        boş birim olduğunu değil, hangisinin ekibinize uyduğunu söyler.
      </p>

      <h2 id="how-places-works">PLACES ofis danışmanı olarak nasıl çalışır</h2>

      <ol>
        <li>
          <strong>İhtiyaç tanımı.</strong> Alan, bölgeler, bütçe ve zamanlama
          üzerinde anlaşmak için kısa bir görüşme.
        </li>
        <li>
          <strong>Piyasa taraması.</strong> Yeni Kahire, Şeyh Zayed, 6 Ekim,
          Kahire şehir merkezi, Şeraton ve Maadi'deki tüm uygun ofisler; yalnızca{" "}
          <Link href={tr("/listings")}>kendi ilanlarımız</Link> değil.
        </li>
        <li>
          <strong>Kısa liste ve ziyaretler;</strong> maliyetler yan yana
          karşılaştırılır.
        </li>
        <li>
          <strong>Pazarlık ve kira sözleşmesi incelemesi,</strong> masada sizin
          tarafınızda.
        </li>
        <li>
          <strong>Teslim desteği.</strong> Tescil, tadilat ve taşınma.
        </li>
      </ol>

      <p>
        Kiralamalarda bu hizmet şirketiniz için ücretsizdir; ücretimizi kira
        sözleşmesi imzalandıktan sonra mülk sahibi öder.{" "}
        <Link href={tr("/why-places")}>Bir danışmanlık şirketi olarak PLACES</Link>{" "}
        hakkında daha fazla bilgi edinin.
      </p>

      <h2 id="faq">Sıkça sorulan sorular</h2>

      {BROKER_FAQ_TR.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">Sonraki adımlar</h2>

      <ol>
        <li>
          Sürecin tamamını adım adım görmek için{" "}
          <Link href={tr("/guides/how-to-rent-office-cairo")}>Kahire'de ofis kiralama rehberini</Link>{" "}
          okuyun.
        </li>
        <li>
          Adil bir teklifin neye benzediğini bilmek için{" "}
          <Link href={tr("/guides/office-rental-prices-cairo-2026")}>bölgelere göre 2026 kira fiyatlarını</Link>{" "}
          inceleyin.
        </li>
        <li>
          Ofis aramanız hakkında{" "}
          <Link href={tr("/contact")}>bir PLACES danışmanıyla görüşün</Link>.
        </li>
      </ol>
    </GuideLayout>
  );
}
