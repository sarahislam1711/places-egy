// The free tools (/tools hub + one page per tool, 24 Dec), English and Arabic.
// Card, H1, meta and FAQ text; the calculators are in pages/tools. Headings
// follow what people search for in Egypt (Ahrefs, 25 Dec). Read by the
// pages, page-meta.ts (so the build-time HTML has the same titles) and the
// tests. No "@/" imports.

export type ToolSlug =
  | "office-space-calculator"
  | "lease-cost-calculator"
  | "office-fit-out-cost-calculator"
  | "mortgage-calculator"
  | "buy-or-rent-calculator"
  | "rental-yield-calculator"
  | "property-sale-tax-calculator"
  | "salary-calculator"
  | "feddan-qirat-converter";
/** The hub's sections (25 Dec). */
export type ToolGroup = "rent" | "buy" | "money";

export interface ToolText {
  /** One to three words: the row of tools on every tool page. */
  short: string;
  /** Cards, breadcrumb. */
  name: string;
  h1: string;
  metaTitle: string;
  description: string;
  intro: string;
  /** One line on the hub card. */
  card: string;
  faqs: { question: string; answer: string }[];
}

export interface Tool {
  slug: ToolSlug;
  /** leads.lead_source and the GA4 tool name. */
  id: string;
  updatedAt: string;
  group: ToolGroup;
  /** The two tools offered as the next step. */
  next: ToolSlug[];
  en: ToolText;
  ar: ToolText;
}

export const TOOLS: Tool[] = [
  {
    slug: "office-space-calculator",
    id: "tool_office_space",
    updatedAt: "2026-12-25",
    group: "rent",
    next: ["lease-cost-calculator", "office-fit-out-cost-calculator"],
    en: {
      short: "Office space",
      name: "Office space calculator",
      h1: "Office space calculator for Cairo",
      metaTitle: "Office Space Calculator for Cairo Companies | PLACES",
      description: "Enter your team size and see how many square metres you need, what the rent would be in New Cairo, Sheikh Zayed or Maadi, and offices that fit.",
      intro: "Enter your team and how you work. You get the size to look for and what it would cost each month in the area you choose.",
      card: "Turn your team size into square metres and a monthly rent in six Cairo areas.",
      faqs: [
        { question: "How much office space do I need per person?", answer: "Plan for about 9 m² per person in an open plan office and about 13 m² with private offices. Both figures include meeting rooms, reception, kitchen and corridors." },
        { question: "How big an office do 20 people need?", answer: "About 180 m² in an open plan office, or about 260 m² with private offices, when everyone comes in every day." },
        { question: "Does hybrid working reduce the space I need?", answer: "Yes. If people work from home one or two days a week and share desks, you need about 15% less space. If they come in two days or fewer, about 30% less. Meeting rooms and the kitchen stay the same size, so the saving is smaller than the drop in desks." },
        { question: "Does the rent estimate include everything?", answer: "It includes rent and service charges. It does not include VAT, electricity, parking, the security deposit or furniture. Furnished offices cost more than the range shown." },
        { question: "How accurate is the rent range?", answer: "It uses 2026 asking rents for offices that are core and shell or lightly finished. The final rent depends on the building, the floor, the finishing and your negotiation. An advisor can check the figure against current offers." },
      ],
    },
    ar: {
      short: "مساحة المكتب",
      name: "حاسبة مساحة المكتب",
      h1: "حاسبة مساحة المكتب الإداري في القاهرة",
      metaTitle: "حاسبة مساحة المكتب الإداري وتكلفة الإيجار | PLACES",
      description: "أدخل عدد فريقك لتعرف المساحة التي تحتاجها بالمتر المربع، والإيجار المتوقع في التجمع الخامس أو الشيخ زايد أو المعادي، والمكاتب المناسبة.",
      intro: "أدخل عدد فريقك وطريقة عملكم، لتعرف المساحة المناسبة وتكلفتها الشهرية في المنطقة التي تختارها.",
      card: "حوّل عدد فريقك إلى مساحة بالمتر وإيجار شهري في ست مناطق بالقاهرة.",
      faqs: [
        { question: "كم مترًا يحتاج كل موظف في المكتب؟", answer: "خطط لنحو 9 م² للشخص في المكتب المفتوح، ونحو 13 م² مع المكاتب الخاصة. ويشمل الرقمان غرف الاجتماعات والاستقبال والمطبخ والممرات." },
        { question: "ما مساحة المكتب المناسبة لفريق من 20 شخصًا؟", answer: "نحو 180 م² في المكتب المفتوح، أو نحو 260 م² مع المكاتب الخاصة، إذا كان الجميع يحضر يوميًا." },
        { question: "هل يقلل العمل الهجين المساحة المطلوبة؟", answer: "نعم. إذا كان الفريق يعمل من المنزل يومًا أو يومين أسبوعيًا ويتشارك المكاتب، تقل المساحة بنحو 15%. وإذا كان الحضور يومين أو أقل، تقل بنحو 30%. وتبقى غرف الاجتماعات والمطبخ بالحجم نفسه، لذلك يكون التوفير أقل من نسبة خفض المكاتب." },
        { question: "هل يشمل تقدير الإيجار كل التكاليف؟", answer: "يشمل الإيجار ورسوم الخدمات، ولا يشمل ضريبة القيمة المضافة والكهرباء ومواقف السيارات والتأمين والأثاث. وتزيد تكلفة المكاتب المفروشة على النطاق المعروض." },
        { question: "ما مدى دقة نطاق الإيجار؟", answer: "يعتمد على الإيجارات المطلوبة في 2026 للمكاتب نصف التشطيب أو ذات التشطيب البسيط. ويتوقف الإيجار النهائي على المبنى والدور والتشطيب والتفاوض، ويمكن لأحد مستشارينا مراجعة الرقم وفق العروض الحالية." },
      ],
    },
  },
  {
    slug: "lease-cost-calculator",
    id: "tool_lease_cost",
    updatedAt: "2026-12-25",
    group: "rent",
    next: ["office-fit-out-cost-calculator", "buy-or-rent-calculator"],
    en: {
      short: "Lease cost",
      name: "Lease cost calculator",
      h1: "Office lease cost calculator",
      metaTitle: "Office Lease Cost and Rent Increase Calculator | PLACES",
      description: "See what an office lease in Egypt costs over its full term. Add the rent, the yearly increase, service charges and rent-free months to compare two offers.",
      intro: "Enter the rent and the yearly increase in the offer. You see what you would pay each year and over the whole lease.",
      card: "See what a yearly rent increase adds up to over the whole lease.",
      faqs: [
        { question: "How much does office rent go up each year in Cairo?", answer: "Most landlords open with 10% to 12% a year. In well-run office buildings, tenants can often agree 5% to 7%." },
        { question: "How do I calculate a yearly rent increase?", answer: "Multiply the rent by 1 plus the increase, once for each year that has passed. EGP 180,000 a month with a 10% increase becomes EGP 198,000 in year 2 and EGP 217,800 in year 3." },
        { question: "How many rent-free months can I ask for?", answer: "Cairo landlords often give one to four months if you ask. Try for three months on a three-year lease and four on a five-year lease." },
        { question: "What does the total leave out?", answer: "VAT, electricity, parking, the security deposit, fit-out and furniture. Ask for each of these in writing before you compare two offers." },
      ],
    },
    ar: {
      short: "تكلفة الإيجار",
      name: "حاسبة الزيادة السنوية للإيجار",
      h1: "حساب الزيادة السنوية للإيجار وتكلفة العقد",
      metaTitle: "حساب الزيادة السنوية للإيجار وتكلفة عقد المكتب | PLACES",
      description: "احسب الزيادة السنوية للإيجار وإجمالي ما تدفعه طوال عقد المكتب، مع رسوم الخدمات وأشهر السماح، وقارن بين عرضين قبل التوقيع.",
      intro: "أدخل الإيجار ونسبة الزيادة السنوية في العرض، لتعرف ما ستدفعه كل عام وطوال مدة العقد.",
      card: "اعرف كم تضيف الزيادة السنوية إلى الإيجار طوال مدة العقد.",
      faqs: [
        { question: "كم نسبة الزيادة السنوية لإيجار المكاتب في القاهرة؟", answer: "يبدأ أغلب الملاك بنسبة 10% إلى 12% سنويًا، ويمكن للمستأجر في المباني الإدارية الجيدة التفاوض غالبًا إلى 5% أو 7%." },
        { question: "كيف أحسب الزيادة السنوية للإيجار؟", answer: "اضرب الإيجار في (1 + نسبة الزيادة) مرة عن كل سنة مضت. إيجار 180,000 ج.م شهريًا بزيادة 10% يصبح 198,000 ج.م في السنة الثانية و217,800 ج.م في الثالثة." },
        { question: "كم شهر سماح يمكن أن أطلب؟", answer: "يمنح ملاك المكاتب في القاهرة غالبًا من شهر إلى أربعة أشهر عند الطلب. اطلب ثلاثة أشهر في عقد ثلاث سنوات، وأربعة في عقد خمس سنوات." },
        { question: "ما الذي لا يشمله الإجمالي؟", answer: "ضريبة القيمة المضافة والكهرباء ومواقف السيارات والتأمين والتشطيب والأثاث. اطلب كل بند منها كتابةً قبل المقارنة بين عرضين." },
      ],
    },
  },
  {
    slug: "office-fit-out-cost-calculator",
    id: "tool_fit_out",
    updatedAt: "2026-12-25",
    group: "rent",
    next: ["lease-cost-calculator", "office-space-calculator"],
    en: {
      short: "Fit-out cost",
      name: "Office fit-out cost calculator",
      h1: "Office fit-out cost calculator for Egypt",
      metaTitle: "Office Fit-Out Cost Calculator, Egypt 2026 | PLACES",
      description: "Work out what it costs to finish an office in Egypt. Enter the size and finish level for a 2026 budget in EGP, split by item, with money to keep aside.",
      intro: "Enter the size and the finish you want. You get a budget for the work, the largest items and the money to keep aside.",
      card: "Get a finishing budget by office size and finish level, split by item.",
      faqs: [
        { question: "How much does it cost to fit out an office in Egypt?", answer: "Between EGP 3,500 and EGP 12,000 per m² in 2026. A mid-range company office costs about EGP 7,000 per m²." },
        { question: "What does the price include?", answer: "Partitions, air conditioning and electrical work, flooring, ceilings, lighting, furniture, IT, reception and permits, starting from a core and shell unit." },
        { question: "Why keep extra money aside?", answer: "Fit-out budgets often go over. Keep 10% to 15% on top of the contractor's price for changes and surprises on site." },
        { question: "Can the landlord pay part of it?", answer: "Sometimes. On core and shell units, landlords of larger buildings may put EGP 1,000 to EGP 3,000 per m² towards the work on a lease of three years or more. You usually have to ask." },
      ],
    },
    ar: {
      short: "تكلفة التشطيب",
      name: "حاسبة تكلفة تشطيب المكاتب",
      h1: "حساب تكلفة تشطيب مكتب إداري في مصر",
      metaTitle: "حساب تكلفة تشطيب مكتب وسعر متر التشطيب 2026 | PLACES",
      description: "احسب تكلفة تشطيب مكتب إداري في مصر حسب المساحة ومستوى التشطيب، مع سعر متر التشطيب في 2026 وتوزيع الميزانية على البنود.",
      intro: "أدخل المساحة ومستوى التشطيب، لتعرف ميزانية الأعمال وأكبر البنود والمبلغ الذي تحتفظ به للطوارئ.",
      card: "اعرف سعر متر التشطيب وميزانية المكتب حسب المساحة والمستوى.",
      faqs: [
        { question: "كم سعر متر تشطيب المكاتب في مصر 2026؟", answer: "بين 3,500 و12,000 ج.م للمتر، ويبلغ نحو 7,000 ج.م للمتر في مكاتب الشركات من الفئة المتوسطة." },
        { question: "ماذا يشمل السعر؟", answer: "القواطع والتكييف والكهرباء والأرضيات والأسقف والإضاءة والأثاث وتكنولوجيا المعلومات والاستقبال والتصاريح، بدءًا من وحدة كور آند شل." },
        { question: "لماذا أحتفظ بمبلغ إضافي؟", answer: "كثيرًا ما تتجاوز أعمال التشطيب ميزانيتها. احتفظ بنسبة 10% إلى 15% فوق سعر المقاول للتعديلات ومفاجآت الموقع." },
        { question: "هل يتحمل المالك جزءًا من التكلفة؟", answer: "أحيانًا. في الوحدات الكور آند شل بالمباني الكبيرة، قد يساهم المالك بمبلغ 1,000 إلى 3,000 ج.م للمتر في عقد ثلاث سنوات أو أكثر، وعليك أن تطلب ذلك غالبًا." },
      ],
    },
  },
  {
    slug: "mortgage-calculator",
    id: "tool_mortgage",
    updatedAt: "2026-12-25",
    group: "buy",
    next: ["buy-or-rent-calculator", "rental-yield-calculator"],
    en: {
      short: "Mortgage",
      name: "Mortgage calculator",
      h1: "Mortgage calculator for Egypt",
      metaTitle: "Mortgage Calculator Egypt, Monthly Payment | PLACES",
      description: "Mortgage and loan calculator for Egypt. Enter the property price, down payment, interest rate and years to see the monthly payment and the total interest.",
      intro: "Enter the price, your down payment and the bank's rate. You see the monthly payment and how much interest you pay in total.",
      card: "Work out the monthly payment and total interest on a property loan.",
      faqs: [
        { question: "How is a monthly mortgage payment calculated?", answer: "The bank spreads the loan and its interest over equal monthly payments. On EGP 6 million over 7 years at 22% a year, that is about EGP 140,600 a month." },
        { question: "Which interest rate should I enter?", answer: "Use the yearly rate in your bank's offer. The calculator starts at 22%, the company loan rate used in our buy or rent guide. Some home loan schemes charge far less." },
        { question: "Does a larger down payment save money?", answer: "Yes. You borrow less, so the monthly payment and the total interest both fall in proportion." },
        { question: "Is this the same as a developer's payment plan?", answer: "No. A developer's plan usually spreads the price over instalments with no separate interest rate. This calculator is for bank loans with equal monthly payments." },
        { question: "What other costs should I plan for?", answer: "Bank fees, valuation, insurance and registration are not included. For an office, we allow about 3.5% of the price for closing costs." },
      ],
    },
    ar: {
      short: "التمويل العقاري",
      name: "حاسبة التمويل العقاري",
      h1: "حاسبة التمويل العقاري والقسط الشهري",
      metaTitle: "حاسبة التمويل العقاري في مصر والقسط الشهري | PLACES",
      description: "حاسبة التمويل العقاري في مصر. أدخل سعر العقار والمقدم وسعر الفائدة وعدد السنوات لتعرف القسط الشهري وإجمالي الفوائد.",
      intro: "أدخل السعر والمقدم وسعر الفائدة من البنك، لتعرف القسط الشهري وإجمالي الفوائد التي ستدفعها.",
      card: "احسب القسط الشهري وإجمالي الفوائد على تمويل العقار.",
      faqs: [
        { question: "كيف يُحسب القسط الشهري للتمويل العقاري؟", answer: "يوزع البنك أصل القرض وفوائده على أقساط شهرية متساوية. قرض 6 ملايين ج.م على 7 سنوات بفائدة 22% سنويًا قسطه نحو 140,600 ج.م شهريًا." },
        { question: "ما سعر الفائدة الذي أدخله؟", answer: "استخدم السعر السنوي في عرض البنك. تبدأ الحاسبة بنسبة 22%، وهي فائدة قروض الشركات المستخدمة في دليل الشراء أو الإيجار لدينا. وبعض برامج تمويل المساكن فائدتها أقل بكثير." },
        { question: "هل يوفر المقدم الأكبر؟", answer: "نعم. يقل مبلغ القرض، فينخفض القسط الشهري وإجمالي الفوائد بالنسبة نفسها." },
        { question: "هل هذا مثل تقسيط المطور؟", answer: "لا. يوزع المطور السعر عادةً على أقساط دون سعر فائدة منفصل، أما هذه الحاسبة فلقروض البنوك ذات الأقساط الشهرية المتساوية." },
        { question: "ما التكاليف الأخرى؟", answer: "لا تشمل الحاسبة رسوم البنك والتقييم والتأمين والتسجيل. ونحتسب للمكاتب نحو 3.5% من السعر لتكاليف إتمام الشراء." },
      ],
    },
  },
  {
    slug: "buy-or-rent-calculator",
    id: "tool_buy_rent",
    updatedAt: "2026-12-25",
    group: "buy",
    next: ["mortgage-calculator", "rental-yield-calculator"],
    en: {
      short: "Buy or rent",
      name: "Buy or rent calculator",
      h1: "Rent vs buy calculator for offices in Egypt",
      metaTitle: "Rent vs Buy Calculator for Offices in Egypt | PLACES",
      description: "Should your company rent or buy its office? Compare the rent, the loan and the price growth, and see the year when buying starts to win.",
      intro: "Enter the price of an office and the rent for a similar one. You see which choice leaves you better off, and from which year.",
      card: "Compare renting with buying, and find the year when buying wins.",
      faqs: [
        { question: "Is it better to rent or buy an office in Egypt?", answer: "It depends on how long you stay and what your cash could earn. For a 300 m² office in Sheikh Zayed at EGP 24 million, buying wins from about year 7 if your cash would earn 15% a year." },
        { question: "Why does the return on my cash matter?", answer: "Buying ties up the down payment. If that money could earn 20% a year elsewhere, renting stays ahead for at least 15 years in the same example." },
        { question: "What does the calculator assume?", answer: "A 7-year loan, closing costs of 3.5% of the price, and property tax and insurance of 0.4% of the price a year. Service charges and fit-out are left out because you pay them either way." },
        { question: "Is the cost of selling included?", answer: "No. If you plan to sell, take off the 2.5% sale tax, where it applies, and the broker's commission." },
      ],
    },
    ar: {
      short: "شراء أم إيجار",
      name: "حاسبة الشراء أو الإيجار",
      h1: "هل تشتري المكتب أم تستأجره؟",
      metaTitle: "حاسبة شراء المكتب أم إيجاره في مصر | PLACES",
      description: "هل الأفضل أن تشتري شركتك مكتبها أم تستأجره؟ قارن الإيجار والقرض وزيادة سعر العقار، واعرف السنة التي يصبح فيها الشراء أفضل.",
      intro: "أدخل سعر المكتب وإيجار مكتب مماثل، لتعرف أي الخيارين أفضل لك ماليًا، ومن أي سنة.",
      card: "قارن بين الإيجار والشراء، واعرف متى يصبح الشراء أفضل.",
      faqs: [
        { question: "هل شراء المكتب أفضل أم إيجاره في مصر؟", answer: "يتوقف ذلك على مدة بقائك وعلى العائد الذي يمكن أن تحققه أموالك. في مثال مكتب 300 م² في الشيخ زايد بسعر 24 مليون ج.م، يصبح الشراء أفضل من السنة السابعة تقريبًا إذا كان العائد البديل 15% سنويًا." },
        { question: "لماذا يهم العائد على أموالي؟", answer: "لأن الشراء يجمّد المقدم. إذا كان المبلغ يحقق 20% سنويًا في مكان آخر، يظل الإيجار أفضل لمدة 15 سنة على الأقل في المثال نفسه." },
        { question: "ما افتراضات الحاسبة؟", answer: "قرض على 7 سنوات، وتكاليف إتمام شراء 3.5% من السعر، وضريبة عقارية وتأمين 0.4% من السعر سنويًا. ولا تشمل رسوم الخدمات والتشطيب لأنك تدفعها في الحالتين." },
        { question: "هل تشمل تكلفة البيع؟", answer: "لا. إذا كنت تنوي البيع، فاخصم ضريبة التصرفات العقارية 2.5% عند استحقاقها وعمولة الوسيط." },
      ],
    },
  },
  {
    slug: "rental-yield-calculator",
    id: "tool_yield",
    updatedAt: "2026-12-25",
    group: "buy",
    next: ["mortgage-calculator", "property-sale-tax-calculator"],
    en: {
      short: "Rental yield",
      name: "Rental yield calculator",
      h1: "Rental yield calculator for Egypt",
      metaTitle: "Rental Yield Calculator Egypt, Gross and Net | PLACES",
      description: "Work out the rental yield on an office or shop in Egypt. Enter the price, the rent, empty months and yearly costs to see the gross and net return.",
      intro: "Enter the price and the rent. You see the return a year after empty months and costs, and how long the rent takes to pay back the price.",
      card: "See the yearly return on an office or shop you rent out.",
      faqs: [
        { question: "How do you calculate rental yield?", answer: "Divide a year's rent by the price. An office bought for EGP 10 million and rented for EGP 75,000 a month has a gross yield of 9%." },
        { question: "What is the difference between gross and net yield?", answer: "Gross yield counts the full year's rent. Net yield takes off empty months and the costs the owner pays, so it is closer to what you keep." },
        { question: "What is a good rental yield in Egypt?", answer: "Good office buildings usually yield 7% to 10% a year, and commercial property in general 8% to 14%. Homes yield about 4% to 6%." },
        { question: "Does yield include the rise in value?", answer: "No. Yield is rent only. If the price also rises, that is a separate gain you receive when you sell." },
      ],
    },
    ar: {
      short: "العائد الإيجاري",
      name: "حاسبة العائد الإيجاري",
      h1: "حساب العائد الإيجاري على العقار في مصر",
      metaTitle: "حساب العائد الإيجاري على الاستثمار العقاري | PLACES",
      description: "احسب العائد الإيجاري على مكتب أو محل في مصر. أدخل السعر والإيجار وأشهر الشغور والمصروفات لتعرف العائد الإجمالي والصافي.",
      intro: "أدخل السعر والإيجار، لتعرف العائد السنوي بعد أشهر الشغور والمصروفات، والمدة التي يغطي فيها الإيجار ثمن العقار.",
      card: "اعرف العائد السنوي على مكتب أو محل تؤجره.",
      faqs: [
        { question: "كيف أحسب العائد الإيجاري؟", answer: "اقسم إيجار السنة على سعر العقار. مكتب سعره 10 ملايين ج.م وإيجاره 75,000 ج.م شهريًا عائده الإجمالي 9%." },
        { question: "ما الفرق بين العائد الإجمالي والصافي؟", answer: "يحسب الإجمالي إيجار السنة كاملًا، أما الصافي فيخصم أشهر الشغور والمصروفات التي يتحملها المالك، فهو أقرب إلى ما يتبقى لك." },
        { question: "ما العائد الإيجاري الجيد في مصر؟", answer: "يتراوح عادةً بين 7% و10% سنويًا في المباني الإدارية الجيدة، وبين 8% و14% للعقارات التجارية عمومًا، ونحو 4% إلى 6% للوحدات السكنية." },
        { question: "هل يشمل العائد زيادة سعر العقار؟", answer: "لا. العائد الإيجاري يحسب الإيجار فقط، وزيادة السعر مكسب منفصل تحصل عليه عند البيع." },
      ],
    },
  },
  {
    slug: "property-sale-tax-calculator",
    id: "tool_sale_tax",
    updatedAt: "2026-12-25",
    group: "money",
    next: ["rental-yield-calculator", "buy-or-rent-calculator"],
    en: {
      short: "Sale tax",
      name: "Property sale tax calculator",
      h1: "Property sale tax calculator for Egypt",
      metaTitle: "Real Estate Tax Egypt, 2.5% Property Sale Tax | PLACES",
      description: "Work out the 2.5% real estate disposal tax on a property sale in Egypt, the last day to pay it, and what the seller keeps, under Law 151 of 2026.",
      intro: "Enter the price in the contract and the date. You see the tax the seller owes, the last day to pay it and what is left.",
      card: "Work out the 2.5% real estate tax on a sale in Egypt and the last day to pay it.",
      faqs: [
        { question: "How much is the tax on selling property in Egypt?", answer: "2.5% of the full price written in the contract, with no deductions. It applies whether or not the contract is registered." },
        { question: "Who pays it, the buyer or the seller?", answer: "The seller. It helps to write in the contract when the tax will be paid and who keeps the receipt." },
        { question: "When does it have to be paid?", answer: "Within 60 days of the date of the sale, under Law 151 of 2026. The limit used to be 30 days. A late-payment charge applies after the deadline." },
        { question: "Which transfers are exempt?", answer: "Transfers to parents, grandparents, children, grandchildren or a husband or wife are not taxed. Property in villages, forced sales and expropriation for public benefit are also outside the tax." },
        { question: "Does it apply to inherited property?", answer: "Yes. When an heir sells inherited property to someone outside the exempt family members, the 2.5% applies." },
        { question: "What if a company is selling?", answer: "Check with a tax adviser first. Companies pay corporate tax on their profits, and this calculator covers sales by individuals only." },
      ],
    },
    ar: {
      short: "ضريبة البيع",
      name: "حاسبة ضريبة التصرفات العقارية",
      h1: "ضريبة التصرفات العقارية، احسبها عند البيع",
      metaTitle: "ضريبة التصرفات العقارية 2.5% وطريقة حسابها | PLACES",
      description: "احسب ضريبة التصرفات العقارية 2.5% على بيع مكتب أو شقة في مصر، وآخر موعد لسدادها، والمبلغ المتبقي للبائع، وفق القانون 151 لسنة 2026.",
      intro: "أدخل السعر المكتوب في العقد وتاريخه، لتعرف الضريبة المستحقة على البائع وآخر موعد لسدادها والمبلغ المتبقي له.",
      card: "احسب ضريبة 2.5% على بيع العقار، وآخر موعد لسدادها.",
      faqs: [
        { question: "كم تبلغ ضريبة التصرفات العقارية في مصر؟", answer: "2.5% من كامل السعر المكتوب في العقد دون أي خصم، سواء كان العقد مسجلًا أم لا." },
        { question: "من يدفع الضريبة، البائع أم المشتري؟", answer: "البائع. ومن الأفضل أن يحدد العقد موعد سداد الضريبة ومن يحتفظ بالإيصال." },
        { question: "ما آخر موعد لسداد الضريبة؟", answer: "خلال 60 يومًا من تاريخ التصرف وفق القانون 151 لسنة 2026، بعد أن كانت المدة 30 يومًا. ويُستحق مقابل تأخير بعد انتهاء المهلة." },
        { question: "ما الحالات المعفاة من ضريبة التصرفات العقارية؟", answer: "لا تخضع للضريبة التصرفات للأصول أو الفروع أو الأزواج. كما يخرج من نطاقها عقارات القرى والبيوع الجبرية ونزع الملكية للمنفعة العامة." },
        { question: "هل تسري الضريبة على العقار الموروث؟", answer: "نعم. إذا باع الوارث العقار الموروث لغير الأصول أو الفروع أو الأزواج، تُستحق ضريبة 2.5%." },
        { question: "ماذا لو كان البائع شركة؟", answer: "استشر مستشارًا ضريبيًا أولًا. فالشركات تخضع لضريبة على أرباحها، وهذه الحاسبة مخصصة لبيع الأفراد فقط." },
      ],
    },
  },
  {
    slug: "salary-calculator",
    id: "tool_salary",
    updatedAt: "2026-12-25",
    group: "money",
    next: ["office-space-calculator", "lease-cost-calculator"],
    en: {
      short: "Salary",
      name: "Salary and tax calculator",
      h1: "Egypt tax and net salary calculator",
      metaTitle: "Tax Calculator Egypt 2027, Net Salary from Gross | PLACES",
      description: "Income tax and net salary calculator for Egypt, with 2026 and 2027 tax bands and social insurance. Work from gross or net and see the cost to the company.",
      intro: "Work out income tax and take-home pay from a gross salary, or the gross behind a net offer. You also see what each employee costs the company.",
      card: "Work out income tax, insurance and net salary in Egypt for 2026 and 2027.",
      faqs: [
        { question: "How is net salary calculated in Egypt?", answer: "Take the gross salary, subtract the employee's social insurance share, then subtract income tax and the 0.05% Martyrs' Fund contribution. Income tax is worked out on the year, after a personal exemption of EGP 20,000." },
        { question: "What changes in January 2027?", answer: "The highest wage that insurance is charged on rises from EGP 16,700 to EGP 19,300 a month, and the lowest from EGP 2,700 to EGP 3,200. The pension contribution also rises by one point, shared equally. The employee share becomes 11.5% and the employer share 19.25%." },
        { question: "What does an employee cost the company?", answer: "The gross salary plus the employer's social insurance share, which is 18.75% of the insured wage in 2026 and 19.25% in 2027. Companies may also owe the 1% Emergency Fund contribution, medical insurance and training contributions, which this calculator leaves out." },
        { question: "Why do higher salaries lose the 0% tax band?", answer: "Above EGP 600,000 of taxable income a year, the lowest bands stop applying one by one. Above EGP 1.2 million, the first EGP 1.2 million is taxed at 25% and the rest at 27.5%." },
        { question: "Do you store the salaries I enter?", answer: "No. The calculation runs in your browser, and the salary is not sent to PLACES or to our analytics." },
      ],
    },
    ar: {
      short: "الراتب",
      name: "حاسبة ضريبة الدخل وصافي الراتب",
      h1: "حساب ضريبة الدخل وصافي الراتب في مصر",
      metaTitle: "حساب ضريبة الدخل وصافي الراتب في مصر 2027 | PLACES",
      description: "احسب صافي الراتب من الإجمالي أو العكس، مع ضريبة الدخل والتأمينات الاجتماعية لعامي 2026 و2027، والتكلفة الكاملة لفريق عملك على الشركة.",
      intro: "احسب صافي الراتب من الإجمالي، أو الإجمالي المطلوب للوصول إلى صافٍ محدد، واعرف تكلفة كل موظف على الشركة.",
      card: "احسب ضريبة الدخل والتأمينات وصافي المرتب لعامي 2026 و2027.",
      faqs: [
        { question: "كيف يُحسب صافي الراتب في مصر؟", answer: "يُخصم من الراتب الإجمالي حصة الموظف في التأمينات الاجتماعية، ثم ضريبة الدخل ومساهمة صندوق الشهداء بنسبة 0.05%. وتُحسب ضريبة الدخل على أساس سنوي بعد خصم إعفاء شخصي قدره 20,000 ج.م." },
        { question: "ما الذي يتغير في يناير 2027؟", answer: "يرتفع الحد الأقصى لأجر الاشتراك التأميني من 16,700 إلى 19,300 ج.م شهريًا، والحد الأدنى من 2,700 إلى 3,200 ج.م. كما يزيد اشتراك المعاش نقطة مئوية واحدة تُقسم بالتساوي، فتصبح حصة الموظف 11.5% وحصة صاحب العمل 19.25%." },
        { question: "كم يكلف الموظف الشركة؟", answer: "الراتب الإجمالي مضافًا إليه حصة صاحب العمل في التأمينات، وهي 18.75% من الأجر التأميني في 2026 و19.25% في 2027. وقد تتحمل الشركة أيضًا مساهمة صندوق الطوارئ بنسبة 1% والتأمين الطبي ومساهمات التدريب، وهي غير مشمولة في هذه الحاسبة." },
        { question: "لماذا تفقد الرواتب الأعلى شريحة الإعفاء من الضريبة؟", answer: "عندما يتجاوز الدخل السنوي الخاضع للضريبة 600,000 ج.م، يتوقف تطبيق الشرائح الأدنى واحدة تلو الأخرى. وفوق 1.2 مليون ج.م، تُحسب الضريبة على أول 1.2 مليون بنسبة 25% وعلى الباقي بنسبة 27.5%." },
        { question: "هل تحتفظون بالرواتب التي أدخلها؟", answer: "لا. يتم الحساب داخل متصفحك، ولا يُرسل الراتب إلى PLACES ولا إلى أدوات التحليل لدينا." },
      ],
    },
  },
  {
    slug: "feddan-qirat-converter",
    id: "tool_area",
    updatedAt: "2026-12-25",
    group: "money",
    next: ["rental-yield-calculator", "property-sale-tax-calculator"],
    en: {
      short: "Feddan",
      name: "Feddan and qirat converter",
      h1: "Feddan to m² converter, with qirat and sahm",
      metaTitle: "Feddan to m2 Converter, Qirat and Sahm to Meters | PLACES",
      description: "Convert feddan to m2, and qirat, sahm, square feet, acres and hectares. One feddan is 4,200.83 square metres and one qirat is 175.03.",
      intro: "Enter an area in any unit and read it in all the others.",
      card: "Convert feddan, qirat and sahm to square metres, feet or acres.",
      faqs: [
        { question: "How many square metres are in a feddan?", answer: "One feddan is about 4,200.83 m². It is divided into 24 qirat." },
        { question: "How many square metres are in a qirat?", answer: "One qirat is about 175.03 m², which is one twenty-fourth of a feddan." },
        { question: "How many square metres are in a sahm?", answer: "One sahm is about 7.29 m². There are 24 sahm in a qirat and 576 in a feddan." },
        { question: "Is a feddan bigger than an acre?", answer: "Yes, slightly. One feddan is about 1.038 acres." },
        { question: "How do I convert square feet to square metres?", answer: "Multiply the square feet by 0.0929. An office of 1,000 square feet is about 92.9 m²." },
      ],
    },
    ar: {
      short: "الفدان",
      name: "تحويل الفدان والقيراط إلى متر",
      h1: "القيراط كام متر؟ تحويل الفدان والقيراط والسهم",
      metaTitle: "القيراط كام متر؟ والفدان والسهم بالمتر المربع | PLACES",
      description: "القيراط 175.03 متر مربع، والفدان 4,200.83 متر مربع، والسهم 7.29 متر مربع. حوّل أي مساحة بين الفدان والقيراط والسهم والمتر والقدم.",
      intro: "القيراط 175.03 متر مربع، والفدان 24 قيراطًا أي 4,200.83 متر مربع. أدخل أي مساحة لتراها بكل الوحدات.",
      card: "اعرف القيراط كام متر، وحوّل الفدان والسهم إلى متر مربع.",
      faqs: [
        { question: "القيراط كام متر؟", answer: "القيراط 175.03 متر مربع تقريبًا، وهو جزء من 24 جزءًا من الفدان." },
        { question: "الفدان كام متر؟", answer: "الفدان 4,200.83 متر مربع تقريبًا." },
        { question: "الفدان كام قيراط؟", answer: "الفدان 24 قيراطًا، والقيراط 24 سهمًا، أي أن الفدان 576 سهمًا." },
        { question: "السهم كام متر؟", answer: "السهم 7.29 متر مربع تقريبًا." },
        { question: "الهكتار كم فدان؟", answer: "الهكتار 10,000 متر مربع، أي نحو 2.38 فدان." },
      ],
    },
  },
];

export const toolPath = (slug: ToolSlug) => `/tools/${slug}`;
export const findTool = (slug: ToolSlug) => TOOLS.find((t) => t.slug === slug)!;

/** Hub sections, in order. Tools appear in the order they have in TOOLS. */
export const TOOL_GROUPS: { id: ToolGroup; en: { title: string; text: string }; ar: { title: string; text: string } }[] = [
  {
    id: "rent",
    en: { title: "Renting an office", text: "Size, rent and finishing costs before you sign." },
    ar: { title: "إيجار مكتب", text: "المساحة والإيجار والتشطيب قبل توقيع العقد." },
  },
  {
    id: "buy",
    en: { title: "Buying and investing", text: "Loan payments and returns before you pay a deposit." },
    ar: { title: "الشراء والاستثمار", text: "الأقساط والعائد قبل دفع أي مقدم." },
  },
  {
    id: "money",
    en: { title: "Taxes, salaries and land", text: "Everyday Egyptian sums, with the 2026 and 2027 rates." },
    ar: { title: "الضرائب والرواتب والأراضي", text: "حسابات يومية وفق نسب 2026 و2027 في مصر." },
  },
];

export const TOOLS_HUB = {
  en: {
    name: "Tools",
    eyebrow: "Free tools",
    h1: "Free real estate calculators for Egypt",
    h1Accent: "for Egypt",
    metaTitle: "Free Real Estate Calculators and Tools for Egypt | PLACES",
    description: "Nine free calculators for Egypt. Work out office space, rent, mortgage payments, rental yield, income tax, property sale tax, and feddan or qirat in metres.",
    intro: "Office space and rent, mortgage payments, income tax, property sale tax, and feddan or qirat in metres. Pick a tool and get the number.",
    faqs: [
      { question: "How is income tax calculated in Egypt?", answer: "Social insurance and a yearly exemption of EGP 20,000 come off the salary first. The rest is taxed in bands from 0% to 27.5%.", tool: "salary-calculator" },
      { question: "How much is the tax on selling property in Egypt?", answer: "2.5% of the full price in the contract. The seller pays it within 60 days of the sale.", tool: "property-sale-tax-calculator" },
      { question: "How many square metres are in a feddan and a qirat?", answer: "One feddan is about 4,200.83 m² and one qirat is about 175.03 m².", tool: "feddan-qirat-converter" },
      { question: "How much office space does a team of 20 need?", answer: "About 180 m² in an open plan office, or about 260 m² with private offices.", tool: "office-space-calculator" },
      { question: "How much does it cost to fit out an office in Egypt?", answer: "Between EGP 3,500 and EGP 12,000 per m² in 2026, depending on the finish.", tool: "office-fit-out-cost-calculator" },
    ],
  },
  ar: {
    name: "الأدوات",
    eyebrow: "أدوات مجانية",
    h1: "حاسبات عقارية مجانية في مصر",
    h1Accent: "في مصر",
    metaTitle: "حاسبات عقارية وأدوات مجانية في مصر | PLACES",
    description: "تسع حاسبات مجانية في مصر لحساب ضريبة الدخل وضريبة التصرفات العقارية والتمويل العقاري ومساحة المكتب والإيجار، وتحويل الفدان والقيراط إلى متر.",
    intro: "مساحة المكتب وإيجاره، والتمويل العقاري، وضريبة الدخل، وضريبة التصرفات العقارية، والفدان والقيراط بالمتر. اختر الأداة واحصل على الرقم.",
    faqs: [
      { question: "كيف تُحسب ضريبة الدخل في مصر؟", answer: "تُخصم التأمينات الاجتماعية وإعفاء سنوي قدره 20,000 ج.م من الراتب أولًا، ثم تُطبق على الباقي شرائح من 0% إلى 27.5%.", tool: "salary-calculator" },
      { question: "كم تبلغ ضريبة التصرفات العقارية؟", answer: "2.5% من كامل السعر المكتوب في العقد، ويسددها البائع خلال 60 يومًا من البيع.", tool: "property-sale-tax-calculator" },
      { question: "القيراط كام متر والفدان كام متر؟", answer: "القيراط 175.03 متر مربع تقريبًا، والفدان 4,200.83 متر مربع تقريبًا.", tool: "feddan-qirat-converter" },
      { question: "ما مساحة المكتب المناسبة لفريق من 20 شخصًا؟", answer: "نحو 180 م² في المكتب المفتوح، أو نحو 260 م² مع المكاتب الخاصة.", tool: "office-space-calculator" },
      { question: "كم سعر متر تشطيب المكاتب في مصر؟", answer: "بين 3,500 و12,000 ج.م للمتر في 2026، حسب مستوى التشطيب.", tool: "office-fit-out-cost-calculator" },
    ],
  },
} satisfies Record<"en" | "ar", { name: string; eyebrow: string; h1: string; /** The end of the H1, shown in red on its own line. */ h1Accent: string; metaTitle: string; description: string; intro: string; faqs: { question: string; answer: string; tool: ToolSlug }[] }>;
