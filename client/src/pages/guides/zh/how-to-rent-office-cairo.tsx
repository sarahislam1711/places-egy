import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  PullQuote,
  GuideImage,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";
import { localHref } from "@/lib/i18n";

// Chinese twin of the how-to-rent guide (14 Dec 2026, draft for native
// review). Keyword: 在埃及租办公室流程 (title, first paragraph, one FAQ).
// Mirrors the Arabic page (same steps, figures and links); the FAQ at the end
// only restates facts from the guide. PLACES in Latin, Western digits,
// full-width punctuation, no colons in headings.
const guide = findGuide("how-to-rent-office-cairo")!;
const zh = (p: string) => localHref(p, "zh");

const WORD_COUNT = 1550;

export const HOW_TO_RENT_FAQ_ZH = [
  {
    question: "在埃及租办公室流程是怎样的？",
    answer:
      "共 7 步，即明确需求、先选区域、筛选 6 至 10 栋楼宇的候选清单、实地看房、谈判租约条款、签约前尽职调查，以及签约并办理租约登记。",
  },
  {
    question: "在开罗租写字楼需要多长时间？",
    answer:
      "按顺序完成这 7 个步骤通常需要 4 至 8 周。如果写字楼以毛坯交付，装修还需要 8 至 14 周，因此应争取以免租期覆盖装修期。",
  },
  {
    question: "开罗写字楼租约中哪些条款值得谈判？",
    answer:
      "除报价租金外，有四项条款，即 1 至 4 个月的免租期、年度递增（通常可从 10% 至 12% 谈到 5% 至 7%）、物业费每年 8% 至 10% 的涨幅上限，以及业主每平方米 1,000 至 3,000 埃及镑的装修补贴。这四项合在一起，会使租约总成本变动 20% 至 40%。",
  },
  {
    question: "在埃及签订写字楼租约后需要登记吗？",
    answer:
      "需要。商业租约签字即生效，但租户应在所属的房地产登记处办理租约登记。登记费约为租约总价值的 0.5%，即使业主出售楼宇，已登记的租约依然有效。",
  },
];

export default function HowToRentGuideZh() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(HOW_TO_RENT_FAQ_ZH)} />

      <p className="lead">
        在埃及租办公室流程怎样走，才不会多付钱？只要按清晰的步骤进行，在开罗租写字楼并不复杂；不按步骤，代价就会很高。本指南介绍 PLACES 与客户实际采用的 7 个租赁步骤，包括大多数租户在不知不觉中放弃的四个谈判筹码。
      </p>

      <p>
        无论您是为公司租第一间办公室的创始人，还是负责在开罗扩张的大型企业房地产主管，这些步骤都能帮您避免签下一份 12 个月后就后悔的写字楼租约。
      </p>

      <StatCallout
        value="7 个步骤"
        label="从第一份需求清单到签署租约"
        caption="任何一步操之过急，都会在 3 至 5 年的租期内成倍放大成本。按顺序完成这些步骤需要 4 至 8 周，通过更好的谈判，通常可节省租约总成本的 15% 至 30%。"
      />

      <h2 id="step-1-requirements">第一步，准确明确您的需求</h2>

      <p>寻找过程中浪费的每一周，都源于还没确定目标就开始找。在与任何中介沟通之前，先写下以下内容。</p>

      <ul>
        <li>
          <strong>现在、12 个月后和 36 个月后的员工人数。</strong>
          开罗写字楼租期一般为 3 至 5 年，因此要按租期结束时而不是开始时的规模来规划。
        </li>
        <li>
          <strong>实际需要的总面积（平方米）。</strong>
          如不确定，请参考
          <Link href={zh("/guides/office-size-guide")}>写字楼面积指南（英文）</Link>
          ，其中按岗位类型和混合办公比例给出了每位员工所需的平方米数。
        </li>
        <li>
          <strong>合适的区域。</strong>
          团队大多住在哪里？客户在哪里？客户期望一家在开罗经营的公司把办公室设在哪里？把选择缩小到 2 至 3 个区域，而不是 6 个。
        </li>
        <li>
          <strong>全口径预算。</strong>
          月租金加物业费、水电费、装修成本摊销和车位费用。需要 150 万埃及镑装修的“便宜”租金，其实并不便宜。
        </li>
        <li>
          <strong>入驻时间。</strong>
          开罗的业主很少为明天就要入驻的单位让步。预留 6 周时间，才能真正拥有谈判空间。
        </li>
        <li>
          <strong>必需项与加分项。</strong>
          专用车位？备用发电机？光纤网络？楼宇认证？全部写下来，并把每一项标为必需或加分。
        </li>
      </ul>

      <p>
        书面需求能让中介从发给您“任何可选房源”的销售人员，变成只推荐真正符合您需求楼宇的筛选者。
      </p>

      <h2 id="step-2-shortlist-districts">第二步，先选区域，再选楼宇</h2>

      <p>
        开罗有六个真正的写字楼区域，即
        <Link href={zh("/admin/new-cairo")}>新开罗</Link>、
        <Link href={zh("/admin/sheikh-zayed")}>谢赫扎耶德</Link>、
        <Link href={zh("/admin/6th-october")}>十月六日城</Link>、
        <Link href={zh("/admin/downtown-cairo")}>开罗市中心</Link>、
        <Link href={zh("/admin/sheraton")}>谢拉顿</Link>和
        <Link href={zh("/admin/maadi")}>马阿迪</Link>
        （以上为英文页面）。每个区域的租户类型、价格水平和利弊各不相同。
      </p>

      <p>
        将您的需求与
        <Link href={zh("/guides/office-rental-prices-cairo-2026")}>2026 年开罗写字楼租金分区域指南</Link>
        进行对照，在挑选具体楼宇之前，把范围缩小到 2 至 3 个区域。否则，您会在本来就不适合的区域里浪费时间比较单位。
      </p>

      <h2 id="step-3-shortlist-buildings">第三步，建立一份经过研究的候选清单</h2>

      <p>
        目标是在选定区域内列出
        <strong>6 至 10 栋楼宇的候选清单</strong>
        。少于 5 栋，就没有可比价格来支撑谈判；多于 10 栋，您会在做出决定前就精疲力尽。
      </p>

      <p>为候选清单中的每栋楼宇记录以下信息。</p>

      <ul>
        <li>每平方米月租金报价、物业费和计价货币</li>
        <li>可租楼层面积和可租单位总数</li>
        <li>装修状况（毛坯、简装、精装）</li>
        <li>专用车位数量（按单位或按平方米）</li>
        <li>楼龄和最近一次大规模翻新的时间</li>
        <li>该楼宇通常的年度递增比例（每年 5% 与 12% 在 5 年内差别非常大）</li>
        <li>业主类型（开发商、机构型房地产投资基金、家族业主）</li>
      </ul>

      <p>
        业主类型比大多数租户想象的更重要。新开罗的机构业主对标准合同的灵活度较低，但履约更规范；开罗市中心和扎马雷克的家族业主谈判更强硬，但在维护和维修方面较难预测。
      </p>

      <h2 id="step-4-site-visits">第四步，实地看房，以及真正需要检查的内容</h2>

      <p>候选清单中的每栋楼宇都要亲自去看，不要凭照片租写字楼。看房时，请检查那些看似乏味的细节。</p>

      <ul>
        <li>
          <strong>早上 9 点和下午 5 点的电梯等候时间。</strong>
          如果现在就要 4 分钟或更久，楼宇住满后会变成 6 分钟以上。
        </li>
        <li>
          <strong>通风和空调噪音。</strong>
          老楼的中央空调系统常常无法满足人员密集的开放式办公区。走进一间空置单位，仔细听一听。
        </li>
        <li>
          <strong>自然采光和景观。</strong>
          看似次要，但对员工留任的影响比大多数人想象的更大。
        </li>
        <li>
          <strong>卫生间的质量和数量。</strong>
          每 15 人 1 个卫生间是实际可行的最低标准，少于这个数量就意味着每天都很拥挤。
        </li>
        <li>
          <strong>备用发电机和燃料安排。</strong>
          开罗大部分区域的供电已经稳定，但优质楼宇通常都有应对停电的发电机运行合同。
        </li>
        <li>
          <strong>光纤和通信基础设施。</strong>
          询问哪些网络服务商覆盖该楼宇。在老楼中，预计需要自费铺设光纤线路。
        </li>
        <li>
          <strong>公共区域。</strong>
          入口、前台和走廊。如果业主连公共区域都维护不好，就别指望他会更用心地照顾您的单位。
        </li>
      </ul>

      <h2 id="step-5-negotiate">第五步，谈判四个筹码</h2>

      <p>
        大多数租户就是在这里损失了本可以省下的钱。报价租金吸引了全部注意力，但另外四个筹码会使租约总成本变动 20% 至 40%。
      </p>

      <GuideImage
        src="/images/general-office.jpg"
        alt="开罗看房时的写字楼内部空间"
        caption="80% 的选项在看房阶段被淘汰。早上 9 点的电梯等候时间、空置单位里的空调噪音和卫生间数量，比任何宣传册都更能说明问题。"
      />

      <h3>筹码一，免租期</h3>

      <p>
        开罗的业主通常会在租期开始时给予{" "}
        <HighlightNumber>1 至 4 个月</HighlightNumber>
        的免租期，但前提是您主动提出。这是最容易争取的让步，按租期长短，价值相当于{" "}
        <HighlightNumber>实际租金的 2% 至 7%</HighlightNumber>
        。3 年租约可要求 3 个月免租期，5 年租约可要求 4 个月。
      </p>

      <h3>筹码二，年度递增</h3>

      <p>
        大多数业主会把{" "}
        <HighlightNumber>每年 10% 至 12% 的递增</HighlightNumber>
        说成“行业惯例”。其实不是，那只是开价。在机构级楼宇中，通常可以谈到{" "}
        <HighlightNumber>5% 至 7%</HighlightNumber>
        。在较小的楼宇中，递增常与通胀挂钩并设上限。任何超过 3 年的租约，都应要求设定递增上限。
      </p>

      <KeyInsight label="影响最大的环节">
        免租期、年度递增、物业费和业主装修补贴这四个筹码，合在一起会使租约总成本变动{" "}
        <HighlightNumber>20% 至 40%</HighlightNumber>
        。大多数租户只谈报价租金。这一部分值得读两遍。
      </KeyInsight>

      <h3>筹码三，物业费</h3>

      <p>
        为物业费设定上限。开罗大多数写字楼租约只写明当前的物业费，却允许业主每年无上限地上调。务必在合同中写明物业费每年涨幅不超过 8% 至 10%，或谈判数年不变的固定金额。
      </p>

      <h3>筹码四，业主装修补贴</h3>

      <p>
        对于毛坯单位，大多数机构业主会为 3 年或以上的租约提供每平方米 1,000 至 3,000 埃及镑的租户装修补贴。这不会公开宣传，需要您主动提出。以 200 平方米的单位计算，业主承担的装修费用可达{" "}
        <HighlightNumber>600,000 埃及镑</HighlightNumber>
        。仅这一项，就常常让成长型企业在买与租的比较中更倾向于租（
        <Link href={zh("/guides/buy-vs-rent-office-cairo")}>完整分析（英文）</Link>
        ）。
      </p>

      <h2 id="step-6-due-diligence">第六步，签约前的尽职调查</h2>

      <p>选定楼宇并就商业条款达成初步一致后，在签约前完成法律和技术核查。</p>

      <ul>
        <li>
          <strong>核实产权。</strong>
          确认业主确实拥有该单位。在埃及，这需要通过房地产登记处核实，应提供登记在业主名下的买卖合同。
        </li>
        <li>
          <strong>楼宇许可和用途分类。</strong>
          确认楼宇许可用途为“办公”（而不是住宅或仅限商铺）。作为写字楼出租的住宅楼，可能面临主管部门的执法措施。
        </li>
        <li>
          <strong>现有租户情况。</strong>
          如果单位仍有人使用，请以书面形式确认现租户的腾空日期。开罗的业主有时会对腾空时间过度承诺。
        </li>
        <li>
          <strong>结构和机电检查。</strong>
          对于面积超过 200 平方米的单位或老楼，请聘请独立的验房工程师，费用约为 15,000 至 30,000 埃及镑，他会指出业主不会告诉您的问题。
        </li>
      </ul>

      <h2 id="step-7-sign-and-register">第七步，签约与登记</h2>

      <p>
        在埃及，商业租约签字即生效，但
        <strong>租户应始终在所属的房地产登记处办理租约登记</strong>
        。登记有以下作用。
      </p>

      <ul>
        <li>登记费约为租约总价值的 0.5%</li>
        <li>如果业主出售楼宇，可保护租户，已登记的租约在产权转移后依然有效</li>
        <li>在今后关于租金、维护或腾空的任何纠纷中，为您提供法律地位</li>
      </ul>

      <p>有些业主会劝租户不要登记，好让租金收入保持非正式状态，这正是您必须坚持登记的原因。</p>

      <PullQuote attribution="PLACES 顾问团队">
        我们在开罗商业租约中看到的最大错误，就是不加修改地签署业主的标准合同。这类合同都偏向一方，预计需要谈判约 20 处修改。
      </PullQuote>

      <h2 id="mistakes">应避免的常见错误</h2>

      <p>我们在开罗反复看到以下四个错误。</p>

      <ol>
        <li>
          <strong>不加修改地签署业主的标准租约。</strong>
          这类合同偏向业主。签约前请律师审阅，任何标准商业租约预计都需要谈判约 20 处修改。
        </li>
        <li>
          <strong>忽视装修工期。</strong>
          毛坯单位装修需要 8 至 14 周。如果租期从签约日而不是交房日开始计算，您就在为空置的空间付租金。应谈判覆盖装修期的免租期。
        </li>
        <li>
          <strong>低估装修预算。</strong>
          开罗的装修费用按质量和规格不同，为每平方米 3,500 至 12,000 埃及镑。详情请见
          <Link href={zh("/guides/office-fit-out-costs-cairo")}>装修费用指南（英文）</Link>
          。
        </li>
        <li>
          <strong>签约时没有明确的提前解约条款。</strong>
          员工人数在 18 个月内翻倍的企业需要退出机制。在 5 年租约中，应谈判在第 2 年或第 3 年末可提前解约的条款。
        </li>
      </ol>

      <h2 id="faq">常见问题</h2>

      {HOW_TO_RENT_FAQ_ZH.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">下一步</h2>

      <p>如果您目前正在寻找写字楼，可以这样开始。</p>

      <ol>
        <li>
          <Link href={zh("/listings")}>浏览 PLACES 当前的可选写字楼</Link>
          ，按您的目标区域筛选。
        </li>
        <li>
          阅读
          <Link href={zh("/guides/office-rental-prices-cairo-2026")}>2026 年开罗写字楼租金指南</Link>
          ，在谈判前将报价与市场价格进行比较。
        </li>
        <li>
          <Link href={zh("/contact")}>与 PLACES 顾问沟通</Link>
          ，告诉我们您的需求，我们会从头到尾为您管理整个流程。
        </li>
      </ol>

      <p>
        <Link href={zh("/services/tenant-representation")}>PLACES 租户代表服务免费</Link>
        ，因为租约签订后由业主支付我们的佣金，您的企业无需任何费用，即可拥有一位站在您这一边谈判的顾问。
      </p>
    </GuideLayout>
  );
}
