// Researched developer profiles (25 Dec 2026): dated key facts, question-style
// answers and the sources behind them, for the six main office developer pages
// (EN + AR). Every figure comes from a dated public source listed under
// `sources`; research notes in seo-plans (scratchpad dev-research.md, 25 Dec).
// Rendered by components/developers/DeveloperProfile.tsx, which the build
// prerender (script/ssr-developers.ts, ssr-pages.ts) also picks up.

export type ProfileLang = "en" | "ar";

export interface DeveloperProfileText {
  heading: string;
  facts: { label: string; value: string }[];
  qa: { q: string; a: string }[];
  sourcesTitle: string;
  asOf: string;
}

export interface DeveloperProfile {
  en: DeveloperProfileText;
  ar: DeveloperProfileText;
  sources: { label: string; url: string }[];
}

const AS_OF_EN = "Figures checked December 2026 against the public sources below.";
const AS_OF_AR = "الأرقام مراجعة في ديسمبر 2026 من المصادر العامة المذكورة أدناه.";
const SOURCES_EN = "Sources";
const SOURCES_AR = "المصادر";

export const DEVELOPER_PROFILES: Record<string, DeveloperProfile> = {
  "the-waterway": {
    en: {
      heading: "What should companies know about The Waterway?",
      facts: [
        { label: "Founded", value: "2010, by Ahmed El Sewedy and Hossam Hassan" },
        { label: "Ownership", value: "Ahmed El Sewedy 62%, Hossam Hassan 38% (CEO)" },
        { label: "2025 sales", value: "About EGP 18 billion; 2026 target about EGP 30 billion" },
        { label: "Land", value: "1.3 million m² developed, about 3.5 million m² still to build" },
        { label: "Leased assets", value: "Income-producing portfolio valued at about EGP 40 billion" },
        { label: "Newest office project", value: "W55, a 55-feddan business resort in New Cairo (launched April 2026)" },
      ],
      qa: [
        {
          q: "Does The Waterway rent offices or only sell them?",
          a: "Both. A large part of the group's business is leasing: its income-producing commercial, administrative and residential assets are valued at about EGP 40 billion, and in 2026 it planned an EGP 10 billion real estate fund backed by those leased assets. For a company this means many Waterway buildings have a single owner managing the tenants, which usually makes leasing terms and building management more consistent than in strata-sold towers.",
        },
        {
          q: "What is W55 in New Cairo?",
          a: "W55 is The Waterway's newest office destination, launched in April 2026 on 55 feddans opposite Waterway Villas, a few minutes from the Cairo–Suez Road, North 90th Street and the AUC. The upper level holds administrative offices, corporate headquarters, retail, serviced apartments and a MY ŌTEL hotel; the lower level is a park. No delivery date has been published yet, so it suits companies planning a move several years ahead rather than now.",
        },
        {
          q: "Where are The Waterway's existing office buildings?",
          a: "Its delivered commercial projects are concentrated in New Cairo: The Hub on 90th Street (offices, co-working, clinics, retail and food), W Signature in the South Investors area of the Fifth Settlement (a mixed project of about 27 acres with offices and retail) and the 5A Waterway administrative and mall project. Most of what PLACES can offer today for rent is in these delivered buildings.",
        },
        {
          q: "Is The Waterway active outside Egypt?",
          a: "The confirmed international project is hospitality: a 60-room MY ŌTEL hotel in Greece (about €35 million). In Egypt the same hotel brand opened on the North Coast in July 2025 and is planned for the Fifth Settlement and near the New Administrative Capital.",
        },
      ],
      sourcesTitle: SOURCES_EN,
      asOf: AS_OF_EN,
    },
    ar: {
      heading: "ما الذي تحتاج الشركات إلى معرفته عن ذا ووتر واي؟",
      facts: [
        { label: "التأسيس", value: "عام 2010 على يد أحمد السويدي وحسام حسن" },
        { label: "الملكية", value: "أحمد السويدي 62% وحسام حسن 38% (الرئيس التنفيذي)" },
        { label: "مبيعات 2025", value: "نحو 18 مليار جنيه، والمستهدف لعام 2026 نحو 30 مليار جنيه" },
        { label: "الأراضي", value: "1.3 مليون م² مطوّرة، ونحو 3.5 مليون م² قيد التطوير مستقبلًا" },
        { label: "الأصول المؤجرة", value: "محفظة مدرّة للدخل تُقدَّر بنحو 40 مليار جنيه" },
        { label: "أحدث مشروع إداري", value: "W55، منتجع أعمال على 55 فدانًا في القاهرة الجديدة (أُطلق في أبريل 2026)" },
      ],
      qa: [
        {
          q: "هل تؤجر ذا ووتر واي المكاتب أم تبيعها فقط؟",
          a: "تقوم بالأمرين. فجزء كبير من نشاط المجموعة قائم على التأجير، إذ تُقدَّر أصولها التجارية والإدارية والسكنية المدرّة للدخل بنحو 40 مليار جنيه، وخططت في 2026 لإطلاق صندوق عقاري بقيمة 10 مليارات جنيه مدعوم بهذه الأصول المؤجرة. ويعني ذلك للشركات أن كثيرًا من مباني ووتر واي يديرها مالك واحد، وهو ما يجعل شروط الإيجار وإدارة المبنى أكثر انتظامًا عادةً من الأبراج المبيعة بالوحدة.",
        },
        {
          q: "ما هو مشروع W55 في القاهرة الجديدة؟",
          a: "W55 هو أحدث وجهات ذا ووتر واي الإدارية، وأُطلق في أبريل 2026 على مساحة 55 فدانًا أمام Waterway Villas، على بُعد دقائق من طريق القاهرة السويس وشارع التسعين الشمالي والجامعة الأمريكية. يضم المستوى العلوي مكاتب إدارية ومقرات شركات ومحلات وشققًا فندقية وفندق MY ŌTEL، بينما يضم المستوى السفلي حديقة. ولم يُعلن بعد موعد التسليم، لذا يناسب الشركات التي تخطط لانتقالها بعد عدة سنوات لا الآن.",
        },
        {
          q: "أين تقع مباني ذا ووتر واي الإدارية القائمة؟",
          a: "تتركز مشروعاتها التجارية المُسلَّمة في القاهرة الجديدة، ومنها The Hub على شارع التسعين (مكاتب ومساحات عمل مشتركة وعيادات ومحلات ومطاعم)، وW Signature في منطقة جنوب المستثمرين بالتجمع الخامس (مشروع متعدد الاستخدامات على نحو 27 فدانًا يضم مكاتب ومحلات)، ومشروع 5A Waterway الإداري والتجاري. ومعظم ما يمكن أن تقدمه PLACES حاليًا للإيجار يقع في هذه المباني المُسلَّمة.",
        },
        {
          q: "هل لذا ووتر واي نشاط خارج مصر؟",
          a: "المشروع الدولي المؤكد هو مشروع فندقي، وهو فندق MY ŌTEL في اليونان بسعة 60 غرفة (نحو 35 مليون يورو). وفي مصر افتُتحت العلامة الفندقية نفسها في الساحل الشمالي في يوليو 2025، ومن المخطط إقامة فنادق منها في التجمع الخامس وبالقرب من العاصمة الإدارية الجديدة.",
        },
      ],
      sourcesTitle: SOURCES_AR,
      asOf: AS_OF_AR,
    },
    sources: [
      { label: "Arab News (Asharq Bloomberg), 25 Mar 2026", url: "https://www.arabnews.com/node/2637603/business-economy" },
      { label: "Zawya, W55 launch release, 2026", url: "https://www.zawya.com/en/press-release/companies-news/waterway-introduces-w55-egypts-first-business-resort-redefining-standards-for-local-global-investment-pfo5br1v" },
      { label: "International Business Magazine, 29 Apr 2026", url: "https://intlbm.com/2026/04/29/waterway-launches-w55-redefining-standards-for-global-investment/" },
    ],
  },

  lmd: {
    en: {
      heading: "What should companies know about LMD?",
      facts: [
        { label: "Company", value: "Landmark Developments (LMD), known on portals as Landmark Sabbour" },
        { label: "Leadership", value: "Eng. Amr Sultan, Founder and CEO" },
        { label: "Flagship", value: "One Ninety, New Cairo: 344,315 m², about $1 billion" },
        { label: "Office tenants", value: "AAIB headquarters (24,000 m²), PwC Middle East, Philip Morris Misr (signed April 2026)" },
        { label: "In operation", value: "Business Quarter phase one open since March 2025, over 2,500 people working there" },
        { label: "Investment plan", value: "Over EGP 300 billion (about $6 billion) for hospitality and residential expansion" },
      ],
      qa: [
        {
          q: "Who works at One Ninety Business Quarter?",
          a: "One Ninety's Business Quarter, at the corner of 90th Street and the Ring Road next to the One Ninety monorail station, opened its first phase in March 2025. Its anchor tenants are the headquarters of the Arab African International Bank (24,000 m², about 2,000 staff) and PwC Middle East. Philip Morris Misr signed in April 2026 to move its Egypt headquarters there. For a company that wants a recognised corporate address with large neighbours, it is one of the few delivered options in New Cairo.",
        },
        {
          q: "What else is inside One Ninety?",
          a: "Besides the offices, the 344,315 m² project includes the Cairo Design District, an urban park, W Cairo Residences and a W Cairo hotel. The buildings use EV charging, solar panels and water recycling; the PwC building adds demand-controlled ventilation and motion-sensor lighting. No green-building certificate has been announced, so ask for the building's own specifications if your company reports on ESG.",
        },
        {
          q: "Does LMD have other office projects?",
          a: "Yes. Stei8ht in New Cairo is a mixed-use project with a business district of modular offices, conference rooms and outdoor working pods (EGP 30 billion investment). Three Sixty in New Cairo is a business and leisure park with offices, clinics and retail. On the west side, LMD launched Being in New Zayed.",
        },
      ],
      sourcesTitle: SOURCES_EN,
      asOf: AS_OF_EN,
    },
    ar: {
      heading: "ما الذي تحتاج الشركات إلى معرفته عن LMD؟",
      facts: [
        { label: "الشركة", value: "Landmark Developments (LMD)، وتُعرف في بوابات العقارات باسم Landmark Sabbour" },
        { label: "القيادة", value: "المهندس عمرو سلطان، المؤسس والرئيس التنفيذي" },
        { label: "المشروع الرئيسي", value: "One Ninety في القاهرة الجديدة: 344,315 م² بتكلفة نحو مليار دولار" },
        { label: "المستأجرون", value: "المقر الرئيسي للبنك العربي الأفريقي الدولي (24,000 م²) وPwC الشرق الأوسط وفيليب موريس مصر (تعاقدت في أبريل 2026)" },
        { label: "قيد التشغيل", value: "المرحلة الأولى من Business Quarter تعمل منذ مارس 2025 ويعمل بها أكثر من 2,500 موظف" },
        { label: "خطة الاستثمار", value: "أكثر من 300 مليار جنيه (نحو 6 مليارات دولار) للتوسع الفندقي والسكني" },
      ],
      qa: [
        {
          q: "من الشركات الموجودة في One Ninety Business Quarter؟",
          a: "افتُتحت المرحلة الأولى من Business Quarter في One Ninety، عند تقاطع شارع التسعين مع الطريق الدائري بجوار محطة مونوريل One Ninety، في مارس 2025. ومن أبرز مستأجريها المقر الرئيسي للبنك العربي الأفريقي الدولي (24,000 م² ونحو 2,000 موظف) وشركة PwC الشرق الأوسط، كما تعاقدت فيليب موريس مصر في أبريل 2026 على نقل مقرها الرئيسي إليه. وهو من الخيارات القليلة المُسلَّمة في القاهرة الجديدة للشركات التي تبحث عن عنوان مؤسسي معروف بجوار شركات كبرى.",
        },
        {
          q: "ماذا يضم مشروع One Ninety أيضًا؟",
          a: "إلى جانب المكاتب، يضم المشروع الممتد على 344,315 م² منطقة Cairo Design District وحديقة حضرية ووحدات W Cairo Residences وفندق W Cairo. وتعتمد المباني على شواحن للسيارات الكهربائية وألواح شمسية وإعادة تدوير المياه، ويضيف مبنى PwC تهوية يُتحكم فيها حسب الإشغال وإضاءة بحساسات حركة. ولم تُعلن شهادة مبانٍ خضراء حتى الآن، لذا اطلب مواصفات المبنى إذا كانت شركتك تُعد تقارير الاستدامة.",
        },
        {
          q: "هل لدى LMD مشروعات إدارية أخرى؟",
          a: "نعم. فمشروع Stei8ht في القاهرة الجديدة مشروع متعدد الاستخدامات يضم منطقة أعمال بمكاتب مرنة وقاعات اجتماعات ومساحات عمل خارجية (باستثمارات 30 مليار جنيه)، ومشروع Three Sixty في القاهرة الجديدة مجمع أعمال وترفيه يضم مكاتب وعيادات ومحلات. وفي غرب القاهرة أطلقت LMD مشروع Being في الشيخ زايد الجديدة.",
        },
      ],
      sourcesTitle: SOURCES_AR,
      asOf: AS_OF_AR,
    },
    sources: [
      { label: "Zawya, PwC moves into One Ninety, 2025", url: "https://www.zawya.com/en/press-release/companies-news/pwc-middle-east-moving-into-its-smart-office-building-marks-the-first-major-handover-at-one-ninety-si1pevzi" },
      { label: "Invest-Gate, Business Quarter phase one, 20 Mar 2025", url: "https://invest-gate.me/features/lmd-announces-completion-of-phase-one-of-business-quarter-at-one-ninety-in-new-cairo/" },
      { label: "Egygate News, Philip Morris Misr at One Ninety, 29 Apr 2026", url: "https://www.egygatenews.com/2026/04/lmd-welcomes-philip-morris-misr-to-one.html" },
      { label: "Zawya Projects, LMD $6bn plan", url: "https://www.zawya.com/en/projects/construction/egypts-lmd-targets-6bln-investments-for-hospitality-and-residential-expansion-qjbmdflw" },
    ],
  },

  marakez: {
    en: {
      heading: "What should companies know about MARAKEZ?",
      facts: [
        { label: "Owner", value: "Fawaz AlHokair Group, the Saudi mall developer and operator" },
        { label: "In Egypt since", value: "2015" },
        { label: "Office campus", value: "Mindhaus in District 5: about 240,000 m² built-up, operating since early 2022" },
        { label: "Expansion", value: "EGP 3 billion facility from KFH-Egypt to add 17,000 m² of offices to Mindhaus" },
        { label: "District 5", value: "New Katameya on the Cairo–Sokhna road; over EGP 15 billion investment" },
        { label: "Known tenants", value: "Azadea Group, Red Bull, Adidas, Breadfast, Sigma Contractors, LA7 (2022)" },
      ],
      qa: [
        {
          q: "What is Mindhaus and who is it for?",
          a: "Mindhaus is the office campus inside MARAKEZ's District 5 in New Cairo: about 240,000 m² built-up, laid out as low-rise modules (110 modules on 50,000 m² of land) with offices for sale and for lease. It has been operating since early 2022, and companies such as Azadea Group, Red Bull, Adidas, Breadfast and Sigma Contractors moved in early. It suits companies that want a campus feel with green space rather than a tower.",
        },
        {
          q: "Is it hard to find space in Mindhaus?",
          a: "Demand has been strong: MARAKEZ took an EGP 3 billion (about $63 million) facility from Kuwait Finance House–Egypt in January 2026 to add 17,000 m² of office space to the campus, and reported a tenant waiting list. If you need a specific size there, start early and ask PLACES to track both the existing buildings and the expansion.",
        },
        {
          q: "How big is District 5?",
          a: "Sources differ: the company's 2022 release gives 268 acres, while Zawya's 2025–2026 coverage describes a 200-acre development. Either way it is one of New Cairo's largest mixed-use projects, combining District 5 Residences (handovers since end-2021), the D5M retail destination (open since 2022) and the Mindhaus offices.",
        },
      ],
      sourcesTitle: SOURCES_EN,
      asOf: AS_OF_EN,
    },
    ar: {
      heading: "ما الذي تحتاج الشركات إلى معرفته عن مراكز؟",
      facts: [
        { label: "المالك", value: "مجموعة فواز الحكير السعودية لتطوير وتشغيل المراكز التجارية" },
        { label: "في مصر منذ", value: "2015" },
        { label: "المجمع الإداري", value: "Mindhaus داخل District 5: نحو 240,000 م² مساحة مبنية، ويعمل منذ أوائل 2022" },
        { label: "التوسع", value: "تمويل بقيمة 3 مليارات جنيه من بيت التمويل الكويتي مصر لإضافة 17,000 م² مكاتب إلى Mindhaus" },
        { label: "District 5", value: "القطامية الجديدة على طريق القاهرة السخنة، باستثمارات تتجاوز 15 مليار جنيه" },
        { label: "من المستأجرين", value: "Azadea Group وRed Bull وAdidas وBreadfast وSigma Contractors وLA7 (2022)" },
      ],
      qa: [
        {
          q: "ما هو Mindhaus ولمن يناسب؟",
          a: "Mindhaus هو المجمع الإداري داخل District 5 من مراكز في القاهرة الجديدة، بمساحة مبنية تقارب 240,000 م²، ومصمم على هيئة مبانٍ منخفضة الارتفاع (110 مبنى على 50,000 م² من الأرض) تضم مكاتب للبيع وللإيجار. ويعمل منذ أوائل 2022، وانتقلت إليه مبكرًا شركات مثل Azadea Group وRed Bull وAdidas وBreadfast وSigma Contractors. ويناسب الشركات التي تفضل بيئة عمل وسط المساحات الخضراء بدلًا من الأبراج.",
        },
        {
          q: "هل يصعب العثور على مساحة في Mindhaus؟",
          a: "الطلب عليه مرتفع، إذ حصلت مراكز في يناير 2026 على تمويل بقيمة 3 مليارات جنيه (نحو 63 مليون دولار) من بيت التمويل الكويتي مصر لإضافة 17,000 م² من المكاتب إلى المجمع، مع وجود قائمة انتظار للمستأجرين. فإذا كنت تحتاج إلى مساحة محددة هناك فابدأ مبكرًا، واطلب من PLACES متابعة المباني القائمة والتوسعة معًا.",
        },
        {
          q: "ما مساحة District 5؟",
          a: "تختلف المصادر في ذلك، فبيان الشركة لعام 2022 يذكر 268 فدانًا، بينما تصفه تغطية زاوية في 2025 و2026 بمشروع على 200 فدان. وفي الحالتين هو من أكبر المشروعات متعددة الاستخدامات في القاهرة الجديدة، ويجمع بين District 5 Residences (بدأ التسليم نهاية 2021) ووجهة D5M التجارية (مفتوحة منذ 2022) ومكاتب Mindhaus.",
        },
      ],
      sourcesTitle: SOURCES_AR,
      asOf: AS_OF_AR,
    },
    sources: [
      { label: "Zawya, MARAKEZ District 5 update (company release), 2022", url: "https://www.zawya.com/en/press-release/companies-news/marakez-egypts-largest-commercial-mixed-use-developer-announces-the-latest-district-five-updates-in-a-press-conference-ecitmwi3" },
      { label: "Zawya Projects, KFH-Egypt financing for District 5 offices", url: "https://www.zawya.com/en/projects/construction/egypts-marakez-secures-63mln-kfh-egypt-financing-to-expand-district-5-offices-gg77c9jn" },
      { label: "Baker McKenzie, Mindhaus expansion facility, Jan 2026", url: "https://www.bakermckenzie.com/en/newsroom/2026/01/marakez-secures-bilateral-facility-for-mindhaus-expansion" },
      { label: "CairoScene, Mindhaus office spaces", url: "https://cairoscene.com/buzz/mindhaus-offer-you-unique-office-spaces-in-the-most-tranquil-environment" },
    ],
  },

  ora: {
    en: {
      heading: "What should companies know about ORA Developers?",
      facts: [
        { label: "Founder", value: "Naguib Sawiris, Chairman and CEO of the group" },
        { label: "History", value: "Launched in 2016 as Gemini Global Development, relaunched as ORA in October 2018" },
        { label: "Egypt CEO", value: "Haitham Abdel Azim" },
        { label: "ZED East offices", value: "126,193 m² of administrative space, 22,288 m² of retail" },
        { label: "Build plan", value: "EGP 131 billion of construction over 3–5 years (announced September 2025)" },
        { label: "H1 2025 sales", value: "EGP 26.2 billion" },
      ],
      qa: [
        {
          q: "How much office space is there in ZED East?",
          a: "ZED East in New Cairo covers 332 feddans and includes 126,193 m² of administrative space, 22,288 m² of retail, a 4,833 m² cinema complex and the ZED East Sports Club of about 40 feddans, whose first phase is open. The first homes were handed over in April 2026; ORA has not yet published a handover date for the offices, so ask PLACES for the status of the specific building before planning a move.",
        },
        {
          q: "Is ZED West the same as ZED El Sheikh Zayed?",
          a: "Yes. The project many brokers call ZED West is officially ZED El Sheikh Zayed, about 165 feddans around ZED Park in West Cairo, with commercial space and offices and clinics. Listings use both names.",
        },
        {
          q: "How solid is ORA as a developer?",
          a: "ORA reported over EGP 145 billion of cumulative sales in its first six years in Egypt and EGP 26.2 billion in the first half of 2025, and announced an EGP 131 billion construction plan for the next three to five years. Outside Egypt it develops in Cyprus, Pakistan, Grenada, the UAE and Iraq, with hotels in Greece.",
        },
      ],
      sourcesTitle: SOURCES_EN,
      asOf: AS_OF_EN,
    },
    ar: {
      heading: "ما الذي تحتاج الشركات إلى معرفته عن أورا للتطوير؟",
      facts: [
        { label: "المؤسس", value: "نجيب ساويرس، رئيس مجلس إدارة المجموعة ورئيسها التنفيذي" },
        { label: "النشأة", value: "انطلقت عام 2016 باسم Gemini Global Development، وأُعيد إطلاقها باسم أورا في أكتوبر 2018" },
        { label: "الرئيس التنفيذي في مصر", value: "هيثم عبد العظيم" },
        { label: "مكاتب ZED East", value: "126,193 م² مساحات إدارية و22,288 م² مساحات تجارية" },
        { label: "خطة الإنشاء", value: "131 مليار جنيه للإنشاءات خلال 3 إلى 5 سنوات (أُعلنت في سبتمبر 2025)" },
        { label: "مبيعات النصف الأول 2025", value: "26.2 مليار جنيه" },
      ],
      qa: [
        {
          q: "كم تبلغ المساحات الإدارية في ZED East؟",
          a: "يمتد ZED East في القاهرة الجديدة على 332 فدانًا، ويضم 126,193 م² من المساحات الإدارية و22,288 م² من المساحات التجارية ومجمع سينما بمساحة 4,833 م² ونادي ZED East الرياضي على نحو 40 فدانًا افتُتحت مرحلته الأولى. وقد سُلّمت أولى الوحدات السكنية في أبريل 2026، ولم تعلن أورا بعد موعد تسليم المكاتب، لذا اسأل PLACES عن حالة المبنى المحدد قبل التخطيط للانتقال.",
        },
        {
          q: "هل ZED West هو نفسه ZED الشيخ زايد؟",
          a: "نعم. فالمشروع الذي يسميه كثير من الوسطاء ZED West اسمه الرسمي ZED El Sheikh Zayed، ويمتد على نحو 165 فدانًا حول ZED Park في غرب القاهرة، ويضم مساحات تجارية ومكاتب وعيادات. وتستخدم الإعلانات الاسمين معًا.",
        },
        {
          q: "ما مدى قوة أورا كمطور عقاري؟",
          a: "أعلنت أورا تحقيق مبيعات تراكمية تتجاوز 145 مليار جنيه خلال سنواتها الست الأولى في مصر، و26.2 مليار جنيه في النصف الأول من 2025، كما أعلنت خطة إنشاءات بقيمة 131 مليار جنيه خلال السنوات الثلاث إلى الخمس المقبلة. وخارج مصر تطور مشروعات في قبرص وباكستان وغرينادا والإمارات والعراق، إلى جانب فنادق في اليونان.",
        },
      ],
      sourcesTitle: SOURCES_AR,
      asOf: AS_OF_AR,
    },
    sources: [
      { label: "Invest-Gate, ZED East first handover, 26 Apr 2026", url: "https://invest-gate.me/news/life-begins-at-ora-ora-developers-egypt-begins-handover-of-first-homes-at-zed-east/" },
      { label: "Zawya, top 10 developers H1 2025 sales, Aug 2025", url: "https://www.zawya.com/en/business/real-estate/top-10-egyptian-developers-record-1344bln-in-h1-2025-sales-marking-47-growth-ri7j6x2e" },
      { label: "The National, ORA relaunch, Oct 2018", url: "https://www.thenationalnews.com/business/property/egypt-s-sawiris-re-launches-property-unit-with-2bn-build-target-1.776633" },
      { label: "ORA Developers, About", url: "https://oradevelopers.com/about" },
    ],
  },

  emaar: {
    en: {
      heading: "What should companies know about Emaar Misr?",
      facts: [
        { label: "Founded", value: "2005; part of Dubai's Emaar Properties" },
        { label: "Listed", value: "Egyptian Exchange since July 2015 (ticker EMFD)" },
        { label: "Chairman", value: "Mohamed Alabbar" },
        { label: "2025 net sales", value: "EGP 176 billion, a company record (+262%)" },
        { label: "2025 net profit", value: "EGP 7.5 billion; commercial leasing revenue up 43%" },
        { label: "Office hub", value: "Mivida Business Park, end of 90th Street next to the AUC, New Cairo" },
      ],
      qa: [
        {
          q: "How big is Emaar Misr?",
          a: "Emaar Misr was third among Egyptian developers by contracted sales in 2025. Its 2025 results showed record net sales of EGP 176 billion, revenue of EGP 19.8 billion and net profit of EGP 7.5 billion, and its commercial leasing revenue grew 43%. Because it is listed on the Egyptian Exchange, its results are public, which gives tenants and buyers more visibility than with most private developers.",
        },
        {
          q: "What kind of offices are in Mivida Business Park?",
          a: "Mivida Business Park sits at the end of 90th Street next to the new AUC campus. Its buildings are low-rise (ground plus three floors), with office units starting at around 70–100 m², which suits small and mid-sized companies that want a calm, landscaped setting inside a large compound with residents and services nearby. Around it, Emaar also offers office and clinic space in My Park, The Place and Downtown Mivida.",
        },
        {
          q: "Where else does Emaar Misr build?",
          a: "Besides Mivida and Mivida Gardens in New Cairo, Emaar Misr develops Uptown Cairo, Cairo Gate on the Cairo–Alex Desert Road, Belle Vie in New Zayed and Marassi and Soul on the North Coast. In 2025 it added four land plots totalling about 3,450 feddans.",
        },
      ],
      sourcesTitle: SOURCES_EN,
      asOf: AS_OF_EN,
    },
    ar: {
      heading: "ما الذي تحتاج الشركات إلى معرفته عن إعمار مصر؟",
      facts: [
        { label: "التأسيس", value: "عام 2005، وهي تابعة لشركة إعمار العقارية في دبي" },
        { label: "الإدراج", value: "مدرجة في البورصة المصرية منذ يوليو 2015 (رمز EMFD)" },
        { label: "رئيس مجلس الإدارة", value: "محمد العبار" },
        { label: "صافي مبيعات 2025", value: "176 مليار جنيه، وهو رقم قياسي للشركة (+262%)" },
        { label: "صافي ربح 2025", value: "7.5 مليار جنيه، مع نمو إيرادات التأجير التجاري 43%" },
        { label: "المركز الإداري", value: "Mivida Business Park في نهاية شارع التسعين بجوار الجامعة الأمريكية، القاهرة الجديدة" },
      ],
      qa: [
        {
          q: "ما حجم إعمار مصر؟",
          a: "جاءت إعمار مصر في المركز الثالث بين المطورين المصريين من حيث المبيعات التعاقدية في 2025، وأظهرت نتائجها لعام 2025 صافي مبيعات قياسيًا بلغ 176 مليار جنيه، وإيرادات 19.8 مليار جنيه، وصافي ربح 7.5 مليار جنيه، مع نمو إيرادات التأجير التجاري بنسبة 43%. ولأنها مدرجة في البورصة المصرية فإن نتائجها منشورة، وهو ما يمنح المستأجرين والمشترين وضوحًا أكبر مقارنة بأغلب المطورين غير المدرجين.",
        },
        {
          q: "ما نوع المكاتب في Mivida Business Park؟",
          a: "يقع Mivida Business Park في نهاية شارع التسعين بجوار الحرم الجديد للجامعة الأمريكية، ومبانيه منخفضة الارتفاع (أرضي وثلاثة أدوار) بوحدات مكتبية تبدأ من نحو 70 إلى 100 م²، وهو ما يناسب الشركات الصغيرة والمتوسطة التي تبحث عن بيئة هادئة وسط المساحات الخضراء داخل مجمع كبير تتوفر فيه الخدمات. وتقدم إعمار حوله أيضًا مكاتب وعيادات في ثلاثة مشروعات أخرى هي My Park، و The Place، و Downtown Mivida.",
        },
        {
          q: "أين تبني إعمار مصر أيضًا؟",
          a: "إلى جانب ميفيدا وميفيدا جاردنز في القاهرة الجديدة، تطور إعمار مصر مشروعات أب تاون كايرو وكايرو جيت على طريق القاهرة الإسكندرية الصحراوي وبل في في الشيخ زايد الجديدة ومراسي وسول في الساحل الشمالي. وأضافت في 2025 أربع قطع أراضٍ بإجمالي نحو 3,450 فدانًا.",
        },
      ],
      sourcesTitle: SOURCES_AR,
      asOf: AS_OF_AR,
    },
    sources: [
      { label: "Invest-Gate, Emaar Misr 2025 results, 24 Feb 2026", url: "https://invest-gate.me/?p=79618" },
      { label: "Emaar Misr, About", url: "https://www.emaarmisr.com/about-emaar/" },
      { label: "Emaar Misr IPO pricing announcement, Jun 2015", url: "https://cdn.properties.emaar.com/wp-content/uploads/2021/04/61emaar-misr-pricing-announcement.pdf" },
      { label: "Invest-Gate, Mivida Business Park phase 2, 22 Oct 2018", url: "https://invest-gate.me/news/emaar-misr-launches-2nd-phase-of-mivida-business-park/" },
    ],
  },

  morshedy: {
    en: {
      heading: "What should companies know about Morshedy Group?",
      facts: [
        { label: "Founded", value: "1983 by Mohamed Morshedy (Founder and Chairman)" },
        { label: "Track record", value: "Over 80,000 units developed, about 40,000 under development (January 2026)" },
        { label: "Delivered in 2025", value: "2,000 units" },
        { label: "Flagships", value: "Zahra (North Coast), Skyline, One Kattameya" },
        { label: "Office projects", value: "One Kattameya on the Ring Road; Gateway Business District near Katameya Road" },
        { label: "Recognition", value: "Mohamed Morshedy ranked in Forbes Middle East's Most Impactful Real Estate Leaders 2026" },
      ],
      qa: [
        {
          q: "Where are Morshedy's office projects?",
          a: "Its main office project is One Kattameya on the Ring Road, on the Maadi side next to the Ain Sokhna tunnel: a mixed-use development with homes, retail and administrative buildings, where office sizes run from about 100 m² up to whole buildings of about 7,000 m². Its Gateway Business District offers administrative and medical offices at the entrance of Katameya Road, near District 5. Both are well placed for companies whose staff live in Maadi, Katameya and New Cairo.",
        },
        {
          q: "How long has Morshedy been building?",
          a: "Since 1983, which makes it one of Egypt's longest-running developers. By January 2026 it had developed more than 80,000 units, had about 40,000 more under development and delivered 2,000 units in 2025. In February 2025 it bought Fouda Tower in Zamalek (166 m, 50 floors) to turn it into a mixed-use building with homes and a hotel.",
        },
      ],
      sourcesTitle: SOURCES_EN,
      asOf: AS_OF_EN,
    },
    ar: {
      heading: "ما الذي تحتاج الشركات إلى معرفته عن مجموعة المرشدي؟",
      facts: [
        { label: "التأسيس", value: "عام 1983 على يد محمد المرشدي (المؤسس ورئيس مجلس الإدارة)" },
        { label: "سجل الأعمال", value: "أكثر من 80,000 وحدة مطوّرة، ونحو 40,000 وحدة قيد التطوير (يناير 2026)" },
        { label: "المُسلَّم في 2025", value: "2,000 وحدة" },
        { label: "أبرز المشروعات", value: "زهرة (الساحل الشمالي) وسكاي لاين وون كاتاميا" },
        { label: "المشروعات الإدارية", value: "One Kattameya على الطريق الدائري، وGateway Business District قرب طريق القطامية" },
        { label: "التقدير", value: "إدراج محمد المرشدي في قائمة فوربس الشرق الأوسط لأكثر قادة العقارات تأثيرًا 2026" },
      ],
      qa: [
        {
          q: "أين تقع المشروعات الإدارية لمجموعة المرشدي؟",
          a: "مشروعها الإداري الرئيسي هو One Kattameya على الطريق الدائري من جهة المعادي بجوار نفق العين السخنة، وهو مشروع متعدد الاستخدامات يضم وحدات سكنية ومحلات ومباني إدارية، وتتراوح مساحات المكاتب فيه من نحو 100 م² حتى مبانٍ كاملة بنحو 7,000 م². ويقدم مشروع Gateway Business District مكاتب إدارية وطبية عند مدخل طريق القطامية بالقرب من District 5. ويتميز الموقعان بقربهما من سكن العاملين في المعادي والقطامية والقاهرة الجديدة.",
        },
        {
          q: "منذ متى تعمل مجموعة المرشدي؟",
          a: "منذ عام 1983، وهو ما يجعلها من أقدم المطورين العقاريين في مصر. وحتى يناير 2026 طوّرت أكثر من 80,000 وحدة، ولديها نحو 40,000 وحدة أخرى قيد التطوير، وسلّمت 2,000 وحدة في 2025. وفي فبراير 2025 اشترت برج فودة في الزمالك (166 مترًا و50 طابقًا) لتحويله إلى مبنى متعدد الاستخدامات يضم وحدات سكنية وفندقًا.",
        },
      ],
      sourcesTitle: SOURCES_AR,
      asOf: AS_OF_AR,
    },
    sources: [
      { label: "Forbes Middle East, Most Impactful Real Estate Leaders 2026, 10 May 2026", url: "https://www.forbesmiddleeast.com/lists/most-impactful-real-estate-leaders-2026/mohamed-morshedy/" },
      { label: "Wikipedia, Fouda Tower", url: "https://en.wikipedia.org/wiki/Fouda_Tower" },
      { label: "Gateway Business District brochure (Property Finder)", url: "https://new-projects-media.propertyfinder.com/project/8b8b3a6d-c894-44a6-be22-12aac80a367f/brochure/application/5YigyX2DEbYiVsHpvIuFgPPxLRYXFXGcOIfXC4gXbLU=/original.pdf" },
    ],
  },
};
