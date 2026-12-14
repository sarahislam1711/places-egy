import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  PullQuote,
  PriceRangeBar,
  GuideImage,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";
import { localHref } from "@/lib/i18n";

// Turkish twin of the Cairo rental prices guide (14 Dec 2026, batch 2, draft
// for native review). Same structure, figures and images as the English and
// Arabic guides. Primary keyword: "Kahire ofis kira fiyatları". Formal
// business Turkish, "siz" form, PLACES in Latin letters with apostrophe
// suffixes, Western digits ("1.400", "1,92 milyon"), "EGP" after figures.
const guide = findGuide("office-rental-prices-cairo-2026")!;
const tr = (p: string) => localHref(p, "tr");

const WORD_COUNT = 1700;

// Shared district-price dataset, used by the PriceRangeBar chart and by the
// reference table below (same figures as the English page).
const DISTRICT_PRICES = [
  { label: "Yeni Kahire (Fifth Settlement)", min: 700, max: 1400 },
  { label: "Şeyh Zayed / Batı Kahire", min: 500, max: 1100 },
  { label: "Maadi", min: 400, max: 900 },
  { label: "6 Ekim", min: 350, max: 750 },
  { label: "Şeraton / Nasr City", min: 300, max: 650 },
  { label: "Kahire şehir merkezi", min: 200, max: 550 },
];

/** FAQ built only from facts in this guide. */
export const RENTAL_PRICES_FAQ_TR = [
  {
    question: "Kahire'de ofis kirası m² başına ne kadar?",
    answer:
      "2026'da Kahire'de idari ofis kiraları, kaba inşaat veya hafif tadilatlı birimlerde m² başına aylık yaklaşık 200 EGP ile 1.400 EGP arasındadır. En düşük kiralar şehir merkezindeki eski binalarda, en yüksekleri Yeni Kahire'deki prestijli binalardadır. Hizmet bedelleri ve KDV bu rakamlara dahil değildir.",
  },
  {
    question: "Kahire'de ofis kirası en yüksek hangi bölgede?",
    answer:
      "Yeni Kahire (Fifth Settlement). Waterway, Cairo Festival City Business Park ve 90. Cadde üzerindeki ana iş aksındaki prestijli binalar m² başına aylık 1.100–1.400 EGP'ye kiralanır. Daha eski veya küçük idari binalar yaklaşık 700 EGP'den başlar.",
  },
  {
    question: "Kira dışında hangi maliyetleri hesaba katmalıyım?",
    answer:
      "Kiranın üzerine bakım, güvenlik, asansörler ve ortak alan temizliği için m² başına 40–120 EGP hizmet bedeli bekleyin. Sözleşmelerin çoğunda yıllık %5–12 kira artışı yer alır; bu nedenle imzadan önce 3 ve 5 yıllık toplam maliyeti kontrol edin.",
  },
  {
    question: "Kahire'de ofis kiraları USD ile mi belirleniyor?",
    answer:
      "Prestijli binalarda USD bazlı kira sözleşmeleri yaygındır. Yeni Kahire'de ve Şeyh Zayed'in prestijli bölgelerinde mülk sahipleri fiyatı çoğu zaman USD olarak verir ve her ay ödeme günündeki kurla EGP'ye çevirir. Bu, kur riskini kiracıya yükler; sabit bir kur veya kur tavanı için pazarlık edin.",
  },
];

export default function OfficeRentalPricesGuideTr() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(RENTAL_PRICES_FAQ_TR)} />

      <p className="lead">
        Kahire ofis kira fiyatları, şehir merkezindeki eski binalarda{" "}
        <HighlightNumber>m² başına aylık yaklaşık 200 EGP</HighlightNumber>{" "}
        ile Yeni Kahire'nin Fifth Settlement bölgesindeki prestijli kaba
        inşaat alanlarda{" "}
        <HighlightNumber>m² başına aylık 1.400 EGP</HighlightNumber>{" "}
        arasında değişir. Bu rehber, 2026'da her büyük iş bölgesinde gerçekte
        ne ödeyeceğinizi, farkları neyin belirlediğini ve PLACES'in şu anda en
        iyi fiyat-değer dengesini nerede gördüğünü açıklar.
      </p>

      <StatCallout
        value="200–1.400 EGP"
        label="Kahire'de ofis kira aralığı, 2026"
        caption="m² başına aylık, kaba inşaat, bakım ve KDV hariç. En düşük ile en yüksek arasındaki 7 katlık fark, Orta Doğu ve Kuzey Afrika'daki şehir piyasalarının en genişlerinden biridir."
      />

      <p>
        Rakamları nasıl kullandığımıza dair kısa bir not. Aşağıdaki aralıklar,
        idari ofis alanları için 2026'da talep edilen gerçek kiralardır;{" "}
        <strong>hizmetli ofisler veya ortak çalışma alanları</strong> ile
        perakende birimler dahil değildir. Her rakam kaba inşaat veya hafif
        tadilatlı bir birim içindir; bakım bedelleri, KDV ve faturalar hariçtir.
        Bir bölgede kiralar USD ile belirleniyorsa (uluslararası standartlarda
        çalışan geliştiricilerin kiraladığı prestijli binalarda bu olur),{" "}
        <HighlightNumber>dolar başına yaklaşık 48 EGP</HighlightNumber>{" "}
        kuruyla çevirdik.
      </p>

      <h2 id="quick-reference">Kahire ofis kira fiyatlarına hızlı bakış</h2>

      <p>
        Altı bölge, tek grafik. Seçeneklerinizi saniyeler içinde
        karşılaştırabilmeniz için en pahalıdan en ucuza sıralandı. Çubuk ne
        kadar genişse, bölge içindeki gerçek fiyat farkı da o kadar büyüktür.
      </p>

      <PriceRangeBar rows={DISTRICT_PRICES} unit="EGP / m² / ay" />

      <p>
        USD karşılıkları ve tipik birim büyüklükleriyle tam tabloya ihtiyacınız
        varsa:
      </p>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Bölge</th>
              <th>Kira (EGP/m²/ay)</th>
              <th>Kira (USD/m²/ay)</th>
              <th>Tipik birim büyüklüğü</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Yeni Kahire (Fifth Settlement)</td>
              <td>700–1.400</td>
              <td>15–29</td>
              <td>80–500 m²</td>
            </tr>
            <tr>
              <td>Şeyh Zayed / Batı Kahire</td>
              <td>500–1.100</td>
              <td>10–23</td>
              <td>90–400 m²</td>
            </tr>
            <tr>
              <td>6 Ekim</td>
              <td>350–750</td>
              <td>7–16</td>
              <td>100–600 m²</td>
            </tr>
            <tr>
              <td>Kahire şehir merkezi</td>
              <td>200–550</td>
              <td>4–11</td>
              <td>60–300 m²</td>
            </tr>
            <tr>
              <td>Şeraton / Nasr City</td>
              <td>300–650</td>
              <td>6–14</td>
              <td>80–350 m²</td>
            </tr>
            <tr>
              <td>Maadi</td>
              <td>400–900</td>
              <td>8–19</td>
              <td>70–400 m²</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: "0.85rem", color: "#64748B" }}>
        Aralıklar, idari ofis alanları (kaba inşaat veya hafif tadilatlı) için
        2026'nın üçüncü çeyreğinde talep edilen kiraları yansıtır. Hizmetli
        ofisler bu aralıkların üst sınırının %40–70 üzerinde kiralanır.
      </p>

      <h2 id="new-cairo">Yeni Kahire'de ofis kiraları</h2>

      <GuideImage
        src="/images/cairo-festival-city.webp"
        alt="Yeni Kahire'de Cairo Festival City Business Park"
        caption="Cairo Festival City Business Park, Yeni Kahire'nin m² başına aylık yaklaşık 1.100–1.400 EGP'lik prestijli fiyat diliminin dayanağıdır."
      />

      <p>
        <strong>En pahalı bölge.</strong> Yeni Kahire, 2026'da Mısır'ın en
        çok aranan ofis piyasası ve PLACES'in en güçlü kiracı talebini gördüğü
        yerdir. Waterway, Cairo Festival City Business Park ve 90. Cadde'nin
        ticari kuşağı boyunca uzanan ana iş aksındaki prestijli binalar{" "}
        <HighlightNumber>m² başına 1.100–1.400 EGP</HighlightNumber>{" "}
        seviyesinde kiralanır; yeni kulelerdeki uluslararası standartta kaba
        inşaat birimler bu aralığın üst sınırına yaklaşır.
      </p>

      <p>
        Daha eski veya küçük idari binalar, örneğin 90. Cadde'de ya da First
        Settlement'ta zemin kattaki dükkânların üzerinde ofise dönüştürülmüş
        katlar, yaklaşık <HighlightNumber>700 EGP</HighlightNumber>'den
        başlar. Prestijli fiyatlar ödemeden Yeni Kahire adresi isteyen bir
        şirket için giriş noktası burasıdır.
      </p>

      <p>
        <strong>Fiyatları yükselten etkenler.</strong> Çevredeki konut
        bölgelerine yakınlık (üst düzey karar vericilerin çoğu Fifth
        Settlement'ta yaşar), Çevre Yolu ve Süveyş Yolu üzerinden ulaşım ve
        bina kalitesi. Stokun çoğu 2015 sonrasında inşa edilmiştir; merkezi
        iklimlendirme, yeterli asansör ve kiralanan her yaklaşık 40 m² için
        bir otopark yeri bulunur.
      </p>

      <KeyInsight label="Dikkat">
        Prestijli binalar bakımı da içeren toplu rakamlar verir, ancak birçok
        mülk sahibi hizmet bedellerini 2025'e göre{" "}
        <HighlightNumber>%15–25</HighlightNumber> artırdı. Bu nedenle imzadan
        önce dağılımı teyit edin. PLACES bu fiyat seviyesindeki yeni kira
        sözleşmelerinde genellikle hizmet bedeli tavanı için pazarlık eder.
      </KeyInsight>

      <h2 id="sheikh-zayed">Şeyh Zayed ve Batı Kahire</h2>

      <GuideImage
        src="/images/Sheikh-zayed.jpg"
        alt="Şeyh Zayed'de iş bölgesi"
        caption="Şeyh Zayed, Yeni Kahire ile arasındaki fiyat farkının çoğunu kapattı. Prestijli kiralar artık m² başına 900–1.100 EGP, yani Fifth Settlement'ın yaklaşık %15–20 altında."
      />

      <p>
        <strong>Batı Kahire'nin teknoloji ve kurumsal merkezi.</strong> Şeyh
        Zayed, son üç yılda Yeni Kahire ile arasındaki fiyat farkının çoğunu
        kapattı. Bunda, Şeyh Zayed ve 6 Ekim'deki konut stokuna daha yakın,
        kampüs tarzı binalar isteyen teknoloji şirketleri etkili oldu.{" "}
        <strong>SODIC West, Beverly Hills Business Park ve Zed West</strong>{" "}
        projelerinde prestijli kiralar artık{" "}
        <HighlightNumber>m² başına 900–1.100 EGP</HighlightNumber>{" "}
        seviyesindedir; bu, Yeni Kahire'nin prestijli diliminin yaklaşık
        %15–20 altıdır.
      </p>

      <p>
        Orta segment, yani 26 Temmuz Ekseni boyunca ve Kahire–İskenderiye çöl
        yolu çıkışındaki küçük iş parkları, aynı bütçeyle çok daha fazla alan
        sunar.{" "}
        <HighlightNumber>500–750 EGP</HighlightNumber> ile otoparklı, az katlı
        bir binada iyi bir kaba inşaat birim kiralayabilirsiniz. KOBİ
        kiracıların çoğu burayı tercih eder.
      </p>

      <p>
        <strong>Ne zaman tercih edilmeli.</strong> Ekibiniz batıda (Zayed, 6
        Ekim, Şeyh Zayed'in kuzey uzantıları) yaşıyorsa, müşterileriniz
        İskenderiye aksındaysa veya modern bina kalitesinden vazgeçmeden daha
        düşük kira istiyorsanız Şeyh Zayed'i seçin.
      </p>

      <h2 id="6th-october">6 Ekim</h2>

      <GuideImage
        src="/images/October Plaza Business District.webp"
        alt="6 Ekim'de October Plaza Business District"
        caption="6 Ekim'in yeni iş parkları, Büyük Kahire'de her Mısır lirasına en fazla m² aldığınız yer. m² başına 350–750 EGP."
      />

      <p>
        <strong>Fiyat-değer bölgesi.</strong> 6 Ekim, Büyük Kahire'de her
        Mısır lirasına en fazla m² aldığınız yerdir. Bunun bedeli, Yeni Kahire,
        şehir merkezi ve Nasr City arasındaki karar verici koridoruna en uzak
        bölge olmasıdır.
      </p>

      <p>
        Kiralar{" "}
        <HighlightNumber>m² başına 350–750 EGP</HighlightNumber> arasındadır.
        Üst sınır, merkez eksendeki (Mall of Arabia yakınında) yeni binaları ve{" "}
        <strong>O West Business Park ile 6 Ekim Merkezi İş Bölgesi</strong>{" "}
        gibi büyük iş parklarını yansıtır. Sanayi bölgelerindeki eski stok
        (ilanlarda "idari" olarak geçen ama aslında depodan dönüştürülmüş
        alanlar) 350 EGP'nin altında kiralanır.
      </p>

      <p>
        <strong>En uygun olduğu şirketler.</strong> Arka ofis operasyonları,
        çağrı merkezleri, lojistik koordinasyonu, bitişik idari katlara
        ihtiyaç duyan fabrikalar ve işlerini yürütmek için prestijli bir
        adrese ihtiyacı olmayan, maliyet odaklı şirketler.
      </p>

      <h2 id="downtown-cairo">Kahire şehir merkezi</h2>

      <GuideImage
        src="/images/downtown-cairo.jpg"
        alt="Kahire şehir merkezinde mimari"
        caption="Kahire şehir merkezi. Garden City ve Zamalek'teki restore edilmiş Belle Époque binalar hâlâ m² başına 450–550 EGP'ye kiralanırken, ticari merkezdeki eski binalarda kiralar 200 EGP'ye kadar düşer."
      />

      <p>
        <strong>Büyük Kahire'deki en uygun fiyatlı nitelikli ofis
        kiraları</strong>, ancak bir çekinceyle. Şehir merkezi geniş bir
        yelpazeyi kapsar. Bir uçta{" "}
        <strong>Garden City ve Zamalek</strong> (restore edilmiş Belle Époque
        binalar hâlâ{" "}
        <HighlightNumber>m² başına 450–550 EGP</HighlightNumber>{" "}
        seviyesinde), diğer uçta ise Kasr El Nil ve Talaat Harb çevresindeki
        ticari merkezde kiraların{" "}
        <HighlightNumber>200–300 EGP</HighlightNumber>'ye kadar düşebildiği
        eski binalar vardır.
      </p>

      <p>
        Dikkat edilmesi gereken nokta şu. Şehir merkezindeki binaların çoğu
        1970 öncesine aittir ve gerçek kısıtları vardır. Özel otopark yoktur
        (yalnızca sokakta park, ki bu oldukça zordur), asansörler dardır,
        birçok binada elektrik tek fazlıdır ve yapısal özellikler tadilat
        esnekliğini sınırlar. Tarihi bir binada prestijli bir adres isteyen bir
        hukuk bürosu veya küçük bir danışmanlık şirketi için şehir merkezi
        mükemmel bir seçimdir. Ekipman ve sunucu dolaplarıyla çalışan 30
        kişilik bir teknoloji ekibi için ise uygun değildir.
      </p>

      <KeyInsight label="Dikkat">
        Şehir merkezindeki kira sözleşmeleri çoğu zaman efektif kirayı{" "}
        <HighlightNumber>%20–30</HighlightNumber> artıran bir "mobilya"
        maddesi içerir. Bu, kurumsal mülk sahiplerine değil ailelere ait eski
        binalarda yaygındır. Her zaman yalın kiranın dökümünü isteyin.
      </KeyInsight>

      <h2 id="sheraton-nasr-city">Şeraton ve Nasr City</h2>

      <p>
        <strong>Havalimanına yakın seçenek.</strong> Teknik olarak El Nozha ve
        Heliopolis uzantısı olan Şeraton, Kahire Uluslararası Havalimanı'na
        yakın olması gereken şirketlerin bölgesidir. Kiralar{" "}
        <HighlightNumber>m² başına 300–650 EGP</HighlightNumber> arasındadır;
        El Nozha Yolu üzerindeki ve Sheraton ile JW Marriott otelleri
        çevresindeki yeni binalar aralığın üst sınırında kiralanır.
      </p>

      <p>
        Nasr City'nin kendisi (Abbas El Akkad, Makram Ebeid ve City Stars
        aksı) fiyat olarak örtüşür, ancak farklı bir kiracı profilini çeker.
        Dükkânlara yakın ofis alanları, muayenehaneler ve genel merkezi ana iş
        bölgesinde olan bankaların arka ofisleri.
      </p>

      <p>
        <strong>En uygun olduğu şirketler.</strong> Havacılık, lojistik, her ay
        uçakla gelen yöneticilerin ziyaret ettiği Orta Doğu ve Kuzey Afrika
        bölge merkezleri ve müşterileri Çevre Yolu'nun doğusunda olan
        şirketler.
      </p>

      <h2 id="maadi">Maadi</h2>

      <GuideImage
        src="/images/Maadi.jpg"
        alt="Maadi'de ağaçlı sokaklar"
        caption="Maadi'nin konut karakteri ofis piyasasına da yansır. Geniş katlı bina neredeyse yok, stokun çoğu ofise dönüştürülmüş villalar, kiralar m² başına 400–900 EGP."
      />

      <p>
        <strong>Kendine özgü prestijli bölge.</strong> Maadi küçük ama sadık
        bir ofis piyasasına sahiptir. Kiracıların çoğu sivil toplum
        kuruluşları, büyükelçiliklerin ekonomi bölümleri, profesyonel hizmet
        şirketleri ve kurucuları Eski Maadi'de yaşayan şirketlerdir. Kiralar{" "}
        <HighlightNumber>m² başına 400–900 EGP</HighlightNumber> arasındadır;
        prestijli kesim (Nil Kornişi ve Road 9), ağaçlı konut sokaklarından
        çok Yeni Kahire fiyatlarına yakındır.
      </p>

      <p>
        Arz çok kısıtlıdır. Maadi'de geniş katlı bina neredeyse yoktur; stokun
        çoğu ofise dönüştürülmüş villalar veya küçük binalardır.{" "}
        <HighlightNumber>Yaklaşık 250 m²</HighlightNumber>'den fazla bitişik
        alana ihtiyacınız varsa uzun bir arama süreci bekleyin.
      </p>

      <h2 id="pricing-mechanics">
        Kahire'de ofis fiyatlaması gerçekte nasıl işler
      </h2>

      <p>
        Kahire'de ilk kez ofis kiralayanların çoğunu şaşırtan birkaç nokta
        var.
      </p>

      <ul>
        <li>
          <strong>Kira genellikle yıllık değil, m² başına aylık olarak
          verilir.</strong>{" "}
          Yıllık tutar, verilen fiyatın 12 katıdır. m² başına aylık 800
          EGP'den 200 m²'lik bir birim{" "}
          <HighlightNumber>yılda 1,92 milyon EGP</HighlightNumber> tutar.
        </li>
        <li>
          <strong>Prestijli binalarda USD bazlı sözleşmeler yaygındır.</strong>{" "}
          Yeni Kahire'de ve Şeyh Zayed'in prestijli bölgelerinde mülk sahipleri,
          Mısır lirasındaki değer kaybına karşı korunmak için fiyatı çoğu zaman
          USD olarak verir, ardından her ay ödeme günündeki kurla EGP'ye
          çevirir. Bu, kur riskini kiracıya yükler; sabit bir kur veya kur
          tavanı için pazarlık edin.
        </li>
        <li>
          <strong>Yıllık artış maddeleri neredeyse her sözleşmede vardır.</strong>{" "}
          Kahire'deki ofis kira sözleşmelerinin çoğu, sözleşmeye yazılmış{" "}
          <HighlightNumber>%5–12</HighlightNumber> yıllık artış içerir. %12
          artışlı "ucuz" bir kira hızla katlanır; imzadan önce 3 ve 5 yıllık
          gerçek toplamı kontrol edin.
        </li>
        <li>
          <strong>Hizmet bedelleri ayrı fiyatlandırılır.</strong> Bakım,
          güvenlik, asansörler ve ortak alan temizliği için kiranın üzerine{" "}
          <HighlightNumber>m² başına 40–120 EGP</HighlightNumber> bekleyin.
          Prestijli binalar aralığın üst ucunu ister. Neyin dahil olduğunu her
          zaman teyit edin.
        </li>
      </ul>

      <PullQuote attribution="PLACES danışmanlık ekibi, 2026">
        Kahire'de en iyi anlaşmayı yapan kiracılar, ilan edilen kiraya değil 3
        yıllık toplam maliyete bakanlardır. Yıllık artış maddeleri ve tavansız
        hizmet bedelleri, diğer tüm kalemlerden daha fazla tatsız sürprize yol
        açar.
      </PullQuote>

      <h2 id="what-drives-price-differences">
        Fiyat farklarını gerçekte ne belirler
      </h2>

      <p>
        Bölge ortalamalarının ötesinde, aynı bölge içinde nihai kiranızı dört
        etken belirler.
      </p>

      <ol>
        <li>
          <strong>Binanın yaşı.</strong> Aynı adreste 2022'de inşa edilmiş bir
          bina, diğer her şey eşitken 2005 yapımı bir binadan{" "}
          <HighlightNumber>%20–35 daha yüksek</HighlightNumber> kiralanır.
        </li>
        <li>
          <strong>Kat alanı.</strong> Büyük katlar (500 m² ve üzeri), küçük
          birimlere (yaklaşık 80 m²) göre m² başına indirimli kiralanır, çünkü
          bu alanları doldurabilecek kiracı sayısı daha azdır.
        </li>
        <li>
          <strong>Teslim durumu.</strong> Tam bitmiş ve mobilyalı birimler,
          kaba inşaat birimlerin{" "}
          <HighlightNumber>%40–70</HighlightNumber> üzerinde kiralanır. Ancak
          mevcut tadilatın karşılamadığı özel gereksinimleriniz varsa bu farkın
          bir anlamı kalmaz.
        </li>
        <li>
          <strong>Özel otopark.</strong> Ortak veya sokak otoparkı yerine özel
          otopark sunan binalar{" "}
          <HighlightNumber>%10–15 daha yüksek</HighlightNumber> kiralanır. Yeni
          Kahire ve Şeyh Zayed'de bu beklenen bir standarttır; şehir
          merkezinde ise neredeyse hiç bulunmaz.
        </li>
      </ol>

      <h2 id="faq">Sıkça sorulan sorular</h2>

      {RENTAL_PRICES_FAQ_TR.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="what-to-do-next">Sonraki adımlar</h2>

      <p>Aktif olarak ofis arıyorsanız, üç pratik adım.</p>

      <ol>
        <li>
          <strong>
            <Link href={tr("/listings")}>
              PLACES'teki mevcut ofislere göz atın
            </Link>
          </strong>{" "}
          ve bölgenize ve bütçenize göre filtreleyin. Talep edilen kira her
          kartta görünür.
        </li>
        <li>
          <strong>
            Tamamlayıcı rehberimizi okuyun,{" "}
            <Link href={tr("/guides/how-to-rent-office-cairo")}>
              Kahire'de ofis gerçekte nasıl kiralanır
            </Link>
          </strong>
          . Süreç, pazarlık kalemleri ve kaçınılması gereken hatalar.
        </li>
        <li>
          <strong>
            <Link href={tr("/contact")}>Bir PLACES danışmanıyla görüşün</Link>
          </strong>
          . Bize alanı, bütçeyi ve tercih ettiğiniz bölgeleri söyleyin;
          ihtiyacınıza uyan gerçek binalardan oluşan kısa bir liste gönderelim.{" "}
          <Link href={tr("/services/tenant-representation")}>
            Kiracı temsilciliği
          </Link>{" "}
          için hiçbir ücret ödemezsiniz.
        </li>
      </ol>
    </GuideLayout>
  );
}
