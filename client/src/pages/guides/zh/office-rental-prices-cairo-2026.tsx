import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  PullQuote,
  PriceRangeBar,
  GuideImage,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";
import { localHref } from "@/lib/i18n";

// Chinese twin of the Cairo rental prices guide (14 Dec 2026, draft for native
// review). Keyword: 开罗写字楼租金 (title, first paragraph, one FAQ). Mirrors
// the Arabic page (same sections, chart, table and figures); the FAQ at the end
// only restates figures from the guide. PLACES in Latin, Western digits,
// full-width punctuation, no colons in headings.
const guide = findGuide("office-rental-prices-cairo-2026")!;
const zh = (p: string) => localHref(p, "zh");

const WORD_COUNT = 1650;

// Same dataset as the English and Arabic pages (chart + table).
const DISTRICT_PRICES = [
  { label: "新开罗", min: 700, max: 1400 },
  { label: "谢赫扎耶德 / 西开罗", min: 500, max: 1100 },
  { label: "马阿迪", min: 400, max: 900 },
  { label: "十月六日城", min: 350, max: 750 },
  { label: "谢拉顿 / 纳斯尔城", min: 300, max: 650 },
  { label: "开罗市中心", min: 200, max: 550 },
];

export const RENTAL_PRICES_FAQ_ZH = [
  {
    question: "2026 年开罗写字楼租金每平方米多少钱？",
    answer:
      "2026 年开罗写字楼租金约为每平方米每月 200 至 1,400 埃及镑（毛坯或简装，不含物业费和增值税）。新开罗最高，为 700 至 1,400 埃及镑；开罗市中心最低，为 200 至 550 埃及镑。",
  },
  {
    question: "开罗哪个区域的写字楼租金最高？",
    answer:
      "新开罗。The Waterway、Cairo Festival City Business Park 以及90号大街商业带的优质楼宇，租金为每平方米每月 1,100 至 1,400 埃及镑。谢赫扎耶德的优质楼宇比新开罗低约 15% 至 20%。",
  },
  {
    question: "开罗写字楼除租金外还有哪些费用？",
    answer:
      "物业费单独计算，通常为每平方米每月 40 至 120 埃及镑。大多数租约还写有 5% 至 12% 的年度租金递增。优质楼宇常以美元报价，按付款日汇率折算为埃及镑，建议谈判固定汇率或汇率上限。",
  },
  {
    question: "开罗写字楼租金按月还是按年报价？",
    answer:
      "通常按每平方米每月报价，年租金为报价的 12 倍。例如一间 200 平方米、每平方米每月 800 埃及镑的写字楼，年租金为 192 万埃及镑。",
  },
];

export default function OfficeRentalPricesGuideZh() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(RENTAL_PRICES_FAQ_ZH)} />

      <p className="lead">
        开罗写字楼租金从开罗市中心老楼的约{" "}
        <HighlightNumber>每平方米每月 200 埃及镑</HighlightNumber>
        ，到新开罗优质毛坯写字楼的{" "}
        <HighlightNumber>每平方米每月 1,400 埃及镑</HighlightNumber>
        不等。本指南介绍 2026 年在开罗各主要商务区租写字楼的实际花费、各区域每平方米价格差异的原因，以及 PLACES 认为目前性价比最高的区域。
      </p>

      <StatCallout
        value="200–1,400 埃及镑"
        label="2026 年开罗写字楼租金区间"
        caption="每平方米每月，毛坯，不含物业费和增值税。最高与最低相差可达 7 倍，是中东和北非地区城市市场中差距最大的之一。"
      />

      <p>
        关于数据的简要说明。以下区间是 2026 年写字楼的真实报价，
        <strong>不包括服务式办公室或联合办公空间</strong>
        ，也不包括商铺。每个数字均针对毛坯或简装单位，不含物业费、增值税和水电费。在以美元交易的区域（多见于按国际标准出租的开发商优质楼宇），我们按{" "}
        <HighlightNumber>约 48 埃及镑兑 1 美元</HighlightNumber>
        折算。
      </p>

      <h2 id="quick-reference">开罗写字楼租金一览</h2>

      <p>
        六个区域放在一张图中，按价格从高到低排列，几秒钟即可比较。条形越宽，说明区域内实际价格差异越大。
      </p>

      <PriceRangeBar rows={DISTRICT_PRICES} unit="埃及镑 / 平方米 / 月" />

      <p>如需包含美元折算和常见单位面积的完整表格，请看下表。</p>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>区域</th>
              <th>租金（埃及镑/平方米/月）</th>
              <th>租金（美元/平方米/月）</th>
              <th>常见单位面积</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>新开罗</td>
              <td>700–1,400</td>
              <td>15–29</td>
              <td>80–500 平方米</td>
            </tr>
            <tr>
              <td>谢赫扎耶德 / 西开罗</td>
              <td>500–1,100</td>
              <td>10–23</td>
              <td>90–400 平方米</td>
            </tr>
            <tr>
              <td>十月六日城</td>
              <td>350–750</td>
              <td>7–16</td>
              <td>100–600 平方米</td>
            </tr>
            <tr>
              <td>开罗市中心</td>
              <td>200–550</td>
              <td>4–11</td>
              <td>60–300 平方米</td>
            </tr>
            <tr>
              <td>谢拉顿 / 纳斯尔城</td>
              <td>300–650</td>
              <td>6–14</td>
              <td>80–350 平方米</td>
            </tr>
            <tr>
              <td>马阿迪</td>
              <td>400–900</td>
              <td>8–19</td>
              <td>70–400 平方米</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: "0.85rem", color: "#64748B" }}>
        区间反映 2026 年第三季度写字楼（毛坯或简装）的租金报价。服务式办公室的租金比这些区间的上限再高 40% 至 70%。
      </p>

      <h2 id="new-cairo">新开罗写字楼租金</h2>

      <GuideImage
        src="/images/cairo-festival-city.webp"
        alt="新开罗的 Cairo Festival City Business Park"
        caption="Cairo Festival City Business Park，新开罗高端价位的代表，租金约为每平方米每月 1,100 至 1,400 埃及镑。"
      />

      <p>
        <strong>价格最高的区域。</strong>
        新开罗是 2026 年埃及需求最旺的写字楼市场，也是 PLACES 看到租户需求最强的地方。The Waterway、Cairo Festival City Business Park 以及90号大街商业带主要商务走廊的优质楼宇，租金为{" "}
        <HighlightNumber>每平方米 1,100 至 1,400 埃及镑</HighlightNumber>
        ，较新塔楼中符合国际标准的毛坯单位处于这一区间的上限。
      </p>

      <p>
        较老或较小的写字楼，例如90号大街或第一区（First Settlement）商铺楼上改作办公的楼层，租金约从{" "}
        <HighlightNumber>700 埃及镑</HighlightNumber>
        起。对于希望拥有新开罗地址、又不想支付高端价格的企业，这是合适的入门选择。
      </p>

      <p>
        <strong>推高价格的因素。</strong>
        临近周边住宅区（大多数高层决策者住在新开罗），经环城公路和苏伊士公路交通便利，以及楼宇品质。大部分供应建于 2015 年之后，配有中央空调、充足的电梯，车位配比约为每 40 平方米可租面积 1 个车位。
      </p>

      <KeyInsight label="注意">
        优质楼宇常以含物业费的价格报价，但许多业主已将服务费在 2025 年基础上上调{" "}
        <HighlightNumber>15% 至 25%</HighlightNumber>
        ，签约前务必核实费用构成。在这一价位的新租约中，PLACES 通常会谈判服务费上限。
      </KeyInsight>

      <h2 id="sheikh-zayed">谢赫扎耶德与西开罗</h2>

      <GuideImage
        src="/images/Sheikh-zayed.jpg"
        alt="谢赫扎耶德商务区"
        caption="谢赫扎耶德已大幅缩小与新开罗的价格差距，优质楼宇租金现为每平方米 900 至 1,100 埃及镑，比新开罗低约 15% 至 20%。"
      />

      <p>
        <strong>西开罗的科技企业和大型企业中心。</strong>
        过去三年，谢赫扎耶德大幅缩小了与新开罗的价格差距，推动力来自希望拥有园区式楼宇、并靠近谢赫扎耶德和十月六日城住宅区的科技企业。
        <strong>SODIC West、Beverly Hills Business Park 和 Zed West</strong>{" "}
        的优质楼宇租金现为{" "}
        <HighlightNumber>每平方米 900 至 1,100 埃及镑</HighlightNumber>
        ，比新开罗高端楼宇低约 15% 至 20%。
      </p>

      <p>
        中端市场，即7月26日轴线和开罗—亚历山大沙漠公路出口沿线的小型商务园区，同样的预算可以租到大得多的面积。以{" "}
        <HighlightNumber>500 至 750 埃及镑</HighlightNumber>
        的价格，可在带车位的低层楼宇中租到一间不错的毛坯单位。大多数中小企业租户都在这里落脚。
      </p>

      <p>
        <strong>适合选择谢赫扎耶德的情况。</strong>
        您的团队住在西部（扎耶德、十月六日城或谢赫扎耶德北部延伸区），客户位于亚历山大方向，或者您希望在不牺牲现代楼宇品质的前提下降低租金。
      </p>

      <h2 id="6th-october">十月六日城</h2>

      <GuideImage
        src="/images/October Plaza Business District.webp"
        alt="十月六日城的 October Plaza Business District"
        caption="十月六日城较新的商务园区，每一埃及镑可租到的面积在大开罗地区最多，租金为每平方米 350 至 750 埃及镑。"
      />

      <p>
        <strong>性价比之选。</strong>
        在十月六日城，每一埃及镑能租到的面积在大开罗地区最多，代价是这里距离新开罗、开罗市中心和纳斯尔城之间的决策者走廊最远。
      </p>

      <p>
        租金为{" "}
        <HighlightNumber>每平方米 350 至 750 埃及镑</HighlightNumber>
        ，上限对应中央轴线（Mall of Arabia 附近）的较新楼宇，以及{" "}
        <strong>O West Business Park 和十月六日城中央商务区</strong>
        等较大的商务园区。工业片区中较老的供应（宣传为“写字楼”，实际上是改建的仓库）租金低于 350 埃及镑。
      </p>

      <p>
        <strong>适合的企业。</strong>
        后台运营、呼叫中心、物流协调、需要附属办公楼层的工厂，以及注重成本、成交不依赖高端地址的企业。
      </p>

      <h2 id="downtown-cairo">开罗市中心</h2>

      <GuideImage
        src="/images/downtown-cairo.jpg"
        alt="开罗市中心的建筑"
        caption="开罗市中心，花园城和扎马雷克经修复的美好年代（Belle Époque）历史建筑租金仍为每平方米 450 至 550 埃及镑，商业核心区的老楼则低至每平方米 200 埃及镑。"
      />

      <p>
        <strong>大开罗地区最便宜的优质写字楼租金</strong>
        ，但有前提条件。开罗市中心范围很广，从
        <strong>花园城（Garden City）和扎马雷克（Zamalek）</strong>
        （经修复的美好年代历史建筑租金仍为{" "}
        <HighlightNumber>每平方米 450 至 550 埃及镑</HighlightNumber>
        ），到 Qasr El Nil 和 Talaat Harb 一带商业区的老楼，租金可低至{" "}
        <HighlightNumber>200 至 300 埃及镑</HighlightNumber>
        。
      </p>

      <p>
        需要注意的是，开罗市中心大多数楼宇建于 1970 年以前，存在实际限制，包括没有专用车位（只能路边停车，非常不便）、电梯狭小、许多楼宇只有单相电，以及限制装修灵活性的结构特点。如果您是律师事务所或小型咨询公司，希望在历史建筑中拥有一个体面的地址，开罗市中心是很好的选择；如果您有一支 30 人的技术团队以及设备机柜和服务器，这里就不适合您。
      </p>

      <KeyInsight label="注意">
        开罗市中心的租约常含有“家具”条款，使实际租金提高{" "}
        <HighlightNumber>20% 至 30%</HighlightNumber>
        ，这在家族而非机构业主持有的老楼中很常见。务必要求业主列明净租金。
      </KeyInsight>

      <h2 id="sheraton-nasr-city">谢拉顿与纳斯尔城</h2>

      <p>
        <strong>靠近机场的选择。</strong>
        谢拉顿实际上是 El Nozha 和赫利奥波利斯（Heliopolis）的延伸区，适合需要靠近开罗国际机场的企业。租金为{" "}
        <HighlightNumber>每平方米 300 至 650 埃及镑</HighlightNumber>
        ，El Nozha 路以及 Sheraton 和 JW Marriott 酒店周边的较新楼宇处于区间上限。
      </p>

      <p>
        纳斯尔城本身（Abbas El Akkad、Makram Ebeid 和 City Stars 一带）价格与之重叠，但吸引的租户类型不同，包括商铺楼上的办公空间、医疗诊所，以及总部位于中央商务区的银行后台办公室。
      </p>

      <p>
        <strong>适合的企业。</strong>
        航空公司、物流企业、高管每月飞来视察的中东和北非区域总部，以及客户集中在环城公路以东的企业。
      </p>

      <h2 id="maadi">马阿迪</h2>

      <GuideImage
        src="/images/Maadi.jpg"
        alt="马阿迪绿树成荫的街道"
        caption="马阿迪的住宅特色也体现在写字楼市场，几乎没有大平层楼宇，大部分供应是改建别墅，租金为每平方米 400 至 900 埃及镑。"
      />

      <p>
        <strong>独具特色的高端区域。</strong>
        马阿迪的写字楼市场规模小但稳定，租户主要是非政府组织、使馆经济处、专业服务公司，以及创始人住在马阿迪老城区的企业。租金为{" "}
        <HighlightNumber>每平方米 400 至 900 埃及镑</HighlightNumber>
        ，高端地段（尼罗河滨河路和 Road 9）的价格更接近新开罗，而不是绿树成荫的住宅街道。
      </p>

      <p>
        供应非常有限，马阿迪几乎没有大平层楼宇，可租空间大多是改建别墅或小型楼宇。如果您需要超过{" "}
        <HighlightNumber>约 250 平方米</HighlightNumber>
        的连续面积，寻找过程可能需要较长时间。
      </p>

      <h2 id="pricing-mechanics">开罗写字楼租金的实际计价方式</h2>

      <p>以下几点常常让第一次在开罗租写字楼的企业感到意外。</p>

      <ul>
        <li>
          <strong>租金通常按每平方米每月报价，而不是按年。</strong>
          年租金为报价的 12 倍，一间 200 平方米、每平方米每月 800 埃及镑的写字楼，每年花费{" "}
          <HighlightNumber>192 万埃及镑</HighlightNumber>
          。
        </li>
        <li>
          <strong>优质楼宇常见美元租约。</strong>
          新开罗和谢赫扎耶德高端地段的业主常以美元报价，以对冲埃及镑贬值，再按付款日汇率每月折算为埃及镑。这会把汇率风险转移给租户，因此应谈判固定汇率或汇率上限。
        </li>
        <li>
          <strong>几乎所有租约都有年度递增条款。</strong>
          开罗大多数写字楼租约写明每年递增{" "}
          <HighlightNumber>5% 至 12%</HighlightNumber>
          。“便宜”的租金加上每年 12% 的递增，复合效应很快显现，签约前务必核算 3 年和 5 年的实际总额。
        </li>
        <li>
          <strong>物业费单独计算。</strong>
          除租金外，还需支付约{" "}
          <HighlightNumber>每平方米 40 至 120 埃及镑</HighlightNumber>
          的维护、安保、电梯和公共区域清洁费用。优质楼宇按区间上限报价。务必确认这些费用包含哪些内容。
        </li>
      </ul>

      <PullQuote attribution="PLACES 顾问团队，2026">
        在开罗拿到最好条件的租户，看的是 3 年总成本，而不是报价租金。年度递增条款和没有上限的物业费，是最常带来意外的地方。
      </PullQuote>

      <h2 id="what-drives-price-differences">真正决定价格差异的因素</h2>

      <p>除各区域的平均水平外，有四个因素决定同一区域内的最终租金。</p>

      <ol>
        <li>
          <strong>楼龄。</strong>
          在同一位置，2022 年建成的楼宇在其他条件相同时，租金比 2005 年的楼宇{" "}
          <HighlightNumber>高 20% 至 35%</HighlightNumber>
          。
        </li>
        <li>
          <strong>楼层面积。</strong>
          较大的楼层（500 平方米及以上）每平方米租金低于较小单位（约 80 平方米），因为能整层承租的租户更少。
        </li>
        <li>
          <strong>装修状况。</strong>
          精装和带家具单位的租金比毛坯单位高{" "}
          <HighlightNumber>40% 至 70%</HighlightNumber>
          ，但如果现有装修不符合您的具体要求，这部分溢价就失去了意义。
        </li>
        <li>
          <strong>专用车位。</strong>
          提供专用车位（而非共用车位或路边停车）的楼宇，租金{" "}
          <HighlightNumber>高 10% 至 15%</HighlightNumber>
          。在新开罗和谢赫扎耶德，这是基本配置；在开罗市中心则几乎没有。
        </li>
      </ol>

      <h2 id="faq">常见问题</h2>

      {RENTAL_PRICES_FAQ_ZH.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="what-to-do-next">下一步</h2>

      <p>如果您正在寻找写字楼，可以从以下三步开始。</p>

      <ol>
        <li>
          <strong>
            <Link href={zh("/listings")}>浏览 PLACES 当前的可选单位</Link>
          </strong>
          ，按区域和预算筛选。每张房源卡片上都直接显示租金报价。
        </li>
        <li>
          <strong>
            阅读配套指南
            <Link href={zh("/guides/how-to-rent-office-cairo")}>在埃及租办公室流程</Link>
          </strong>
          ，了解具体步骤、您可以使用的谈判筹码以及应避免的错误。
        </li>
        <li>
          <strong>
            <Link href={zh("/contact")}>与 PLACES 顾问沟通</Link>
          </strong>
          ，告诉我们面积、预算和意向区域，我们会为您发送一份符合需求的真实楼宇候选清单。
          <Link href={zh("/services/tenant-representation")}>租户代表</Link>
          服务对租户免费。
        </li>
      </ol>
    </GuideLayout>
  );
}
