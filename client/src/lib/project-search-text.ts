// Names people type into Google for each project, and the one-sentence summary
// used as the page intro and the search result text. English and Arabic. Shared
// by the React page and the server render, so no "@/" imports.
//
// Names picked from Ahrefs (Egypt) and Search Console, 27 Dec 2026: people
// search the project name, in Latin letters or spelled in Arabic, far more than
// "offices in X". Leave nameEn or nameAr out when the project's own name is what
// people search. Summaries stay at 160 characters or fewer, and only repeat
// facts that are in project-notes.ts.

export interface ProjectSearchText {
  /** Better-known English name, when it differs from the project name. */
  nameEn?: string;
  /** Arabic spelling people search. */
  nameAr?: string;
  en: string;
  ar: string;
}

export const PROJECT_SEARCH_TEXT: Record<string, ProjectSearchText> = {
  "5a": {
    nameEn: "5A Waterway",
    nameAr: "5A واتر واي",
    en: "Offices in 5A by The Waterway, New Cairo, with a direct Ring Road entrance and floors large enough for a head office. See rents, sizes and parking.",
    ar: "مكاتب إدارية في مول 5A واتر واي بالتجمع الخامس، بمدخل خاص من الطريق الدائري ومساحات تكفي لمقر رئيسي. تعرّف على الإيجارات والمساحات والمواقف.",
  },
  "bavaria-town": {
    nameAr: "بافاريا تاون",
    en: "Offices in Bavaria Town on the Maadi Ring Road, at rents well below New Cairo. A practical base for teams who live in Maadi or Mokattam.",
    ar: "مكاتب إدارية في بافاريا تاون على الطريق الدائري بالمعادي، بإيجارات أقل بوضوح من التجمع الخامس. مقر عملي لفريق يسكن في المعادي أو المقطم.",
  },
  "business-plus": {
    nameAr: "بيزنس بلس",
    en: "Finished offices in Business Plus on North 90 Street, New Cairo, priced in pounds. Start with about 50 m² and grow past 1,000 m² at the same address.",
    ar: "مكاتب متشطبة في بيزنس بلس على شارع التسعين الشمالي بالتجمع الخامس، بإيجار بالجنيه. ابدأ بنحو 50 م² وتوسّع إلى أكثر من 1,000 م² في العنوان نفسه.",
  },
  "cairo-business-park": {
    nameAr: "كايرو بيزنس بارك",
    en: "Offices and whole buildings in Cairo Business Park, North 90 Street, New Cairo. Take 60 m² for a small team or about 1,200 m² with your own entrance.",
    ar: "مكاتب ومبانٍ مستقلة في كايرو بيزنس بارك على شارع التسعين الشمالي بالتجمع الخامس، من 60 م² لفريق صغير إلى مبنى كامل بنحو 1,200 م².",
  },
  "cairo-festival-city": {
    nameAr: "كايرو فيستيفال سيتي",
    en: "Offices in Cairo Festival City, New Cairo, beside more than 40 multinational companies. Compare core and shell with finished units before you choose.",
    ar: "مكاتب إدارية في كايرو فيستيفال سيتي بالتجمع الخامس، بجوار أكثر من 40 شركة متعددة الجنسيات. قارن بين الكور آند شل والمتشطب قبل أن تختار.",
  },
  "district-5": {
    nameAr: "ديستريكت 5",
    en: "Offices in District 5 by MARAKEZ, New Cairo. Low Mindhaus buildings among gardens, from about 60 m² to a whole building with its own entrance.",
    ar: "مكاتب إدارية في ديستريكت 5 من مراكز، على طريق السخنة بالتجمع الخامس. مبانٍ منخفضة وسط الحدائق، من نحو 60 م² إلى مبنى مستقل بمدخل خاص.",
  },
  downtown: {
    nameEn: "Downtown Katameya",
    nameAr: "داون تاون التجمع الخامس",
    en: "Finished offices in Downtown Katameya on South 90 Street, New Cairo, mostly 300 to 1,500 m², with shops and restaurants in the same project.",
    ar: "مكاتب متشطبة في مول داون تاون التجمع الخامس، المعروف باسم داون تاون القطامية، معظمها من 300 إلى 1,500 م² على شارع التسعين الجنوبي.",
  },
  ednc: {
    nameEn: "EDNC SODIC",
    nameAr: "EDNC سوديك",
    en: "Finished and furnished offices in EDNC by SODIC, next to AUC in New Cairo. Most are 70 to 230 m², a good size for a team of 8 to 20 people.",
    ar: "مكاتب متشطبة ومفروشة في EDNC من سوديك، بجوار الجامعة الأمريكية بالتجمع الخامس. معظمها من 70 إلى 230 م²، وتناسب فريقًا من 8 إلى 20 شخصًا.",
  },
  enawalks: {
    en: "Large furnished offices in Enawalks Mall, South 90 Street, New Cairo. Move a team of 60 or more without waiting months for a fit-out.",
    ar: "مكاتب مفروشة بمساحات كبيرة في مول Enawalks على شارع التسعين الجنوبي بالتجمع الخامس. انقل فريقًا من 60 شخصًا أو أكثر دون انتظار أشهر التشطيب.",
  },
  granoy: {
    nameAr: "جرانوي",
    en: "Small offices in Granoy Mall on North 90 Street, New Cairo, from 31 m². A real business address for a new company, a consultant or a small branch.",
    ar: "مكاتب صغيرة في جرانوي مول على شارع التسعين الشمالي بالتجمع الخامس، تبدأ من 31 م². عنوان فعلي لشركة ناشئة أو مستشار أو فرع صغير.",
  },
  kov: {
    nameEn: "KOV Mall",
    nameAr: "كوف مول",
    en: "Offices in KOV Mall, in New Cairo's Golden Square, designed by Hany Saad Innovations. A premium address for brands, design firms and family businesses.",
    ar: "مكاتب إدارية في كوف مول بالمربع الذهبي في التجمع الخامس، من تصميم Hany Saad Innovations. عنوان مميز للعلامات التجارية والشركات العائلية.",
  },
  "lake-town": {
    nameAr: "ليك تاون",
    en: "Offices in Lake Town, New Cairo, from about 60 m² and mostly priced in pounds, with garage parking for 1,064 cars and Cairo Airport 15 minutes away.",
    ar: "مكاتب إدارية في مول ليك تاون بالتجمع الخامس، من نحو 60 م² ومعظمها بالجنيه، مع جراج يتسع لعدد 1,064 سيارة ومطار القاهرة على بُعد 15 دقيقة.",
  },
  "mivida-business-park": {
    nameAr: "ميفيدا بيزنس بارك",
    en: "Offices in Mivida Business Park by Emaar, New Cairo, from about 90 m². Low buildings in a landscaped setting next to the American University.",
    ar: "مكاتب إدارية في ميفيدا بيزنس بارك من إعمار بالتجمع الخامس، من نحو 90 م². مبانٍ منخفضة وسط المساحات الخضراء بجوار الجامعة الأمريكية.",
  },
  "mivida-the-place": {
    nameAr: "ذا بليس ميفيدا",
    en: "Offices in The Place, Mivida, by Emaar in New Cairo. Six newer office buildings, with units from about 55 m² for teams that want a smaller start.",
    ar: "مكاتب إدارية في ذا بليس داخل ميفيدا بالتجمع الخامس، من إعمار. ستة مبانٍ أحدث، بمساحات تبدأ من نحو 55 م² لفريق يريد بداية أصغر.",
  },
  "north-plus": {
    nameAr: "نورث بلس",
    en: "Finished offices in North Plus Mall on North 90 Street, New Cairo, opposite The Waterway. About 130 to 470 m², to rent or to buy.",
    ar: "مكاتب متشطبة في مول نورث بلس على شارع التسعين الشمالي بالتجمع الخامس، أمام واتر واي. من نحو 130 إلى 470 م²، للإيجار أو التملك.",
  },
  "one-ninety": {
    nameAr: "وان ناينتي",
    en: "Offices in One Ninety by LMD, New Cairo, with its own monorail station. PwC and the Arab African International Bank are among the neighbours.",
    ar: "مكاتب إدارية في وان ناينتي بالتجمع الخامس، من تطوير LMD، وله محطة مونوريل خاصة. ومن جيرانك فيه PwC والبنك العربي الأفريقي الدولي.",
  },
  "park-st-west": {
    nameAr: "بارك ستريت ويست",
    en: "Office space in Park St. West, Sheikh Zayed, among restaurants your clients already know. A strong fit for West Cairo clinics and consultancies.",
    ar: "مساحات إدارية في بارك ستريت ويست بالشيخ زايد، وسط مطاعم يعرفها عملاؤك بالفعل. تناسب العيادات والمكاتب الاستشارية في غرب القاهرة.",
  },
  revolve: {
    nameEn: "Revolve Mall",
    nameAr: "مول ريفولف",
    en: "A large new office address in Revolve Mall on the Tahrir Axis, New Cairo, opposite Bellagio. Space to bring several branches under one roof.",
    ar: "مقر إداري كبير وجديد في مول ريفولف على محور التحرير بالتجمع الخامس، أمام كمبوند Bellagio. مساحة تجمع فروع شركتك في مكان واحد.",
  },
  "south-gate": {
    nameAr: "ساوث جيت",
    en: "Finished offices in South Gate on South 90 Street, New Cairo, next to Future University. Mostly 80 to 140 m², with rents in pounds.",
    ar: "مكاتب متشطبة في ساوث جيت على شارع التسعين الجنوبي بالتجمع الخامس، بجوار جامعة المستقبل. معظمها من 80 إلى 140 م² بإيجار بالجنيه.",
  },
  "three-sixty": {
    nameAr: "ثري سيكستي",
    en: "Offices in Three Sixty by LMD, New Cairo, on the road to the New Capital. From about 50 m² to full buildings, core and shell or finished.",
    ar: "مكاتب إدارية في ثري سيكستي بالتجمع الخامس، من تطوير LMD، على الطريق إلى العاصمة الإدارية. من نحو 50 م² إلى مبانٍ كاملة.",
  },
  "top-90": {
    nameAr: "توب 90",
    en: "Finished and furnished offices in Top 90 Mall, directly on South 90 Street in New Cairo, from about 40 to 250 m². Banks and head offices surround it.",
    ar: "مكاتب متشطبة ومفروشة في مول توب 90، مباشرة على شارع التسعين الجنوبي بالتجمع الخامس، من نحو 40 إلى 250 م²، بين البنوك ومقرات الشركات.",
  },
  "trivium-complex": {
    nameEn: "Trivium Business Complex",
    nameAr: "تريفيوم بيزنس كومبلكس",
    en: "Offices in Trivium Business Complex, New Cairo, from 37 m² with rents in pounds. Meeting rooms in the building let you rent a smaller office.",
    ar: "مكاتب إدارية في تريفيوم بيزنس كومبلكس بالتجمع الخامس، من 37 م² بإيجار بالجنيه. وقاعات الاجتماعات في المبنى تغنيك عن استئجار مكتب أكبر.",
  },
  "trivium-square": {
    nameAr: "تريفيوم سكوير",
    en: "Finished offices in Trivium Square, New Cairo, 55 to 195 m² with rents in pounds. Cafés downstairs and the Middle Ring Road close by.",
    ar: "مكاتب متشطبة في مول تريفيوم سكوير بالتجمع الخامس، من 55 إلى 195 م² بإيجار بالجنيه، وبه مقاهٍ ومطاعم، والطريق الدائري الأوسطي قريب.",
  },
  "u-venues": {
    nameAr: "يو فينيوز",
    en: "Offices in U-Venues by El Sewedy, at the entrance to New Cairo. From about 50 m², with Arabica, La Serre and Gourmet downstairs.",
    ar: "مكاتب إدارية في مول U-Venues من السويدي للتطوير، عند مدخل التجمع الخامس. تبدأ من نحو 50 م²، وفي المبنى Arabica وLa Serre وGourmet.",
  },
  "waterway-1": {
    nameAr: "واتر واي 1",
    en: "Large finished offices in Waterway 1 on the Mohamed Naguib Axis, New Cairo. Floors of 500 to 700 m², steps from North 90 Street.",
    ar: "مكاتب كبيرة متشطبة في مول واتر واي 1 على محور محمد نجيب بالتجمع الخامس. مساحات من 500 إلى 700 م² على خطوات من شارع التسعين الشمالي.",
  },
  "waterway-2": {
    nameAr: "واتر واي 2",
    en: "Finished and furnished offices in Waterway 2 on North 90 Street, New Cairo, 218 to 479 m², with restaurants and shops downstairs for client meetings.",
    ar: "مكاتب متشطبة ومفروشة في مول واتر واي 2 على شارع التسعين الشمالي بالتجمع الخامس، من 218 إلى 479 م²، وأسفلها مطاعم ومحلات تناسب لقاءات العملاء.",
  },
  "waterway-the-view": {
    nameAr: "ذا فيو واتر واي",
    en: "Offices to own in The View by The Waterway, on South 90 Street near AUC, New Cairo. Core and shell, so you design the space around your team.",
    ar: "مكاتب للتملك في ذا فيو من واتر واي، على شارع التسعين الجنوبي قرب الجامعة الأمريكية بالتجمع الخامس. كور آند شل لتصممها كما يحتاج فريقك.",
  },
  "waterway-villas": {
    nameAr: "واتر واي فيلاز",
    en: "Core and shell office space in Waterway Villas, in New Cairo's Golden Square. Room for about 40 to 50 people, laid out the way you want.",
    ar: "مساحة إدارية كور آند شل في واتر واي فيلاز بالمربع الذهبي في التجمع الخامس. تتسع لنحو 40 إلى 50 شخصًا، وتوزعها كما تريد.",
  },
  "zed-east": {
    nameAr: "زيد إيست",
    en: "Offices to own in ZED East by ORA, New Cairo, a 332-feddan district with a sports club and a cinema complex. For buyers who plan ahead.",
    ar: "مكاتب للتملك في زيد إيست من أورا بالتجمع الخامس، على 332 فدانًا مع نادٍ رياضي ومجمع سينما في الخطة. لمن يشتري وهو يخطط للسنوات القادمة.",
  },
};
