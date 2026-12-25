import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  ComparisonPanel,
  ProgressTimeline,
  ProgressStep,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";
import { localHref } from "@/lib/i18n";

// Turkish twin of the foreign-company guide (14 Dec 2026, draft for native
// review). Keywords: Mısır'da şirket kurmak, Mısır'da ofis açmak (title, first
// paragraph, FAQ). Same facts as the English page, nothing added. Formal
// register (siz), PLACES in Latin, no colons in headings.
const guide = findGuide("foreign-company-office-egypt")!;
const tr = (p: string) => localHref(p, "tr");

const WORD_COUNT = 1100;

export const FOREIGN_COMPANY_FAQ_TR = [
  {
    question: "Mısır'da şirket kurmak için ofis gerekli mi?",
    answer:
      "Evet. İster Mısır şirketi, ister şube, ister temsilcilik kurun, Mısır Yatırım ve Serbest Bölgeler Genel Kurumu'na (GAFI) sunulan kayıt dosyasında şirket ofisinin kira sözleşmesi yer alır. Şartlar değişebilir, bu nedenle başvurudan önce güncel listeyi GAFI'ye veya bir hukuk bürosuna teyit ettirin.",
  },
  {
    question: "Yabancı bir şirket Mısır'da ofisi dolar ile kiralayabilir mi?",
    answer:
      "Evet. Prestijli ofislerde döviz cinsinden kira sözleşmeleri giderek yaygınlaşıyor ve Yeni Kahire ile Şeyh Zayed'in seçkin binalarındaki mülk sahipleri çoğu zaman ABD doları ile fiyat veriyor. Kira dolar olarak belirlenip Mısır lirası ile ödeniyorsa, hangi döviz kurunun uygulanacağını yazılı olarak kararlaştırın.",
  },
  {
    question: "Yabancılar Mısır'da bir şirketin yüzde 100'üne sahip olabilir mi?",
    answer:
      "Çoğu sektörde evet. 2017 tarihli 72 sayılı Yatırım Kanunu, birkaç kısıtlı sektör dışında bir Mısır şirketinin tamamen yabancı sermayeli olmasına izin verir.",
  },
  {
    question: "Kahire'de ofis açmak ne kadar sürer?",
    answer:
      "Ofisi bulup sözleşmeyi imzalamak için 4 ila 8 hafta planlayın. Kaba inşaat (core and shell) bir ofisin ardından 8 ila 14 haftalık tefrişe ihtiyacı vardır; tefrişli veya mobilyalı bir ofise çok daha erken taşınabilirsiniz.",
  },
  {
    question: "Mısır'da şirket ofisi idari mi yoksa ticari birim mi olmalı?",
    answer:
      "İdari birim. İdari birimler ofis çalışması ve kurumsal kullanım için ruhsatlıdır, ticari birimler ise perakende ve müşteriye hizmet veren işletmeler içindir. İmzalamadan önce birimin ruhsat türünü kontrol edin.",
  },
  {
    question: "Mısır'ın 2025 kira kanunu yeni bir ofis sözleşmesini etkiler mi?",
    answer:
      "Hayır. 2025 tarihli 164 sayılı Kanun, 1996 öncesine ait eski kira sözleşmelerini düzenler. Bugün imzalanan bir ofis sözleşmesi mülk sahibi ile kiracı arasındaki anlaşmayla belirlenir.",
  },
  {
    question: "Şirketim için ofis bulması karşılığında PLACES'e ödeme yapar mıyım?",
    answer:
      "Hayır. PLACES şirketinizi temsil ettiğinde, ücretimizi sözleşme imzalandıktan sonra mülk sahibi öder; böylece şirketinizin kendi danışmanı olur ve size bir maliyeti olmaz.",
  },
];

export default function ForeignCompanyOfficeEgyptGuideTr() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(FOREIGN_COMPANY_FAQ_TR)} />

      <p className="lead">
        Mısır'da şirket kurmak ve ofis açmak isteyen yabancı bir şirket, Mısır
        Yatırım ve Serbest Bölgeler Genel Kurumu'na (GAFI) sunduğu kayıt
        dosyasında ofisinin kira sözleşmesine ihtiyaç duyar. Ofis, ofis
        çalışması için ruhsatlı bir idari birim olmalıdır. Çoğu şirket
        Kahire'deki ofisini 4 ila 8 hafta içinde bulup imzalar; kaba inşaat bir
        birim ise ekip taşınmadan önce 8 ila 14 haftalık tefrişe ihtiyaç duyar.
      </p>

      <p>
        Bu rehber, Mısır'da şirket kurmanın ofis tarafını anlatıyor: her kuruluş
        şeklinin neye ihtiyaç duyduğu, kira sözleşmesi, idari ruhsat, ABD doları
        veya Mısır lirası ile kira, kararlaştırılması gereken şartlar ve zaman
        çizelgesi. Kahire'de ofis gayrimenkulü komisyoncusu olan PLACES
        tarafından hazırlanmıştır. Kayıt başvurusunun kendisi için bir hukuk
        bürosuyla veya GAFI'nin Yatırımcı Hizmet Merkezi ile çalışın ve
        başvurudan önce güncel şartları onlara teyit ettirin.
      </p>

      <StatCallout
        value="4–8 hafta"
        label="Kahire'de ilk talepten imzalı ofis kira sözleşmesine"
        caption="Kaba inşaat bir ofis ardından 8 ila 14 hafta daha tefriş gerektirir. Tefrişli veya mobilyalı bir ofis bu adımı kısaltır."
      />

      <h2 id="do-you-need-an-office">Mısır'da şirket kurmak için ofis gerekli mi?</h2>

      <p>
        Evet. Yabancı bir şirket hangi yolla kurulursa kurulsun, GAFI'ye sunulan
        kayıt dosyasında Mısır'daki ofisinin kira sözleşmesi yer alır. Üç
        yaygın yol vardır.
      </p>

      <ul>
        <li>
          <strong>Bir Mısır şirketi (limited veya anonim şirket).</strong>{" "}
          2017 tarihli 72 sayılı Yatırım Kanunu uyarınca yabancı ortaklar, birkaç
          kısıtlı sektör dışında çoğu sektörde yüzde 100 pay sahibi olabilir.
          Dosyada şirketin işyerinin kira sözleşmesi bulunur.
        </li>
        <li>
          <strong>Yabancı şirketinizin bir şubesi.</strong> Şube, GAFI'ye
          Mısır'da faaliyet gösteren yabancı bir şirket olarak kaydedilir ve
          dosyasında merkez ofisinin kira sözleşmesi yer alır.
        </li>
        <li>
          <strong>Bir temsilcilik.</strong> Pazarı inceleyebilir ancak ticaret
          yapamaz; ana şirketin üç yıl içinde bir şirket veya şube kurması
          gerekir. Dosyasında da ofisin kira sözleşmesi bulunur.
        </li>
      </ul>

      <p>
        Ana şirketin sicil özeti ve yönetim kurulu kararları gibi yurt dışında
        düzenlenen belgelerin onaylatılması ve Arapçaya resmî olarak tercüme
        edilmesi gerekir; bu işe erken başlayın.
      </p>

      <KeyInsight label="Başvurudan önce teyit edin">
        Kayıt kuralları değişebilir. Bu bölümü genel bir rehber olarak görün ve
        güncel belge listesini GAFI'nin Yatırımcı Hizmet Merkezi'ne veya Mısırlı
        bir hukuk bürosuna teyit ettirin.
      </KeyInsight>

      <h2 id="admin-or-commercial">Şirket ofisim idari mi yoksa ticari birim mi olmalı?</h2>

      <p>
        İdari birim. Mısır'da her birim belirli bir kullanım için ruhsatlıdır
        ve şirket ofisinin yeri, ofis çalışması ve kurumsal kullanım için
        ruhsatlı <strong>idari birimdir</strong>. Ticari birimler perakende ve
        müşteriye hizmet veren işletmeler, tıbbi birimler ise klinikler için
        ruhsatlıdır. İmzalamadan önce birimin ruhsat türünü sorun.
      </p>

      <ComparisonPanel
        left={{
          label: "Ticari birim",
          points: [
            "Perakende ve müşteriye hizmet veren işletmeler için ruhsatlı",
            "Müşterilerine yerinde hizmet veren işletmeler için",
          ],
        }}
        right={{
          label: "İdari birim",
          tone: "accent",
          points: [
            "Ofis çalışması ve kurumsal kullanım için ruhsatlı",
            "Muhasebe firmaları, danışmanlıklar, teknoloji şirketleri, destek operasyonları",
            "Şirket ofisi için doğru seçim",
          ],
        }}
      />

      <p>
        Bina türlerini mi karşılaştırıyorsunuz?{" "}
        <Link href={tr("/admin/business-park")}>İş parklarına</Link>,{" "}
        <Link href={tr("/admin/business-building")}>iş binalarına</Link> ve{" "}
        <Link href={tr("/admin/mixed-use")}>karma kullanımlı projelere</Link>{" "}
        göz atın.
      </p>

      <h2 id="usd-or-egp">Mısır'da ofisi dolar ile kiralayabilir miyim?</h2>

      <p>
        Evet. Kahire'de ofis kirası metrekare başına aylık olarak belirlenir ve
        prestijli birimlerde döviz cinsinden sözleşmeler giderek yaygınlaşıyor.
        Yeni Kahire ile Şeyh Zayed'in seçkin binalarındaki mülk sahipleri
        çoğu zaman <HighlightNumber>ABD doları</HighlightNumber> ile fiyat
        verir; diğer ofislerin çoğu Mısır lirası ile sunulur.
      </p>

      <ul>
        <li>
          <strong>Dolar cinsinden kira, Mısır lirası ile ödeme mi?</strong>{" "}
          Hangi döviz kurunun uygulanacağını yazılı olarak kararlaştırın.
        </li>
        <li>
          <strong>Bir ofisin maliyeti nedir?</strong> Bölgelere göre{" "}
          <Link href={tr("/guides/office-rental-prices-cairo-2026")}>Kahire ofis kira fiyatları 2026</Link>{" "}
          rehberine bakın.
        </li>
        <li>
          <strong>2025 kira kanunu geçerli mi?</strong> Hayır. 2025 tarihli 164
          sayılı Kanun, 1996 öncesine ait eski kira sözleşmelerini düzenler.
          Bugün imzalanan bir ofis sözleşmesi mülk sahibi ile kiracı arasındaki
          anlaşmayla belirlenir.
        </li>
      </ul>

      <h2 id="lease-terms">Yabancı bir şirket Mısır'daki ofis sözleşmesinde neleri kontrol etmeli?</h2>

      <p>
        Yalnızca aylık kirayı değil, ofisin sözleşme boyunca gerçek maliyetini
        belirleyen şartları kontrol edin.
      </p>

      <ul>
        <li>
          <strong>Yıllık kira artışı.</strong> Artış maddeleri neredeyse her
          sözleşmede bulunur ve çoğu zaman tavanlı olarak enflasyona bağlanır.
        </li>
        <li>
          <strong>Hizmet bedelleri.</strong> Kiradan ayrı olarak belirlenir,
          bu yüzden binalar arasında karşılaştırın.
        </li>
        <li>
          <strong>Depozito.</strong> Kiranın yanı sıra bir güvence depozitosu
          için bütçe ayırın.
        </li>
        <li>
          <strong>Tefriş için kirasız dönem.</strong> Tefriş süresini kapsayan
          bir kirasız dönem isteyin ve mülk sahibinin tefrişe katkı yapıp
          yapmayacağını sorun.
        </li>
        <li>
          <strong>Fesih ve yenileme seçenekleri.</strong> İmzalamadan önce
          sözleşmede kararlaştırın.
        </li>
        <li>
          <strong>Uzun süreli sözleşmeler.</strong> 9 yıldan uzun bir kira
          sözleşmesinin geçerli olması için Tapu Sicil Dairesi'ne (Real Estate
          Publicity Department) tescil edilmesi gerekir.
        </li>
      </ul>

      <p>
        <Link href={tr("/guides/how-to-rent-office-cairo")}>Mısır'da ofis kiralama süreci</Link>{" "}
        rehberimiz bu şartların her birinin nasıl pazarlık edileceğini anlatıyor.
      </p>

      <h2 id="timeline">Kahire'de ofis açmak ne kadar sürer?</h2>

      <p>
        İmzalı bir sözleşmeye kadar yaklaşık 4 ila 8 hafta, birim kaba inşaat
        ise buna ek olarak 8 ila 14 haftalık tefriş planlayın. Kayıt işlemi
        paralel yürür: belgeler hazır olduğunda basit bir şirket dosyası GAFI'de
        birkaç iş günü sürebilir, şubeler ve temsilcilikler ise daha uzun sürer.
      </p>

      <ProgressTimeline>
        <ProgressStep n={1} title="Talep ve kısa liste">
          Bugünkü ve üç yıl sonraki çalışan sayısı, metrekare olarak büyüklük,
          bölgeler, bütçe ve taşınma tarihi.{" "}
          <Link href={tr("/guides/office-size-guide")}>Ofis büyüklüğü rehberimiz</Link>{" "}
          metrekarenin nasıl hesaplanacağını gösteriyor.
        </ProgressStep>
        <ProgressStep n={2} title="Ofis gezileri ve pazarlık">
          Kirayı, hizmet bedellerini ve tefriş durumunu yan yana karşılaştırın,
          ardından kira, kirasız dönem ve yıllık artış için pazarlık yapın.
        </ProgressStep>
        <ProgressStep n={3} title="İmzalı sözleşme">
          Genellikle talepten 4 ila 8 hafta sonra. Sözleşme kayıt dosyanıza
          girer.
        </ProgressStep>
        <ProgressStep n={4} title="Tefriş ve taşınma">
          Kaba inşaat bir ofis için 8 ila 14 hafta; tefrişli veya mobilyalı bir
          ofise çok daha erken taşınabilirsiniz.{" "}
          <Link href={tr("/guides/office-fit-out-costs-cairo")}>Kahire'de ofis tefriş maliyetlerine</Link>{" "}
          göz atın.
        </ProgressStep>
      </ProgressTimeline>

      <h2 id="where-to-set-up">Şirketler Kahire'de ofislerini nerede açıyor?</h2>

      <p>
        Kahire'nin ofisleri, her birinin kendine özgü karakteri olan birkaç iş
        bölgesinde yoğunlaşır.
      </p>

      <ul>
        <li>
          <strong><Link href={tr("/locations/new-cairo")}>Yeni Kahire</Link></strong>,
          Mısır'ın en hareketli ticari gayrimenkul piyasası; Beşinci
          Yerleşim'deki 90. Cadde etrafında şekillenir.
        </li>
        <li>
          <strong><Link href={tr("/locations/sheikh-zayed")}>Şeyh Zayed</Link></strong>,
          Batı Kahire'nin ulaşımı en kolay ticari bölgesi; 26 Temmuz Koridoru
          üzerinde, Çevre Yolu'na kolay erişimle.
        </li>
        <li>
          <strong><Link href={tr("/locations/maadi")}>Maadi</Link></strong>,
          çok uluslu şirketlerin, büyükelçiliklerin ve profesyonel hizmet
          firmalarının tercih ettiği adres.
        </li>
        <li>
          <strong><Link href={tr("/locations/downtown-cairo")}>Kahire şehir merkezi</Link></strong>,
          bakanlıkların, mahkemelerin ve büyük finans kuruluşlarının merkezi.
        </li>
      </ul>

      <p>
        6 Ekim ve Şeraton dahil altı bölgenin tamamını{" "}
        <Link href={tr("/locations")}>bölgeler</Link> sayfamızda görebilirsiniz.
      </p>

      <h2 id="how-places-helps">PLACES yabancı bir şirketin ofis bulmasına nasıl yardımcı olur?</h2>

      <p>
        PLACES mülk sahibini değil, şirketinizi temsil eder. Binalar arasında
        ofisleri karşılaştırır, ofis gezilerini ayarlar ve bunlara katılır;
        kira, kirasız dönem ve yıllık artış için pazarlık yapar, imzalamadan
        önce sözleşmeyi kontrol ederiz. Ücretimizi sözleşme imzalandıktan sonra
        mülk sahibi öder; böylece şirketinizin kendi danışmanı olur ve size bir
        maliyeti olmaz. Ekibimiz Türkçe, İngilizce, Arapça ve Çince yanıt verir.
      </p>

      <p>
        <Link href={tr("/services/tenant-representation")}>Kiracı temsilciliğinin</Link>{" "}
        nasıl işlediğini okuyun veya{" "}
        <Link href={tr("/guides/how-to-choose-office-broker-egypt")}>Mısır'da emlak danışmanı seçimi</Link>{" "}
        rehberimize göz atın.
      </p>

      <h2 id="faq">Sık sorulan sorular</h2>

      {FOREIGN_COMPANY_FAQ_TR.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">Sonraki adımlar</h2>

      <ol>
        <li>
          Bütçenizi belirlemek için{" "}
          <Link href={tr("/guides/office-rental-prices-cairo-2026")}>bölgelere göre 2026 kira fiyatlarına</Link>{" "}
          bakın.
        </li>
        <li>
          <Link href={tr("/rent")}>Kahire'de kiralık ofislere</Link> göz atın.
        </li>
        <li>
          Şirketinizin Mısır'daki ofisi hakkında{" "}
          <Link href={tr("/contact")}>bir PLACES danışmanıyla görüşün</Link>.
        </li>
      </ol>
    </GuideLayout>
  );
}
