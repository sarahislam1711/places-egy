// Hand-written notes for the project pages (27 Dec 2026), English and Arabic:
// what the project is, which companies it suits, and what to ask before signing.
// Shown on /projects/{slug} and /ar/projects/{slug}, by the React page and the
// server render, so no "@/" imports.
//
// Sources: our own developer pages and listings (service charges, parking and
// floor sizes come from units PLACES has listed), plus developer press releases
// where the comment above an entry names one. Leave out what sources disagree
// on. Sizes and prices that change belong in projectMarketFacts(), not here.

export interface ProjectNote {
  about: string;
  suits: string;
  ask: string;
}

const LATIN_NAME = /(?<![\p{Script=Latin}\d])\d*\p{Script=Latin}[\p{Script=Latin}\d&'’-]*(?:[ .&]+[\p{Script=Latin}\d][\p{Script=Latin}\d&'’-]*)*/gu;

/**
 * Keeps project and company names readable inside Arabic text. Unlike
 * arabicBidi(), the number at the end of a name stays with it ("District 5")
 * and a full stop after the name stays outside.
 */
export const isolateNames = (text: string): string => text.replace(LATIN_NAME, (m) => `\u2068${m}\u2069`);

export const PROJECT_NOTES: Record<string, { en: ProjectNote; ar: ProjectNote }> = {
  // Zawya, The Waterway launches 5A; opening December 2021 (Scoop Empire).
  "5a": {
    en: {
      about:
        "5A sits where the Ring Road meets North 90 Street, with its own entrance from the Ring Road. The developer's launch plan set aside 32,000 m² for offices, 20,000 m² for shops and restaurants, and 44,000 m² for parking. It opened in December 2021, so you can judge the building, the traffic and the neighbours in person before you commit.",
      suits:
        "It suits an established company that receives clients and has staff driving in from different parts of Cairo. Floors of 1,000 m² and more have been let here, so it can hold a full head office. If your budget is in pounds and your team is small, compare it with Trivium Complex or Business Plus first.",
      ask:
        "Ask for the service charge in writing. In units we have listed it was USD 3 per m² a month in one and USD 5 in another, on top of a rent of about USD 55. Parking came to one space for every 100 to 135 m², so count your drivers before you choose a size.",
    },
    ar: {
      about:
        "يقع 5A عند التقاء الطريق الدائري بشارع التسعين الشمالي، وله مدخل خاص من الطريق الدائري. خصصت خطة المطور عند الإطلاق 32,000 م² للمكاتب و20,000 م² للمحلات والمطاعم و44,000 م² لمواقف السيارات. افتُتح المشروع في ديسمبر 2021، لذلك يمكنك معاينة المبنى وحركة المرور والشركات المجاورة على الطبيعة قبل أن تلتزم.",
      suits:
        "يناسب الشركات القائمة التي تستقبل عملاءها في مقرها ويأتي موظفوها بالسيارة من مناطق مختلفة في القاهرة. وقد أُجّرت فيه مساحات تبلغ 1,000 م² وأكثر، وهي تكفي لمقر رئيسي كامل. أما إذا كانت ميزانيتك بالجنيه وفريقك صغيرًا، فقارنه أولًا بمشروع Trivium Complex أو Business Plus.",
      ask:
        "اطلب قيمة مصاريف الصيانة مكتوبة. ففي الوحدات التي عرضناها بلغت 3 دولارات للمتر شهريًا في وحدة و5 دولارات في أخرى، فوق إيجار يقارب 55 دولارًا. وبلغت المواقف موقفًا واحدًا لكل 100 إلى 135 م²، فاحسب عدد من يأتون بسياراتهم قبل أن تختار المساحة.",
    },
  },
  "bavaria-town": {
    en: {
      about:
        "Bavaria Town is a mixed development on the Maadi Ring Road that combines homes, offices and shops. Morshedy Group, its developer, runs its own head office from Tower 5. The Ring Road at the door links Maadi with New Cairo, and Carrefour Maadi is a few minutes away.",
      suits:
        "It suits a company whose people live in Maadi, Zahraa El Maadi or Mokattam and who would lose an hour a day commuting to 90 Street. The rents we have listed here were well below New Cairo's, which makes it worth a look for back-office teams and engineering firms. If clients expect a well-known business park, look at New Cairo instead.",
      ask:
        "Ask what the rent covers. We have listed a semi-finished office here with the service charge included, so the main extra cost was the fit-out. Visit at rush hour too, because the way on and off the Ring Road matters more here than the distance on the map.",
    },
    ar: {
      about:
        "Bavaria Town مشروع متعدد الاستخدامات على الطريق الدائري بالمعادي، يجمع بين السكن والمكاتب والمحلات. وتدير مجموعة المرشدي، مطورة المشروع، مقرها الرئيسي من البرج رقم 5 فيه. ويربط الطريق الدائري أمام المشروع المعادي بالتجمع الخامس، كما يبعد كارفور المعادي دقائق قليلة.",
      suits:
        "يناسب الشركات التي يسكن موظفوها في المعادي أو زهراء المعادي أو المقطم، ويضيع منهم وقت طويل يوميًا في الطريق إلى شارع التسعين. والإيجارات التي عرضناها هنا أقل بوضوح من إيجارات التجمع الخامس، لذلك يستحق المعاينة لفرق الدعم الإداري والمكاتب الهندسية. أما إذا كان عملاؤك يتوقعون عنوانًا في بيزنس بارك معروف، فالتجمع الخامس أنسب.",
      ask:
        "اسأل عمّا يشمله الإيجار. فقد عرضنا هنا مكتبًا نصف تشطيب بإيجار يشمل الصيانة، فكانت التكلفة الإضافية الأساسية هي التشطيب. وعاين المكان في ساعة الذروة أيضًا، لأن سهولة الدخول من الطريق الدائري والخروج إليه أهم هنا من المسافة على الخريطة.",
    },
  },
  "business-plus": {
    en: {
      about:
        "Business Plus is an office building by Catalyst on North 90 Street, facing the road to Al Rehab. Catalyst also built North Plus on the same street, so the two are easy to view in one trip. The units we have listed here were delivered finished, which means no months of fit-out before you move.",
      suits:
        "It suits small and mid-sized companies that want a 90 Street address priced in pounds. The range is wide, from offices of about 50 m² to floors of more than 1,000 m², so a growing team can expand without changing its address. For a green campus with low buildings, compare it with District 5.",
      ask:
        "Ask about the service charge. On the larger units we have listed it was EGP 100 per m² a month on top of a rent of EGP 1,200, which adds about 8%. Confirm the number of parking spaces as well: a 225 m² office we listed came with two.",
    },
    ar: {
      about:
        "Business Plus مبنى إداري من تطوير كاتاليست على شارع التسعين الشمالي، في مواجهة الطريق المؤدي إلى الرحاب. وللمطور نفسه مشروع North Plus على الشارع ذاته، لذلك يسهل أن تعاين المشروعين في زيارة واحدة. والوحدات التي عرضناها هنا كانت متشطبة، أي أنك لا تنتظر أشهر التشطيب قبل الانتقال.",
      suits:
        "يناسب الشركات الصغيرة والمتوسطة التي تريد عنوانًا على شارع التسعين بإيجار بالجنيه. والمساحات متنوعة، من مكاتب تبلغ نحو 50 م² إلى مساحات تتجاوز 1,000 م²، فيمكن للفريق أن يتوسع دون أن يغيّر عنوانه. وإذا كنت تفضل مباني منخفضة وسط المساحات الخضراء، فقارنه بمشروع District 5.",
      ask:
        "اسأل عن مصاريف الصيانة. ففي المساحات الكبيرة التي عرضناها بلغت 100 جنيه للمتر شهريًا فوق إيجار قدره 1,200 جنيه، أي زيادة تقارب 8%. وتأكد كذلك من عدد مواقف السيارات، فقد عرضنا مكتبًا مساحته 225 م² ومعه موقفان.",
    },
  },
  // Zawya press release, Misr Italia fourth-floor offices, delivery 2026.
  "cairo-business-park": {
    en: {
      about:
        "Cairo Business Park is a dedicated office park by Misr Italia on North 90 Street. It covers 75,615 m² with 42 office buildings, a 130-room Hilton hotel and an 8,700 m² retail area. The developer has also been adding fourth-floor offices, from 55 to more than 300 m², with delivery announced for 2026.",
      suits:
        "It suits two very different tenants: a small team that needs 60 to 100 m², and a large company that wants a building to itself. We have listed standalone buildings of about 1,200 m² here, on a ground floor and three upper floors with a basement. If you want shops and restaurants at the door from day one, compare it with Mivida or 5A.",
      ask:
        "Ask which building the unit is in and whether the building is occupied yet, and if it is on the new fourth floor, ask whether it is ready. Where our listings here stated the service charge, it was included in the rent. Check that yours says so too, and that it covers cooling and security after hours.",
    },
    ar: {
      about:
        "Cairo Business Park مجمع مخصص للمكاتب من تطوير مصر إيطاليا على شارع التسعين الشمالي. يمتد على 75,615 م² ويضم 42 مبنى إداريًا وفندق هيلتون بسعة 130 غرفة ومنطقة تجارية مساحتها 8,700 م². كما يضيف المطور مكاتب في الدور الرابع بمساحات من 55 إلى أكثر من 300 م²، وأعلن تسليمها في 2026.",
      suits:
        "يناسب نوعين مختلفين من المستأجرين: فريقًا صغيرًا يحتاج من 60 إلى 100 م²، وشركة كبيرة تريد مبنى مستقلًا. وقد عرضنا هنا مباني مستقلة بمساحة نحو 1,200 م²، من دور أرضي وثلاثة أدوار متكررة وبدروم. وإذا كنت تريد المحلات والمطاعم على باب مكتبك من اليوم الأول، فقارنه بمشروع Mivida أو 5A.",
      ask:
        "اسأل عن المبنى الذي تقع فيه الوحدة، وهل بدأ إشغاله، وإذا كانت في الدور الرابع الجديد فاسأل هل هي جاهزة. وحيثما ذُكرت الصيانة في الوحدات التي عرضناها هنا، كانت مشمولة في الإيجار، فتأكد من أن عقدك ينص على ذلك، وأنها تغطي التكييف والأمن بعد ساعات العمل.",
    },
  },
  "cairo-festival-city": {
    en: {
      about:
        "Cairo Festival City is Al-Futtaim's 3 million m² district at the entrance to New Cairo from the Ring Road. Its Business District has 259,000 m² of offices. More than 40 multinational companies work there, among them Procter & Gamble, Allianz and Air France KLM, with about 26,000 employees.",
      suits:
        "It suits regional offices and companies that report to a head office abroad, because the address, the neighbours and the building standards need no explaining. Staff have a large mall within the same district. You pay for that: most of the larger units are priced in dollars, so if your income is in pounds, compare the pound-priced offices in Business Plus or EDNC.",
      ask:
        "Ask whether the unit is core and shell or finished before you compare prices. The core and shell offices we have listed were USD 40 per m² plus USD 3 for the service charge. Finished ones ran from USD 38 to 70, and some of them cost less than an unfinished office. Compare several before you pay for a fit-out.",
    },
    ar: {
      about:
        "Cairo Festival City منطقة متكاملة من تطوير الفطيم على مساحة 3 ملايين م² عند مدخل التجمع الخامس من الطريق الدائري. ويضم حي الأعمال فيها 259,000 م² من المكاتب، تعمل بها أكثر من 40 شركة متعددة الجنسيات، منها Procter & Gamble وAllianz وAir France KLM، بنحو 26,000 موظف.",
      suits:
        "تناسب المكاتب الإقليمية والشركات التابعة لإدارة خارج مصر، لأن العنوان والشركات المجاورة ومستوى المباني لا تحتاج إلى شرح. ويجد الموظفون مولًا كبيرًا في المنطقة نفسها. لكن لهذا المستوى ثمنه، فمعظم المساحات الكبيرة مسعّرة بالدولار. وإذا كان دخل شركتك بالجنيه، فقارنها بالمكاتب المسعّرة بالجنيه في Business Plus أو EDNC.",
      ask:
        "اسأل هل الوحدة كور آند شل أم متشطبة قبل أن تقارن الأسعار. فمكاتب الكور آند شل التي عرضناها كانت بسعر 40 دولارًا للمتر إضافة إلى 3 دولارات للصيانة. أما المتشطبة فتراوحت بين 38 و70 دولارًا، وكان بعضها أقل سعرًا من مكتب غير متشطب. فقارن بين أكثر من وحدة قبل أن تدفع تكلفة التشطيب.",
    },
  },
  "district-5": {
    en: {
      about:
        "District 5 is MARAKEZ's mixed-use district on the Cairo-Sokhna Highway. Its offices are called Mindhaus: low buildings set among gardens, operating since early 2022. Red Bull, Adidas, Azadea and Breadfast were among the first companies to move in. The D5M retail area opened the same year.",
      suits:
        "It suits a company that prefers a campus to a tower. You can start with about 60 m² and later take a whole building of about 600 m² with your own entrance. It is also one of the easier choices for a pound budget. If most of your team comes by public transport or your clients are on 90 Street, compare it with One Ninety, which has a monorail station beside it.",
      ask:
        "Ask whether the unit is in the campus or the strip of separate buildings, because privacy and visibility differ. Many buildings are handed over as core and shell, so add the fit-out cost and its time to your plan. Where our listings stated the service charge, it was usually included, but one unit added 10%.",
    },
    ar: {
      about:
        "District 5 مشروع متعدد الاستخدامات من تطوير مراكز على طريق القاهرة السخنة. وتحمل مكاتبه اسم Mindhaus، وهي مبانٍ منخفضة الارتفاع وسط الحدائق تعمل منذ أوائل 2022. ومن أوائل الشركات التي انتقلت إليها Red Bull وAdidas وAzadea وBreadfast. وافتُتحت منطقة D5M التجارية في العام نفسه.",
      suits:
        "يناسب الشركات التي تفضل بيئة مفتوحة على الأبراج. يمكنك أن تبدأ بنحو 60 م²، ثم تنتقل لاحقًا إلى مبنى مستقل بمساحة نحو 600 م² ومدخل خاص بك. وهو كذلك من الخيارات الأسهل لميزانية بالجنيه. أما إذا كان معظم فريقك يستخدم المواصلات العامة أو كان عملاؤك على شارع التسعين، فقارنه بمشروع One Ninety الذي تجاوره محطة مونوريل.",
      ask:
        "اسأل هل الوحدة داخل المجمع أم في شريط المباني المستقلة، لأن الخصوصية ووضوح اللافتة يختلفان. وتُسلَّم مبانٍ كثيرة بنظام الكور آند شل، فأضف تكلفة التشطيب ومدته إلى خطتك. وحيثما ذُكرت الصيانة في الوحدات التي عرضناها، كانت مشمولة غالبًا، لكن إحدى الوحدات أضافت 10%.",
    },
  },
  downtown: {
    en: {
      about:
        "Downtown, also known as Downtown Katameya, is an El Hazek development on South 90 Street that combines offices with shops and restaurants. The group has been building since 1979. The offices we have listed here were finished, and most were between 300 and 1,500 m².",
      suits:
        "It suits a company of 30 people or more that wants to move into finished space on 90 Street without managing a fit-out. Shops and restaurants downstairs help with client visits and staff lunches. It is less suited to a small team, because units under 200 m² rarely come up. For those, look at Trivium Square or Granoy.",
      ask:
        "Rents here are usually quoted in dollars, at about USD 30 to 35 per m² in the units we have listed. Ask which exchange rate the contract uses and on what date. The service charge was included in most of them, though one large unit added USD 3 per m². Ask about parking early, because a 350 m² office came with two spaces.",
    },
    ar: {
      about:
        "Downtown، المعروف أيضًا باسم Downtown Katameya، مشروع من تطوير مجموعة الحازق على شارع التسعين الجنوبي، يجمع بين المكاتب والمحلات والمطاعم. وتعمل المجموعة في التطوير والبناء منذ 1979. والمكاتب التي عرضناها هنا كانت متشطبة، وتراوحت مساحة معظمها بين 300 و1,500 م².",
      suits:
        "يناسب الشركات التي يبلغ عدد موظفيها 30 أو أكثر، وتريد الانتقال إلى مساحة متشطبة على شارع التسعين دون أن تدير أعمال تشطيب. وتفيد المحلات والمطاعم أسفل المكاتب في استقبال العملاء واستراحة الموظفين. وهو أقل ملاءمة للفرق الصغيرة، لأن الوحدات الأقل من 200 م² نادرًا ما تتوفر فيه، ولهذه الفرق ننصح بمعاينة Trivium Square أو Granoy.",
      ask:
        "تُسعَّر الإيجارات هنا غالبًا بالدولار، وبلغت نحو 30 إلى 35 دولارًا للمتر في الوحدات التي عرضناها. فاسأل عن سعر الصرف الذي يعتمده العقد وتاريخ احتسابه. وكانت الصيانة مشمولة في معظمها، مع وحدة كبيرة أضيف إليها 3 دولارات للمتر. واسأل عن المواقف مبكرًا، فقد كان مع مكتب مساحته 350 م² موقفان فقط.",
    },
  },
  // Zawya press release, SODIC EDNC opening September 2024.
  ednc: {
    en: {
      about:
        "EDNC is SODIC's office and retail complex on 90 Street, next to the American University in Cairo. It has 85,000 m² of offices and shops, including 40,000 m² of office space to let. SODIC set its retail opening for September 2024, with a promenade, restaurants, a supermarket and a theatre in the plan.",
      suits:
        "It suits a team of 8 to 20 people that wants a finished or furnished office in a place clients enjoy visiting. Most of the offices we have listed were between 70 and 230 m². Being next to the university also helps companies that hire graduates and interns. If you need a full floor of 1,000 m² or more, start with One Ninety or 5A.",
      ask:
        "Ask what is included in a furnished unit, item by item, because two offices of the same size here can differ by EGP 200 per m² a month. The service charge was included in most of the units that stated it. A 73 m² office came with one parking space, so agree on extra spaces before you sign.",
    },
    ar: {
      about:
        "EDNC مجمع مكاتب ومحلات من تطوير سوديك على شارع التسعين، بجوار الجامعة الأمريكية بالقاهرة. تبلغ مساحته 85,000 م² من المكاتب والمحلات، منها 40,000 م² من المساحات المكتبية القابلة للتأجير. وحددت سوديك سبتمبر 2024 لافتتاح الجزء التجاري، وتشمل خطته ممشى ومطاعم وسوبرماركت ومسرحًا.",
      suits:
        "يناسب فريقًا من 8 إلى 20 شخصًا يريد مكتبًا متشطبًا أو مفروشًا في مكان يرتاح إليه العملاء. فمعظم المكاتب التي عرضناها تراوحت بين 70 و230 م². كما تفيد مجاورة الجامعة الشركات التي توظف الخريجين والمتدربين. وإذا كنت تحتاج إلى دور كامل بمساحة 1,000 م² أو أكثر، فابدأ بمشروع One Ninety أو 5A.",
      ask:
        "اطلب قائمة تفصيلية بما تشمله الوحدة المفروشة، فقد يصل الفرق بين مكتبين بالمساحة نفسها هنا إلى 200 جنيه للمتر شهريًا. وكانت الصيانة مشمولة في معظم الوحدات التي ذُكرت فيها. وكان مع مكتب مساحته 73 م² موقف واحد، لذلك اتفق على أي مواقف إضافية قبل التوقيع.",
    },
  },
  enawalks: {
    en: {
      about:
        "Enawalks is a mixed-use project by Arabella on South 90 Street, with offices, shops and restaurants. Regus runs a serviced office centre here, which means you can rent meeting rooms or a few extra desks in the same building when you need them. The American University is close by.",
      suits:
        "It suits a company of 60 people or more that needs to move quickly. The furnished offices we have listed here ran from 800 to 2,200 m², a size that usually takes months to fit out. For a small team, the serviced centre or a finished unit in EDNC is the more practical start.",
      ask:
        "Ask who owns the furniture, who maintains it and what condition it must be in when you leave. Put all three in the contract. Parking differs a lot too. One furnished office of 1,100 m² came with at least 11 spaces and another of 1,035 m² with five. The service charge was still to be confirmed on some units.",
    },
    ar: {
      about:
        "Enawalks مشروع متعدد الاستخدامات من تطوير أرابيلا على شارع التسعين الجنوبي، يضم المكاتب والمحلات والمطاعم. وتدير Regus فيه مركزًا للمكاتب المجهزة بالخدمات، فيمكنك استئجار قاعات اجتماعات أو مكاتب إضافية في المبنى نفسه عند الحاجة. والجامعة الأمريكية قريبة منه.",
      suits:
        "يناسب الشركات التي يبلغ عدد موظفيها 60 أو أكثر وتحتاج إلى الانتقال سريعًا. فالمكاتب المفروشة التي عرضناها هنا تراوحت بين 800 و2,200 م²، وهي مساحات يستغرق تجهيزها عادةً عدة أشهر. أما الفريق الصغير، فالأنسب له أن يبدأ بمركز المكاتب المجهزة أو بوحدة متشطبة في EDNC.",
      ask:
        "اسأل عن مالك الأثاث، ومن يتولى صيانته، والحالة التي يجب أن تسلّمه بها عند المغادرة، واكتب هذه البنود الثلاثة في العقد. وتختلف المواقف كثيرًا أيضًا، فقد كان مع مكتب مفروش مساحته 1,100 م² ما لا يقل عن 11 موقفًا، ومع آخر مساحته 1,035 م² خمسة مواقف. وكانت مصاريف الصيانة في بعض الوحدات غير محددة بعد.",
    },
  },
  granoy: {
    en: {
      about:
        "Granoy is a mixed-use building by Upwyde on North 90 Street, minutes from the Ring Road and the Suez Road. It has a ground floor and four upper floors, with shops and offices in the same building. Units start at 31 m², which is smaller than most offices we list on 90 Street.",
      suits:
        "It suits a new company, a consultant or a branch of two to five people that needs a real address without paying for space it will not use. It also suits a buyer who wants to own an office at a lower total price. Once you pass about ten people, compare it with Trivium Square or Business Plus.",
      ask:
        "In a unit this small, ask how much of the area is usable once shared corridors are taken out. Two offices of 31 m² on paper can fit a different number of desks. Ask about visitor parking too, because the shops in the building share it with your clients.",
    },
    ar: {
      about:
        "Granoy مبنى متعدد الاستخدامات من تطوير Upwyde على شارع التسعين الشمالي، على بُعد دقائق من الطريق الدائري وطريق السويس. يتكون من دور أرضي وأربعة أدوار، ويضم محلات ومكاتب في المبنى نفسه. وتبدأ مساحاته من 31 م²، وهي أصغر من معظم المكاتب التي نعرضها على شارع التسعين.",
      suits:
        "يناسب الشركة الناشئة أو المستشار أو الفرع الذي يعمل به من شخصين إلى خمسة، ويحتاج إلى عنوان فعلي دون أن يدفع مقابل مساحة لن يستخدمها. ويناسب كذلك من يريد تملك مكتب بسعر إجمالي أقل. وعندما يتجاوز فريقك نحو عشرة أشخاص، قارنه بمشروع Trivium Square أو Business Plus.",
      ask:
        "في وحدة بهذه المساحة، اسأل عن المساحة الصافية بعد خصم الممرات المشتركة. فقد يتسع مكتبان مساحة كل منهما 31 م² في العقد لعدد مختلف من المكاتب. واسأل أيضًا عن مواقف الزوار، لأن محلات المبنى تشترك فيها مع عملائك.",
    },
  },
  kov: {
    en: {
      about:
        "KOV is a small retail and office destination by Larz in the Golden Square, designed by Hany Saad Innovations. Its three buildings cover about 4,500 m², and one of them is the developer's own head office. Ayadina, Gourmet and Kriss are among the restaurants and shops, and there is a co-working space on site.",
      suits:
        "It suits a brand, a design firm or a family business that sees its office as part of its image. Large homes and compounds surround it, so senior staff who live nearby have a short drive. It is a premium choice: the 800 m² office we have listed was asking well above a normal New Cairo rent. For the same size at a lower rate, look at Three Towers.",
      ask:
        "Ask about noise and parking in the evening, when the restaurants are busiest. Leave room to negotiate as well. The asking rent for the 800 m² office we listed came down from EGP 3,000 to EGP 2,700 per m² a month.",
    },
    ar: {
      about:
        "KOV وجهة صغيرة للمحلات والمكاتب من تطوير لارز في منطقة المربع الذهبي، ومن تصميم Hany Saad Innovations. يتكون المشروع من ثلاثة مبانٍ على نحو 4,500 م²، أحدها المقر الرئيسي للمطور نفسه. ومن مطاعمه ومحلاته Ayadina وGourmet وKriss، كما يضم مساحة عمل مشتركة.",
      suits:
        "يناسب العلامات التجارية ومكاتب التصميم والشركات العائلية التي ترى مقرها جزءًا من صورتها. وتحيط به مجمعات سكنية كبيرة، فيصل إليه المديرون المقيمون في المنطقة سريعًا. وهو خيار مرتفع السعر، فالمكتب الذي عرضناه بمساحة 800 م² كان أعلى بوضوح من الإيجار المعتاد في التجمع الخامس. وإذا كنت تريد المساحة نفسها بسعر أقل، فعاين Three Towers.",
      ask:
        "اسأل عن الضوضاء ومواقف السيارات في المساء، حين تزدحم المطاعم. واترك مجالًا للتفاوض كذلك، فالمكتب الذي عرضناه بمساحة 800 م² انخفض سعره المطلوب من 3,000 إلى 2,700 جنيه للمتر شهريًا.",
    },
  },
  "lake-town": {
    en: {
      about:
        "Lake Town is an El Hazek development on the Bin Zayed Axis, about 15 minutes from Cairo International Airport. Offices share two upper floors and a ground floor with shops, clinics and a hypermarket, and the garage holds 1,064 cars.",
      suits:
        "It suits small companies whose clients arrive by car, such as accountants, insurers and medical suppliers. Offices from about 60 m² come up regularly, and most rents are in pounds. It is not a corporate business park. If you want large companies as neighbours, compare it with Cairo Business Park.",
      ask:
        "Ask whether the unit is in Lake Town itself or in Lake Town Business Square, because the names are used loosely and the sizes differ. Check the delivery condition too: finished, semi-finished and core and shell units are all on offer, and the lowest rent is often the one that still needs work.",
    },
    ar: {
      about:
        "Lake Town مشروع من تطوير مجموعة الحازق على محور بن زايد، على بُعد نحو 15 دقيقة من مطار القاهرة الدولي. يتكون من دور أرضي ودورين، وتشترك فيه المكاتب مع المحلات والعيادات وهايبر ماركت، ويتسع جراجه لعدد 1,064 سيارة.",
      suits:
        "يناسب الشركات الصغيرة التي يصل إليها عملاؤها بالسيارة، مثل مكاتب المحاسبة والتأمين وموردي المستلزمات الطبية. وتتوفر فيه بانتظام مكاتب تبدأ من نحو 60 م²، ومعظم إيجاراته بالجنيه. لكنه ليس بيزنس بارك مخصصًا للشركات الكبرى، فإذا كنت تريدها بجوارك فقارنه بمشروع Cairo Business Park.",
      ask:
        "اسأل هل الوحدة في Lake Town نفسه أم في Lake Town Business Square، لأن الاسمين يُستخدمان دون تمييز والمساحات مختلفة. وتأكد من حالة التسليم أيضًا، فالوحدات المعروضة منها المتشطب ونصف التشطيب والكور آند شل، وغالبًا ما يكون الإيجار الأقل للوحدة التي ما زالت تحتاج إلى أعمال.",
    },
  },
  "mivida-business-park": {
    en: {
      about:
        "Mivida Business Park is Emaar Misr's office park at the end of 90 Street, next to the American University. The buildings are low, a ground floor and three upper floors, and they stand inside the landscaped Mivida community. Emaar is listed on the Egyptian Exchange, so its results are public and easy to check.",
      suits:
        "It suits a company of 10 to 50 people that wants a quiet, well-kept setting with services on hand. Offices usually start at about 90 m², and there are larger floors for a head office. If you need something smaller, The Place inside Mivida starts lower. If the budget is tight, compare District 5.",
      ask:
        "Some rents here are in pounds and others in dollars, so convert both on the same day before you compare. Where our listings stated the service charge, it was usually included. Parking is worth negotiating. A 370 m² office came with ten spaces, and so did one of 1,570 m².",
    },
    ar: {
      about:
        "Mivida Business Park مجمع إداري من تطوير إعمار مصر في نهاية شارع التسعين، بجوار الجامعة الأمريكية. مبانيه منخفضة، من دور أرضي وثلاثة أدوار، وتقع داخل مجتمع Mivida وسط المساحات الخضراء. وإعمار مدرجة في البورصة المصرية، فنتائجها منشورة ويسهل الاطلاع عليها.",
      suits:
        "يناسب الشركات التي يتراوح عدد موظفيها بين 10 و50، وتريد مكانًا هادئًا معتنى به والخدمات قريبة منه. وتبدأ المكاتب عادةً من نحو 90 م²، مع مساحات أكبر للمقرات الرئيسية. وإذا كنت تحتاج إلى مساحة أصغر، فمساحات The Place داخل Mivida تبدأ من أقل من ذلك. وإذا كانت الميزانية محدودة، فقارنه بمشروع District 5.",
      ask:
        "بعض الإيجارات هنا بالجنيه وبعضها بالدولار، فحوّلها بسعر اليوم نفسه قبل المقارنة. وحيثما ذُكرت الصيانة في الوحدات التي عرضناها، كانت مشمولة غالبًا. وتستحق المواقف أن تكون بندًا في التفاوض، فقد كان مع مكتب مساحته 370 م² عشرة مواقف، ومع آخر مساحته 1,570 م² العدد نفسه.",
    },
  },
  "mivida-linea": {
    en: {
      about:
        "Mivida Linea is an office building by Emaar Misr in Mivida, off South 90 Street. It is one of several Emaar office addresses there, alongside Mivida Business Park and The Place. The offices we have listed here were 760 m² each, on the ground and third floors, handed over as semi-finished or core and shell.",
      suits:
        "It suits a company of 50 to 80 people that wants one large space and plans to design it. A single space keeps every department together, which split units cannot do. If you want to move in within weeks, look for a finished office in Mivida Business Park or The Place.",
      ask:
        "Add the fit-out to your budget before you compare the rent with finished space, and ask for a rent-free period while the work is done. The 760 m² office we listed for rent had a service charge of EGP 120 per m² a month on top of the rent, and seven parking spaces. Ask how many more you can lease.",
    },
    ar: {
      about:
        "Mivida Linea مبنى إداري من تطوير إعمار مصر في Mivida قرب شارع التسعين الجنوبي. وهو أحد عناوين إعمار الإدارية هناك، إلى جانب Mivida Business Park وThe Place. والمكاتب التي عرضناها هنا كانت مساحة كل منها 760 م²، في الدورين الأرضي والثالث، بتسليم نصف تشطيب أو كور آند شل.",
      suits:
        "يناسب شركة يتراوح عدد موظفيها بين 50 و80، وتريد مساحة واحدة كبيرة تصممها بنفسها. فالمساحة الواحدة تجمع الإدارات كلها في مكان واحد، وهو ما لا تحققه الوحدات المتفرقة. أما إذا كنت تريد الانتقال خلال أسابيع، فابحث عن مكتب متشطب في Mivida Business Park أو The Place.",
      ask:
        "أضف تكلفة التشطيب إلى ميزانيتك قبل أن تقارن الإيجار بمساحة متشطبة، واطلب فترة سماح معفاة من الإيجار أثناء الأعمال. وكانت مصاريف الصيانة للمكتب الذي عرضناه للإيجار بمساحة 760 م² تبلغ 120 جنيهًا للمتر شهريًا فوق الإيجار، ومعه سبعة مواقف. فاسأل عن عدد المواقف الإضافية التي يمكنك استئجارها.",
    },
  },
  // Innovo, completion and handover of The Place, 3 February 2025.
  "mivida-the-place": {
    en: {
      about:
        "The Place is Emaar Misr's newer office address inside Mivida, a group of six office buildings. The contractor announced its handover in February 2025. The buildings were delivered as core and shell, and most of the offices we have listed since then were already finished.",
      suits:
        "It suits a small team that wants the Mivida setting at a smaller size. Offices start at about 55 m², and we have listed spaces of up to 4,000 m² for a head office. If you want neighbours who have been settled for years, look at Mivida Business Park.",
      ask:
        "Units delivered as core and shell are finished one by one, so quality can differ from door to door. View at least two before you decide, and check the air conditioning and wiring. Where our listings stated the service charge, it was usually included. Fit-out may still be going on next door, so ask what is planned on your floor.",
    },
    ar: {
      about:
        "The Place عنوان إداري أحدث من إعمار مصر داخل Mivida، ويتكون من ستة مبانٍ إدارية. وأعلنت شركة المقاولات تسليمه في فبراير 2025. سُلّمت المباني بنظام الكور آند شل، لكن معظم المكاتب التي عرضناها بعد ذلك كانت متشطبة بالفعل.",
      suits:
        "يناسب الفرق الصغيرة التي تريد بيئة Mivida بمساحة أقل. تبدأ المكاتب من نحو 55 م²، كما عرضنا فيه مساحات تصل إلى 4,000 م² للمقرات الرئيسية. وإذا كنت تفضل مجاورة شركات مستقرة منذ سنوات، فعاين Mivida Business Park.",
      ask:
        "الوحدات المسلَّمة كور آند شل تُشطَّب كل منها على حدة، لذلك قد تختلف الجودة من مكتب إلى آخر. عاين وحدتين على الأقل قبل القرار، وافحص التكييف والكهرباء. وحيثما ذُكرت الصيانة في الوحدات التي عرضناها، كانت مشمولة غالبًا. وقد تستمر أعمال التشطيب في الوحدات المجاورة، فاسأل عمّا هو مخطط في الدور الذي تختاره.",
    },
  },
  "north-plus": {
    en: {
      about:
        "North Plus is an office building by Catalyst on North 90 Street, directly opposite The Waterway. The restaurants and cafés of The Waterway are across the road. The offices we have listed here were finished, on the first to fourth floors.",
      suits:
        "It suits a company of 15 to 50 people that wants to buy or rent a finished office on a main road. Sizes have run from about 130 to 470 m². It also suits investors, because we have listed units here with a tenant already in place. For smaller offices from the same developer, look at Business Plus.",
      ask:
        "If you are buying, ask for the yearly service charge as well as the price. It was EGP 400,000 a year for a 466 m² office we listed, or about EGP 860 per m². Four parking spaces came with that unit. If a tenant is already in place, ask to read the lease and see proof of payment.",
    },
    ar: {
      about:
        "North Plus مبنى إداري من تطوير كاتاليست على شارع التسعين الشمالي، أمام The Waterway مباشرة. فمطاعم The Waterway ومقاهيه على الجانب الآخر من الطريق. والمكاتب التي عرضناها هنا كانت متشطبة، من الدور الأول إلى الرابع.",
      suits:
        "يناسب الشركات التي يتراوح عدد موظفيها بين 15 و50، وتريد شراء مكتب متشطب أو استئجاره على طريق رئيسي. وتراوحت المساحات بين نحو 130 و470 م². ويناسب المستثمرين أيضًا، فقد عرضنا فيه وحدات مؤجرة بالفعل. وللمكاتب الأصغر من المطور نفسه، عاين Business Plus.",
      ask:
        "إذا كنت مشتريًا، فاسأل عن مصاريف الصيانة السنوية إلى جانب السعر. فقد بلغت 400,000 جنيه سنويًا لمكتب عرضناه بمساحة 466 م²، أي نحو 860 جنيهًا للمتر، ومعه أربعة مواقف. وإذا كانت الوحدة مؤجرة، فاطلب الاطلاع على عقد الإيجار وما يثبت سداد المستأجر.",
    },
  },
  // Daily News Egypt, 23 March 2025; tenants also on /developers/lmd.
  "one-ninety": {
    en: {
      about:
        "One Ninety is LMD's 345,000 m² project where 90 Street meets the Ring Road, connected to its own monorail station. The first phase of its Business Quarter was completed in March 2025. The Arab African International Bank has its 24,000 m² head office here, and PwC Middle East has moved in.",
      suits:
        "It suits a company that wants to be seen next to well-known names, and one whose staff would use the monorail. Offices range from about 55 m² to a whole building. It is one of the more expensive addresses in New Cairo, so if the location matters more to you than the neighbours, compare 5A, which is also beside the Ring Road.",
      ask:
        "Most offices we have listed here were core and shell and priced in dollars, from USD 30 to 45 per m². Where the service charge was stated, it was included. Add the fit-out and its time to that figure. Ask which phase the unit is in and what is still being built around it, because the project is opening in stages.",
    },
    ar: {
      about:
        "One Ninety مشروع من تطوير LMD على مساحة 345,000 م² عند التقاء شارع التسعين بالطريق الدائري، ويتصل بمحطة مونوريل تحمل اسمه. اكتملت المرحلة الأولى من حي الأعمال Business Quarter في مارس 2025. ويضم المشروع المقر الرئيسي للبنك العربي الأفريقي الدولي بمساحة 24,000 م²، كما انتقلت إليه PwC الشرق الأوسط.",
      suits:
        "يناسب الشركة التي تريد أن تجاور أسماء معروفة، والشركة التي سيستخدم موظفوها المونوريل. وتتراوح المكاتب بين نحو 55 م² ومبنى كامل. وهو من العناوين الأعلى سعرًا في التجمع الخامس، فإذا كان الموقع أهم لديك من الشركات المجاورة، فقارنه بمشروع 5A القريب من الطريق الدائري أيضًا.",
      ask:
        "معظم المكاتب التي عرضناها هنا كانت كور آند شل ومسعّرة بالدولار، من 30 إلى 45 دولارًا للمتر، وحيثما ذُكرت الصيانة كانت مشمولة. أضف إلى ذلك تكلفة التشطيب ومدته. واسأل عن المرحلة التي تقع فيها الوحدة وعمّا يزال قيد الإنشاء حولها، لأن المشروع يُفتتح على مراحل.",
    },
  },
  // almotawwer.com, Park St. Developments portfolio, 21 December 2026.
  "park-st-west": {
    en: {
      about:
        "Park St. West is a dining, retail and medical destination in Sheikh Zayed, fully open since 2021. It stands on 16,000 m² of land with 75,000 m² built. Sachi, Em Sherif Café and Brunch & Cake are among its restaurants, so it is a place many of your clients already know.",
      suits:
        "It suits a company based in West Cairo that meets clients often: a private clinic group, a consultancy or a regional sales office. Offices rarely come up here. The one we have listed was 359 m² and finished. If most of your staff live east of the Nile, an office in New Cairo will save them the crossing.",
      ask:
        "Ask how office staff enter and park when the restaurants are full, and whether your spaces are reserved. Ask for access hours in writing as well, because a dining destination does not run on office hours. The office we listed asked for three months' rent in advance and a two-month deposit.",
    },
    ar: {
      about:
        "Park St. West وجهة للمطاعم والمحلات والخدمات الطبية في الشيخ زايد، تعمل بالكامل منذ 2021. تقوم على أرض مساحتها 16,000 م² بمساحة مبنية تبلغ 75,000 م². ومن مطاعمها Sachi وEm Sherif Café وBrunch & Cake، فهي مكان يعرفه كثير من عملائك بالفعل.",
      suits:
        "تناسب الشركات العاملة في غرب القاهرة التي تلتقي عملاءها كثيرًا، مثل مجموعات العيادات والمكاتب الاستشارية ومكاتب المبيعات الإقليمية. ونادرًا ما تتوفر فيها مكاتب، والمكتب الذي عرضناه كان متشطبًا بمساحة 359 م². أما إذا كان معظم موظفيك يسكنون شرق النيل، فإن مكتبًا في التجمع الخامس يوفر عليهم الطريق.",
      ask:
        "اسأل كيف يدخل موظفو المكاتب ويوقفون سياراتهم حين تمتلئ المطاعم، وهل المواقف محجوزة لك. واطلب مواعيد الدخول مكتوبة أيضًا، لأن وجهة المطاعم لا تعمل وفق مواعيد المكاتب. وكان المكتب الذي عرضناه يتطلب مقدمًا قدره إيجار ثلاثة أشهر وتأمينًا قدره إيجار شهرين.",
    },
  },
  // Zawya Projects, Revolve Mall; delivery status as on /developers/town-writers.
  revolve: {
    en: {
      about:
        "Revolve is a 15,000 m² mixed project by Town Writers near North 90 Street, planned with 152 office units, 36 retail units and 62 hotel units. The developer reported construction at 88% in 2025. It is a new building, so you would be among its first tenants.",
      suits:
        "It suits a large company that wants to bring several offices into one new address. The space we have listed here is 4,300 m², finished, which is enough for about 350 to 430 people at 10 to 12 m² each. If you need to move in this quarter, compare finished floors in 5A or Three Towers.",
      ask:
        "Ask for the handover date in the contract, with a penalty if it slips, and visit the site to see what is finished. On a new building, also ask who will manage it, what the first-year service charge is based on, and when the lifts, power and fibre lines go live.",
    },
    ar: {
      about:
        "Revolve مشروع متعدد الاستخدامات من تطوير تاون رايترز على مساحة 15,000 م² قرب شارع التسعين الشمالي، وتشمل خطته 152 وحدة إدارية و36 وحدة تجارية و62 وحدة فندقية. وأعلن المطور وصول نسبة الإنشاء إلى 88% في 2025. ولأنه مبنى جديد، ستكون من أوائل مستأجريه.",
      suits:
        "يناسب شركة كبيرة تريد جمع عدة مكاتب في عنوان جديد واحد. فالمساحة التي عرضناها هنا تبلغ 4,300 م² متشطبة، وتكفي نحو 350 إلى 430 موظفًا بمعدل 10 إلى 12 م² للفرد. وإذا كنت تحتاج إلى الانتقال خلال أسابيع، فقارنه بالمساحات المتشطبة في 5A أو Three Towers.",
      ask:
        "اطلب كتابة موعد التسليم في العقد مع غرامة تأخير، وزر الموقع لترى ما اكتمل منه. وفي المباني الجديدة، اسأل أيضًا عن الجهة التي ستدير المبنى، وعلى أي أساس حُسبت مصاريف الصيانة في السنة الأولى، ومتى تعمل المصاعد والكهرباء وخطوط الألياف الضوئية.",
    },
  },
  "south-gate": {
    en: {
      about:
        "South Gate is a mixed-use building by Wealth on South 90 Street, next to Future University. The project covers 4,700 m² with shops and offices. Wealth was founded in 2002 by an engineer and has two other projects on 90 Street, Elev 8 and At 9.",
      suits:
        "It suits a company of 8 to 15 people that wants a finished office on South 90 Street at a pound rent. Most of the offices we have listed were around 80 to 140 m². It also suits an investor looking for a small unit with a tenant in it. For a large head office with a campus around it, look at District 5.",
      ask:
        "If you are buying for income, check the numbers behind the return. A 118 m² unit we listed at EGP 20.65 million earned EGP 118,000 a month, or 6.9% a year before tax and empty months. Ask when that lease ends. If you are renting, ask whether the service charge is included, as it was in one unit we listed.",
    },
    ar: {
      about:
        "South Gate مبنى متعدد الاستخدامات من تطوير ويلث على شارع التسعين الجنوبي، بجوار جامعة المستقبل. يمتد المشروع على 4,700 م²، ويضم محلات ومكاتب. وتأسست ويلث عام 2002 على يد مهندس، ولها مشروعان آخران على شارع التسعين هما Elev 8 وAt 9.",
      suits:
        "يناسب شركة يتراوح عدد موظفيها بين 8 و15، وتريد مكتبًا متشطبًا على شارع التسعين الجنوبي بإيجار بالجنيه. فمعظم المكاتب التي عرضناها تراوحت بين نحو 80 و140 م². ويناسب كذلك المستثمر الذي يبحث عن وحدة صغيرة مؤجرة بالفعل. وللمقر الكبير وسط مساحات مفتوحة، عاين District 5.",
      ask:
        "إذا كنت تشتري من أجل الدخل، فراجع الأرقام وراء العائد. فقد عرضنا وحدة مساحتها 118 م² بسعر 20.65 مليون جنيه ودخل شهري 118,000 جنيه، أي 6.9% سنويًا قبل الضرائب وفترات الخلو. واسأل عن تاريخ انتهاء عقد المستأجر. وإذا كنت مستأجرًا، فاسأل هل الصيانة مشمولة في الإيجار.",
    },
  },
  "three-sixty": {
    en: {
      about:
        "Three Sixty is a business and leisure park by LMD in the Golden Square, on the Bin Zayed Axis. It covers about 55,000 m², with offices, clinics and shops around a wide pedestrian promenade. The axis links New Cairo with the New Administrative Capital.",
      suits:
        "It suits a company that works with ministries or contractors in the New Capital but wants its staff to stay in New Cairo. Offices start at about 50 m², and there are full buildings for a head office. If you need to be on 90 Street itself, compare One Ninety from the same developer.",
      ask:
        "Many units here are core and shell, so the rent you see is before the fit-out. In our listings most pound rents ran from EGP 1,000 to EGP 1,500 per m². Where the service charge was stated, it was included. A finished office here can cost the same rent as an unfinished one, so ask for both before you plan a fit-out.",
    },
    ar: {
      about:
        "Three Sixty مجمع أعمال وترفيه من تطوير LMD في المربع الذهبي على محور بن زايد. يمتد على نحو 55,000 م²، وتتوزع مكاتبه وعياداته ومحلاته حول ممشى واسع. ويربط المحور التجمع الخامس بالعاصمة الإدارية الجديدة.",
      suits:
        "يناسب الشركات التي تتعامل مع الوزارات أو شركات المقاولات في العاصمة الإدارية، وتريد أن يبقى موظفوها في التجمع الخامس. تبدأ المكاتب من نحو 50 م²، وتتوفر مبانٍ كاملة للمقرات الرئيسية. وإذا كان وجودك على شارع التسعين نفسه ضروريًا، فقارنه بمشروع One Ninety من المطور نفسه.",
      ask:
        "كثير من الوحدات هنا كور آند شل، فالإيجار المعروض لا يشمل التشطيب. وتراوح معظم الإيجارات بالجنيه في الوحدات التي عرضناها بين 1,000 و1,500 جنيه للمتر، وحيثما ذُكرت الصيانة كانت مشمولة. وقد يتساوى إيجار مكتب متشطب هنا مع آخر غير متشطب، فاسأل عن النوعين قبل أن تخطط للتشطيب.",
    },
  },
  "three-towers": {
    en: {
      about:
        "Three Towers is an office building by Emaar Misr in New Cairo. What sets it apart is size. The offices we have listed here started at 400 m² and went up to 2,140 m², most of them finished or furnished, on the lower floors.",
      suits:
        "It suits a company of 40 people or more that wants large, ready space without paying in dollars. In our listings the rents were in pounds, at about EGP 1,200 to EGP 1,600 per m². A team under 30 will find better sizes in Mivida Business Park or The Place, also by Emaar.",
      ask:
        "Ask about the service charge first, because here it is usually added to the rent. In most units that stated it, it was 10%, and in a 1,000 m² office it was a fixed EGP 70,000 a month. Parking is limited for floors this large. That same office came with six spaces, so plan staff transport early.",
    },
    ar: {
      about:
        "Three Towers مبنى إداري من تطوير إعمار مصر في التجمع الخامس. وأكثر ما يميزه مساحاته الكبيرة، فالمكاتب التي عرضناها هنا بدأت من 400 م² ووصلت إلى 2,140 م²، ومعظمها متشطب أو مفروش وفي الأدوار الأولى.",
      suits:
        "يناسب الشركات التي يبلغ عدد موظفيها 40 أو أكثر، وتريد مساحة كبيرة جاهزة دون أن تدفع بالدولار. فالإيجارات في الوحدات التي عرضناها كانت بالجنيه، بنحو 1,200 إلى 1,600 جنيه للمتر. أما الفريق الذي يقل عن 30 شخصًا فسيجد مساحات أنسب في Mivida Business Park أو The Place، وهما من تطوير إعمار أيضًا.",
      ask:
        "ابدأ بالسؤال عن مصاريف الصيانة، لأنها تضاف هنا إلى الإيجار غالبًا. ففي معظم الوحدات التي ذُكرت فيها بلغت 10%، وفي مكتب مساحته 1,000 م² كانت مبلغًا ثابتًا قدره 70,000 جنيه شهريًا. والمواقف محدودة لمساحات بهذا الحجم، فقد كان مع المكتب نفسه ستة مواقف، لذلك خطط لانتقالات الموظفين مبكرًا.",
    },
  },
  "top-90": {
    en: {
      about:
        "Top 90 is Amer Group's office and retail building on South 90 Street in the Fifth Settlement. Amer Group has been developing since 1985 and is best known for the Porto resorts. Banks, financial institutions and company head offices surround it on the same street.",
      suits:
        "It suits a small or mid-sized company that wants a finished or furnished office directly on South 90 Street. The sizes we have listed ran from about 40 to 250 m². If you are choosing between buying and renting, both have been on offer here. For a quieter setting away from the main road, compare Mivida Business Park.",
      ask:
        "Ask for the currency before you compare. A furnished 250 m² office we listed was priced at USD 38 per m² a month with the service charge included, while smaller finished offices were priced in pounds, at about EGP 950 to EGP 1,200. Check what the furniture is worth to you. The furnished office came with two parking spaces and asked for a three-month deposit.",
    },
    ar: {
      about:
        "Top 90 مبنى للمكاتب والمحلات من تطوير عامر جروب على شارع التسعين الجنوبي في التجمع الخامس. وتعمل عامر جروب في التطوير منذ 1985، واشتهرت بمنتجعات بورتو. وتحيط به على الشارع نفسه البنوك والمؤسسات المالية ومقرات الشركات.",
      suits:
        "يناسب الشركات الصغيرة والمتوسطة التي تريد مكتبًا متشطبًا أو مفروشًا على شارع التسعين الجنوبي مباشرة. وتراوحت المساحات التي عرضناها بين نحو 40 و250 م². وإذا كنت تفاضل بين الشراء والإيجار، فقد عُرض النوعان هنا. وإذا كنت تفضل مكانًا أهدأ بعيدًا عن الطريق الرئيسي، فقارنه بمشروع Mivida Business Park.",
      ask:
        "اسأل عن العملة قبل المقارنة. فقد عرضنا مكتبًا مفروشًا مساحته 250 م² بسعر 38 دولارًا للمتر شهريًا شاملًا الصيانة، بينما كانت المكاتب المتشطبة الأصغر بالجنيه، بنحو 950 إلى 1,200 جنيه للمتر. فقدّر قيمة الأثاث بالنسبة لك. وكان مع الوحدة المفروشة موقفان، وبلغ التأمين المطلوب إيجار ثلاثة أشهر.",
    },
  },
  "trivium-complex": {
    en: {
      about:
        "Trivium Complex, also called Trivium Business Complex, is Inma's 8,500 m² building between North and South 90 Street. Offices share it with clinics, shops and meeting rooms, so a small company can hold its client meetings in the building without renting a larger office.",
      suits:
        "It suits a company of 4 to 20 people. Offices start at 37 m² and most of the units we have listed were under 210 m², finished, with rents in pounds. If you want newer retail and more outdoor space, compare Trivium Square.",
      ask:
        "The service charge had not been confirmed on some of the units we have listed here, so get the figure before you agree on the rent. Ask how the meeting rooms are booked and whether they cost extra. Clinics bring steady visitor traffic, so look at the lifts and the entrance at midday.",
    },
    ar: {
      about:
        "Trivium Complex، ويُعرف أيضًا باسم Trivium Business Complex، مبنى من تطوير إنماء على مساحة 8,500 م² بين شارعي التسعين الشمالي والجنوبي. وتشترك فيه المكاتب مع العيادات والمحلات وقاعات الاجتماعات، فيمكن للشركة الصغيرة أن تعقد اجتماعاتها مع العملاء في المبنى دون أن تستأجر مكتبًا أكبر.",
      suits:
        "يناسب الشركات التي يتراوح عدد موظفيها بين 4 و20. تبدأ المكاتب من 37 م²، ومعظم الوحدات التي عرضناها كانت أقل من 210 م² ومتشطبة وبإيجار بالجنيه. وإذا كنت تريد مساحات خارجية أوسع، فقارنه بمشروع Trivium Square.",
      ask:
        "لم تكن مصاريف الصيانة محددة في بعض الوحدات التي عرضناها هنا، فاحصل على الرقم قبل أن تتفق على الإيجار. واسأل عن طريقة حجز قاعات الاجتماعات وهل لها رسوم. ولأن العيادات تجذب زوارًا طوال اليوم، راقب المصاعد والمدخل في وقت الظهيرة.",
    },
  },
  "trivium-square": {
    en: {
      about:
        "Trivium Square is Inma's larger project on North 90 Street, with a front onto the Mohamed Naguib Axis. It has a strip of shops, restaurants and cafés, an office complex and landscaped open space. The Middle Ring Road is close, which helps staff coming from Nasr City or Maadi.",
      suits:
        "It suits a company of 5 to 20 people that wants a finished office and a pound rent. The offices we have listed ran from 55 to 195 m². We have also listed a let unit here with a stated return of 8.9% a year, which makes it worth a look for investors. For an office under 50 m², compare Trivium Complex.",
      ask:
        "Ask whether your windows face the road, the shops or the inside, because light, noise and signage are different. Ask for the service charge in writing, since it was not confirmed on every unit we have listed. If you are buying a let unit, compare its rent with what similar offices ask today before you trust the return.",
    },
    ar: {
      about:
        "Trivium Square المشروع الأكبر لشركة إنماء على شارع التسعين الشمالي، وله واجهة على محور محمد نجيب. ويضم شريطًا من المحلات والمطاعم والمقاهي ومجمعًا إداريًا ومساحات مفتوحة منسقة. والطريق الدائري الأوسطي قريب، وهو ما يسهّل وصول الموظفين من مدينة نصر والمعادي.",
      suits:
        "يناسب الشركات التي يتراوح عدد موظفيها بين 5 و20، وتريد مكتبًا متشطبًا بإيجار بالجنيه. وتراوحت المكاتب التي عرضناها بين 55 و195 م². كما عرضنا فيه وحدة مؤجرة بعائد سنوي معلن قدره 8.9%، ولذلك يستحق المعاينة من المستثمرين. وإذا كنت تحتاج إلى مكتب أقل من 50 م²، فقارنه بمشروع Trivium Complex.",
      ask:
        "اسأل هل تطل نوافذك على الطريق أم على المحلات أم على الداخل، لأن الإضاءة والضوضاء ومكان اللافتة تختلف. واطلب قيمة الصيانة مكتوبة، فلم تكن محددة في كل الوحدات التي عرضناها. وإذا كنت تشتري وحدة مؤجرة، فقارن إيجارها بما تطلبه المكاتب المشابهة اليوم قبل أن تعتمد على العائد المعلن.",
    },
  },
  "u-venues": {
    en: {
      about:
        "U-Venues is the first project by El Sewedy Developments, a sister company of Elsewedy Electric. It stands at the entrance to New Cairo near District 5, with direct access from the Cairo-Sokhna Highway. It has 20,000 m² of shops and restaurants and 15,000 m² of offices. %Arabica, La Serre and Gourmet are among the tenants.",
      suits:
        "It suits a company that wants a newer building, a strong restaurant line-up downstairs and quick access from the highway. Offices start at about 50 m². It is priced as a premium address, so if you like the location but not the rent, compare District 5 next door, where many offices are priced in pounds.",
      ask:
        "Work with the full monthly figure. The offices we have listed asked about USD 45 per m² finished and USD 40 as core and shell, and a service charge of USD 5 per m² came on top. For 100 m² finished, that is USD 5,000 a month, not 4,500. Ask which exchange rate the contract uses.",
    },
    ar: {
      about:
        "U-Venues أول مشروعات السويدي للتطوير، الشركة الشقيقة لـElsewedy Electric. يقع عند مدخل التجمع الخامس قرب District 5، وله وصول مباشر من طريق القاهرة السخنة. ويضم 20,000 م² من المحلات والمطاعم و15,000 م² من المكاتب. ومن مستأجريه Arabica وLa Serre وGourmet.",
      suits:
        "يناسب الشركة التي تريد مبنى أحدث ومطاعم معروفة أسفل المكتب ووصولًا سريعًا من الطريق السريع. وتبدأ المكاتب من نحو 50 م². وأسعاره في الفئة المرتفعة، فإذا أعجبك الموقع ولم يناسبك الإيجار، فقارنه بمشروع District 5 المجاور، حيث تُسعَّر مكاتب كثيرة بالجنيه.",
      ask:
        "احسب التكلفة الشهرية كاملة. فالمكاتب التي عرضناها كانت بنحو 45 دولارًا للمتر متشطبة و40 دولارًا كور آند شل، تضاف إليها صيانة قدرها 5 دولارات للمتر. أي أن مكتبًا متشطبًا مساحته 100 م² يكلف 5,000 دولار شهريًا لا 4,500. واسأل عن سعر الصرف الذي يعتمده العقد.",
    },
  },
  "waterway-1": {
    en: {
      about:
        "Waterway 1 is a retail and office strip by The Waterway Developments on the Mohamed Naguib Axis. The developer also built 5A and Waterway 2. The offices we have listed here were large and finished, at 500 and 700 m².",
      suits:
        "It suits a company of 45 to 70 people that wants one finished floor in a low building, with restaurants within reach. Both rent and sale have been on offer. If you need less than 300 m², look at Waterway 2, where smaller offices come up more often.",
      ask:
        "Rents we have listed here were USD 45 per m² a month with the service charge included, so ask for that inclusion in the contract. The sale price we listed was EGP 220,000 per m², payable in cash, which rules out instalments. Ask about reserved parking, because shops and restaurants share the same street.",
    },
    ar: {
      about:
        "Waterway 1 شريط من المحلات والمكاتب من تطوير ذا ووتر واي على محور محمد نجيب، وللمطور أيضًا مشروعا 5A وWaterway 2. والمكاتب التي عرضناها هنا كانت كبيرة ومتشطبة، بمساحتي 500 و700 م².",
      suits:
        "يناسب الشركات التي يتراوح عدد موظفيها بين 45 و70، وتريد مساحة واحدة متشطبة في مبنى منخفض والمطاعم قريبة منها. وقد عُرضت فيه مكاتب للإيجار وأخرى للبيع. وإذا كنت تحتاج إلى أقل من 300 م²، فعاين Waterway 2 حيث تتوفر المكاتب الأصغر أكثر.",
      ask:
        "كانت الإيجارات التي عرضناها هنا 45 دولارًا للمتر شهريًا شاملة الصيانة، فاطلب النص على ذلك في العقد. أما سعر البيع فكان 220,000 جنيه للمتر نقدًا، أي دون تقسيط. واسأل عن المواقف المحجوزة، لأن المحلات والمطاعم تشترك في الشارع نفسه.",
    },
  },
  "waterway-2": {
    en: {
      about:
        "Waterway 2 is a retail and office strip by The Waterway Developments on North 90 Street, facing North Plus. The offices sit above shops and restaurants. The units we have listed here were finished or furnished, from 218 to 479 m², and one was a private second floor made of two connected offices.",
      suits:
        "It suits a company of 20 to 45 people that wants a finished office and a well-known address for client meetings. A private floor gives you your own reception without paying for a whole building. If the dollar rent is too high, North Plus and Business Plus are on the same street and priced in pounds.",
      ask:
        "The same floor can be quoted in pounds or in dollars, so ask for both and compare them on the day. In our listings the dollar rent was about USD 50 per m² a month, and the service charge was not confirmed on every unit. Agree on that figure, and on evening parking, before you pay a deposit.",
    },
    ar: {
      about:
        "Waterway 2 شريط من المحلات والمكاتب من تطوير ذا ووتر واي على شارع التسعين الشمالي، أمام North Plus. تعلو مكاتبه المحلات والمطاعم. والوحدات التي عرضناها هنا كانت متشطبة أو مفروشة، من 218 إلى 479 م²، ومنها دور ثانٍ خاص يتكون من مكتبين متصلين.",
      suits:
        "يناسب الشركات التي يتراوح عدد موظفيها بين 20 و45، وتريد مكتبًا متشطبًا وعنوانًا معروفًا لاستقبال العملاء. ويمنحك الدور الخاص استقبالًا مستقلًا دون أن تدفع إيجار مبنى كامل. وإذا كان الإيجار بالدولار مرتفعًا عليك، فمشروعا North Plus وBusiness Plus على الشارع نفسه وأسعارهما بالجنيه.",
      ask:
        "قد يُعرض الدور نفسه بالجنيه أو بالدولار، فاطلب السعرين وقارنهما في اليوم نفسه. وبلغ الإيجار بالدولار في الوحدات التي عرضناها نحو 50 دولارًا للمتر شهريًا، ولم تكن الصيانة محددة في كل وحدة. فاتفق على قيمتها وعلى مواقف المساء قبل أن تدفع التأمين.",
    },
  },
  "waterway-the-view": {
    en: {
      about:
        "The View is a business park by The Waterway Developments on South 90 Street, close to the American University in Cairo. The developer also built 5A and the Waterway strips in New Cairo. The office we have listed here was core and shell on the second floor, 129 m², for sale.",
      suits:
        "It suits a company that plans to stay for years and prefers to own and design its office. It also suits an investor who wants a unit near the university. If you want to rent and move in soon, EDNC is on the same side of the university and has finished offices for rent.",
      ask:
        "The unit we listed asked EGP 240,000 per m² as core and shell, so the fit-out comes on top of that. Ask for the handover date, the payment terms and the yearly service charge together, then compare the total with a finished office. If you plan to let it, ask what similar finished offices nearby earn.",
    },
    ar: {
      about:
        "The View مشروع بيزنس بارك من تطوير ذا ووتر واي على شارع التسعين الجنوبي، بالقرب من الجامعة الأمريكية بالقاهرة. وللمطور نفسه 5A ومشروعات Waterway الأخرى في التجمع الخامس. والمكتب الذي عرضناه هنا كان للبيع، كور آند شل في الدور الثاني بمساحة 129 م².",
      suits:
        "يناسب الشركة التي تخطط للبقاء سنوات، وتفضل أن تتملك مكتبها وتصممه بنفسها. ويناسب كذلك المستثمر الذي يريد وحدة قريبة من الجامعة. أما إذا كنت تريد الاستئجار والانتقال قريبًا، فمشروع EDNC بجوار الجامعة أيضًا وفيه مكاتب متشطبة للإيجار.",
      ask:
        "كان السعر المطلوب للوحدة التي عرضناها 240,000 جنيه للمتر كور آند شل، أي أن التشطيب يضاف إليه. فاسأل عن موعد التسليم وشروط السداد ومصاريف الصيانة السنوية معًا، ثم قارن الإجمالي بمكتب متشطب. وإذا كنت تنوي تأجيره، فاسأل عن إيجار المكاتب المتشطبة المشابهة القريبة.",
    },
  },
  "waterway-villas": {
    en: {
      about:
        "Waterway Villas is a strip of shops and offices by The Waterway Developments in the Golden Square, New Cairo. In April 2026 the developer launched W55, a 55-feddan business destination, on the land opposite, so more offices, shops and serviced apartments are planned across the road.",
      suits:
        "It suits a company that wants to design its own space away from 90 Street itself. The office we have listed was 500 m², core and shell, enough for about 40 to 50 people. If you need a main-road address with passing trade, Waterway 2 on North 90 Street is the better fit.",
      ask:
        "The rent we listed was USD 40 per m² a month before any fit-out, so ask for a rent-free period and a lease long enough to repay what you spend. Five years is a sensible starting point. Ask what construction is planned on the W55 side and how it will affect access.",
    },
    ar: {
      about:
        "Waterway Villas شريط من المحلات والمكاتب من تطوير ذا ووتر واي في المربع الذهبي بالتجمع الخامس. وفي أبريل 2026 أطلق المطور مشروع W55، وهو وجهة أعمال على 55 فدانًا، على الأرض المقابلة، أي أن مزيدًا من المكاتب والمحلات والشقق الفندقية مخطط على الجانب الآخر من الطريق.",
      suits:
        "يناسب الشركة التي تريد أن تصمم مساحتها بنفسها بعيدًا عن شارع التسعين. فالمكتب الذي عرضناه كان كور آند شل بمساحة 500 م²، ويكفي نحو 40 إلى 50 شخصًا. وإذا كنت تحتاج إلى عنوان على طريق رئيسي، فمشروع Waterway 2 على شارع التسعين الشمالي أنسب.",
      ask:
        "كان الإيجار الذي عرضناه 40 دولارًا للمتر شهريًا قبل التشطيب، فاطلب فترة سماح معفاة من الإيجار، وعقدًا مدته كافية لتسترد ما تنفقه، وخمس سنوات نقطة بداية معقولة. واسأل عن أعمال البناء المخططة في جهة W55 وتأثيرها في الدخول والخروج.",
    },
  },
  "zed-east": {
    en: {
      about:
        "ZED East is ORA's 332-feddan development in New Cairo, near the Ring Road. The plan includes 126,193 m² of office space, 22,288 m² of retail, a cinema complex and a sports club of about 40 feddans whose first phase is open. The first homes were handed over in April 2026.",
      suits:
        "It suits a buyer who is planning ahead. You would own an office in a large district before it is fully lived in, and could let it or move in later. ORA has not published a handover date for the offices, so it does not suit a company that needs space in the coming months. For that, look at finished offices in District 5 or Business Plus.",
      ask:
        "Ask for the handover date of the specific building, in writing, and what you are paid if it is late. The unit we listed was 131 m² on the third floor, core and shell, at EGP 140,000 per m². Add the fit-out, the service charge and the months without use before you compare it with an office that is ready today.",
    },
    ar: {
      about:
        "ZED East مشروع من تطوير أورا على 332 فدانًا في التجمع الخامس قرب الطريق الدائري. وتشمل خطته 126,193 م² من المكاتب و22,288 م² من المساحات التجارية ومجمع سينما وناديًا رياضيًا على نحو 40 فدانًا افتُتحت مرحلته الأولى. وسُلّمت أولى الوحدات السكنية في أبريل 2026.",
      suits:
        "يناسب المشتري الذي يخطط للمستقبل، فتتملك مكتبًا في منطقة كبيرة قبل اكتمال إشغالها، ثم تؤجره أو تنتقل إليه لاحقًا. ولم تعلن أورا موعد تسليم المكاتب، لذلك لا يناسب الشركة التي تحتاج إلى مساحة خلال الأشهر القادمة. ولهذه الحالة، عاين المكاتب المتشطبة في District 5 أو Business Plus.",
      ask:
        "اطلب موعد تسليم المبنى المحدد مكتوبًا، والتعويض الذي تحصل عليه عند التأخير. وكانت الوحدة التي عرضناها بمساحة 131 م² في الدور الثالث، كور آند شل، بسعر 140,000 جنيه للمتر. فأضف التشطيب والصيانة والأشهر التي لن تستخدمها فيها قبل أن تقارنها بمكتب جاهز اليوم.",
    },
  },
};
