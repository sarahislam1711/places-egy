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

// Chinese twin of the foreign-company guide (14 Dec 2026, draft for native
// review). Keywords: 在埃及注册公司, 外国公司在埃及开设办公室 (title, first
// paragraph, FAQ). Same facts as the English page, nothing added. Links to
// pages that have no Chinese version are marked （英文）. PLACES in Latin,
// Western digits, full-width punctuation, no colons in headings.
const guide = findGuide("foreign-company-office-egypt")!;
const zh = (p: string) => localHref(p, "zh");

const WORD_COUNT = 2400;

export const FOREIGN_COMPANY_FAQ_ZH = [
  {
    question: "在埃及注册公司，需要有办公室吗？",
    answer:
      "需要。无论设立埃及公司、分公司还是代表处，向埃及投资和自由区总局（GAFI）提交的注册文件中都包括公司办公室的租约。相关要求会变化，提交前请向 GAFI 或律师事务所确认最新清单。",
  },
  {
    question: "外国公司可以用美元在埃及租办公室吗？",
    answer:
      "可以。高端写字楼以外币签订租约越来越普遍，新开罗和谢赫扎耶德优质楼宇的业主常以美元报价。如果租金以美元计价、以埃及镑支付，请书面约定适用的汇率。",
  },
  {
    question: "外国人可以 100% 持有埃及公司吗？",
    answer:
      "在大多数行业可以。2017 年第 72 号投资法允许外资全资持有埃及公司，仅少数行业受到限制。",
  },
  {
    question: "在开罗开设办公室需要多长时间？",
    answer:
      "找到办公室并签订租约，一般预留 4 至 8 周。毛坯（core and shell）办公室之后还需要 8 至 14 周装修；已装修或带家具的办公室可以更快入驻。",
  },
  {
    question: "在埃及，公司办公室应选择行政用途还是商业用途的单位？",
    answer:
      "行政用途。行政单位许可用于办公和企业用途，商业单位许可用于零售和面向客户的经营。签约前请核实单位的许可类型。",
  },
  {
    question: "埃及 2025 年的租赁法会影响新签的办公室租约吗？",
    answer:
      "不会。2025 年第 164 号法律针对的是 1996 年以前签订的旧租约。如今签订的办公室租约由业主和租户协商确定。",
  },
  {
    question: "请 PLACES 帮公司找办公室需要付费吗？",
    answer:
      "不需要。PLACES 代表贵公司时，租约签订后由业主支付我们的佣金，贵公司无需付费即可拥有自己的顾问。",
  },
];

export default function ForeignCompanyOfficeEgyptGuideZh() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(FOREIGN_COMPANY_FAQ_ZH)} />

      <p className="lead">
        外国公司在埃及注册公司、开设办公室，需要在向埃及投资和自由区总局（GAFI）提交的注册文件中附上办公室租约。办公室应为行政用途单位，即许可用于办公的单位。大多数公司在 4 至 8 周内找到并签下开罗的办公室，毛坯单位之后还需要 8 至 14 周装修，团队才能入驻。
      </p>

      <p>
        本指南介绍在埃及设立公司时与办公室相关的内容，包括不同设立方式的要求、租约、行政用途许可、以美元还是埃及镑支付租金、需要约定的条款以及时间安排。本文由开罗写字楼经纪机构 PLACES 撰写。注册申报本身请委托律师事务所或 GAFI 投资者服务中心办理，并在提交前向他们确认最新要求。
      </p>

      <StatCallout
        value="4 至 8 周"
        label="在开罗从提出需求到签订办公室租约"
        caption="毛坯办公室之后还需要 8 至 14 周装修。选择已装修或带家具的办公室可以缩短这一步。"
      />

      <h2 id="do-you-need-an-office">在埃及注册公司，需要有办公室吗？</h2>

      <p>
        需要。无论外国公司以哪种方式设立，向 GAFI 提交的注册文件中都包括其在埃及的办公室租约。常见的方式有三种。
      </p>

      <ul>
        <li>
          <strong>设立埃及公司（有限责任公司或股份公司）。</strong>
          根据 2017 年第 72 号投资法，外国股东在大多数行业可以 100% 持股，仅少数行业受到限制。注册文件包括公司经营场所的租约。
        </li>
        <li>
          <strong>设立外国公司的分公司。</strong>
          分公司以在埃及经营的外国公司身份在 GAFI 注册，其文件包括总部办公室的租约。
        </li>
        <li>
          <strong>设立代表处。</strong>
          代表处可以开展市场调研，但不能从事贸易，母公司须在三年内设立公司或分公司。其文件同样包括办公室租约。
        </li>
      </ul>

      <p>
        在国外出具的文件，例如母公司的注册摘录和董事会决议，需要经过认证并正式翻译成阿拉伯文，请尽早着手准备。
      </p>

      <KeyInsight label="提交前请确认">
        注册规定会发生变化。请将本节视为一般性指引，并向 GAFI 投资者服务中心或埃及律师事务所确认最新的文件清单。
      </KeyInsight>

      <h2 id="admin-or-commercial">公司办公室应选择行政用途还是商业用途的单位？</h2>

      <p>
        选择行政用途单位。在埃及，每个单位都有许可用途，公司办公室应设在<strong>行政单位</strong>，即许可用于办公和企业用途的单位。商业单位许可用于零售和面向客户的经营，医疗单位用于诊所。签约前请询问单位的许可类型。
      </p>

      <ComparisonPanel
        left={{
          label: "商业单位",
          points: [
            "许可用于零售和面向客户的经营",
            "适合在现场接待客户的业务",
          ],
        }}
        right={{
          label: "行政单位",
          tone: "accent",
          points: [
            "许可用于办公和企业用途",
            "会计师事务所、咨询公司、科技公司、后台运营",
            "公司办公室的正确选择",
          ],
        }}
      />

      <p>
        正在比较楼宇类型？请查看
        <Link href={zh("/admin/business-park")}>商务园区（英文）</Link>、
        <Link href={zh("/admin/business-building")}>商务楼宇（英文）</Link>和
        <Link href={zh("/admin/mixed-use")}>综合体项目（英文）</Link>。
      </p>

      <h2 id="usd-or-egp">可以用美元在埃及租办公室吗？</h2>

      <p>
        可以。开罗写字楼租金按每平方米每月报价，高端单位以外币签订租约越来越普遍。新开罗和谢赫扎耶德优质楼宇的业主常以<HighlightNumber>美元</HighlightNumber>报价，其他大多数办公室以埃及镑报价。
      </p>

      <ul>
        <li>
          <strong>租金以美元计价、以埃及镑支付？</strong>
          请书面约定适用的汇率。
        </li>
        <li>
          <strong>办公室要花多少钱？</strong>
          请查看按区域整理的
          <Link href={zh("/guides/office-rental-prices-cairo-2026")}>2026 年开罗写字楼租金</Link>。
        </li>
        <li>
          <strong>2025 年的租赁法是否适用？</strong>
          不适用。2025 年第 164 号法律针对的是 1996 年以前签订的旧租约。如今签订的办公室租约由业主和租户协商确定。
        </li>
      </ul>

      <h2 id="lease-terms">外国公司在埃及签办公室租约，应核查哪些条款？</h2>

      <p>
        除了月租金，还要核查决定整个租期内办公室真实成本的条款。
      </p>

      <ul>
        <li>
          <strong>租金年度递增。</strong>
          递增条款几乎是标准配置，通常与通胀挂钩并设有上限。
        </li>
        <li>
          <strong>物业费。</strong>
          物业费与租金分开报价，请在不同楼宇之间比较。
        </li>
        <li>
          <strong>押金。</strong>
          在租金之外预留押金预算。
        </li>
        <li>
          <strong>装修免租期。</strong>
          争取一段覆盖装修期的免租期，并询问业主是否提供装修补贴。
        </li>
        <li>
          <strong>提前解约和续约选择权。</strong>
          签约前在租约中约定。
        </li>
        <li>
          <strong>长期租约。</strong>
          租期超过 9 年的租约须在不动产登记部门登记方可执行。
        </li>
      </ul>

      <p>
        我们的
        <Link href={zh("/guides/how-to-rent-office-cairo")}>在埃及租办公室流程指南</Link>
        逐项介绍了这些条款的谈判方法。
      </p>

      <h2 id="timeline">在开罗开设办公室需要多长时间？</h2>

      <p>
        签订租约大约需要 4 至 8 周，如果是毛坯单位，还要加上 8 至 14 周装修。注册可同步进行，文件齐备后，简单的公司注册在 GAFI 可能只需几个工作日，分公司和代表处则需要更长时间。
      </p>

      <ProgressTimeline>
        <ProgressStep n={1} title="明确需求与候选清单">
          目前及三年后的员工人数、以平方米计的面积、区域、预算和入驻时间。我们的
          <Link href={zh("/guides/office-size-guide")}>写字楼面积指南（英文）</Link>
          介绍了面积的计算方法。
        </ProgressStep>
        <ProgressStep n={2} title="看房与谈判">
          将租金、物业费和装修状况并列比较，然后谈判租金、免租期和年度递增。
        </ProgressStep>
        <ProgressStep n={3} title="签订租约">
          通常在提出需求后 4 至 8 周。租约将纳入您的注册文件。
        </ProgressStep>
        <ProgressStep n={4} title="装修与入驻">
          毛坯办公室需要 8 至 14 周，已装修或带家具的办公室可以更快入驻。请查看
          <Link href={zh("/guides/office-fit-out-costs-cairo")}>开罗写字楼装修费用（英文）</Link>。
        </ProgressStep>
      </ProgressTimeline>

      <h2 id="where-to-set-up">公司通常在开罗哪些区域开设办公室？</h2>

      <p>
        开罗的写字楼集中在几个商务区，各有特点。
      </p>

      <ul>
        <li>
          <strong><Link href={zh("/locations/new-cairo")}>新开罗</Link></strong>，埃及最活跃的商业地产市场，以第五区的 90 号大街为核心。
        </li>
        <li>
          <strong><Link href={zh("/locations/sheikh-zayed")}>谢赫扎耶德（英文）</Link></strong>，开罗西部交通最便利的商务区，位于七月二十六日走廊沿线，可快速连接环城公路。
        </li>
        <li>
          <strong><Link href={zh("/locations/maadi")}>马阿迪（英文）</Link></strong>，跨国公司、使馆和专业服务机构的首选地址。
        </li>
        <li>
          <strong><Link href={zh("/locations/downtown-cairo")}>开罗市中心（英文）</Link></strong>，政府部委、法院和大型金融机构所在地。
        </li>
      </ul>

      <p>
        包括十月六日城和谢拉顿在内的全部六个区域，请见
        <Link href={zh("/locations")}>区域页面（英文）</Link>。
      </p>

      <h2 id="how-places-helps">PLACES 如何帮助外国公司找到办公室？</h2>

      <p>
        PLACES 代表贵公司，而不是业主。我们在不同楼宇之间比较办公室，安排并陪同看房，谈判租金、免租期和年度递增，并在您签约前审核租约。租约签订后由业主支付我们的佣金，贵公司无需付费即可拥有自己的顾问。我们的团队可使用中文、英文、阿拉伯文和土耳其文回复。
      </p>

      <p>
        了解
        <Link href={zh("/services/tenant-representation")}>租户代表服务</Link>
        的运作方式，或阅读
        <Link href={zh("/guides/how-to-choose-office-broker-egypt")}>埃及房地产中介怎么选</Link>。
      </p>

      <h2 id="faq">常见问题</h2>

      {FOREIGN_COMPANY_FAQ_ZH.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">下一步</h2>

      <ol>
        <li>
          查看
          <Link href={zh("/guides/office-rental-prices-cairo-2026")}>2026 年各区域租金</Link>
          ，确定预算。
        </li>
        <li>
          浏览<Link href={zh("/rent")}>开罗写字楼出租</Link>。
        </li>
        <li>
          <Link href={zh("/contact")}>联系 PLACES 顾问</Link>
          ，咨询贵公司在埃及的办公室。
        </li>
      </ol>
    </GuideLayout>
  );
}
