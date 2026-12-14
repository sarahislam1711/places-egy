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

// Chinese twin of the broker guide (14 Dec 2026, draft for native review).
// Keyword: 埃及房地产中介怎么选 (title, first paragraph, one FAQ). Translated
// from the English guide; same facts and figures. Written for a Chinese
// company manager renting or buying an office in Cairo. PLACES in Latin,
// Western digits, full-width punctuation, no colons in headings.
const guide = findGuide("how-to-choose-office-broker-egypt")!;
const zh = (p: string) => localHref(p, "zh");

const WORD_COUNT = 1900;

export const BROKER_FAQ_ZH = [
  {
    question: "在埃及租写字楼，需要向房地产中介付费吗？",
    answer:
      "通常不需要。在埃及的写字楼租赁中，中介佣金一般由业主支付。使用 PLACES 的租户代表服务，承租企业无需付费，租约签订后由业主支付我们的佣金。",
  },
  {
    question: "埃及房地产中介的佣金是多少？",
    answer:
      "买卖交易的佣金通常为成交金额的 1.5% 至 2.5%。购买开发商一手房时，佣金通常由开发商支付；二手转售时通常由卖方支付；租赁时，租赁佣金通常由业主支付。开始合作前，务必以书面形式约定由谁付费。",
  },
  {
    question: "中介与房地产顾问有什么区别？",
    answer:
      "中介侧重于促成交易。顾问还会提供市场分析，在整个市场范围内比较选项，并在谈判和尽职调查过程中全程陪同。开罗优秀的写字楼中介两者兼备。",
  },
  {
    question: "埃及房地产中介怎么选，找写字楼专业中介还是综合性房产公司？",
    answer:
      "找写字楼，应选择专业中介。埃及大多数房地产公司以住宅销售为主业。写字楼专业中介了解楼宇规格、物业费、租约条款，也清楚每个商务区有哪些开发商持有写字楼房源。",
  },
  {
    question: "可以直接与业主或开发商洽谈吗？",
    answer:
      "可以，但业主或开发商的销售团队是为他们工作，而不是为您工作。您会失去在全市场比较的机会和谈判筹码。由于租户通常无需为自己的中介付费，直接洽谈很少能省钱。",
  },
];

export default function HowToChooseOfficeBrokerEgyptGuideZh() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(BROKER_FAQ_ZH)} />

      <p className="lead">
        埃及房地产中介怎么选？埃及的写字楼中介为企业寻找、比较写字楼并代为谈判，直至签约完成。在写字楼租赁中，中介佣金通常由业主支付，因此聘请自己中介的企业一般无需为这项服务付费。真正需要决定的，是选择一位为您工作、熟悉写字楼、并覆盖整个市场的中介。
      </p>

      <p>
        本指南介绍写字楼中介的工作内容、在埃及佣金由谁支付、聘请中介前应该问的问题，以及提示您应另寻他人的危险信号。本文由 PLACES 撰写，PLACES 是开罗一家只做写字楼的商业地产经纪机构。
      </p>

      <StatCallout
        value="0 埃及镑"
        label="企业在开罗租写字楼时，通常需要付给自己中介的费用"
        caption="在写字楼租赁中，中介佣金通常由业主支付。购买一手房时通常由开发商支付，二手转售时则由卖方支付。"
      />

      <h2 id="what-does-a-broker-do">写字楼中介做什么？</h2>

      <p>优秀的写字楼中介会替您负责整个寻找过程，从明确需求到拿到钥匙。</p>

      <ul>
        <li>
          <strong>把您的需求整理成清晰的需求说明。</strong>
          包括目前及三年后的员工人数、以平方米计的面积、意向区域、预算和入驻时间。我们的
          <Link href={zh("/guides/office-size-guide")}>写字楼面积指南（英文）</Link>
          介绍了面积的计算方法。
        </li>
        <li>
          <strong>搜索整个市场，</strong>
          而不只是自己的房源，包括开发商、业主、未公开推广的单位以及即将空出的单位。
        </li>
        <li>
          <strong>筛选候选清单并安排看房，</strong>
          将价格、物业费和装修状况并列比较。
        </li>
        <li>
          <strong>谈判</strong>
          租金、免租期、年度递增、物业费上限以及业主的装修补贴。
        </li>
        <li>
          <strong>在您签约前核查文件，</strong>
          包括产权、楼宇的办公用途许可以及租约条款。
        </li>
      </ul>

      <h2 id="broker-agent-advisor">在埃及，中介、代理和顾问有什么区别？</h2>

      <p>
        在埃及，这几个词的用法并不严格。关键在于
        <strong>这个人为谁工作</strong>
        。业主代理拿业主的钱，按业主的条件把业主的楼租出去。您自己的中介，通常称为租户代表，会比较整个市场，并代表您与业主谈判。
      </p>

      <ComparisonPanel
        left={{
          label: "业主的中介",
          points: [
            "只带您看受托出租的楼宇",
            "追求最高的租金和最长的租期承诺",
            "由业主付费，目标是尽快成交",
            "没有动力指出楼宇的不足",
          ],
        }}
        right={{
          label: "您自己的中介（租户代表）",
          tone: "accent",
          points: [
            "在整个市场范围内比较楼宇",
            "为您争取最低的总成本和最稳妥的条款",
            "通常仍由业主付费，因此对您免费",
            "在您签约前告诉您楼宇存在的问题",
          ],
        }}
      />

      <p>
        PLACES 站在租户一方。具体运作方式请见我们的
        <Link href={zh("/services/tenant-representation")}>租户代表</Link>
        页面。
      </p>

      <h2 id="who-pays-the-broker">在埃及，房地产中介的佣金由谁支付？</h2>

      <p>简单来说，通常由出售或出租空间的一方支付。实际情况如下。</p>

      <ul>
        <li>
          <strong>写字楼租赁。</strong>
          租赁佣金通常由业主支付，承租企业一般无需向自己的中介付费。
        </li>
        <li>
          <strong>从开发商处购买（一手房）。</strong>
          中介佣金通常由开发商支付，买方无需额外付费。
        </li>
        <li>
          <strong>二手转售。</strong>
          通常由卖方支付，有时由卖方中介和买方中介分成。
        </li>
      </ul>

      <p>
        在埃及，买卖交易的佣金通常为成交金额的 <HighlightNumber>1.5% 至 2.5%</HighlightNumber>
        。部分顾问还会就投资咨询单独收取顾问费，这应当事先约定，而不是事后追加。
      </p>

      <KeyInsight label="以书面形式约定">
        在中介开始工作之前，以书面形式约定佣金由谁支付、金额多少以及何时支付。不愿意落实到纸面上的中介，就是第一个危险信号。
      </KeyInsight>

      <h2 id="questions-to-ask">聘请写字楼中介前应该问的 8 个问题</h2>

      <ol>
        <li>
          <strong>您专门做写字楼多久了？</strong>
          住宅经验无法直接套用到物业费、标准层面积和商业租约条款上。
        </li>
        <li>
          <strong>这笔交易由谁付钱给您，金额多少？</strong>
          您需要一个清楚的书面答复。
        </li>
        <li>
          <strong>您要带我看的楼宇中，有没有您代表业主的？</strong>
          如果有，您如何处理利益冲突？
        </li>
        <li>
          <strong>您会向我展示整个市场，还是只展示您自己的房源？</strong>
        </li>
        <li>
          <strong>您直接与哪些开发商合作？</strong>
          直接合作关系意味着更早获得房源和更好的谈判条件。
        </li>
        <li>
          <strong>您最近在我目标区域完成过哪些交易？</strong>
          请对方提供可比成交案例，而不只是一份楼宇清单。
        </li>
        <li>
          <strong>您会如何谈判我的租约？</strong>
          优秀的中介能说出具体的谈判抓手，包括免租期、年度递增、物业费上限、装修补贴和提前解约条款。
        </li>
        <li>
          <strong>签约之后会怎样？</strong>
          协调装修、办理租约登记和提醒续约时间，说明中介打算长期服务。
        </li>
      </ol>

      <h2 id="red-flags">选择中介时的危险信号</h2>

      <ul>
        <li>还没带您看任何房源，就要求租户预付费用。</li>
        <li>不肯说明由谁付钱给他，或金额多少。</li>
        <li>只展示同一家开发商或同一位业主的楼宇。</li>
        <li>以“单位马上就要被订走”为由催促您尽快签约。</li>
        <li>无法说明附近同类写字楼的实际租金。</li>
        <li>独自执业，没有可查证的注册公司、办公地址或过往业绩。</li>
      </ul>

      <PullQuote attribution="PLACES 顾问团队">
        最划算的中介很少是佣金最低的那一位，而是能通过谈判为您节省租约总成本 15%–30% 的那一位。
      </PullQuote>

      <h2 id="specialist-or-general">选择写字楼专业中介还是综合性房产公司？</h2>

      <p>
        埃及大多数大型房地产公司起家于销售住宅社区中的房屋。写字楼是另一类产品，买方和租户比较的是每平方米价格、物业费、车位配比、备用发电覆盖、装修状况和租约条款。专业的写字楼中介还清楚每个商务区有哪些
        <Link href={zh("/developers")}>开发商</Link>
        持有写字楼房源，以及同类单位
        <Link href={zh("/guides/office-rental-prices-cairo-2026")}>在 2026 年的实际租金（英文）</Link>
        。
      </p>

      <p>
        如果您的企业正在
        <Link href={zh("/admin/business-park")}>商务园区</Link>、
        <Link href={zh("/admin/business-building")}>独栋写字楼</Link>和
        <Link href={zh("/admin/mixed-use")}>综合体项目</Link>
        之间做选择，专业中介会告诉您哪一种适合您的团队，而不只是告诉您哪里有空置单位。
      </p>

      <h2 id="how-places-works">PLACES 作为写字楼中介如何工作</h2>

      <ol>
        <li>
          <strong>明确需求。</strong>
          通过一次简短的通话，确定面积、区域、预算和时间安排。
        </li>
        <li>
          <strong>市场搜索。</strong>
          覆盖新开罗、谢赫扎耶德、十月六日城、开罗市中心、谢拉顿和马阿迪所有合适的写字楼，而不只是
          <Link href={zh("/listings")}>我们自己的房源</Link>
          。
        </li>
        <li>
          <strong>候选清单与看房，</strong>
          并将各项成本并列比较。
        </li>
        <li>
          <strong>谈判与租约审核，</strong>
          始终站在您这一边。
        </li>
        <li>
          <strong>交房支持，</strong>
          包括租约登记、装修和入驻。
        </li>
      </ol>

      <p>
        租赁服务对您的企业免费，租约签订后由业主支付我们的佣金。进一步了解
        <Link href={zh("/why-places")}>PLACES 经纪机构（英文）</Link>
        。
      </p>

      <h2 id="faq">常见问题</h2>

      {BROKER_FAQ_ZH.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">下一步</h2>

      <ol>
        <li>
          阅读
          <Link href={zh("/guides/how-to-rent-office-cairo")}>如何在开罗租写字楼（英文）</Link>
          ，了解完整的分步流程。
        </li>
        <li>
          查看
          <Link href={zh("/guides/office-rental-prices-cairo-2026")}>2026 年开罗各区域写字楼租金（英文）</Link>
          ，了解合理报价的水平。
        </li>
        <li>
          <Link href={zh("/contact")}>与 PLACES 中介沟通</Link>
          您的写字楼需求。
        </li>
      </ol>
    </GuideLayout>
  );
}
