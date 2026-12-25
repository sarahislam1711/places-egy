// The free tools (/tools hub + one page per tool, 24 Dec), English and Arabic.
// Card, H1, meta and FAQ text; the calculators are in pages/tools. Read by the
// pages, page-meta.ts (so the build-time HTML has the same titles) and the
// tests. No "@/" imports.

export type ToolSlug = "office-space-calculator" | "salary-calculator" | "property-sale-tax-calculator";

export interface ToolText {
  /** Short name: cards, breadcrumb. */
  name: string;
  h1: string;
  metaTitle: string;
  description: string;
  intro: string;
  /** One line on the hub card. */
  card: string;
  /** Example answer on the hub card. */
  example: { value: string; label: string };
  faqs: { question: string; answer: string }[];
}

export interface Tool {
  slug: ToolSlug;
  /** leads.lead_source and the GA4 tool name. */
  id: string;
  updatedAt: string;
  en: ToolText;
  ar: ToolText;
}

export const TOOLS: Tool[] = [
  {
    slug: "office-space-calculator",
    id: "tool_office_space",
    updatedAt: "2026-12-24",
    en: {
      name: "Office space calculator",
      h1: "Office space calculator for Cairo",
      metaTitle: "Office Space Calculator for Cairo Companies | PLACES",
      description: "Enter your team size and see how many square metres you need, what the rent would be in New Cairo, Sheikh Zayed or Maadi, and offices that fit.",
      intro: "Enter your team and how you work. You get the size to look for and what it would cost each month in the area you choose.",
      card: "The size your team needs, and what it costs to rent in six Cairo areas.",
      example: { value: "180 m²", label: "for a team of 20 in an open plan office" },
      faqs: [
        { question: "How much office space do I need per person?", answer: "Plan for about 9 m² per person in an open plan office and about 13 m² with private offices. Both figures include meeting rooms, reception, kitchen and corridors." },
        { question: "How big an office do 20 people need?", answer: "About 180 m² in an open plan office, or about 260 m² with private offices, when everyone comes in every day." },
        { question: "Does hybrid working reduce the space I need?", answer: "Yes. If people work from home one or two days a week and share desks, you need about 15% less space. If they come in two days or fewer, about 30% less. Meeting rooms and the kitchen stay the same size, so the saving is smaller than the drop in desks." },
        { question: "Does the rent estimate include everything?", answer: "It includes rent and service charges. It does not include VAT, electricity, parking, the security deposit or furniture. Furnished offices cost more than the range shown." },
        { question: "How accurate is the rent range?", answer: "It uses 2026 asking rents for offices that are core and shell or lightly finished. The final rent depends on the building, the floor, the finishing and your negotiation. An advisor can check the figure against current offers." },
      ],
    },
    ar: {
      name: "حاسبة مساحة المكتب",
      h1: "حاسبة مساحة المكتب الإداري في القاهرة",
      metaTitle: "حاسبة مساحة المكتب الإداري وتكلفة الإيجار | PLACES",
      description: "أدخل عدد فريقك لتعرف المساحة التي تحتاجها بالمتر المربع، والإيجار المتوقع في التجمع الخامس أو الشيخ زايد أو المعادي، والمكاتب المناسبة.",
      intro: "أدخل عدد فريقك وطريقة عملكم، لتعرف المساحة المناسبة وتكلفتها الشهرية في المنطقة التي تختارها.",
      card: "المساحة التي يحتاجها فريقك، وتكلفة إيجارها في ست مناطق بالقاهرة.",
      example: { value: "180 م²", label: "لفريق من 20 شخصًا في مكتب مفتوح" },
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
    slug: "salary-calculator",
    id: "tool_salary",
    updatedAt: "2026-12-24",
    en: {
      name: "Salary calculator",
      h1: "Egypt salary calculator, net and gross",
      metaTitle: "Salary Calculator Egypt 2026 and 2027, Net Pay | PLACES",
      description: "Net salary calculator for Egypt with income tax and social insurance for 2026 and 2027. Work from gross or net, and see the full cost of a team.",
      intro: "Work out take-home pay from a gross salary, or the gross behind a net offer. You also see what each employee costs the company.",
      card: "Net pay, tax and insurance, and what a whole team costs the company.",
      example: { value: "11.5%", label: "employee insurance share from January 2027, up from 11%" },
      faqs: [
        { question: "How is net salary calculated in Egypt?", answer: "Take the gross salary, subtract the employee's social insurance share, then subtract income tax and the 0.05% Martyrs' Fund contribution. Income tax is worked out on the year, after a personal exemption of EGP 20,000." },
        { question: "What changes in January 2027?", answer: "The highest wage that insurance is charged on rises from EGP 16,700 to EGP 19,300 a month, and the lowest from EGP 2,700 to EGP 3,200. The pension contribution also rises by one point, shared equally. The employee share becomes 11.5% and the employer share 19.25%." },
        { question: "What does an employee cost the company?", answer: "The gross salary plus the employer's social insurance share, which is 18.75% of the insured wage in 2026 and 19.25% in 2027. Companies may also owe the 1% Emergency Fund contribution, medical insurance and training contributions, which this calculator leaves out." },
        { question: "Why do higher salaries lose the 0% tax band?", answer: "Above EGP 600,000 of taxable income a year, the lowest bands stop applying one by one. Above EGP 1.2 million, the first EGP 1.2 million is taxed at 25% and the rest at 27.5%." },
        { question: "Do you store the salaries I enter?", answer: "No. The calculation runs in your browser, and the salary is not sent to PLACES or to our analytics." },
      ],
    },
    ar: {
      name: "حاسبة المرتب",
      h1: "حساب صافي الراتب وضريبة الدخل في مصر",
      metaTitle: "حساب صافي الراتب وضريبة الدخل في مصر 2027 | PLACES",
      description: "احسب صافي الراتب من الإجمالي أو العكس، مع ضريبة الدخل والتأمينات الاجتماعية لعامي 2026 و2027، والتكلفة الكاملة لفريق عملك على الشركة.",
      intro: "احسب صافي الراتب من الإجمالي، أو الإجمالي المطلوب للوصول إلى صافٍ محدد، واعرف تكلفة كل موظف على الشركة.",
      card: "صافي الراتب والضريبة والتأمينات، وتكلفة الفريق بالكامل على الشركة.",
      example: { value: "11.5%", label: "حصة الموظف في التأمينات من يناير 2027 بدلًا من 11%" },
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
    slug: "property-sale-tax-calculator",
    id: "tool_sale_tax",
    updatedAt: "2026-12-24",
    en: {
      name: "Property sale tax calculator",
      h1: "Property sale tax calculator for Egypt",
      metaTitle: "Property Sale Tax Calculator Egypt, 2.5% Rate | PLACES",
      description: "Work out the 2.5% real estate disposal tax on a property sale in Egypt, the last day to pay it, and what the seller keeps, under Law 151 of 2026.",
      intro: "Enter the price in the contract and the date. You see the tax the seller owes, the last day to pay it and what is left.",
      card: "The 2.5% tax on a sale, the last day to pay it, and what the seller keeps.",
      example: { value: "EGP 250,000", label: "tax on an office sold for EGP 10 million" },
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
      name: "حاسبة ضريبة التصرفات العقارية",
      h1: "حساب ضريبة التصرفات العقارية عند البيع",
      metaTitle: "حساب ضريبة التصرفات العقارية 2.5% عند البيع | PLACES",
      description: "احسب ضريبة التصرفات العقارية 2.5% على بيع مكتب أو شقة في مصر، وآخر موعد لسدادها، والمبلغ المتبقي للبائع، وفق القانون 151 لسنة 2026.",
      intro: "أدخل السعر المكتوب في العقد وتاريخه، لتعرف الضريبة المستحقة على البائع وآخر موعد لسدادها والمبلغ المتبقي له.",
      card: "ضريبة 2.5% على البيع، وآخر موعد لسدادها، والمبلغ المتبقي للبائع.",
      example: { value: "250,000 ج.م", label: "ضريبة بيع مكتب بسعر 10 ملايين ج.م" },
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
];

export const toolPath = (slug: ToolSlug) => `/tools/${slug}`;
export const findTool = (slug: ToolSlug) => TOOLS.find((t) => t.slug === slug)!;

export const TOOLS_HUB = {
  en: {
    name: "Tools",
    h1: "Free office tools and calculators",
    metaTitle: "Free Office Tools and Calculators for Egypt | PLACES",
    description: "Free calculators for companies and owners in Egypt. Work out office space and rent in Cairo, net salary and team cost, and the tax on a property sale.",
    intro: "Quick answers for companies choosing an office and owners selling one. Free, with no sign-up.",
  },
  ar: {
    name: "الأدوات",
    h1: "أدوات وحاسبات مجانية للمكاتب",
    metaTitle: "أدوات وحاسبات مجانية للشركات في مصر | PLACES",
    description: "حاسبات مجانية للشركات والملاك في مصر. احسب مساحة المكتب وتكلفة إيجاره في القاهرة، وصافي الراتب وتكلفة الفريق، وضريبة التصرفات العقارية.",
    intro: "إجابات سريعة للشركات التي تختار مكتبًا وللملاك الراغبين في البيع. مجانًا ودون تسجيل.",
  },
} as const;
