// Turkish (/tr) text for the pilot pages (14 Dec 2026). Draft for native
// review: translated from the English pages (source of truth for facts), with
// the Arabic files as the model of how each item was adapted.
// Audience: a Turkish company manager setting up or moving an office in Cairo.
// Formal business Turkish, "siz" form. PLACES always in Latin letters, with
// suffixes after an apostrophe (PLACES'in, PLACES'e, PLACES'te). Western
// digits; numbers arrive formatted ("1.300", "1,2 milyon"); "EGP" after
// figures; "m²" for sizes; percentages as "%7".
// Keyword per page (seo-plans/11-*): home "Mısır ofis danışmanı"; /rent
// "Kahire kiralık ofis"; /rent/new-cairo "Yeni Kahire kiralık ofis"; tenant
// rep "Kiracı temsilciliği Mısır"; broker guide "Mısır'da emlak danışmanı
// seçimi"; contact "PLACES iletişim".
// No "@/" imports: the server render and build scripts import this file.

import type { DealSlug } from "../landing-pages";
import type { FaqItem, IntlText, PlaceSlug } from "./types";

const PLACES_TR: Record<PlaceSlug, string> = {
  "new-cairo": "Yeni Kahire",
  "sheikh-zayed": "Şeyh Zayed",
  maadi: "Maadi",
  "downtown-cairo": "Kahire şehir merkezi",
  "6th-october": "6 Ekim",
  sheraton: "Şeraton",
  "90th-street": "90. Cadde",
  cairo: "Kahire",
  "new-capital": "Yeni İdari Başkent",
};

// ── Small grammar helpers ────────────────────────────────────────────────────

/** Locatives that the vowel-harmony rule below would get wrong. */
const LOCATIVE_SPECIAL: Record<string, string> = {
  "Kahire şehir merkezi": "Kahire şehir merkezinde",
};

/**
 * "Kahire" → "Kahire'de", "Şeraton" → "Şeraton'da", "6 Ekim" → "6 Ekim'de",
 * "Yeni İdari Başkent" → "Yeni İdari Başkent'te". Proper nouns take the
 * suffix after an apostrophe; unknown (English) names follow the same rule.
 */
export function trDe(place: string): string {
  const p = place.trim();
  if (!p) return "";
  if (LOCATIVE_SPECIAL[p]) return LOCATIVE_SPECIAL[p];
  const lower = p.toLocaleLowerCase("tr-TR");
  const vowels = lower.match(/[aeıioöuü]/g);
  const last = vowels ? vowels[vowels.length - 1] : "e";
  const back = "aıou".includes(last);
  const end = lower.replace(/[^a-zçğıöşü0-9]+$/, "").slice(-1);
  const hard = "fstkçşhp".includes(end);
  return `${p}'${hard ? "t" : "d"}${back ? "a" : "e"}`;
}

/** "A", "A ve B", "A, B ve C" */
const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} ve ${items[items.length - 1]}`;

const cap = (s: string) => (s ? s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1) : s);

/** Same rounding as the English pages (roundNice in landing-pages.ts). */
const nice = (n: number) => {
  const step = n >= 1_000_000 ? 100_000 : n >= 100_000 ? 10_000 : n >= 10_000 ? 1_000 : n >= 1_000 ? 50 : 10;
  return Math.round(n / step) * step;
};

/** Cut a meta description at the last full word within the limit. */
const clip = (s: string, max = 160) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;]$/, "");
};

/** First option that fits a search snippet (≤ 160 characters), else the last one cut to fit. */
const pick = (options: string[]) => options.find((o) => o.length <= 160) ?? clip(options[options.length - 1]);

const isRent = (deal: DealSlug) => deal === "rent";

/** "kiralık ofis" / "satılık ofis" / "kira getirili satılık ofis" */
const offerWord = (deal: DealSlug) =>
  deal === "rent" ? "kiralık ofis" : deal === "buy" ? "satılık ofis" : "kira getirili satılık ofis";

/** H1 / heading: "Kahire'de Kiralık Ofisler". */
function heading(deal: DealSlug, place: string): string {
  if (deal === "rent") return `${trDe(place)} Kiralık Ofisler`;
  if (deal === "buy") return `${trDe(place)} Satılık Ofisler`;
  return `${trDe(place)} Kira Getirili Satılık Ofisler`;
}

/** English size bands (landingStats) → Turkish. */
const SIZE_BAND_TR: Record<string, string> = {
  "under 100 m²": "100 m² altı",
  "100–300 m²": "100–300 m²",
  "300–1,000 m²": "300–1.000 m²",
  "1,000 m² and above": "1.000 m² ve üzeri",
};

const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"] as const;

// ── The text ─────────────────────────────────────────────────────────────────

export const TR: IntlText = {
  lang: "tr",
  places: PLACES_TR,

  ui: {
    adminOffices: "İdari Ofisler",
    locations: "Bölgeler",
    services: "Hizmetler",
    about: "Hakkımızda",
    resources: "Kaynaklar",
    contact: "İletişim",
    browseListings: "İlanlara Göz Atın",
    whatsappDirect: "Bize doğrudan WhatsApp'tan yazın",
    openMenu: "Menüyü aç",
    closeMenu: "Menüyü kapat",
    lookingFor: "Ne arıyorsunuz?",
    viewAllAdmin: "Tüm idari ofisleri görün",
    switchTo: "English",
    switchToLabel: "Read this page in English",
    ourCustomers: "Müşterilerimiz",
    resourcesItems: {
      blog: "Blog (İngilizce)",
      guides: "Rehberler",
      tools: "Ücretsiz araçlar (İngilizce)",
      stories: "Müşteri Hikâyeleri",
      faqs: "Sıkça Sorulan Sorular",
      glossary: "Terimler Sözlüğü",
    },
    servicesItems: {
      tenantRep: "Kiracı Temsilciliği",
      primary: "Geliştiriciden Alım",
      resale: "İkinci El Satış",
      investment: "Yatırım Danışmanlığı",
      income: "Kira Getirili Gayrimenkul",
    },
    adminItems: {
      rent: { title: "Kiralık", tagline: "Kiralık idari ofisler" },
      sale: { title: "Satılık", tagline: "Satılık idari ofisler" },
      income: { title: "Kira Getirili", tagline: "Getiri sağlayan kiracılı birimler" },
      primary: { title: "Geliştiriciden", tagline: "Doğrudan geliştiriciden, projeden satış" },
    },
    footer: {
      tagline:
        "Mısır'ın ofis alanında uzman emlak danışmanlık şirketi. Mısır genelinde idari ofisleri güvenle satın alın, kiralayın veya satışa çıkarın.",
      browse: "Göz atın",
      allListings: "Tüm ilanlar",
      adminOffices: "İdari ofisler",
      explore: "Keşfedin",
      developers: "Tüm geliştiriciler",
      projects: "Tüm projeler",
      locations: "Tüm bölgeler",
      popular: "Popüler aramalar",
      rentNewCairo: "Yeni Kahire'de kiralık ofisler",
      buyNewCairo: "Yeni Kahire'de satılık ofisler",
      incomeNewCairo: "Yeni Kahire'de kira getirili ofisler",
      rentZayed: "Şeyh Zayed'de kiralık ofisler",
      services: "Hizmetler",
      marketReport: "Ücretsiz Piyasa Raporu",
      company: "Şirket",
      about: "Hakkımızda",
      profile: "Şirket Profili",
      contact: "İletişim",
      resources: "Kaynaklar",
      blog: "Blog (İngilizce)",
      otherBlog: "Arapça blog",
      guides: "Rehberler",
      stories: "Müşteri Hikâyeleri",
      faqs: "Sıkça Sorulan Sorular",
      glossary: "Terimler Sözlüğü",
      rights: "Tüm hakları saklıdır.",
      privacy: "Gizlilik Politikası (İngilizce)",
      terms: "Kullanım Koşulları (İngilizce)",
      on: (name: string) => `PLACES ${name} hesabı`,
    },
    bar: { browse: "Göz at", call: "Ara", whatsapp: "WhatsApp", viewing: "Randevu" },
  },

  leadForm: {
    errNameEmail: "Ad ve e-posta zorunludur.",
    errPhone: "Telefon numarası zorunludur.",
    errLocation: "İlgilendiğiniz en az bir bölge seçin.",
    name: "Ad soyad",
    email: "E-posta",
    phone: "Telefon",
    locations: "İlgilendiğiniz bölgeler",
    optional: "(isteğe bağlı)",
    sending: "Gönderiliyor…",
    message: "Özellikle aradığınız bir şey var mı?",
    messagePlaceholder: "ör. ilgilendiğiniz bir proje, alan, bütçe, zamanlama…",
  },

  requirements: {
    intents: { rent: "Ofis kiralamak", buy: "Ofis satın almak", invest: "Kira geliri için yatırım", other: "Henüz karar vermedim" },
    sizes: ["100 m² altı", "100–300 m²", "300–500 m²", "500+ m²"],
    errName: "Lütfen adınızı yazın.",
    errPhone: "Lütfen size ulaşabileceğimiz bir telefon numarası yazın.",
    errEmail: "Lütfen geçerli bir e-posta adresi yazın.",
    errGeneric: "Bir sorun oluştu. Lütfen tekrar deneyin veya bize WhatsApp'tan yazın.",
    thanks: (first: string) => `Teşekkürler ${first}, talebiniz bize ulaştı.`,
    thanksBody: "Bir PLACES danışmanı size uygun seçeneklerle kısa süre içinde ulaşacak. Daha hızlı dönüş için bize WhatsApp'tan yazabilirsiniz.",
    whatsapp: "WhatsApp'tan yazın",
    close: "Kapat",
    title: "İhtiyacınızı bize anlatın",
    sub: "Bir dakikadan kısa sürer. Bir danışman size uygun ofislerle dönüş yapar.",
    lookingTo: "Amacım",
    areas: "Bölgeler",
    pickAny: "(birden fazla seçebilirsiniz)",
    size: "Alan",
    roughly: "(yaklaşık)",
    name: "Ad",
    company: "Şirket",
    phone: "Telefon",
    email: "E-posta",
    else: "Eklemek istediğiniz bir şey var mı?",
    optional: "(isteğe bağlı)",
    notesPh: "Ekip büyüklüğü, bütçe, taşınma tarihi…",
    sending: "Gönderiliyor…",
    send: "Gereksinimlerimi gönder",
    fine: "Ücretsizdir, hiçbir taahhüt gerektirmez. Bilgilerinizi yalnızca size yanıt vermek için kullanırız.",
  },

  cookie: {
    title: "Gizliliğinize önem veriyoruz",
    bodyDesktop: "Site trafiğini analiz etmek ve deneyiminizi iyileştirmek için çerezler kullanıyoruz. Ayrıntılar için bkz.",
    bodyMobile: "Deneyiminizi iyileştirmek için çerezler kullanıyoruz.",
    privacyLink: "Gizlilik Politikası (İngilizce)",
    privacyHref: "/privacy-policy",
    accept: "Tümünü kabul et",
    reject: "Reddet",
    dismiss: "Kapat ve zorunlu olmayan çerezleri reddet",
  },

  notFound: {
    title: "Sayfa bulunamadı | PLACES",
    eyebrow: "Sayfa bulunamadı",
    h1: "Bu sayfayı bulamadık",
    lead: "Sayfa taşınmış veya bağlantı hatalı yazılmış olabilir. Ofis arayın veya bölgelere göre göz atın.",
    searchLabel: "Ofis arayın",
    placeholder: "Bölge, proje veya geliştirici",
    search: "Ara",
    byLocation: "Bölgelere göre ofisler",
    officesIn: (slug: string, name: string) => `${trDe((PLACES_TR as Record<string, string>)[slug] ?? name)} ofisler`,
    browse: "Tüm ilanlara göz atın",
  },

  listing: {
    rent: "Kiralık",
    sale: "Satılık",
    income: "Kira getirili",
    rentedTbd: "Kirada · Tarih daha sonra belirlenecek",
    rentedUntil: (date: string) => `Kirada · ${date} tarihinden itibaren boş`,
    dateLocale: "tr-TR",
    sizeLabel: "Alan",
    finishLabel: "Teslim durumu",
    priceLabel: "Fiyat",
    priceOnRequest: "Fiyat talep üzerine",
    perMonth: "/ay",
    egp: "EGP",
    usd: "USD",
    details: "Detayları görün (İngilizce)",
    detailsLocal: "Detayları görün",
    sqm: "m²",
    title: ({ tx, commercial, place, size }) => {
      const kind = commercial ? "ticari birim" : "ofis";
      const what = tx === "rent" ? `kiralık ${kind}` : tx === "sale" ? `satılık ${kind}` : `kira getirili satılık ${kind}`;
      const where = place ? `${trDe(place)} ` : "";
      return cap(`${where}${what}${size ? `, ${size}` : ""}`);
    },
    furnishing: {
      "core-shell": "Kaba inşaat",
      finished: "Bitmiş",
      "semi-finished": "Yarı bitmiş",
      "fully-finished": "Tam bitmiş",
      furnished: "Mobilyalı",
      serviced: "Hizmetli",
    },
    subtype: {
      "business-park": "İş parkı",
      "business-building": "Ofis binası",
      "mixed-use": "Karma kullanımlı proje",
      "mega-mall": "Alışveriş merkezi",
      "strip-mall": "Açık alışveriş merkezi",
      "drive-through": "Arabaya servis birimi",
    },
    prev: "Önceki",
    next: "Sonraki",
  },

  detail: {
    home: "Ana sayfa",
    listings: "İlanlar",
    loading: "Yükleniyor",
    bookViewing: "Görüntüleme randevusu alın",
    viewingNudgeTitle: "Bu ofisi beğendiniz mi?",
    viewingNudgeText: "Ücretsiz bir görüntüleme randevusu alın. Danışmanımız ziyareti planlar ve yakındaki benzer ofisleri size gönderir.",
    perMonth: " / ay",
    total: "Toplam",
    outdoorLine: ({ indoor, extra, extraSize, rate, amount, cur }) =>
      `İç alan ${indoor} m² · + ${extra} ${extraSize} m², m² başına ${rate} ${cur} = ${amount} ${cur}`,
    approx: ({ egp, total, rate, date }) => `≈ ${egp}${total ? " toplam" : ""}, kur ${rate} EGP/USD${date ? ` (${date})` : ""}`,
    prevImage: "Önceki fotoğraf",
    nextImage: "Sonraki fotoğraf",
    image: (i: number) => `Fotoğraf ${i}`,
    showImage: (i: number) => `${i}. fotoğrafı göster`,
    aboutUnit: "Bu mülk hakkında",
    descriptionInEnglish: "Bu açıklama şimdilik yalnızca İngilizce olarak mevcuttur.",
    unitDetails: "Mülk detayları",
    labels: {
      project: "Proje",
      location: "Bölge",
      area: "Semt",
      building: "Bina",
      street: "Cadde",
      propertyType: "Mülk tipi",
      subtype: "Proje tipi",
      developer: "Geliştirici",
      builtUp: "Kapalı alan",
      pricePerM2: "m² fiyatı",
      maintenanceFees: "Aidat",
      maintenance: "Bakım",
      floor: "Kat",
      parking: "Otopark yeri",
      delivery: "Teslim tarihi",
      handover: "Teslim durumu",
    },
    extraAreaLabel: (type: string) => ({ roof: "Çatı alanı", terrace: "Teras alanı", garden: "Bahçe alanı" })[type] ?? "Açık alan",
    extraAreaWord: (type: string) => ({ roof: "çatı", terrace: "teras", garden: "bahçe" })[type] ?? "açık alan",
    atRate: (rate: string, cur: string) => `, m² başına ${rate} ${cur}`,
    propertyType: (v: string) => ({ admin: "Ofis", commercial: "Ticari" })[v] ?? v,
    maintenanceStatus: (v: string) => ({ included: "Dahil", "not-included": "Dahil değil" })[v] ?? v,
    maintenanceOn: (extra: string, area: string) => ` (iç alan + ${extra}, toplam ${area} m² üzerinden)`,
    interested: "Bu mülkle ilgileniyor musunuz?",
    talkAdvisor: "Bir PLACES danışmanıyla görüşün",
    talkAdvisorLead: "Daha fazla bilgi alın, görüntüleme randevusu planlayın veya müsaitliği sorun.",
    callUs: "Bizi arayın",
    whatsapp: "WhatsApp",
    notRightUnit: "Aradığınız mülk bu değil mi?",
    sendRequirements: "İhtiyaçlarınızı gönderin",
    bookCall: "Ya da 30 dakikalık bir görüşme planlayın",
    backToListings: "Tüm ilanlara dön",
    notRightFit: "Aradığınızı bulamadınız mı?",
    similarUnits: "Benzer mülkler",
    seeAll: (heading: string) => `${heading} — tümünü görün`,
    viewAllListings: "Tüm ilanları görün",
    viewUnit: "Mülkü görün",
    whatsappMessage: (title: string) => `Merhaba, PLACES sitesindeki "${title}" ilanıyla ilgileniyorum.`,
  },

  deal: {
    newDeal: "Yeni işlem",
    sqm: "m²",
    leased: "kiralandı",
    justClosed: "Yeni tamamlandı",
    spaceType: "Alan türü",
    term: "Sözleşme",
    location: "Konum",
    carousel: "Son tamamlanan işlemler",
    prev: "Önceki işlem",
    next: "Sonraki işlem",
    goTo: (n: number) => `${n}. işleme git`,
    aria: (sqm: string, client: string, location: string) =>
      `Son tamamlanan işlem. ${location} konumunda ${sqm} m², ${client} şirketine kiralandı`,
    logoAlt: (client: string) => `${client} logosu`,
    values: {
      "administrative hq": "İdari merkez",
      "admin hq": "İdari merkez",
      headquarters: "Genel merkez",
      office: "İdari ofis",
      "administrative office": "İdari ofis",
      lease: "Kiralama",
      "long-term lease": "Uzun vadeli kiralama",
      "short-term lease": "Kısa vadeli kiralama",
      sale: "Satış",
      purchase: "Satın alma",
    },
  },

  home: {
    title: "Mısır Ofis Danışmanı | Kahire'de İdari Ofisler | PLACES",
    description:
      "PLACES, Mısır'da uzman ofis danışmanı. Yeni Kahire, Şeyh Zayed, 6 Ekim, Kahire şehir merkezi ve Maadi'de idari ofis kiralayın, satın alın veya satışa çıkarın.",
    h1: { before: "Mısır'da ", accent: "ofisinizi", after: " bulun" },
    subShort: "Kahire'de ofisler, güvenebileceğiniz danışmanlık.",
    subLong: "Mısır'ın önde gelen iş bölgelerindeki ofislere, yanınızda uzman bir ofis emlak danışmanıyla göz atın.",
    ctaFind: "Ofis bulun",
    ctaTalk: "Bizimle görüşün",
    heroEyebrow: "Mısır ofis danışmanı, Kahire",
    heroTalkLink: "veya bir danışmanla görüşün",
    heroAlt: "Modern bir ofis binası",
    stats: { developers: "geliştirici", listings: "ilan", locations: "ofis bölgesi", businesses: "destek verilen şirket" },
    recentlyClosed: "Son tamamlanan işlemler",
    newUnits: "Yeni mevcut birimler",
    viewAll: "Tüm mevcut ofisleri görün",
    servicesShort: "Gayrimenkul hizmetleri",
    servicesLong: "Kapsamlı gayrimenkul hizmetleri",
    buy: {
      title: "Ofis satın alın",
      cta: "Satılık ofislere göz atın",
      alt: "Satılık idari ofis",
      eyebrow: "Satın alma",
      desc: "Doğrudan geliştiriciden birimler, ikinci el ofisler ve kira getiren kiracılı ofisler.",
    },
    rent: {
      title: "Ofis kiralayın",
      cta: "Kiralık ofislere göz atın",
      alt: "Kiralık idari ofis",
      eyebrow: "Kiralama",
      desc: "Kiralanabilecek tüm ofisler, yanınızda ücretsiz bir danışmanla.",
    },
    howTitle: "Şirketiniz için doğru alan mevcut.",
    howSub: "Onu hızla bulmanız için buradayız.",
    steps: [
      { title: "Anlarız", desc: "İş modelinizi, bütçenizi ve bir alandan gerçekte neye ihtiyaç duyduğunuzu anlayarak başlarız." },
      { title: "Analiz ederiz", desc: "Piyasayı tarar, rakip arzı haritalar ve ofis gereksinimlerinize uyan seçenekleri belirleriz." },
      { title: "Tavsiye ederiz", desc: "Riskler, artılar ve eksiler, hatta sizin yerinizde olsak ne yapacağımız dahil, seçeneklerinizi tarafsız biçimde sunarız." },
      { title: "Uygularız", desc: "Teklif aşamasından teslime kadar işlemi yönetiriz; hiçbir ayrıntı gözden kaçmaz." },
    ],
    howCta: "Neye ihtiyacınız olduğunu söyleyin, gerisini biz halledelim",
    locTitle: "Başlıca bölgeler",
    locSub: "Mısır'ın en çok tercih edilen iş bölgelerindeki ofisleri keşfedin.",
    locAll: "Tüm bölgeleri görün",
    explore: "Keşfedin",
    newCairoBlurb: "Seçkin idari merkezleriyle iş dünyasının yeni kalbi.",
    faqTitle: "Sıkça sorulan sorular",
    faqLead: "Şirketlerin bize en sık sorduklarına kısa cevaplar.",
    faqs: [
      {
        question: "PLACES hangi tür gayrimenkulleri listeliyor?",
        answer:
          "PLACES, Kahire'nin önde gelen iş bölgelerinde idari ofis gayrimenkulü konusunda uzmandır. İlanlar iş parklarını, ofis binalarını ve karma kullanımlı projeleri kapsar; her birim, niteliğine göre satılık veya kiralıktır.",
      },
      {
        question: "Bir Mısır ofis danışmanı olarak PLACES hangi bölgeleri kapsıyor?",
        answer:
          "PLACES, Kahire ve Büyük Kahire'deki altı temel iş bölgesini kapsar: Yeni Kahire, Şeyh Zayed, 6 Ekim, Kahire şehir merkezi, Şeraton ve Maadi. Bu bölgeler, Mısır'ın en hareketli idari gayrimenkul piyasalarıdır.",
      },
      {
        question: "PLACES hem satın almada hem kiralamada yardımcı oluyor mu?",
        answer:
          "Evet. PLACES kiralama, geliştiriciden alım, ikinci el satış ve yatırım amaçlı alım işlemlerinde destek verir. İster ofis kiralamak isteyen bir şirket, ister kira geliri için ofis satın alan bir yatırımcı olun, PLACES her iki durumda da danışmanlık ve piyasaya erişim sağlar.",
      },
      {
        question: "PLACES'i sıradan bir emlak danışmanından ayıran nedir?",
        answer:
          "PLACES yalnızca mevcut birimleri listelemekle kalmaz. Herhangi bir alana bağlanmadan önce piyasa araştırması yapar, kısa listedeki birimleri gereksinimlerinize göre değerlendirir; geliştiricinin güvenilirliğini, sözleşme koşullarını ve hizmet bedeli geçmişini inceleriz. Amaç, yalnızca boş olan bir alanı değil, doğru alanı seçmenizdir.",
      },
    ],
    finalTitle: "Size özel danışmanlık mı gerekiyor?",
    finalText: "Ekibimiz gereksinimlerinizi dinlemeye ve işinize uygun tavsiyeler sunmaya hazır.",
    finalCta: "Bir danışmanla görüşün",
    finalPoints: ["Kiracılar için ücretsiz", "Aynı gün yanıt", "Kahire'nin her yerinde"],
    finalTeam: "PLACES danışmanları",
    finalWhatsApp: "WhatsApp",
    developers: "Çalıştığımız geliştiriciler",
    learnMore: "Daha fazla bilgi",
  },

  services: [
    {
      href: "/services/tenant-representation",
      title: "Kiracı Temsilciliği",
      desc: "Mülk sahibini değil, şirketinizi temsil ederiz. Kahire genelinde ofisinizi bulur, karşılaştırır, pazarlık eder ve kira sözleşmesini inceleriz. Kiracılar için ücretsizdir.",
      promise: "Kiracılar için ücretsiz",
      tags: ["İlk ofisler", "Taşınma ve büyüme", "Mısır'a giren şirketler"],
      imageAlt: "Bir ofis kira sözleşmesinin imzadan önce incelenmesi",
    },
    {
      href: "/services/primary-property",
      title: "Geliştiriciden Alım",
      desc: "Doğrudan geliştiriciden satın alın. Mısır'ın en hareketli projelerinde inşaat aşamasındaki ve yeni satışa çıkan birimlere erişim sağlarız.",
      promise: "İnşaat aşamasında ve yeni lansman birimler",
      tags: ["İlk kez alanlar", "Erken erişim isteyen yatırımcılar", "Son kullanıcılar"],
      imageAlt: "Mısır'da yeni bir ofis projesi",
    },
    {
      href: "/services/property-resale",
      title: "İkinci El Satış",
      desc: "Daha önce el değiştirmiş bir birimi alın veya satın. Ciddi alıcıları satmaya istekli satıcılarla buluşturur, her iki tarafa da piyasanın tam resmini sunarız.",
      promise: "Gerçek işlemlere dayalı fiyatlama",
      tags: ["Hemen taşınmak isteyen alıcılar", "Satıcılar", "Değer odaklı yatırımcılar"],
      imageAlt: "İkinci el piyasasındaki ofis binaları",
    },
    {
      href: "/services/investment-consultation",
      title: "Yatırım Danışmanlığı",
      desc: "Paranızı nereye yatıracağınızdan emin değil misiniz? Mısır'daki idari ofis varlıklarında getiri potansiyelini, boş kalma riskini ve değer artışını analiz ederiz.",
      promise: "Karardan önce veri",
      tags: ["İlk kez yatırım yapanlar", "İkinci görüş arayanlar", "Kurumsal alıcılar"],
      imageAlt: "Bir ofis varlığının yatırım rakamlarının incelenmesi",
    },
    {
      href: "/services/income-generating-property",
      title: "Kira Getirili Gayrimenkul",
      desc: "Düzenli kira geliri sağlayan birimler bulun. Mısır'ın en hareketli iş bölgelerinde güçlü kiracı talebi ve sürdürülebilir getirisi olan varlıkları belirleriz.",
      promise: "Gerçek kiracı talebi olan birimler",
      tags: ["Getiri odaklı yatırımcılar", "Portföy oluşturanlar", "Pasif yatırımcılar"],
      imageAlt: "Kira getirili bir ofis konumu olan Allegria Business Park",
    },
  ],

  serviceUi: {
    whatsappUs: "Bize WhatsApp'tan yazın",
    whatsapp: "WhatsApp",
    comparedOn: "Karşılaştırma ölçütü",
    bestForYou: "Sizin için en iyisi",
    questionTitle: "Sorunuz burada yok mu?",
    questionText: "Bir danışmanla görüşün. Hiçbir taahhüt olmadan yanıtlayalım.",
    ofN: (i: number, n: number, title: string) => `${i} / ${n}, ${title}`,
    show: (title: string) => `Görüntüle, ${title}`,
    prev: "Önceki",
    next: "Sonraki",
    bestFor: (name: string) => `${name} kimler için uygun`,
    learnMore: "Daha fazla bilgi",
  },

  servicesIndex: {
    h1: "Mısır'da Ofis Gayrimenkul Hizmetleri",
    intro:
      "PLACES, Mısır'da idari ofis gayrimenkulünün tüm döngüsünü kapsayan beş uzman hizmet sunar: kiralama ve satın almadan yeniden satışa ve yatırım danışmanlığına kadar. Her hizmet farklı bir karar için tasarlanmıştır: ofis kiralamak, satın almak, satmak ya da kira geliri için yatırım yapmak.",
    heroAlt: "Mısır'da ofis alanı",
    promise: { title: "Kiracılar için ücretsiz", text: "Şirketinizi bir ofis kiralamasında temsil ettiğimizde ücretimizi, sözleşme imzalandıktan sonra mülk sahibi öder." },
    points: ["Kiralama, satın alma ve yeniden satış", "Yatırım ve kira geliri danışmanlığı", "Ücretsiz kiracı temsili"],
    talk: "Bir danışmanla görüşün",
    ourServices: "Hizmetlerimiz",
    ourServicesLead: "Beş hizmet alanı, tek ekip. Yapmak istediğinize uyan hizmetle başlayın. Kiracı temsili sayfası Türkçedir, diğer hizmet sayfaları şimdilik İngilizcedir.",
    whichTitle: "Hangi hizmete ihtiyacım var?",
    whichLead: "Durumunuza uygun başlangıç noktasını bulun. Emin değilseniz bir danışmanımız sizi yönlendirir.",
    guidance: {
      "tenant-representation": {
        situation: "Şirketiniz için ofis kiralıyorsunuz",
        answer: "Kahire genelinde ofisinizi bulur, karşılaştırır, pazarlığını yapar ve imzalamadan önce kira sözleşmesini inceleriz. Ücretimizi mülk sahibi öder.",
      },
      "primary-property": {
        situation: "Geliştiriciden yeni bir birim satın almak istiyorsunuz",
        answer: "Projeden ve yeni lansmanlı birimler; taahhütte bulunmadan önce birim, geliştirici ve ödeme planı değerlendirilir.",
      },
      "property-resale": {
        situation: "Hemen hazır bir birim istiyorsunuz ya da biriminizi satıyorsunuz",
        answer: "Benzer işlemlere dayalı dürüst fiyatlandırma, ciddi alıcılar ve teslime kadar takip edilen mülkiyet devri.",
      },
      "investment-consultation": {
        situation: "Nereye yatırım yapacağınızdan emin değilsiniz",
        answer: "Hedeflerinize, risk iştahınıza ve hedef getirinize göre getiri potansiyeli, boşluk oranları ve değer artışının tarafsız analizi.",
      },
      "income-generating-property": {
        situation: "Kira getiren bir birim istiyorsunuz",
        answer: "Birimler kiracı talebi, gerçekçi net getiri, bina yönetimi ve gelirinizi koruyan kira şartlarına göre değerlendirilir.",
      },
    },
    guideBefore: "Kiralamak mı satın almak mı, hâlâ karar veremediniz mi? ",
    guideLink: "Kahire'de ofis satın alma ile kiralama rehberimizi okuyun (İngilizce)",
    ctaTitle: "Hangi hizmetin uygun olduğundan emin değil misiniz?",
    ctaText: "Ne yapmak istediğinizi anlatın, size doğru başlangıç noktasını önerelim.",
    listName: "PLACES Hizmetleri",
  },

  browse: {
    listings: {
      metaTitle: (page: number) => (page > 1 ? `Mısır'da Kiralık ve Satılık Ofisler, Sayfa ${page} | PLACES` : "Mısır'da Kiralık ve Satılık Ofisler | PLACES"),
      metaDescription:
        "Yeni Kahire, Şeyh Zayed, 6 Ekim, Maadi, Kahire şehir merkezi ve Şeraton'daki kiralık ve satılık idari ofislere göz atın; alan ve fiyatları PLACES ekibiyle karşılaştırın.",
      h1: "Mısır'da Kiralık ve Satılık Ofisler",
      breadcrumbHome: "Ana sayfa",
      breadcrumbListings: "Tüm ilanlar",
      itemListName: "PLACES ofis ilanları",
      loadingHeading: "Kahire'de ofisler",
      dealRent: "Kiralık ofisler",
      dealSale: "Satılık ofisler",
      dealIncome: "Kira getirili mülkler",
      dealAny: "Kiralık ve satılık ofisler",
      inWord: "Bölge:",
      cairo: "Kahire",
      matching: (q: string) => `“${q}” için sonuçlar`,
      clearAll: "Tümünü temizle",
      gridView: "Izgara görünümü",
      listView: "Liste görünümü",
      showMap: "Haritayı göster",
      mapShort: "Harita",
      hideMap: "Haritayı gizle",
      sortAria: "İlanları sırala",
      sortLabel: "Sırala:",
      sort: {
        newest: "En yeni",
        "price-low": "Fiyat, düşükten yükseğe",
        "price-high": "Fiyat, yüksekten düşüğe",
        "area-large": "Alan, büyükten küçüğe",
        "area-small": "Alan, küçükten büyüğe",
      },
      loadFailed: "İlanlar yüklenemedi",
      tryLater: "Lütfen daha sonra tekrar deneyin.",
      emptyTitle: "Filtrelerinize uyan ilan yok",
      emptyText: "Daha fazla sonuç görmek için bazı filtreleri kaldırın ya da tüm ilanlara göz atın.",
      clearAllFilters: "Tüm filtreleri temizle",
      browseAll: "Tüm ilanlara göz atın",
      pagesAria: "İlan sayfaları",
      previous: "Önceki",
      next: "Sonraki",
      page: (n: number) => `Sayfa ${n}`,
      byArea: "Bölgeye göre ofisler",
      officesIn: (place: string) => `${place} ofisleri`,
    },
    filters: {
      searchPlaceholder: "Proje veya bölge adıyla arayın",
      searchAria: "İlanlarda arayın",
      clearSearch: "Aramayı temizle",
      deal: "İşlem türü",
      location: "Bölge",
      size: "Alan",
      budget: "Bütçe",
      any: "Tümü",
      allLocations: "Tüm bölgeler",
      deals: { Rent: "Kiralık", Sale: "Satılık", "Income Property": "Kira getirili" },
      upTo: (v: string) => `En fazla ${v}`,
      orMore: (v: string) => `En az ${v}`,
      sqm: "m²",
      areaHeading: "Alan (m²)",
      min: "En az",
      max: "En fazla",
      minAreaAria: "Metrekare cinsinden en küçük alan",
      maxAreaAria: "Metrekare cinsinden en büyük alan",
      budgetLockedAria: "Bütçe, önce işlem türünü seçin",
      pickDealFirst: "Önce işlem türünü seçin",
      moreFilters: "Daha fazla filtre",
      reset: "Sıfırla",
      transaction: "İşlem türü",
      subtype: "Proje türü",
      handover: "Teslim durumu",
      budgetHint: "Bütçe belirlemek için yukarıda Satılık, Kiralık veya Kira getirili seçeneğini seçin.",
      budgetCurrencyAria: "Bütçe para birimi",
      currency: { EGP: "EGP", USD: "USD" },
      currencyName: { EGP: "(Mısır lirası)", USD: "(ABD doları)" },
      budgetLabel: { rent: "Aylık kira", sale: "Toplam fiyat" },
      example: (v: string) => `ör. ${v}`,
      minBudgetAria: (label: string, cur: string) => `En düşük ${label.toLocaleLowerCase("tr")} ${cur}`,
      maxBudgetAria: (label: string, cur: string) => `En yüksek ${label.toLocaleLowerCase("tr")} ${cur}`,
    },
    map: {
      priceOnRequest: "Fiyat talep üzerine",
      from: (amount: string, currency: string) => `Başlangıç ${amount} ${currency}`,
      noMappedTitle: "Haritada proje yok",
      noMappedText: "Mevcut ilanların hiçbiri konumu kayıtlı bir projeye ait değil.",
      closePreview: "Önizlemeyi kapat",
      projectsHere: (n: number) => `Bu konumda ${n} proje`,
      project: "Proje",
      seeThisUnit: "Bu ilanı görüntüleyin",
      seeUnitsIn: (n: number, project: string) => `${project} içindeki ${n} ilanı görüntüleyin`,
      officesIn: (n: number, project: string) => `${project} içinde ${n} ofis`,
      officesInProjects: (n: number, projects: number) => `${projects} projede ${n} ofis`,
      units: (n: number) => `${n} birim`,
      unitsAvailable: (n: number) => `${n} birim mevcut`,
      unitsAvailablePlain: "Mevcut birimler",
      projectsHerePlain: "Buradaki projeler",
      seeUnitsInPlain: (project: string) => `${project} içindeki ilanları görüntüleyin`,
      projects: (n: number) => `${n} proje`,
    },
  },

  tenantRepCallout: {
    rent: {
      title: "Ofisinizi tek başınıza aramayın",
      text: "PLACES mülk sahibini değil, sizi temsil eder. Size uygun ofislerden kısa liste hazırlar; kira, kirasız dönem ve yıllık artışlar için pazarlık eder, kira sözleşmesini imzadan önce inceleriz. Kiracı temsilciliği hizmetimiz kiracılar için ücretsizdir; ücretimizi mülk sahibi öder.",
      link: "Kiracı temsilciliği nasıl işler",
      lead: "PLACES mülk sahibini değil, sizi temsil eder.",
      points: [
        "Ekibinize uygun ofislerden kısa liste hazırlarız",
        "Kira, kirasız aylar ve yıllık artışlar için pazarlık ederiz",
        "Kira sözleşmesini imzadan önce inceleriz",
      ],
      zero: "0 EGP",
      zeroLine: "kiracılar için. Ücretimizi mülk sahibi öder.",
      send: "Gereksinimlerinizi gönderin",
    },
    listing: {
      title: "Bu ofis için sizin adınıza pazarlık etmemizi ister misiniz?",
      text: "PLACES kiracı temsilciniz olduğunda bu ofisi benzer seçeneklerle karşılaştırır, koşulları pazarlık eder ve kira sözleşmesini inceleriz. Kiracılar için ücretsizdir; ücretimizi mülk sahibi öder.",
      link: "Ücretsiz kiracı temsilciliği",
      lead: "PLACES kiracı temsilciniz olduğunda yanınızda bir danışmanınız olur.",
      points: [
        "Bu ofisi çevredeki benzerleriyle karşılaştırırız",
        "Kira ve sözleşme koşulları için pazarlık ederiz",
        "Kira sözleşmesini imzadan önce inceleriz",
      ],
      zero: "0 EGP",
      zeroLine: "kiracılar için. Ücretimizi mülk sahibi öder.",
      send: "Gereksinimlerinizi gönderin",
    },
    advice: {
      title: "Yanınızda bir danışman olsun",
      text: "Kiracı temsilciliği hizmetimizle masanın sizin tarafında bir PLACES danışmanı olur. Piyasayı tarar, kira koşullarını pazarlık eder ve sözleşmeyi kontrol ederiz. Ücretimizi mülk sahibi ödediği için kiracılar için ücretsizdir.",
      link: "Kiracı temsilciliği hakkında bilgi alın",
      lead: "Kiracı temsilciliği hizmetimizle masanın sizin tarafında bir PLACES danışmanı olur.",
      points: ["Sizin için tüm piyasayı tararız", "Kira koşullarını pazarlık ederiz", "Sözleşmeyi imzadan önce kontrol ederiz"],
      zero: "0 EGP",
      zeroLine: "kiracılar için. Ücretimizi mülk sahibi öder.",
      send: "Gereksinimlerinizi gönderin",
    },
  },

  tenantRep: {
    crumbs: { home: "Ana sayfa", services: "Hizmetler", page: "Kiracı Temsilciliği" },
    h1: "Kahire'deki Şirketler İçin Kiracı Temsilciliği",
    intro:
      "PLACES mülk sahibi için değil, sizin için çalışır. Mısır'da kiracı temsilciliği hizmetimizle Kahire'nin iş bölgelerinde ofisinizi bulur, karşılaştırır ve pazarlık eder, kira sözleşmesini imzadan önce inceleriz.",
    primary: "Gereksinimlerinizi gönderin",
    heroAlt: "Bir ofis kira sözleşmesinin imzadan önce incelenmesi",
    promise: {
      title: "Kiracılar için ücretsiz",
      text: "Ücretimizi kira sözleşmesi imzalandığında mülk sahibi öder. Şirketiniz hiçbir maliyet olmadan kendi danışmanına sahip olur.",
    },
    points: ["Kiracılar için ücretsiz", "İmzalı sözleşmeye 4–8 hafta", "Kahire'nin her yerinde"],
    whatTitle: "Kiracı temsilciliği nedir?",
    whatCard: "PLACES sizin tarafınızda olduğunda",
    whatText: [
      "Kiracı temsilciliği, bir gayrimenkul danışmanının yalnızca ofisi kiralayan şirket için çalışması demektir. Kiracıyı temsil eden danışman (kiracı temsilcisi veya kiracı danışmanı da denir) ihtiyacınızı tanımlar, tüm piyasayı tarar, koşulları pazarlık eder ve sözleşmeyi sizin tarafınızdan inceler.",
      "Mülk sahibinin aracısının işi, mülk sahibi için en iyi anlaşmayı elde etmektir. Sizi temsil eden danışmanın işi ise sizin için en iyi anlaşmayı elde etmektir.",
    ],
    benefits: [
      "Tek bir mülk sahibinin binasını değil, uygun tüm ofisleri görürsünüz",
      "Tahminle değil, piyasa verisiyle pazarlık edersiniz",
      "Madde madde incelenmiş bir kira sözleşmesi imzalarsınız",
      "Bunun için hiçbir şey ödemezsiniz, ücretimizi mülk sahibi öder",
    ],
    whoTitle: "Kimleri temsil ediyoruz",
    who: [
      {
        title: "İlk ofisini arayan şirketler",
        need: "Ekibinize uyan, bütçenize uygun ve büyümeye alan bırakan bir ofise ihtiyacınız var.",
        help: "Yanlış seçeneklerle vakit kaybetmeden bu alanı bulmanıza yardımcı oluruz.",
        imageAlt: "Bir ekip için hazır, masa ve sandalyeli özel bir ofis",
      },
      {
        title: "Taşınan veya büyüyen ekipler",
        need: "Daha fazla alana, daha iyi bir konuma veya her ikisine ihtiyacınız var.",
        help: "Mevcut seçenekleri değerlendirir, durumunuza en uygun koşullar için pazarlık ederiz.",
        imageAlt: "Kahire'deki bir iş bölgesinde ofis binaları",
      },
      {
        title: "Mısır'a giren uluslararası şirketler",
        need: "Doğru bölgeye ve Mısır'da ofis kiralamanın nasıl işlediğine dair net bir tabloya ihtiyacınız var.",
        help: "Kahire'deki ilk ofisinizi veya bölge merkezinizi güvenceye alırız.",
        imageAlt: "Kahire'de ofis kuleleri",
      },
      {
        title: "Ticari alan arayan markalar",
        need: "Doğru projede doğru birime ihtiyacınız var.",
        help: "Taahhütte bulunmadan önce ziyaretçi trafiğini, kira koşullarını ve operasyonel uygunluğu değerlendiririz.",
        imageAlt: "Kahire'deki bir projede ticari birimler",
      },
    ],
    servicesTitle: "Kiracı temsilciliği hizmetlerimiz",
    servicesLead: "İlk talepten taşındığınız güne kadar, kira sözleşmeniz yenilenirken de yanınızda tek bir danışman.",
    services: [
      "İhtiyaç tanımı ve alan planlaması (gerçekte kaç m²'ye ihtiyacınız var)",
      "İnternette ilanı olmayan birimler dahil, tüm piyasada arama",
      "Kira, hizmet bedeli, teslim durumu ve konumun yan yana karşılaştırılması",
      "Sizinle birlikte planlanan ve katıldığımız ziyaretler",
      "Kira, kirasız dönem, yıllık artışlar ve tadilat katkısı için pazarlık",
      "İmzadan önce kira sözleşmesi incelemesi",
      "Teslim ve tadilat sürecinde destek",
      "Sözleşme yenileme, yeniden pazarlık, büyüme ve taşınma",
    ],
    freeTitle: "Kiracılar için neden ücretsiz",
    freeText:
      "PLACES sizi temsil ettiğinde ücretimizi kira sözleşmesi imzalandığında mülk sahibi öder. Sizin tarafınızda pazarlık eden kendi danışmanınıza, şirketinize hiçbir maliyet olmadan sahip olursunuz.",
    freeLink: "Danışmanlar ve aracılar hakkındaki sık sorulan soruları okuyun (İngilizce)",
    feeAria: "Kiracı temsilciliğinin ücretini kim öder",
    fee: [
      { who: "Mülk sahibi", does: "kira sözleşmesi imzalandığında ücretimizi öder" },
      { who: "PLACES", does: "masanın sizin tarafında pazarlık eder" },
      { who: "Şirketiniz", does: "hizmet için hiçbir şey ödemez" },
    ],
    processTitle: "Süreç nasıl işler",
    processLead:
      "Aramaların çoğu ilk talepten imzalı kira sözleşmesine kadar 4 ila 8 hafta sürer. Kaba inşaat (core & shell) teslim edilen bir ofis bunun ardından 8 ila 14 haftalık tadilat gerektirir; bu süreyi kirasız bir dönemle karşılamaya çalışırız.",
    steps: [
      {
        title: "İhtiyaç tanımınız",
        desc: "Bugünkü, 12 ve 36 ay sonraki çalışan sayısı, bütçe, tercih edilen bölgeler, teslim durumu ve taşınma tarihi. Geri kalan her şey buna dayanır.",
      },
      {
        title: "Tüm piyasada arama",
        desc: "İlanı olmayan birimler dahil, Kahire'deki iş parklarını, ofis binalarını ve karma kullanımlı projeleri tarar, uymayanları eleriz.",
      },
      {
        title: "Kısa liste ve ziyaretler",
        desc: "m² başına kira, hizmet bedelleri ve teslim durumu yan yana karşılaştırılmış gerçek seçeneklerden kısa bir liste, ardından sizinle birlikte planladığımız ve katıldığımız ziyaretler.",
      },
      {
        title: "Pazarlık",
        desc: "Kira, kirasız dönem, yıllık artış, hizmet bedelleri ve varsa tadilat katkısı için pazarlık ederiz. Ofisin gerçek maliyetini bu koşullar belirler.",
      },
      {
        title: "Sözleşme incelemesi ve imza",
        desc: "İmzadan önce her maddeyi kontrol ederiz. Süre, artışlar, depozito, teslim durumu, erken çıkış ve yenileme seçenekleri; böylece taşındıktan sonra sürprizle karşılaşmazsınız.",
      },
      {
        title: "Tadilat, taşınma ve sonrası",
        desc: "Teslim ve tadilat boyunca yanınızda oluruz; yenileme, yeniden pazarlık, büyüme veya taşınma zamanı geldiğinde yeniden destek veririz.",
      },
    ],
    guideBefore: "Önce ayrıntıları mı görmek istersiniz? ",
    guideLink: "Kahire'de adım adım ofis kiralama rehberimizi okuyun",
    brokerGuideBefore: " Birden fazla danışmanı mı karşılaştırıyorsunuz? ",
    brokerGuideLink: "Mısır'da emlak danışmanı seçimi rehberini okuyun",
    compareTitle: "Kendi kiracı temsilciniz mi, mülk sahibinin aracısı mı?",
    compareLead: "İkisi de size ofis gösterebilir. Ancak yalnızca biri sizin için çalışır.",
    usLabel: "Kiracı temsilciniz (PLACES)",
    themLabel: "Mülk sahibinin aracısı",
    comparison: [
      { label: "Kimin için çalışır", us: "Sizin, yani ofisi kiralayan şirketin", them: "Mülk sahibinin veya geliştiricinin" },
      { label: "Gördüğünüz ofisler", us: "Birçok binada ihtiyacınıza uyan her seçenek", them: "Yalnızca kendi binası veya portföyü" },
      { label: "Pazarlıktaki hedefi", us: "Sizin için en düşük toplam maliyet ve en güvenli koşullar", them: "En yüksek kira ve en uzun taahhüt" },
      { label: "Sözleşme incelemesi", us: "Her madde kiracı açısından kontrol edilir", them: "Mülk sahibini korumak için hazırlanmıştır" },
      { label: "Şirketinize maliyeti", us: "Ücretsiz, ücretimizi mülk sahibi öder", them: "Mülk sahibi öder" },
    ],
    areasTitle: "Hizmet verdiğimiz bölgeler",
    areasLead: "Kahire'deki tüm önemli ofis bölgelerini tararız; böylece binaları karşılaştırmadan önce bölgeleri karşılaştırabilirsiniz.",
    areaLine: {
      "new-cairo": "Mısır'ın en hareketli ofis piyasası",
      "sheikh-zayed": "Batı Kahire'nin ulaşımı en güçlü iş bölgesi",
      maadi: "Çok uluslu şirketlerin ve büyükelçiliklerin tercihi",
      "downtown-cairo": "Mısır'ın en merkezi iş bölgesi",
      "6th-october": "Altyapısı oturmuş, büyük ve planlı bir şehir",
      sheraton: "Kahire Uluslararası Havalimanı'na 5 dakika",
    },
    faqTitle: "Kiracı temsilciliği hakkında sıkça sorulan sorular",
    faqs: [
      {
        question: "Kiracı temsilciliği nedir?",
        answer:
          "Kiracı temsilciliği, bir gayrimenkul danışmanının mülk sahibi için değil, yalnızca ofisi kiralayan şirket için çalışması demektir. Danışman (kiracı temsilcisi veya kiracı danışmanı da denir) ihtiyacınızı tanımlar, tüm piyasayı tarar, kira koşullarını pazarlık eder ve sözleşmeyi sizin adınıza inceler.",
      },
      {
        question: "Mısır'da kiracı temsilciliği ne kadar tutar?",
        answer:
          "PLACES ile kiracı için ücretsizdir. Ücretimizi kira sözleşmesi imzalandığında mülk sahibi öder; böylece şirketiniz hiçbir maliyet olmadan kendi danışmanına sahip olur.",
      },
      {
        question: "Kahire'de ofis arama süreci ne kadar sürer?",
        answer:
          "Aramaların çoğu ilk talepten imzalı kira sözleşmesine kadar 4 ila 8 hafta sürer. Ofis kaba inşaat (core & shell) olarak teslim ediliyorsa tadilat için 8 ila 14 hafta daha planlayın; bu yüzden tadilat süresi için kirasız dönem pazarlığı yaparız.",
      },
      {
        question: "Yalnızca kendi ilanlarınızı mı gösteriyorsunuz?",
        answer:
          "Hayır. İnternette ilanı olmayan birimler dahil, geliştiricileri, iş parklarını ve ofis binalarını tarar, ihtiyacınıza uyan her seçeneği size gösteririz.",
      },
      {
        question: "Bir kiracı temsilcisi bizim adımıza neleri pazarlık edebilir?",
        answer:
          "m² başına kira, sözleşme başında kirasız dönem, yıllık kira artışı, hizmet bedelleri, depozito, mülk sahibinin tadilat katkısı ve erken çıkış ile yenileme seçenekleri. Bu kalemler birlikte, ofisin kira süresi boyunca gerçek maliyetini belirler.",
      },
      {
        question: "Mevcut kira sözleşmemizi yenilememize veya yeniden pazarlık etmemize yardımcı olabilir misiniz?",
        answer:
          "Evet. Mevcut koşullarınızı piyasayla karşılaştırır, kalmanızın mı taşınmanızın mı daha iyi olduğunu söyler ve yenilemeyi sizin adınıza pazarlık ederiz. Sözleşmeniz bitmeden yeterince önce başlamak size en güçlü pazarlık konumunu sağlar.",
      },
      {
        question: "Mısır'da ofis açan uluslararası şirketlerle çalışıyor musunuz?",
        answer:
          "Evet. Çok uluslu şirketlerin doğru bölgeyi seçmesine, Mısır'da ofis kiralamanın nasıl işlediğini anlamasına ve Kahire'deki ilk ofisini veya bölge merkezini güvenceye almasına yardımcı oluyoruz.",
      },
      {
        question: "Kiracı temsilcisi ile mülk sahibinin aracısı arasındaki fark nedir?",
        answer:
          "Mülk sahibinin aracısı mülk sahibi için çalışır ve size kendi binasını gösterir. Kiracı temsilcisi ise sizin için çalışır, piyasadaki uygun tüm seçenekleri karşılaştırır ve sizin adınıza mülk sahibiyle pazarlık eder.",
      },
      {
        question: "Şirketlerin ofis satın almasına da yardımcı oluyor musunuz?",
        answer:
          "Evet. Mülk sahibi olmak kiralamaktan daha mantıklıysa, geliştiriciden alım ve ikinci el satış hizmetlerimizle şirketlerin doğrudan geliştiricilerden veya ikinci el piyasasından ofis satın almasına yardımcı oluruz.",
      },
    ],
    faqFooter: "Kira sözleşmeleri hakkında daha fazlası için ",
    faqFooterLink: "sözleşmeler ve hukuki konular hakkındaki sık sorulan sorular (İngilizce)",
    buyTitle: "Kiralamak yerine satın almayı mı düşünüyorsunuz?",
    ctaTitle: "Bir sonraki ofisinizi bulmaya hazır mısınız?",
    ctaText: "Bize alanı, bölgeyi, bütçeyi ve taşınma tarihini söyleyin, size kısa bir listeyle dönelim.",
    ctaButton: "Bir danışmanla görüşün",
    schemaName: "Kiracı Temsilciliği",
    schemaDescription:
      "PLACES mülk sahiplerini değil, şirketleri temsil eder. Kahire'de ofisinizi bulur, karşılaştırır, pazarlık eder ve kira sözleşmesini inceleriz. Kiracılar için ücretsizdir; ücretimizi mülk sahibi öder.",
  },

  serviceHeroes: {
    "/services/tenant-representation": {
      line: "Mülk sahibini değil, sizi temsil ederiz",
      imageAlt: "Bir ofis kira sözleşmesinin imzadan önce incelenmesi",
    },
    "/services/primary-property": { line: "Doğrudan geliştiriciden satın alın", imageAlt: "Mısır'da yeni bir ofis projesi" },
    "/services/property-resale": { line: "Hazır bir ofisi alın veya satın", imageAlt: "İkinci el piyasasındaki ofis binaları" },
    "/services/investment-consultation": {
      line: "Yatırımdan önce veriye dayalı danışmanlık",
      imageAlt: "Bir ofis varlığının yatırım rakamlarının incelenmesi",
    },
    "/services/income-generating-property": {
      line: "Gerçek kiracı talebi olan birimler bulun",
      imageAlt: "Kira getirili bir ofis konumu olan Allegria Business Park",
    },
  },

  dealPages: {
    home: "Ana sayfa",
    heading,
    kind: (deal: DealSlug) =>
      deal === "rent" ? "Kiralık ofisler" : deal === "buy" ? "Satılık ofisler" : "Kira getirili satılık ofisler",
    medianLabel: (deal: DealSlug, figure: string) =>
      isRent(deal) ? `m² başına aylık medyan ${figure} EGP` : `m² başına medyan ${figure} EGP`,
    stats: {
      districts: "İş bölgesi",
      medianRent: "m² başına aylık medyan kira (EGP)",
      medianPrice: "m² başına medyan fiyat (EGP)",
      sizes: "Mevcut alanlar (m²)",
    },
    intro: (deal: DealSlug, place: string, within?: string) => {
      const what =
        deal === "rent" ? "kiralık idari ofisleri" : deal === "buy" ? "satılık idari ofisleri" : "kiracılı, kira getirili satılık ofisleri";
      return `${trDe(place)}${within ? ` ${within}` : ""} ${what} inceleyin.`;
    },
    within: {
      "new-cairo": "Kuzey ve Güney 90. Cadde boyunca",
    },
    hubDescription: (deal: DealSlug, topPlaces: string[]) => {
      const where = topPlaces.length ? ` ${topPlaces.join(", ")} ve diğer bölgelerde` : "";
      const head = `Kahire ${offerWord(deal)} seçenekleri${where}.`;
      const tail = isRent(deal) ? "; kiracı temsilciliği ücretsizdir." : deal === "buy" ? ", ziyaret planlayın." : ".";
      return pick([
        `${head} m² fiyatını, alanı ve teslim durumunu karşılaştırın${tail}`,
        `${head} m² fiyatını ve alanı karşılaştırın${tail}`,
        `${head} m² fiyatını ve alanı karşılaştırın.`,
      ]);
    },
    areaDescription: (deal: DealSlug, place: string) => {
      const head = `${place} ${offerWord(deal)} seçenekleri.`;
      const tail = isRent(deal)
        ? "; kiracı temsilciliği kiracılar için ücretsizdir."
        : deal === "buy"
          ? ", birimleri inceleyin ve ziyaret planlayın."
          : ", ziyaret planlayın.";
      return pick([
        `${head} Projeleri, m² başına fiyatları, alanları ve teslim durumunu karşılaştırın${tail}`,
        `${head} Projeleri, m² fiyatlarını ve alanları karşılaştırın${tail}`,
        `${head} Projeleri, m² fiyatlarını ve alanları karşılaştırın.`,
      ]);
    },
    title: (deal: DealSlug, place: string) => {
      const kw = `${place} ${deal === "rent" ? "Kiralık Ofis" : deal === "buy" ? "Satılık Ofis" : "Kira Getirili Ofis"}`;
      const long = `${kw} Fiyatları ve Seçenekleri | PLACES`;
      return long.length <= 60 ? long : `${kw} | PLACES`;
    },
    faqs: (deal: DealSlug, place: string, s, fmt) => {
      const rent = isRent(deal);
      const at = trDe(place);
      const sqm = (x: number) => `${fmt.n(x)} m²`;
      const faqs: FaqItem[] = [];

      if (s.perSqm) {
        const ex = rent ? 200 : 150;
        faqs.push({
          question: rent ? `${place} kiralık ofis fiyatları ne kadar?` : `${place} satılık ofis fiyatları ne kadar?`,
          answer: rent
            ? `PLACES'te ${place} için listelenen ve EGP ile fiyatlandırılan kiralık ofislerin orta yarısında kira, m² başına aylık ${fmt.n(nice(s.perSqm[0]))}–${fmt.n(nice(s.perSqm[2]))} EGP aralığındadır. Buna göre ${ex} m²'lik bir ofisin aylık kirası genellikle yaklaşık ${fmt.money(s.perSqm[0] * ex)}–${fmt.money(s.perSqm[2] * ex)} EGP olur. Fiyatlar projeye, kata, teslim durumuna ve alana göre değişir.`
            : `PLACES'te ${place} için listelenen ve EGP ile fiyatlandırılan birimlerin orta yarısında fiyat, m² başına ${fmt.money(s.perSqm[0])}–${fmt.money(s.perSqm[2])} EGP aralığındadır. Buna göre ${ex} m²'lik bir ofisin fiyatı genellikle yaklaşık ${fmt.money(s.perSqm[0] * ex)}–${fmt.money(s.perSqm[2] * ex)} EGP olur. Fiyatlar projeye, kata, teslim durumuna ve alana göre değişir.`,
        });
      }

      if (s.sizeBands.length) {
        const sizes =
          s.areaMin && s.areaMax
            ? `Birimlerin alanı ${fmt.n(s.areaMin)} ile ${sqm(s.areaMax)} arasında değişir`
            : "Birimler farklı büyüklüklerde sunulur";
        faqs.push({
          question: `${at} ${rent ? "kiralık" : "satılık"} ofisler hangi büyüklüklerde?`,
          answer: `${sizes}; ${list(s.sizeBands.map(([b]) => SIZE_BAND_TR[b] ?? b))} seçenekleri bulunur.`,
        });
      }

      if (s.projects.length) {
        faqs.push({
          question: `${at} hangi projelerde ${rent ? "kiralık" : "satılık"} ofis var?`,
          answer: `Şu anda en çok ilan ${list(s.projects)} projelerindedir. Her ilan sayfası proje, kat, teslim durumu ve fiyatı gösterir.`,
        });
      }

      if (place === PLACES_TR["90th-street"] && s.sides.north.length && s.sides.south.length) {
        const what = rent ? "kiralık ofis" : deal === "buy" ? "satılık ofis" : "kira getirili ofis";
        faqs.push({
          question: `Kuzey ve Güney 90. Cadde'de hangi projelerde ${what} var?`,
          answer: `Güney 90. Cadde'de şu anda en çok ${what} ${list(s.sides.south)} projelerindedir. Kuzey 90. Cadde'de ise ${list(s.sides.north)} projelerindedir. Her ilan proje, kat, teslim durumu ve fiyatı gösterir.`,
        });
      }

      if (rent) {
        const small = s.sizeBands.find(([b]) => b === "under 100 m²")?.[1] ?? 0;
        if (small > 0) {
          faqs.push({
            question: `${at} küçük kiralık ofis var mı?`,
            answer: `Evet. ${at} kiralık ofislerin bir kısmı 100 m²'nin altındadır ve küçük ekipler için uygundur.${s.areaMin ? ` En küçüğü ${sqm(s.areaMin)}'dir.` : ""}`,
          });
        }
        const furnished = s.conditions.find(([c]) => c === "furnished")?.[1] ?? 0;
        if (furnished > 0) {
          faqs.push({
            question: `${at} mobilyalı ofis kiralanabilir mi?`,
            answer: `Evet. ${at} kiralık ofislerin bir kısmı mobilyalı ve taşınmaya hazır olarak sunulur. Her ilan teslim durumunu gösterir.`,
          });
        }
        faqs.push({
          question: `${at} ofisi doğrudan mülk sahibinden mi, yoksa bir danışman aracılığıyla mı kiralamalıyım?`,
          answer: `Mülk sahibiyle doğrudan görüşebilirsiniz, ancak bu durumda yalnızca o mülk sahibinin binasını görür ve tek başınıza pazarlık edersiniz. Kiracıyı temsil eden bir danışman ise ${at} birçok bina ve projedeki ofisleri karşılaştırır; kira, kirasız dönem ve yıllık artış için pazarlık eder ve kira sözleşmesini imzadan önce inceler. PLACES ile kiracı bunun için hiçbir ücret ödemez; ücretimizi mülk sahibi öder.`,
        });
        faqs.push({
          question: `${at} bir ofis için kiraya ek olarak neler öderim?`,
          answer: `Aylık kiranın yanı sıra depozito, hizmet (bakım) bedelleri, faturalar ve kira sözleşmesinde yazılı yıllık kira artışı için bütçe ayırın. Tadilat sürenizi karşılayacak bir kirasız dönem isteyin ve mülk sahibinin tadilata katkı sağlayıp sağlamayacağını sorun. Bu kalemler birlikte, ofisin kira süresi boyunca gerçek maliyetini belirler.`,
        });
        // Decision 14 Dec: PLACES helps with New Capital offices on request; rent pages only, nothing more.
        faqs.push({
          question: `PLACES ${trDe(PLACES_TR["new-capital"])} ofis bulmaya yardımcı olabilir mi?`,
          answer: `Evet. PLACES, talep üzerine ${PLACES_TR["new-capital"]}'teki ofisler için de yardımcı olabilir.`,
        });
      } else if (deal === "buy") {
        faqs.push({
          question: `${at} taksitle ofis satın alabilir miyim?`,
          answer: `Çoğu zaman evet. Geliştiriciden alınan yeni birimlerde 5 ila 8 yıllık taksit planları yaygındır; peşinat genellikle %5 ile %20 arasındadır. Hazır ve ikinci el birimler daha çok peşin veya daha kısa vadeli bir planla ödenir. İlgilendiğiniz her birimin ödeme planını bize sorun.`,
        });
      }

      const shortlist = rent ? "kiralık ofislerden" : deal === "buy" ? "satılık ofislerden" : "kira getirili ofislerden";
      faqs.push({
        question: `${at} PLACES aracılığıyla nasıl ofis ${rent ? "kiralarım" : "satın alırım"}?`,
        answer: `Herhangi bir ilanı açıp ziyaret talep edin veya alan, bütçe ve taşınma tarihinizle PLACES'e ulaşın; size ${at} uygun ${shortlist} oluşan kısa bir liste gönderelim.`,
      });

      return faqs;
    },
    compare: "Bölgeleri karşılaştırın",
    send: "Gereksinimlerinizi gönderin",
    market: "Piyasanın güncel durumu",
    byArea: (h: string) => `${h}, bölgelere göre`,
    pricesOnListing: "Fiyat her ilanın sayfasında",
    more: "Daha fazla göster",
    faqsTitle: (h: string) => `${h} hakkında sıkça sorulan sorular`,
    moreOffices: "Kahire'deki diğer ofisler",
    allListings: "Tüm mevcut ofisler",
    loadError: "Ofisler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.",
    tryAgain: "Tekrar deneyin",
    promiseFallback: "Fiyatlar her ilanın sayfasında.",
    points: (deal: DealSlug) =>
      [
        "Projeleri ve fiyatları karşılaştırın",
        "Herhangi bir ofis için ziyaret planlayın",
        isRent(deal) ? "Ücretsiz kiracı temsilciliği" : "Satın almadan önce danışmanlık",
      ] as const,
    projects: (deal: DealSlug, place: string) =>
      `${trDe(place)} en çok ${deal === "rent" ? "kiralık ofis" : deal === "buy" ? "satılık ofis" : "kira getirili ofis"} bulunan projeler`,
    explore: (place: string) => `${trDe(place)} daha fazlasını keşfedin`,
    guide: (place: string) => `${place} bölge rehberi`,
    guideSub: "Projeler, geliştiriciler ve buradaki ofis maliyetleri",
    allAreas: (deal: DealSlug) => `${heading(deal, PLACES_TR.cairo)}, tüm bölgeler`,
    before: (deal: DealSlug) => (isRent(deal) ? "Kira sözleşmesini imzalamadan önce" : "Satın almadan önce"),
    beforeSub: "PLACES rehberlerinden net cevaplar",
    cantFind: "Uygun alanı bulamadınız mı?",
    tellUs: "Bize alanı ve bütçeyi söyleyin,",
    shortlist: "size kısa bir liste gönderelim.",
    unitsAvailable: "Mevcut birimler",
    priceGuide: (deal: DealSlug, place: string, month: string) => {
      const rent = isRent(deal);
      const at = trDe(place);
      const what = deal === "income-property" ? "kira getirili ofisler" : "ofisler";
      return {
        heading: rent ? `${place} ofis kira fiyatları` : deal === "buy" ? `${place} satılık ofis fiyatları` : `${place} kira getirili ofis fiyatları`,
        lead: rent
          ? `${at} kiralık ofislerin teslim durumuna ve alana göre maliyeti, PLACES'te EGP ile fiyatlandırılan ofislere göre.`
          : deal === "buy"
            ? `${at} satılık ofislerin teslim durumuna ve alana göre maliyeti, PLACES'te EGP ile fiyatlandırılan birimlere göre.`
            : `${at} kiracılı, kira getirili ofislerin teslim durumuna ve alana göre maliyeti, PLACES'te EGP ile fiyatlandırılan birimlere göre.`,
        finishHeading: "Teslim durumuna göre",
        sizeHeading: "Alana göre",
        colFinish: "Teslim durumu",
        colSize: "Alan",
        colPerSqm: rent ? "m² başına aylık medyan kira" : "m² başına medyan fiyat",
        colRange: "Orta yarı",
        colTotal: rent ? "Medyan aylık kira" : "Medyan toplam fiyat",
        rangeNote: "Gösterilen değer medyandır. Küçük rakamlar, birimlerin orta yarısının aralığını gösterir.",
        source: `Kaynak: PLACES'te listelenen ${what}, ${month}. USD ile fiyatlandırılan birimler hariçtir.`,
      };
    },
    guideLabels: {
      "core-shell": "Kaba inşaat",
      "semi-finished": "Yarı bitmiş",
      finished: "Bitmiş",
      furnished: "Mobilyalı veya hizmetli",
      "under-100": "100 m² altı",
      "100-300": "100–300 m²",
      "300-1000": "300–1.000 m²",
      "1000-plus": "1.000 m² ve üzeri",
    },
    months: MONTHS_TR,
    beforeLinks: (deal: DealSlug) =>
      isRent(deal)
        ? [
            { path: "/guides/how-to-rent-office-cairo", label: "Kahire'de ofis kiralama, adım adım rehber" },
            { path: "/guides/office-rental-prices-cairo-2026", label: "Kahire ofis kira fiyatları 2026, bölgelere göre" },
            { path: "/guides/office-size-guide", label: "Şirketinizin ihtiyaç duyduğu ofis büyüklüğü" },
            { path: "/guides/office-fit-out-costs-cairo", label: "Kahire'de ofis tadilat maliyetleri" },
          ]
        : [
            { path: "/guides/buy-vs-rent-office-cairo", label: "Kahire'de ofis satın almak mı, kiralamak mı" },
            { path: "/guides/office-rental-prices-cairo-2026", label: "Kahire ofis kira fiyatları 2026, bölgelere göre" },
            { path: "/guides/office-fit-out-costs-cairo", label: "Kahire'de ofis tadilat maliyetleri" },
          ],
  },

  contact: {
    home: "Ana sayfa",
    crumb: "İletişim",
    eyebrow: "PLACES iletişim",
    h1: "Şirketiniz için doğru ofisi birlikte bulalım",
    trust1: "Genellikle aynı gün yanıt veririz",
    trust2Before: "Ofis kiralayan şirketler için ücretsizdir, ücretimizi mülk sahibi öder (",
    trust2Link: "kiracı temsilciliği",
    trust2After: ")",
    trust3: "Yalnızca ofisler, Kahire'nin altı iş bölgesinde",
    quickTitle: "Hemen görüşmeyi mi tercih edersiniz?",
    quickNote: "Doğrudan bir danışmanla iletişime geçin.",
    whatsappValue: "En hızlı yanıt",
    browseText: "Altı bölgede kiralık ve satılık",
    guideTitle: "Emlak danışmanı nasıl seçilir",
    guideText: "Kim öder, ne sorulmalı, uyarı işaretleri",
    guidesTitle: "Ofis rehberleri",
    guidesText: "Fiyatlar, alan ve teslim durumu",
    lead: "Neye ihtiyacınız olduğunu bize anlatın; bir PLACES danışmanı size uygun ofislerden oluşan kısa bir listeyle, genellikle aynı gün dönüş yapsın.",
    repBefore: "Kiralık ofis mi arıyorsunuz? ",
    repLink: "Kiracı temsilciliği",
    repAfter: " kiracılar için ücretsizdir.",
    talkTitle: "Bir danışmanla görüşün",
    talkText: "Belirli gereksinimleriniz mi var veya yönlendirmeye mi ihtiyacınız var? Ekibimiz birkaç saat içinde size dönüş yapar.",
    call: "Bizi arayın",
    whatsapp: "WhatsApp",
    email: "E-posta gönderin",
    selfTitle: "Henüz görüşmeye hazır değil misiniz?",
    selfText: "Önce göz atın; hazır olduğunuzda buradayız.",
    browse: "Mevcut ofislere göz atın",
    faqs: "Sıkça sorulan soruları okuyun (İngilizce)",
    formTitle: "Gereksinimlerinizi bize gönderin",
    formText: "Başlamak için bölge, alan, bütçe ve taşınma tarihi yeterli. Size mevcut birimlerden oluşan kısa bir listeyle dönüş yaparız.",
    submit: "Gereksinimlerimi gönder",
    successTitle: "Teşekkürler, mesajınız bize ulaştı.",
    successBody: "Bir PLACES danışmanı size uygun birimlerle kısa süre içinde ulaşacak. Acil konular için bize WhatsApp'tan yazın.",
    messageLabel: "Ne arıyorsunuz?",
    messagePlaceholder: "ör. 200–300 m², bitmiş, kiralık, aylık 250.000 EGP bütçe, mart ayına kadar taşınma",
    whatsappText: "Merhaba, PLACES ve mevcut ofisleriniz hakkında bilgi almak istiyorum.",
    schemaName: "PLACES iletişim",
    howEyebrow: "Nasıl çalışır",
    howTitle: "Bizimle iletişime geçtikten sonra ne olur",
    howSteps: [
      {
        t: "Kısa liste",
        d: "Bir danışmanımız genellikle aynı gün, yalnızca kendi ilanlarımızdan değil, tüm piyasadan uygun birimlerle size yanıt verir.",
      },
      {
        t: "Ziyaretler",
        d: "Ziyaretleri size uygun zamanlarda planlar; fiyatları, hizmet bedellerini ve tadilat durumunu yan yana karşılaştırırız.",
      },
      {
        t: "Pazarlık ve sözleşme incelemesi",
        d: "Koşulları sizin tarafınızda pazarlık eder ve sözleşmeyi imzadan önce inceleriz; ardından teslim ve tadilat sürecinde yardımcı oluruz.",
      },
    ],
  },

  brokerGuide: {
    title: "Mısır'da Emlak Danışmanı Seçimi, Ofis Rehberi",
    description:
      "Mısır'da ofisiniz için emlak danışmanı seçimi. Danışman ne yapar, komisyonu kim öder, anlaşmadan önce sorulacak 8 soru ve kaçınmanız gereken uyarı işaretleri.",
    excerpt:
      "Bir ofis danışmanının gerçekte ne yaptığı, Mısır'da komisyonu kimin ödediği (genellikle siz değil), sorulacak 8 soru ve vazgeçmeniz gerektiğini gösteren uyarı işaretleri.",
    imageAlt: "Bir danışman ve müşterisi masada rakamları inceliyor",
    learn: ["Mısır'da danışman ücretini kim öder", "Anlaşmadan önce sorulacak 8 soru", "Vazgeçmeniz gereken uyarı işaretleri"],
    category: "Planlama",
  },

  guideUi: {
    home: "Ana sayfa",
    guides: "Rehberler",
    readTime: (minutes: number) => `${minutes} dakikalık okuma`,
    byline: "PLACES danışmanları tarafından",
    published: "Yayın tarihi",
    updated: "Güncelleme tarihi",
    dateLocale: "tr-TR",
    youllLearn: "Neler öğreneceksiniz",
    contents: "Bu rehberde",
    sections: (n: number) => `${n} bölüm`,
    talk: "Bir danışmanla görüşün",
  },

  // ── Batch 2 (14 Dec 2026, draft for native review) ─────────────────────────
  // Keywords: rental prices guide "Kahire ofis kira fiyatları"; how-to-rent
  // guide "Mısır'da ofis kiralama süreci"; area guide "Yeni Kahire"; Why
  // PLACES "PLACES hakkında".

  guides: {
    "office-rental-prices-cairo-2026": {
      title: "Kahire Ofis Kira Fiyatları 2026, Bölgelere Göre",
      description:
        "Kahire ofis kira fiyatları 2026. Yeni Kahire, Şeyh Zayed, 6 Ekim, şehir merkezi, Şeraton ve Maadi'de m² başına aylık kira, gerçek piyasa verileriyle.",
      excerpt:
        "Kahire'nin başlıca iş bölgelerinde m² başına gerçekte ne ödeyeceğiniz; hizmetli ofislerden kaba inşaat alanlara kadar 2026'da talep edilen kiralar.",
      imageAlt: "Yeni Kahire'deki Mivida Business Park'ta ofis binaları",
      learn: [
        "Altı iş bölgesinde m² başına kira",
        "Kahire'de ofis fiyatlaması gerçekte nasıl işler",
        "Ziyaretlere başlamadan önce yapmanız gerekenler",
      ],
      category: "Kiralama",
    },
    "how-to-rent-office-cairo": {
      title: "Mısır'da Ofis Kiralama Süreci, Kahire Rehberi 2026",
      description:
        "Mısır'da ofis kiralama süreci adım adım. İhtiyacınızı tanımlamaktan bölge seçimine, kira koşullarının pazarlığından imzaya kadar PLACES'in Kahire rehberi.",
      excerpt:
        "Ne kadar alana ihtiyacınız olduğunu belirlemekten kira sözleşmesini imzalamaya kadar 7 adımlık süreç ve kiracıların çoğunun masada bıraktığı pazarlık kalemleri.",
      imageAlt: "İmzaya hazır bir ofis kira sözleşmesi",
      learn: [
        "İhtiyaç tanımından imzalı sözleşmeye 7 adım",
        "Pazarlık etmeye değer 4 kira koşulu",
        "Kiracılara en pahalıya mal olan hatalar",
      ],
      category: "Kiralama",
    },
    "foreign-company-office-egypt": {
      title: "Yabancı Şirket Olarak Mısır'da Ofis Açmak",
      description:
        "Mısır'da şirket kurmak isteyen yabancı şirketler için ofis rehberi, GAFI kaydı için kira sözleşmesi, idari ruhsat, dolar veya Mısır lirası ile kira, sözleşme şartları ve süre.",
      excerpt:
        "Mısır'da şirket kurmanın ofis tarafı, GAFI'nin istediği kira sözleşmesi, idari ve ticari birim farkı, dolar ile kira, kontrol edilecek şartlar ve süre.",
      imageAlt: "Yeni Kahire'deki Cairo Business Park ofis binaları",
      learn: ["GAFI'nin ofisinizle ilgili istedikleri", "ABD doları veya Mısır lirası ile kira", "Aramadan taşınmaya kadar süre"],
      category: "Planlama",
    },
  },

  why: {
    home: "Ana sayfa",
    crumb: "Neden PLACES",
    eyebrow: "PLACES hakkında",
    h1: "Neden PLACES",
    about: [
      "PLACES, tek bir alanda derin uzmanlığa sahip bir ticari gayrimenkul danışmanlık şirketidir. Bu alan, satış, kiralama ve danışmanlık dahil idari ofis gayrimenkulüdür.",
      "Güçlü piyasa bilgimiz ve sektördeki geniş ilişkilerimizle geliştiricilerin, mülk sahiplerinin, yatırımcıların ve kiracıların güvenle karar vermesine ve mevcut en iyi fırsatları değerlendirmesine yardımcı oluyoruz.",
    ],
    focusEyebrow: "Odak alanımız",
    focusLine: "İdari ofislerde uzmanız.",
    whoLabel: "Birlikte çalıştıklarımız",
    who: ["Geliştiriciler", "Mülk sahipleri", "Yatırımcılar", "Kiracılar"],
    stepsTitle: "Sizinle nasıl çalışıyoruz",
    stepsCount: "5 adım",
    steps: [
      { label: "Konum seçimi", desc: "İşiniz için ideal konumu belirleriz." },
      { label: "Gayrimenkul tespiti", desc: "Doğru binaları ve ofis alanlarını buluruz." },
      { label: "Pazarlık", desc: "Her işlemde mümkün olan en iyi koşulları elde ederiz." },
      { label: "Sözleşme incelemesi", desc: "Belgelerin çıkarlarınızı koruduğundan emin oluruz." },
      { label: "Yatırım danışmanlığı", desc: "Varlığın uzun vadeli performansı için stratejik yönlendirme sunarız." },
    ],
    missionEyebrow: "01 · Misyonumuz",
    missionTitle: "Gayrimenkul kararlarını kolaylaştırmak",
    missionBefore:
      "Piyasanın tüm kesimlerinde tamamen idari alanlara odaklanan uzman gayrimenkul hizmetleri sunuyoruz. Uygun ofis alanını güvenceye almanız için ",
    missionLink: "kiracıyı temsil ettiğimiz kiralama",
    missionAfter:
      " ya da satın alma süreçlerinde, ister kira getiren kiracılı bir varlık ister yatırım potansiyeli olan boş bir birim olsun, tam destek veriyoruz. Misyonumuz, varlığın uzun vadeli performansını ve değerini en üst düzeye çıkarırken verimli bir işleyiş sağlamaktır.",
    stats: ["Mutlu müşteri", "Yıllık deneyim", "Kiralanan idari alan (m²)", "Satılan idari alan (m²)"],
    download: "Şirket profilini indirin",
    pillarsEyebrow: "02 · Bizi farklı kılan",
    pillarsTitle: "Altı temel ilke, tek bir söz",
    values: [
      { title: "Güvenilir uzmanlık", desc: "Mısır'ın en prestijli iş bölgelerinde yıllara dayanan derin piyasa bilgisi." },
      { title: "Yatırım öngörüsü", desc: "Getirinizi en üst düzeye çıkarmanıza ve riski en aza indirmenize yardımcı olan, veriye dayalı öneriler." },
      { title: "Önce müşteri", desc: "Hedeflerinize uygun, size özel çözümler için işinizin ihtiyaçlarını her kararın merkezine koyarız." },
      { title: "Güçlü ilişki ağı", desc: "talabat, Henkel, Bosch ve ACWA Power gibi önde gelen şirketlerin güvendiği, piyasadaki derin ilişkilere dayanan bir ağ." },
      { title: "Seçkin portföy", desc: "Kahire'nin ve ötesinin en stratejik konumlarında özenle seçilmiş gayrimenkuller." },
      { title: "Uçtan uca destek", desc: "İlk aramadan işlemin tamamlanmasına kadar her adımda yanınızdayız." },
    ],
    teamEyebrow: "03 · Ekibimiz",
    teamTitle: "PLACES'in arkasındaki ekip",
    teamLead: "Mısır'ın idari gayrimenkul piyasasını baştan sona bilen danışmanlar ve emlak uzmanları.",
    titles: {
      "Co-Founder": "Kurucu Ortak",
      "Senior Corporate Consultant": "Kıdemli Kurumsal Danışman",
      "Senior Sales Consultant": "Kıdemli Satış Danışmanı",
      "Real Estate & Corporate Leasing Consultant": "Gayrimenkul ve Kurumsal Kiralama Danışmanı",
      "Corporate Consultant": "Kurumsal Danışman",
      "Senior Sales": "Kıdemli Satış Uzmanı",
      "Real Estate Advisor": "Gayrimenkul Danışmanı",
    },
    ctaTitle: "Durumunuza özel görüşümüzü almak ister misiniz?",
    ctaText: "Bir PLACES danışmanıyla ücretsiz, 15 dakikalık bir görüşme planlayın.",
    ctaButton: "Bize WhatsApp'tan yazın",
    whatsapp: "Merhaba, bir PLACES danışmanıyla 15 dakikalık bir görüşme planlamak istiyorum.",
    schemaName: "Neden PLACES",
    brokerGuideLink: "Mısır'da ofis için emlak danışmanı nasıl seçilir →",
    downloadNote: "Şirket profilini indirin (İngilizce)",
    faqTitle: "PLACES hakkında sıkça sorulan sorular",
    faqs: [
      {
        question: "PLACES ne iş yapar?",
        answer:
          "PLACES, idari ofis gayrimenkulünde uzmanlaşmış bir ticari gayrimenkul danışmanlık şirketidir. Satış, kiralama ve danışmanlık hizmetleri sunar; şirketlerin uygun ofis alanını kiralamasına veya satın almasına yardımcı olur.",
      },
      {
        question: "PLACES kimlerle çalışır?",
        answer:
          "Geliştiricilerle, mülk sahipleriyle, yatırımcılarla ve kiracılarla çalışırız. Kiralamada kiracıyı temsil ederiz; satın almada ise kira getiren kiracılı varlıklar ve yatırım potansiyeli olan boş birimler konusunda destek veririz.",
      },
      {
        question: "PLACES ile çalışma süreci nasıl işler?",
        answer:
          "Süreç beş adımdan oluşur. Konum seçimi, doğru bina ve ofis alanlarının tespiti, pazarlık, sözleşme incelemesi ve varlığın uzun vadeli performansı için yatırım danışmanlığı.",
      },
      {
        question: "PLACES ile ücretsiz bir ön görüşme yapabilir miyim?",
        answer:
          "Evet. WhatsApp üzerinden bir PLACES danışmanıyla ücretsiz, 15 dakikalık bir görüşme planlayabilir ve durumunuza özel görüşümüzü alabilirsiniz.",
      },
    ],
  },

  location: {
    home: "Ana sayfa",
    locations: "Bölgeler",
    tabs: { rent: "Kiralık", sale: "Satılık", "income-property": "Kira getirili" },
    nouns: { rent: "kiralık ofisler", sale: "satılık ofisler", "income-property": "kira getirili gayrimenkuller" },
    browse: (n: string) => `${trDe(n)} mevcut birimlere göz atın`,
    about: (n: string) => `${n} hakkında`,
    glance: "Bir bakışta",
    available: (n: string) => `${trDe(n)} mevcut birimler`,
    seeAll: (what: string, n: string) => `${trDe(n)} tüm ${what}`,
    dealType: "İşlem türü",
    topProjects: (n: string) => `${trDe(n)} öne çıkan projeler`,
    all: "Tümü",
    why: (n: string) => `Neden ${trDe(n)} bir ofis?`,
    forBusinesses: "Şirketler için",
    forInvestors: "Yatırımcılar için",
    types: (n: string) => `${trDe(n)} mevcut gayrimenkul türleri`,
    admin: "İdari",
    lookingTitle: (n: string) => `${trDe(n)} ofis mi arıyorsunuz?`,
    lookingText: "Bu piyasayı iyi tanıyoruz. Herhangi bir taahhütte bulunmadan önce bir PLACES danışmanıyla görüşün.",
    speak: "Bir PLACES danışmanıyla görüşün",
    title: (n: string) => `${n} Ofis Rehberi, Projeler ve Fiyatlar | PLACES`,
    faqTitle: (place: string) => `${trDe(place)} ofisler hakkında sıkça sorulan sorular`,
  },

  newCairo: {
    h1: "Yeni Kahire",
    subtitle:
      "Mısır'ın en hızlı büyüyen iş merkezi. Kahire'nin doğusunda iş parklarının, karma kullanımlı projelerin ve ticari merkezlerin en yoğun bulunduğu bölge.",
    heroAlt: "Yeni Kahire'de ofis binaları",
    about:
      "Yeni Kahire, ticari ve idari gayrimenkulde **Mısır'ın en hareketli piyasasıdır**. **Beşinci Yerleşim (Fifth Settlement)** bölgesinden geçen ana ticari arter **90. Cadde** etrafında şekillenen bölge, hem Yeni Kahire'ye hem Büyük Kahire'ye hizmet veren büyük finans, idari ve ticaret merkezlerine ev sahipliği yapar. **Kahire Uluslararası Havalimanı'na** ve ana karayolu ağlarına kolay erişimi sayesinde şirketlere hem yurt içi hem uluslararası pazarlara rahat ulaşım sağlar. Yatırımcılar için Yeni Kahire'deki idari birimlerde yıllık kira getirisi ~~%7–10~~ düzeyindedir; bu oran, aynı bölgedeki konut getirilerinden belirgin biçimde yüksektir.",
    highlights: [
      "Mısır'ın en hareketli ticari gayrimenkul piyasası",
      "Beşinci Yerleşim'deki 90. Cadde etrafında şekillenir",
      "Kahire Uluslararası Havalimanı'na ve ana karayollarına doğrudan erişim",
      "İdari ofislerde yıllık %7–10 kira getirisi",
      "İş parkları, karma kullanımlı merkezler ve büyük ticari merkezler",
    ],
    projectsContext:
      "Yeni Kahire, büyük ölçekli iş parklarından karma kullanımlı merkezlere kadar Mısır'ın en önemli ticari ve idari projelerinden bazılarına ev sahipliği yapar.",
    developersContext:
      "Yeni Kahire, Mısır'ın en aktif geliştiricilerini çeker. Bunlar, PLACES'in birlikte çalıştığı ve bu bölgede projesi olan geliştiricilerdir.",
    why: {
      operators: {
        stat: "5+",
        statLabel: "Bölge genelinde büyük ticari merkez",
        headline: "Prestij, kolay erişim ve modern altyapı",
        bullets: [
          "Modern altyapı, geniş yollar ve güvenilir altyapı hizmetleri",
          "Cairo Festival City, The Waterway, District 5, One Ninety ve Mivida bu bölgede",
          "Kuzey ve Güney 90. Cadde boyunca öne çıkan iş koridorları",
          "Büyük üniversitelerin yakınında büyüyen nitelikli işgücü",
        ],
      },
      investors: {
        stat: "%7–10",
        statLabel: "İdari ofislerde yıllık kira getirisi",
        headline: "Mısır'ın en hareketli ticari gayrimenkul piyasası",
        bullets: [
          "Şirket kiracılarından güçlü ve istikrarlı talep",
          "Sürekli yükselen m² fiyatları",
          "Yeni ofis ve karma kullanımlı arz sunmaya devam eden büyük geliştiriciler",
        ],
      },
    },
    faqs: [
      {
        question: "Yeni Kahire'de idari ofislerin kira getirisi ne kadar?",
        answer:
          "Yeni Kahire'deki idari birimlerde yıllık kira getirisi %7–10 düzeyindedir. Bu oran, aynı bölgedeki konut getirilerinden belirgin biçimde yüksektir.",
      },
      {
        question: "Yeni Kahire'de ofisler hangi bölgelerde yoğunlaşıyor?",
        answer:
          "Ofislerin çoğu, Beşinci Yerleşim'den geçen ana ticari arter 90. Cadde etrafında, Kuzey ve Güney 90. Cadde boyunca uzanan iş koridorlarındadır. Cairo Festival City, The Waterway, District 5, One Ninety ve Mivida bu bölgededir.",
      },
      {
        question: "Yeni Kahire'nin şirketler için ulaşım avantajı nedir?",
        answer:
          "Yeni Kahire, Kahire Uluslararası Havalimanı'na ve ana karayolu ağlarına kolay erişim sunar. Bu da şirketlere hem yurt içi hem uluslararası pazarlara rahat ulaşım sağlar.",
      },
      {
        question: "PLACES Yeni Kahire'de ofis bulmama nasıl yardımcı olur?",
        answer:
          "PLACES mülk sahibini değil, sizi temsil eder. Size uygun ofislerden kısa liste hazırlar, kira koşullarını pazarlık eder ve kira sözleşmesini imzadan önce inceleriz. Kiracı temsilciliği kiracılar için ücretsizdir; ücretimizi mülk sahibi öder.",
      },
    ],
  },

  pageMeta: {
    "/services": {
      title: "Mısır'da Ofis Gayrimenkul Hizmetleri | PLACES",
      description: "Mısır'da ofis gayrimenkul hizmetleri: kiracı temsili (kiracılar için ücretsiz), geliştiriciden satın alma, yeniden satış, yatırım danışmanlığı ve kira getiren mülk.",
    },
    "/guides/office-rental-prices-cairo-2026": {
      title: "Kahire Ofis Kira Fiyatları 2026, Bölgelere Göre | PLACES",
      description:
        "Kahire ofis kira fiyatları 2026. Yeni Kahire, Şeyh Zayed, 6 Ekim, şehir merkezi, Şeraton ve Maadi'de m² başına aylık kira, gerçek piyasa verileriyle.",
    },
    "/guides/how-to-rent-office-cairo": {
      title: "Mısır'da Ofis Kiralama Süreci, Adım Adım Rehber | PLACES",
      description:
        "Mısır'da ofis kiralama süreci adım adım. İhtiyacınızı tanımlamaktan bölge seçimine, kira koşullarının pazarlığından imzaya kadar PLACES'in Kahire rehberi.",
    },
    "/guides/foreign-company-office-egypt": {
      title: "Yabancı Şirket Olarak Mısır'da Ofis Açmak | PLACES",
      description:
        "Mısır'da şirket kurmak isteyen yabancı şirketler için ofis rehberi, GAFI kaydı için kira sözleşmesi, idari ruhsat, dolar ile kira, sözleşme şartları ve süre.",
    },
    "/why-places": {
      title: "PLACES Hakkında | Mısır'da Ofis Emlak Danışmanı",
      description:
        "PLACES hakkında. Mısır'da ofis emlak danışmanıyız; şirketlerin ve yatırımcıların idari ofis kiralamasına, satın almasına ve satmasına yardımcı oluyoruz.",
    },
    "/locations/new-cairo": {
      title: "Yeni Kahire Ofis Rehberi, Projeler ve Fiyatlar | PLACES",
      description:
        "Yeni Kahire'de ofisler. Mısır'ın en hızlı büyüyen iş merkezi ve iş parklarının çoğunun bulunduğu bölge. Projeler, geliştiriciler ve fiyatlar PLACES'te.",
    },
    "/services/tenant-representation": {
      title: "Kiracı Temsilciliği Mısır | Kahire Ofis Kiralama | PLACES",
      description:
        "Mısır'da kiracı temsilciliği. PLACES, Kahire'de şirketiniz için ofis bulur, kira koşullarını pazarlık eder ve sözleşmeyi inceler. Kiracılar için ücretsizdir.",
    },
    "/contact": {
      title: "PLACES İletişim | Kahire'de Ofis Emlak Danışmanı",
      description:
        "PLACES iletişim. Kahire'de ofis emlak danışmanınızı arayın, WhatsApp'tan yazın veya gereksinimlerinizi gönderin; bir danışman aynı gün size dönüş yapsın.",
    },
    "/guides/how-to-choose-office-broker-egypt": {
      title: "Mısır'da Emlak Danışmanı Seçimi | Ofis Rehberi | PLACES",
      description:
        "Mısır'da ofisiniz için emlak danışmanı seçimi. Danışman ne yapar, komisyonu kim öder, anlaşmadan önce sorulacak 8 soru ve kaçınmanız gereken uyarı işaretleri.",
    },
  },

  replyNote: "Danışmanlarımız Türkçe, İngilizce veya Arapça yanıt verebilir.",
  leadTag: "Turkish page (reply in Turkish if the client prefers)",
  skipToContent: "İçeriğe geç",
};
