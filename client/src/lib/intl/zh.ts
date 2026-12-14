// Simplified Chinese text for the /zh pilot (14 Dec 2026, draft for native
// review). Written for a Chinese company manager setting up or moving an
// office in Cairo: mainland business register (写字楼, 租金, 免租期, 年度递增,
// 租约, 物业费), same facts and figures as the English pages, no new claims.
// PLACES always in Latin letters; Western digits; full-width punctuation in
// Chinese sentences; one space between Chinese and Latin words or digits.
// No colons in titles, headings or FAQ questions.
// Keep free of "@/" imports: the server render imports this file.

import type { IntlText, FaqItem, PlaceSlug } from "./types";
import type { DealSlug } from "../landing-pages";

// ── Spacing helper ───────────────────────────────────────────────────────────
// Template tag that puts one space where a Chinese character meets a Latin
// letter or digit at an interpolation ("在 PLACES 上", "约 200 平方米").
const CJK = /[㐀-鿿]/;
const LAT = /[A-Za-z0-9%²)]/;
function glue(a: string, b: string): string {
  if (!a || !b) return a + b;
  const x = a[a.length - 1];
  const y = b[0];
  return (CJK.test(x) && LAT.test(y)) || (LAT.test(x) && CJK.test(y)) ? `${a} ${b}` : a + b;
}
function z(strings: TemplateStringsArray, ...vals: Array<string | number>): string {
  let out = strings[0];
  vals.forEach((v, i) => {
    out = glue(glue(out, String(v)), strings[i + 1]);
  });
  return out;
}

const PLACES_ZH: Record<PlaceSlug, string> = {
  "new-cairo": "新开罗",
  "sheikh-zayed": "谢赫扎耶德",
  maadi: "马阿迪",
  "downtown-cairo": "开罗市中心",
  "6th-october": "十月六日城",
  sheraton: "谢拉顿",
  "90th-street": "90号大街",
  cairo: "开罗",
  "new-capital": "新行政首都",
};

const SIZE_BAND_ZH: Record<string, string> = {
  "under 100 m²": "100 平方米以下",
  "100–300 m²": "100 至 300 平方米",
  "300–1,000 m²": "300 至 1,000 平方米",
  "1,000 m² and above": "1,000 平方米以上",
};

/** Joins Chinese list items with the enumeration comma. */
const listZh = (items: string[]) => items.join("、");

/** "写字楼出租" / "写字楼出售" / "收租型写字楼出售" */
const headingZh = (deal: DealSlug, place: string) =>
  deal === "rent" ? z`${place}写字楼出租` : deal === "buy" ? z`${place}写字楼出售` : z`${place}收租型写字楼出售`;

/** Noun for the units on the page: "出租写字楼" / "出售写字楼" / "收租型写字楼". */
const unitsZh = (deal: DealSlug) => (deal === "rent" ? "出租写字楼" : deal === "buy" ? "出售写字楼" : "收租型写字楼");

const rentFaqs = (place: string): FaqItem[] => [
  {
    question: z`在${place}租写字楼，应该直接找业主还是通过中介？`,
    answer: z`您可以直接与业主洽谈，但这样只能看到该业主自己的楼宇，并且需要独自谈判。代表租户的中介会为您比较${place}多个楼宇和项目中的写字楼，就租金、免租期和年度递增进行谈判，并在您签约前审核租约。使用 PLACES，租户无需为此付费，佣金由业主支付。`,
  },
  {
    question: z`在${place}租写字楼，除租金外还需支付哪些费用？`,
    answer:
      "除月租金外，还应预留押金、物业费（维护费）、水电等公用事业费，以及租约中写明的年度租金递增。可以争取一段免租期来覆盖装修期，并询问业主是否愿意承担部分装修费用。这些费用合在一起，决定了整个租期内写字楼的真实成本。",
  },
];

export const ZH: IntlText = {
  lang: "zh",

  places: PLACES_ZH,

  // ── Site chrome ────────────────────────────────────────────────────────────
  ui: {
    adminOffices: "写字楼",
    locations: "区域",
    services: "服务",
    about: "关于我们",
    resources: "资源",
    contact: "联系我们",
    browseListings: "浏览房源",
    whatsappDirect: "通过 WhatsApp 直接联系我们",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    lookingFor: "您在寻找什么？",
    viewAllAdmin: "查看全部写字楼",
    switchTo: "English",
    switchToLabel: "Read this page in English",
    resourcesItems: { blog: "博客（英文）", guides: "指南", stories: "客户案例", faqs: "常见问题", glossary: "术语表" },
    servicesItems: {
      tenantRep: "租户代表",
      primary: "一手写字楼",
      resale: "二手写字楼转售",
      investment: "投资咨询",
      income: "收租型物业",
    },
    adminItems: {
      rent: { title: "出租", tagline: "租赁写字楼" },
      sale: { title: "出售", tagline: "购买写字楼" },
      income: { title: "收租型物业", tagline: "已出租、带来租金收益的单位" },
      primary: { title: "一手", tagline: "开发商直售的期房" },
    },
    footer: {
      tagline: "PLACES 是埃及专业的写字楼经纪机构，助您在埃及各地放心购买、租赁或转售写字楼。",
      browse: "浏览",
      allListings: "全部房源",
      adminOffices: "写字楼",
      explore: "探索",
      developers: "全部开发商",
      projects: "全部项目",
      locations: "全部区域",
      popular: "热门搜索",
      rentNewCairo: "新开罗写字楼出租",
      buyNewCairo: "新开罗写字楼出售",
      incomeNewCairo: "新开罗收租型物业",
      rentZayed: "谢赫扎耶德写字楼出租",
      services: "服务",
      marketReport: "免费市场报告",
      company: "公司",
      about: "关于我们",
      profile: "公司简介",
      contact: "联系我们",
      resources: "资源",
      blog: "博客（英文）",
      otherBlog: "阿拉伯文博客",
      guides: "指南",
      stories: "客户案例",
      faqs: "常见问题",
      glossary: "术语表",
      rights: "版权所有。",
      privacy: "隐私政策",
      terms: "服务条款",
      on: (name: string) => z`${name}上的 PLACES`,
    },
    bar: { browse: "浏览", call: "致电", whatsapp: "WhatsApp" },
  },

  // ── Forms ──────────────────────────────────────────────────────────────────
  leadForm: {
    errNameEmail: "请填写姓名和电子邮箱。",
    errPhone: "请填写电话号码。",
    errLocation: "请至少选择一个您感兴趣的区域。",
    name: "姓名",
    email: "电子邮箱",
    phone: "电话",
    locations: "您感兴趣的区域",
    optional: "（选填）",
    sending: "正在发送…",
    message: "您有具体的需求吗？",
    messagePlaceholder: "例如您关注的项目、面积、预算、时间安排等",
  },

  requirements: {
    intents: { rent: "租写字楼", buy: "买写字楼", invest: "投资获取租金收益", other: "尚未确定" },
    sizes: ["100 平方米以下", "100–300 平方米", "300–500 平方米", "500 平方米以上"],
    errName: "请填写您的姓名。",
    errPhone: "请填写我们可以联系到您的电话号码。",
    errEmail: "请填写有效的电子邮箱。",
    errGeneric: "提交出现问题，请重试，或通过 WhatsApp 联系我们。",
    thanks: (first: string) => `谢谢，${first}，我们已收到您的需求。`,
    thanksBody: "PLACES 顾问会尽快与您联系，提供合适的选择。如需更快回复，请通过 WhatsApp 联系我们。",
    whatsapp: "通过 WhatsApp 联系我们",
    close: "关闭",
    title: "告诉我们您的需求",
    sub: "不到一分钟即可完成，顾问会回复您合适的写字楼。",
    lookingTo: "我希望",
    areas: "区域",
    pickAny: "（可多选）",
    size: "面积",
    roughly: "（大致）",
    name: "姓名",
    company: "公司",
    phone: "电话",
    email: "电子邮箱",
    else: "其他需求",
    optional: "（选填）",
    notesPh: "团队人数、预算、入驻时间…",
    sending: "正在发送…",
    send: "提交我的需求",
    fine: "免费，无任何承诺。您的信息仅用于回复您。",
  },

  cookie: {
    title: "我们重视您的隐私",
    bodyDesktop: "我们使用 Cookie 分析网站流量并改善您的浏览体验。详见",
    bodyMobile: "我们使用 Cookie 改善您的浏览体验。",
    privacyLink: "隐私政策",
    privacyHref: "/privacy-policy",
    accept: "全部接受",
    reject: "拒绝",
    dismiss: "关闭并拒绝非必要 Cookie",
  },

  notFound: {
    title: "页面未找到 | PLACES",
    eyebrow: "页面未找到",
    h1: "找不到该页面",
    lead: "该页面可能已移动，或链接有误。您可以搜索写字楼，或按区域浏览。",
    searchLabel: "搜索写字楼",
    placeholder: "区域、项目或开发商",
    search: "搜索",
    byLocation: "按区域浏览写字楼",
    officesIn: (slug: string, name: string) => z`${(PLACES_ZH as Record<string, string>)[slug] ?? name}写字楼`,
    browse: "浏览全部房源",
  },

  // ── Listing cards ──────────────────────────────────────────────────────────
  listing: {
    rent: "出租",
    sale: "出售",
    income: "收租型物业",
    rentedTbd: "已出租 · 空出日期待定",
    rentedUntil: (date: string) => z`已出租 · ${date}起可用`,
    dateLocale: "zh-CN",
    sizeLabel: "面积",
    finishLabel: "装修",
    priceLabel: "价格",
    priceOnRequest: "价格面议",
    perMonth: "/ 月",
    egp: "埃及镑",
    usd: "美元",
    details: "查看详情",
    sqm: "m²",
    title: ({ tx, commercial, place, size }) =>
      z`${place}${commercial ? "商铺" : "写字楼"}${tx === "rent" ? "出租" : tx === "sale" ? "出售" : "带租约出售"}` + (size ? `，${size}` : ""),
    furnishing: {
      "core-shell": "毛坯",
      finished: "精装",
      "semi-finished": "简装",
      "fully-finished": "全精装",
      furnished: "带家具",
      serviced: "服务式",
    },
    subtype: {
      "business-park": "商务园区",
      "business-building": "独栋写字楼",
      "mixed-use": "综合体项目",
      "mega-mall": "大型购物中心",
      "strip-mall": "街区商业",
      "drive-through": "得来速商铺",
    },
    prev: "上一张",
    next: "下一张",
  },

  deal: {
    newDeal: "新成交",
    sqm: "平方米",
    leased: "已租出",
    justClosed: "刚刚成交",
    spaceType: "空间类型",
    term: "合同类型",
    location: "位置",
    carousel: "最新成交",
    prev: "上一笔成交",
    next: "下一笔成交",
    goTo: (n: number) => `查看第 ${n} 笔成交`,
    aria: (sqm: string, client: string, location: string) => z`最新成交，${sqm} 平方米租给 ${client}，位于${location}`,
    logoAlt: (client: string) => z`${client}标志`,
    values: {
      "administrative hq": "行政总部",
      "admin hq": "行政总部",
      headquarters: "总部",
      office: "写字楼",
      "administrative office": "写字楼",
      lease: "租赁",
      "long-term lease": "长期租赁",
      "short-term lease": "短期租赁",
      sale: "出售",
      purchase: "购买",
    },
  },

  // ── Home ───────────────────────────────────────────────────────────────────
  home: {
    title: "埃及写字楼顾问，开罗写字楼租赁与买卖 | PLACES",
    description:
      "PLACES 是专注写字楼的埃及写字楼顾问与经纪机构，为企业提供新开罗、谢赫扎耶德、十月六日城、开罗市中心和马阿迪等地的写字楼租赁、购买与转售服务。",
    h1: { before: "在埃及找到", accent: "您的写字楼", after: "" },
    subShort: "开罗写字楼，值得信赖的建议。",
    subLong: "浏览埃及主要商务区的写字楼，由专业的埃及写字楼顾问全程为您服务。",
    ctaFind: "查找写字楼",
    ctaTalk: "联系我们",
    heroEyebrow: "埃及写字楼顾问",
    heroTalkLink: "或与顾问沟通",
    heroAlt: "现代化写字楼",
    stats: { developers: "家开发商", listings: "套房源", locations: "个写字楼区域", businesses: "家企业获得帮助" },
    recentlyClosed: "近期成交",
    newUnits: "最新上架",
    viewAll: "查看全部写字楼",
    servicesShort: "房地产服务",
    servicesLong: "全方位的企业房地产服务",
    buy: { title: "购买写字楼", cta: "浏览出售写字楼", alt: "出售的写字楼", eyebrow: "购买", desc: "开发商直售单位、二手转售写字楼，以及带租约、可收取租金的写字楼。" },
    rent: { title: "租赁写字楼", cta: "浏览出租写字楼", alt: "出租的写字楼", eyebrow: "租赁", desc: "所有可租写字楼，并有中介免费站在您这一边。" },
    howTitle: "适合您企业的空间就在那里。",
    howSub: "我们的工作是帮您尽快找到它。",
    steps: [
      { title: "了解", desc: "我们首先了解您的业务模式、预算，以及您对办公空间的真实需求。" },
      { title: "分析", desc: "我们调研市场，梳理竞争供应，筛选出符合您办公需求的选项。" },
      { title: "建议", desc: "我们客观呈现您的各种选择，包括风险与取舍，甚至告诉您如果我们是您会怎么做。" },
      { title: "执行", desc: "从报价到交房，我们全程管理交易，确保每个细节都不遗漏。" },
    ],
    howCta: "告诉我们您的需求，其余交给我们",
    locTitle: "主要商务区",
    locSub: "了解埃及最受欢迎商务区的写字楼。",
    locAll: "查看全部区域",
    explore: "探索",
    newCairoBlurb: "开罗新的商业中心，汇集高品质写字楼项目。",
    faqTitle: "常见问题",
    faqLead: "企业最常问我们的问题，简要解答。",
    faqs: [
      {
        question: "PLACES 提供哪些类型的物业？",
        answer:
          "PLACES 专注于开罗主要商务区的写字楼。房源包括商务园区、独栋写字楼和综合体项目，根据单位不同可出售或出租。",
      },
      {
        question: "PLACES 覆盖埃及哪些区域？",
        answer:
          "PLACES 覆盖开罗及大开罗地区的六个主要商务区，即新开罗、谢赫扎耶德、十月六日城、开罗市中心、谢拉顿和马阿迪。这些区域是埃及最活跃的写字楼市场。",
      },
      {
        question: "PLACES 是否同时提供购买和租赁服务？",
        answer:
          "是的。PLACES 提供写字楼租赁、一手房购买、二手转售交易和投资收购服务。无论您是需要租用办公空间的企业，还是购买写字楼获取租金收益的投资者，PLACES 都能为您提供咨询和市场渠道。",
      },
      {
        question: "作为埃及写字楼顾问，PLACES 与普通房地产中介有何不同？",
        answer:
          "PLACES 不只是提供可租可售的房源。在您确定任何空间之前，我们会进行市场调研，对照您的需求评估候选单位，并对开发商信誉、合同条款和物业费历史进行尽职调查。目标是确保您选择的是合适的空间，而不只是一个空着的空间。",
      },
    ],
    finalTitle: "需要针对您企业的建议？",
    finalText: "我们的团队随时倾听您的需求，并为您的业务提供量身定制的建议。",
    finalCta: "与顾问沟通",
    finalPoints: ["租户免费", "当天回复", "覆盖开罗全城"],
    finalTeam: "PLACES 顾问团队",
    finalWhatsApp: "WhatsApp",
    developers: "合作开发商",
    learnMore: "了解更多",
  },

  // ── Services ───────────────────────────────────────────────────────────────
  services: [
    {
      href: "/services/tenant-representation",
      title: "租户代表",
      desc: "我们代表您的企业，而不是业主。我们在开罗各地为您寻找、比较写字楼并代表您谈判，同时审核租约。租户免费。",
      promise: "租户免费",
      tags: ["首个办公室", "搬迁与扩张", "进入埃及市场的企业"],
      imageAlt: "签约前审核写字楼租约",
    },
    {
      href: "/services/primary-property",
      title: "一手写字楼",
      desc: "直接从开发商处购买。我们帮助您获取埃及最活跃项目中的期房和新开盘单位。",
      promise: "期房与新开盘",
      tags: ["首次购买者", "抢先布局的投资者", "自用买家"],
      imageAlt: "埃及的一个新写字楼项目",
    },
    {
      href: "/services/property-resale",
      title: "二手写字楼转售",
      desc: "买入或出售已有过交易的单位。我们对接有诚意的买家与有出售意向的卖家，并为双方提供完整的市场背景。",
      promise: "依据真实成交定价",
      tags: ["需要现房的买家", "卖家", "价值型投资者"],
      imageAlt: "转售市场上的写字楼",
    },
    {
      href: "/services/investment-consultation",
      title: "投资咨询",
      desc: "不确定资金该投向哪里？我们分析埃及写字楼资产的收益潜力、空置风险和资本增值空间。",
      promise: "先有数据，再做决定",
      tags: ["首次投资者", "寻求第二意见者", "机构买家"],
      imageAlt: "审阅写字楼资产的投资数据",
    },
    {
      href: "/services/income-generating-property",
      title: "收租型物业",
      desc: "寻找能带来稳定租金收入的单位。我们在埃及最活跃的商务区筛选租户需求强劲、收益可持续的资产。",
      promise: "有真实租户需求的单位",
      tags: ["注重收益的投资者", "资产组合构建者", "被动投资者"],
      imageAlt: "Allegria Business Park，收租型写字楼所在地",
    },
  ],

  serviceUi: {
    whatsappUs: "通过 WhatsApp 联系我们",
    whatsapp: "WhatsApp",
    comparedOn: "比较项目",
    bestForYou: "最适合您",
    questionTitle: "没有找到您的问题？",
    questionText: "与我们的顾问沟通，我们会为您解答，无任何承诺。",
    ofN: (i: number, n: number, title: string) => `第 ${i} 项，共 ${n} 项，${title}`,
    show: (title: string) => z`查看${title}`,
    prev: "上一个",
    next: "下一个",
    bestFor: (name: string) => z`${name}适合`,
    learnMore: "了解更多",
  },

  tenantRepCallout: {
    rent: {
      title: "不必独自寻找",
      text: "PLACES 代表您，而不是业主。我们为您筛选合适的写字楼，就租金、免租期和年度递增进行谈判，并在您签约前审核租约。租户代表服务对租户免费，佣金由业主支付。",
      link: "了解租户代表服务如何运作",
      lead: "PLACES 代表您，而不是业主。",
      points: ["为您的团队筛选合适的写字楼", "谈判租金、免租期和年度递增", "签约前审核租约"],
      zero: "0 埃及镑",
      zeroLine: "租户无需付费，佣金由业主支付。",
      send: "提交您的需求",
    },
    listing: {
      title: "希望我们代您谈判这间写字楼吗？",
      text: "由 PLACES 担任您的租户代表，我们会将这间写字楼与同类选择进行比较，谈判租约条款并审核租约。租户免费，佣金由业主支付。",
      link: "免费租户代表服务",
      lead: "由 PLACES 担任您的租户代表，顾问站在您这一边。",
      points: ["与附近同类写字楼进行比较", "谈判租金和租约条款", "签约前审核租约"],
      zero: "0 埃及镑",
      zeroLine: "租户无需付费，佣金由业主支付。",
      send: "提交您的需求",
    },
    advice: {
      title: "让顾问站在您这一边",
      text: "通过我们的租户代表服务，PLACES 顾问站在您这一边。我们为您搜索整个市场，谈判租约条款并审核合同。服务对租户免费，因为佣金由业主支付。",
      link: "了解租户代表服务",
      lead: "通过我们的租户代表服务，PLACES 顾问在谈判桌上站在您这一边。",
      points: ["为您搜索整个市场", "谈判租约条款", "签约前审核合同"],
      zero: "0 埃及镑",
      zeroLine: "租户无需付费，佣金由业主支付。",
      send: "提交您的需求",
    },
  },

  // ── Tenant representation page ────────────────────────────────────────────
  tenantRep: {
    crumbs: { home: "首页", services: "服务", page: "租户代表" },
    h1: "埃及租户代表，助企业在开罗承租写字楼",
    intro:
      "PLACES 为您工作，而不是为业主工作。作为您的租户代表（也可理解为企业租赁顾问），我们在开罗各商务区为您寻找、比较写字楼并代表您谈判，在您签约前审核租约。",
    primary: "提交您的需求",
    heroAlt: "签约前审核写字楼租约",
    promise: {
      title: "租户免费",
      text: "租约签订后由业主支付我们的佣金。您的企业无需任何费用，即可拥有自己的顾问。",
    },
    points: ["租户免费", "4–8 周完成签约", "覆盖开罗全城"],
    whatTitle: "什么是租户代表？",
    whatCard: "有 PLACES 站在您这一边",
    whatText: [
      "租户代表是指房地产顾问只为承租的企业工作。租户代表（也称租户经纪人或租户顾问）会明确您的需求，搜索整个市场，谈判租约条款，并站在您的立场审核租约。",
      "业主代理的职责是为业主争取最好的交易，而您的租户代表的职责是为您争取最好的交易。",
    ],
    benefits: [
      "看到所有合适的写字楼，而不只是某一位业主的楼宇",
      "凭市场数据谈判，而不是凭猜测",
      "签署逐条审核过的租约",
      "无需付费，佣金由业主支付",
    ],
    whoTitle: "我们服务的客户",
    who: [
      {
        title: "寻找首个办公室的企业",
        need: "您需要一个适合团队、符合预算并留有发展空间的办公室。",
        help: "我们帮您找到它，不在不合适的选项上浪费时间。",
        imageAlt: "配有办公桌椅、可供团队入驻的独立办公室",
      },
      {
        title: "正在搬迁或扩张的成长型团队",
        need: "您需要更大的空间、更好的位置，或两者兼得。",
        help: "我们评估市场上的可选空间，并为您的情况谈判最优条款。",
        imageAlt: "开罗某商务区的写字楼",
      },
      {
        title: "进入埃及市场的国际企业",
        need: "您需要选对区域，并清楚了解埃及写字楼租赁的运作方式。",
        help: "我们为您落实在开罗的首个办公室或区域总部。",
        imageAlt: "开罗的写字楼",
      },
      {
        title: "寻找商业空间的品牌",
        need: "您需要在合适的项目中找到合适的单位。",
        help: "在您做出承诺之前，我们会评估客流、租约条款和运营适配度。",
        imageAlt: "开罗某项目中的商业单位",
      },
    ],
    servicesTitle: "我们的租户代表服务",
    servicesLead: "从最初的需求沟通到您入驻当天，一位顾问全程跟进；租约续签时，我们会再次为您服务。",
    services: [
      "需求梳理与空间规划（您实际需要多少平方米）",
      "全市场搜索，包括未在网上公开的单位",
      "并列比较租金、物业费、装修标准和位置",
      "安排看房并陪同您实地查看",
      "谈判租金、免租期、年度递增和装修补贴",
      "签约前审核租约",
      "交房和装修期间的支持",
      "租约续签、重新谈判、扩租和搬迁",
    ],
    freeTitle: "为什么对租户免费？",
    freeText:
      "当 PLACES 代表您时，业主会在租约签订后支付我们的佣金。您拥有一位站在您这一边谈判的顾问，而您的企业无需支付任何费用。",
    freeLink: "阅读关于顾问与中介的常见问题（英文）",
    feeAria: "租户代表服务由谁付费",
    fee: [
      { who: "业主", does: "在租约签订时支付我们的佣金" },
      { who: "PLACES", does: "站在您这一边谈判" },
      { who: "您的企业", does: "无需为此服务付费" },
    ],
    processTitle: "服务流程",
    processLead:
      "大多数寻租从首次沟通需求到签署租约需要 4 至 8 周。毛坯交付的写字楼之后还需要 8 至 14 周装修，我们会争取以免租期覆盖这段时间。",
    steps: [
      {
        title: "您的需求",
        desc: "目前以及 12 个月和 36 个月后的员工人数、预算、意向区域、装修标准和入驻时间。之后的一切都以此为基础。",
      },
      {
        title: "全市场搜索",
        desc: "我们搜索开罗的商务园区、写字楼和综合体项目，包括未公开推广的单位，并筛除不合适的选项。",
      },
      {
        title: "候选清单与看房",
        desc: "一份由真实选项组成的简短清单，并列比较每平方米租金、物业费和装修标准，之后由我们安排并陪同您看房。",
      },
      {
        title: "谈判",
        desc: "我们谈判租金、免租期、年度递增、物业费以及装修补贴，这些条款决定了写字楼的真实成本。",
      },
      {
        title: "审核租约与签约",
        desc: "在您签约前，我们逐条审核租约，包括租期、递增、押金、交房标准、提前解约和续租选项，确保入驻后没有意外。",
      },
      {
        title: "装修、入驻及后续",
        desc: "交房和装修期间我们持续跟进；到了续租、重新谈判、扩租或搬迁的时候，我们会再次为您服务。",
      },
    ],
    guideBefore: "想先了解细节？请阅读",
    guideLink: "开罗写字楼租赁分步指南（英文）",
    brokerGuideBefore: "。正在比较不同中介？请阅读",
    brokerGuideLink: "埃及房地产中介怎么选",
    compareTitle: "您自己的租户代表与业主的中介有何不同？",
    compareLead: "两者都可能带您看写字楼，但只有一方在为您工作。",
    usLabel: "您的租户代表（PLACES）",
    themLabel: "业主的中介",
    comparison: [
      { label: "为谁工作", us: "您，即承租写字楼的企业", them: "业主或开发商" },
      { label: "您能看到哪些写字楼", us: "多个楼宇中所有符合您需求的选项", them: "仅限其自有楼宇或代理的物业" },
      { label: "谈判目标", us: "为您争取最低的总成本和最稳妥的条款", them: "最高的租金和最长的租期承诺" },
      { label: "租约审核", us: "站在租户立场逐条审核", them: "条款为保护业主而拟定" },
      { label: "您的企业需支付的费用", us: "免费，佣金由业主支付", them: "由业主支付" },
    ],
    areasTitle: "我们覆盖的区域",
    areasLead: "我们搜索开罗所有主要的写字楼区域，让您先比较区域，再比较楼宇。",
    areaLine: {
      "new-cairo": "埃及最活跃的写字楼市场",
      "sheikh-zayed": "西开罗交通最便利的商务区",
      maadi: "跨国企业和使馆青睐的区域",
      "downtown-cairo": "埃及最中心的商务区",
      "6th-october": "基础设施成熟的大型规划新城",
      sheraton: "距开罗国际机场 5 分钟",
    } as Record<string, string>,
    faqTitle: "租户代表常见问题",
    faqs: [
      {
        question: "什么是租户代表？",
        answer:
          "租户代表是指房地产顾问只为承租的企业工作，而不为业主工作。这位顾问（也称租户代表、租户经纪人或租户顾问）会明确您的需求，搜索整个市场，谈判租约条款，并代表您审核合同。",
      },
      {
        question: "埃及租户代表服务收费多少？",
        answer: "使用 PLACES，租户无需付费。租约签订时由业主支付我们的佣金，您的企业无需任何费用即可拥有自己的顾问。",
      },
      {
        question: "在开罗找写字楼需要多长时间？",
        answer:
          "大多数寻租从首次沟通需求到签署租约需要 4 至 8 周。如果写字楼以毛坯交付，还需另外预留 8 至 14 周装修，因此我们会为您争取装修免租期。",
      },
      {
        question: "你们只推荐自己的房源吗？",
        answer: "不是。我们在开发商、商务园区和写字楼中广泛搜索，包括未在网上公开的单位，并向您展示所有符合需求的选项。",
      },
      {
        question: "租户代表可以为我们谈判哪些条款？",
        answer:
          "每平方米租金、租期开始时的免租期、年度租金递增、物业费、押金、业主的装修补贴，以及提前解约和续租选项。这些条款合在一起，决定了整个租期内写字楼的真实成本。",
      },
      {
        question: "你们能帮我们续签或重新谈判现有租约吗？",
        answer:
          "可以。我们会将您现有的条款与市场进行比较，告诉您是留下还是搬迁更合适，并代表您谈判续约。在租约到期前尽早开始，能让您获得最有利的谈判地位。",
      },
      {
        question: "你们是否服务在埃及开设办公室的国际企业？",
        answer: "是的。我们帮助跨国企业选择合适的区域，了解埃及写字楼租赁的运作方式，并落实其在开罗的首个办公室或区域总部。",
      },
      {
        question: "租户代表与业主代理有什么区别？",
        answer: "业主代理为业主工作，带您看的是业主自己的楼宇。租户代表为您工作，比较市场上所有合适的选项，并代表您与业主谈判。",
      },
      {
        question: "你们也帮助企业购买写字楼吗？",
        answer: "是的。如果购买比租赁更合适，我们会通过一手写字楼和二手转售服务，帮助企业直接从开发商处或在转售市场上购买写字楼。",
      },
    ],
    faqFooter: "更多租约相关内容，请见",
    faqFooterLink: "合同与法律常见问题（英文）",
    buyTitle: "考虑购买而不是租赁？",
    ctaTitle: "准备好寻找下一个办公室了吗？",
    ctaText: "告诉我们您需要的面积、区域、预算和入驻时间，我们会回复您一份候选清单。",
    ctaButton: "与顾问沟通",
    schemaName: "租户代表",
    schemaDescription:
      "PLACES 代表企业而不是业主，在开罗为企业寻找、比较写字楼并代表其谈判，同时审核租约。服务对租户免费，佣金由业主支付。",
  },

  serviceHeroes: {
    "/services/tenant-representation": { line: "代表您，而不是业主", imageAlt: "签约前审核写字楼租约" },
    "/services/primary-property": { line: "直接从开发商处购买", imageAlt: "埃及的一个新写字楼项目" },
    "/services/property-resale": { line: "买入或出售现房写字楼", imageAlt: "转售市场上的写字楼" },
    "/services/investment-consultation": { line: "投资前，先听基于数据的建议", imageAlt: "审阅写字楼资产的投资数据" },
    "/services/income-generating-property": { line: "寻找有真实租户需求的单位", imageAlt: "Allegria Business Park，收租型写字楼所在地" },
  },

  // ── Deal hubs and area pages ──────────────────────────────────────────────
  dealPages: {
    home: "首页",
    heading: (deal, place) => headingZh(deal, place),
    kind: (deal) => unitsZh(deal),
    medianLabel: (deal, figure) =>
      deal === "rent" ? `每平方米月租中位数 ${figure} 埃及镑` : `每平方米售价中位数 ${figure} 埃及镑`,
    stats: {
      districts: "个商务区",
      medianRent: "每平方米月租中位数（埃及镑）",
      medianPrice: "每平方米售价中位数（埃及镑）",
      sizes: "可选面积（平方米）",
    },
    intro: (deal, place, within) => {
      const what = deal === "rent" ? "出租的写字楼" : deal === "buy" ? "出售的写字楼" : "已出租、可带来租金收益的出售写字楼";
      return z`浏览${place}${what}` + (within ? `，${within}` : "") + "。";
    },
    within: {
      "new-cairo": "主要分布在北90号大街和南90号大街沿线",
      "90th-street": "位于新开罗，分为北90号大街和南90号大街",
    },
    hubDescription: (deal, topPlaces) => {
      const where = listZh(topPlaces);
      if (deal === "rent")
        return z`开罗写字楼出租，覆盖${where}等商务区。比较每平方米租金、面积与装修标准，PLACES 租户代表服务对承租企业免费，佣金由业主支付。`;
      if (deal === "buy")
        return z`开罗写字楼出售，覆盖${where}等商务区。比较每平方米售价、面积与装修标准，查看各单位详情并预约看房，购买前获得专业建议。`;
      return z`开罗收租型写字楼出售，即已出租、可带来租金收益的写字楼，覆盖${where}等商务区。比较每平方米售价与面积，并预约看房。`;
    },
    areaDescription: (deal, place) => {
      if (deal === "rent")
        return z`${place}写字楼出租，比较每平方米租金、面积、装修标准与项目。PLACES 代表承租企业筛选写字楼、谈判租约并审核合同，租户免费，佣金由业主支付。`;
      if (deal === "buy")
        return z`${place}写字楼出售，比较每平方米售价、面积、装修标准与项目，查看各单位详情并预约看房。PLACES 是专注写字楼的经纪顾问机构。`;
      return z`${place}收租型写字楼出售，即已出租、可带来租金收益的写字楼。比较每平方米售价、面积与项目，查看各单位详情并预约看房。`;
    },
    title: (deal, place) =>
      deal === "rent"
        ? z`${place}写字楼出租与租金行情 | PLACES`
        : deal === "buy"
          ? z`${place}写字楼出售与价格行情 | PLACES`
          : z`${place}收租型写字楼出售 | PLACES`,
    faqs: (deal, place, s, fmt) => {
      const rent = deal === "rent";
      const what = unitsZh(deal);
      const out: FaqItem[] = [];
      if (s.perSqm) {
        const ex = rent ? 200 : 150;
        out.push({
          question: rent ? z`在${place}租一间写字楼要多少钱？` : z`${place}的写字楼售价是多少？`,
          answer: rent
            ? z`在 PLACES 上，${place}以埃及镑标价的出租写字楼中，中间一半的租金为每平方米每月 ${fmt.money(s.perSqm[0])} 至 ${fmt.money(s.perSqm[2])} 埃及镑，因此一间 ${ex} 平方米的写字楼月租通常约为 ${fmt.money(s.perSqm[0] * ex)} 至 ${fmt.money(s.perSqm[2] * ex)} 埃及镑。价格取决于项目、楼层、装修标准和面积。`
            : z`在 PLACES 上，${place}以埃及镑标价的单位中，中间一半的售价为每平方米 ${fmt.money(s.perSqm[0])} 至 ${fmt.money(s.perSqm[2])} 埃及镑，因此一间 ${ex} 平方米的写字楼总价通常约为 ${fmt.money(s.perSqm[0] * ex)} 至 ${fmt.money(s.perSqm[2] * ex)} 埃及镑。价格取决于项目、楼层、装修标准和面积。`,
        });
      }
      if (s.sizeBands.length) {
        const range = s.areaMin && s.areaMax ? `面积从 ${fmt.n(s.areaMin)} 到 ${fmt.n(s.areaMax)} 平方米不等，` : "";
        out.push({
          question: z`${place}有哪些面积的${what}可选？`,
          answer: range + z`可选范围包括${listZh(s.sizeBands.map(([b]) => SIZE_BAND_ZH[b] ?? b))}。`,
        });
      }
      if (s.projects.length) {
        out.push({
          question: z`${place}哪些项目有${what}？`,
          answer: z`目前房源最多的项目为${listZh(s.projects)}。每个房源页面都会列明项目、楼层、装修标准和价格。`,
        });
      }
      if (place === PLACES_ZH["90th-street"] && s.sides.north.length && s.sides.south.length) {
        out.push({
          question: z`北90号大街和南90号大街有哪些项目提供${what}？`,
          answer: z`在南90号大街，目前${what}最多的项目为${listZh(s.sides.south)}。在北90号大街，则为${listZh(s.sides.north)}。每个房源都会列明项目、楼层、装修标准和价格。`,
        });
      }
      if (rent) {
        const small = s.sizeBands.find(([b]) => b === "under 100 m²")?.[1] ?? 0;
        if (small > 0) {
          out.push({
            question: z`${place}有小面积的出租写字楼吗？`,
            answer:
              z`有。${place}部分出租写字楼面积在 100 平方米以下，适合小型团队。` +
              (s.areaMin ? `最小的一间为 ${fmt.n(s.areaMin)} 平方米。` : ""),
          });
        }
        const furnished = s.conditions.find(([c]) => c === "furnished")?.[1] ?? 0;
        if (furnished > 0) {
          out.push({
            question: z`在${place}可以租到带家具的写字楼吗？`,
            answer: z`可以。${place}部分出租写字楼带家具出租，可直接入驻。每个房源都会注明装修标准。`,
          });
        }
        out.push(...rentFaqs(place));
        // Plan section 11.3: the New Capital is covered on request, not a focus area.
        out.push({
          question: "PLACES 也能协助在新行政首都找写字楼吗？",
          answer: "可以。如有需要，PLACES 也可以协助您在新行政首都寻找写字楼。",
        });
      } else if (deal === "buy") {
        out.push({
          question: z`在${place}可以分期购买写字楼吗？`,
          answer:
            "通常可以。从开发商处购买的新单位，常见 5 至 8 年的分期付款方案，首付一般为 5% 至 20%。现房和二手转售单位则多为一次性付款或较短的付款期。您感兴趣的任何单位，都可以向我们询问付款方案。",
        });
      }
      out.push({
        question: z`如何通过 PLACES 在${place}${rent ? "租" : "买"}写字楼？`,
        answer: z`打开任意房源页面预约看房，或将您需要的面积、预算和入驻时间发给 PLACES，我们会为您发送一份符合条件的${place}${what}候选清单。`,
      });
      return out;
    },
    compare: "比较各区域",
    send: "提交您的需求",
    market: "当前市场概况",
    byArea: (heading) => z`按区域查看${heading}`,
    pricesOnListing: "价格见各房源页面",
    more: "查看更多",
    faqsTitle: (heading) => z`${heading}常见问题`,
    moreOffices: "开罗其他写字楼",
    allListings: "全部房源",
    loadError: "无法加载写字楼信息，请检查网络连接后重试。",
    tryAgain: "重试",
    promiseFallback: "价格见各房源页面。",
    points: (deal) => ["比较项目与价格", "预约查看任意写字楼", deal === "rent" ? "免费租户代表服务" : "购买前的专业建议"],
    projects: (deal, place) => z`${place}${unitsZh(deal)}最多的项目`,
    explore: (place) => z`进一步了解${place}`,
    guide: (place) => z`${place}区域指南`,
    guideSub: "该区域的项目、开发商与写字楼成本",
    allAreas: (deal) => z`${headingZh(deal, PLACES_ZH.cairo)}，全部区域`,
    before: (deal) => (deal === "rent" ? "签署租约之前" : "购买之前"),
    beforeSub: "来自 PLACES 指南的直接解答（英文）",
    cantFind: "没有找到合适的空间？",
    tellUs: "告诉我们面积和预算，",
    shortlist: "我们会为您发送一份候选清单。",
    unitsAvailable: "有可选单位",
    priceGuide: (deal, place, month) => {
      const rent = deal === "rent";
      return {
        heading: rent ? z`${place}写字楼租金行情` : deal === "buy" ? z`${place}写字楼售价行情` : z`${place}收租型写字楼价格行情`,
        lead: rent
          ? z`${place}出租写字楼按装修标准和面积划分的费用，数据来自 PLACES 上以埃及镑标价的写字楼。`
          : deal === "buy"
            ? z`${place}出售写字楼按装修标准和面积划分的价格，数据来自 PLACES 上以埃及镑标价的单位。`
            : z`${place}已出租、可带来租金收益的写字楼按装修标准和面积划分的价格，数据来自 PLACES 上以埃及镑标价的单位。`,
        finishHeading: "按装修标准",
        sizeHeading: "按面积",
        colFinish: "装修标准",
        colSize: "面积",
        colPerSqm: rent ? "每平方米月租中位数" : "每平方米售价中位数",
        colRange: "中间一半区间",
        colTotal: rent ? "月租中位数" : "总价中位数",
        rangeNote: "表中数字为中位数，下方较小的数字为中间一半单位的价格区间。",
        source: z`数据来源为 PLACES 上的${rent ? "出租写字楼" : deal === "buy" ? "出售写字楼" : "收租型写字楼"}，${month}。不含以美元标价的单位。`,
      };
    },
    guideLabels: {
      "core-shell": "毛坯",
      "semi-finished": "简装",
      finished: "精装",
      furnished: "带家具或服务式",
      "under-100": "100 平方米以下",
      "100-300": "100 至 300 平方米",
      "300-1000": "300 至 1,000 平方米",
      "1000-plus": "1,000 平方米以上",
    },
    months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    // Same guides as beforeGuidesAr (lib/guides-ar.ts); the guides are in English.
    beforeLinks: (deal) =>
      deal === "rent"
        ? [
            { path: "/guides/how-to-rent-office-cairo", label: "如何在开罗租写字楼（英文）" },
            { path: "/guides/office-rental-prices-cairo-2026", label: "2026 年开罗各区域写字楼租金（英文）" },
            { path: "/guides/office-size-guide", label: "您的企业需要多大的写字楼（英文）" },
            { path: "/guides/office-fit-out-costs-cairo", label: "开罗写字楼装修费用（英文）" },
          ]
        : [
            { path: "/guides/buy-vs-rent-office-cairo", label: "在开罗买写字楼还是租写字楼（英文）" },
            { path: "/guides/office-rental-prices-cairo-2026", label: "2026 年开罗各区域写字楼租金（英文）" },
            { path: "/guides/office-fit-out-costs-cairo", label: "开罗写字楼装修费用（英文）" },
          ],
  },

  // ── Contact ────────────────────────────────────────────────────────────────
  contact: {
    home: "首页",
    crumb: "联系我们",
    eyebrow: "联系 PLACES",
    h1: "为您的企业找到合适的写字楼",
    trust1: "通常当天回复",
    trust2Before: "承租写字楼的企业无需付费，佣金由业主支付（",
    trust2Link: "租户代表",
    trust2After: "）",
    trust3: "只做写字楼，覆盖开罗六大商务区",
    quickTitle: "希望现在就沟通？",
    quickNote: "直接联系顾问。",
    whatsappValue: "回复最快",
    browseText: "六大区域的租赁与出售房源",
    guideTitle: "埃及房地产中介怎么选",
    guideText: "谁付佣金、该问什么、有哪些危险信号",
    guidesTitle: "写字楼指南（英文）",
    guidesText: "租金价格、面积与装修",
    lead: "联系 PLACES，告诉我们您的需求，PLACES 顾问会为您回复一份合适写字楼的候选清单，通常在当天。",
    repBefore: "正在寻找出租写字楼？",
    repLink: "租户代表",
    repAfter: "服务对租户免费。",
    talkTitle: "与顾问沟通",
    talkText: "有具体需求或需要指导？我们的团队会在几小时内回复您。",
    call: "致电我们",
    whatsapp: "WhatsApp",
    email: "发送邮件",
    selfTitle: "还没准备好沟通？",
    selfText: "您可以先浏览，准备好时我们随时在这里。",
    browse: "浏览可选写字楼",
    faqs: "阅读常见问题（英文）",
    formTitle: "提交您的需求",
    formText: "区域、面积、预算和入驻时间就足以开始。我们会回复您一份可选单位的候选清单。",
    submit: "提交我的需求",
    successTitle: "谢谢，我们已收到。",
    successBody: "PLACES 顾问会尽快与您联系，提供匹配的单位。如有紧急事项，请通过 WhatsApp 联系我们。",
    messageLabel: "您在寻找什么？",
    messagePlaceholder: "例如 200–300 平方米，精装，租赁，预算每月 250,000 埃及镑，3 月前入驻",
    whatsappText: "您好，我想进一步了解 PLACES 及可选的写字楼。",
    schemaName: "联系 PLACES",
    howEyebrow: "服务流程",
    howTitle: "联系我们之后的流程",
    howSteps: [
      { t: "候选清单", d: "顾问通常会在当天回复，为您提供来自整个市场的合适单位，而不只是我们自己的房源。" },
      { t: "看房", d: "我们按您方便的时间安排看房，并将价格、物业费和装修状况并列比较。" },
      { t: "谈判与租约审核", d: "我们站在您这一边谈判条款，在您签约前审核合同，之后协助您完成交房和装修。" },
    ],
  },

  // ── Broker guide ───────────────────────────────────────────────────────────
  brokerGuide: {
    title: "埃及房地产中介怎么选，企业写字楼实用指南",
    description:
      "在埃及为公司写字楼选择房地产中介，需要了解中介做什么、佣金由谁支付、聘请前该问的 8 个问题，以及应当警惕的危险信号。",
    excerpt:
      "写字楼中介实际做什么，在埃及佣金由谁支付（通常不是您），聘请前该问的 8 个问题，以及意味着应另寻中介的危险信号。",
    imageAlt: "顾问与客户在桌前核对数据",
    learn: ["在埃及佣金由谁支付", "聘请中介前该问的 8 个问题", "应当警惕的危险信号"],
    category: "规划",
  },

  guideUi: {
    home: "首页",
    guides: "指南",
    readTime: (minutes: number) => `阅读约 ${minutes} 分钟`,
    byline: "PLACES 顾问撰写",
    published: "发布于",
    updated: "更新于",
    dateLocale: "zh-CN",
    youllLearn: "您将了解",
    contents: "本指南内容",
    sections: (n: number) => `共 ${n} 个部分`,
    talk: "希望直接沟通？预约 30 分钟通话",
  },

  pageMeta: {
    "/services/tenant-representation": {
      title: "埃及租户代表，开罗企业写字楼租赁 | PLACES",
      description:
        "埃及租户代表服务，PLACES 在开罗代表承租企业而不是业主，为您寻找和比较写字楼、谈判租金与免租期并审核租约。服务对租户免费，佣金由业主支付。",
    },
    "/contact": {
      title: "联系我们，开罗写字楼顾问 | PLACES",
      description:
        "联系 PLACES，开罗专业写字楼经纪顾问。您可以致电、通过 WhatsApp 联系或提交需求，顾问通常当天回复，可使用中文、英文或阿拉伯文沟通。",
    },
    "/guides/how-to-choose-office-broker-egypt": {
      title: "埃及房地产中介怎么选，写字楼指南 | PLACES",
      description:
        "埃及房地产中介怎么选？本指南介绍写字楼中介的工作内容、在埃及佣金由谁支付（通常不是租户）、聘请前该问的 8 个问题，以及应当警惕的危险信号。",
    },
  },

  replyNote: "我们的顾问可使用中文、英文或阿拉伯文回复。",
  leadTag: "Chinese page (reply in Chinese if the client prefers)",
  skipToContent: "跳至正文",
};
