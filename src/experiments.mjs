// Project-specific bespoke SVG illustrations and interactive experiments.
// Zero-dependency ESM module; keyed strictly by project id (p0, p1, p3, p4, p5, p6, p7).
// All demonstrations use local synthetic data and perform no network requests.

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const prefersReduced = () =>
  typeof matchMedia === 'function' && matchMedia(REDUCED_QUERY).matches;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// ============================================================================
// 1. Bespoke Hero Illustrations (Cream paper, pine green, warm valley orange)
// ============================================================================

const HERO_ART = {
  p0: {
    caption: '图例 · 二维单层剥离与原始记录溯源示意',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="层状母体上方剥离出单层六方晶格，一条暖橙色溯源线将报告数值连回原始带隙格子">
      <defs>
        <linearGradient id="dw-p0-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--dw-art-sky-a)"/>
          <stop offset="100%" stop-color="var(--dw-art-sky-b)"/>
        </linearGradient>
        <linearGradient id="dw-p0-sheet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2b8475" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#17584e" stop-opacity=".08"/>
        </linearGradient>
      </defs>
      <rect width="640" height="220" rx="16" fill="url(#dw-p0-bg)"/>
      <g opacity=".35" stroke="var(--dw-art-grid)" stroke-width="1">
        <path d="M0 44H640M0 88H640M0 132H640M0 176H640"/>
        <path d="M80 0V220M160 0V220M240 0V220M320 0V220M400 0V220M480 0V220M560 0V220"/>
      </g>
      <!-- Bulk layered stack (lower) -->
      <g transform="translate(56,126)">
        <polygon points="10,48 164,20 318,48 164,76" fill="var(--dw-art-muted)" opacity=".28"/>
        <polygon points="10,34 164,6 318,34 164,62" fill="var(--dw-art-pine-soft)" opacity=".45" stroke="var(--dw-art-pine)" stroke-width="1.3"/>
        <polygon points="10,20 164,-8 318,20 164,48" fill="var(--dw-art-pine-soft)" opacity=".65" stroke="var(--dw-art-pine)" stroke-width="1.4"/>
        <text x="20" y="74" font-size="11" fill="var(--dw-art-ink-soft)" font-weight="600">层状母体（Bulk）</text>
      </g>
      <!-- Exfoliated monolayer hexagonal lattice (upper) -->
      <g transform="translate(66,34)">
        <polygon points="0,42 154,14 308,42 154,70" fill="url(#dw-p0-sheet)" stroke="var(--dw-art-pine)" stroke-width="1.6"/>
        <g stroke="var(--dw-art-pine)" stroke-width="1.6" fill="none" opacity=".88">
          <path d="M88,42 L114,32 L144,36 L146,50 L118,58 L90,52 Z"/>
          <path d="M144,36 L172,26 L202,32 L202,46 L174,54 L146,50"/>
          <path d="M172,26 L198,17 L228,23 L228,37 L202,46"/>
          <path d="M114,32 L140,22 L172,26"/>
        </g>
        <g fill="var(--dw-art-pine)">
          <circle cx="88" cy="42" r="4.2"/><circle cx="114" cy="32" r="4.2"/><circle cx="144" cy="36" r="4.6"/>
          <circle cx="172" cy="26" r="4.6"/><circle cx="202" cy="32" r="4.2"/><circle cx="228" cy="23" r="3.8"/>
          <circle cx="146" cy="50" r="4.2"/><circle cx="174" cy="54" r="4.2"/><circle cx="118" cy="58" r="3.8"/>
        </g>
        <circle cx="172" cy="26" r="8.5" fill="none" stroke="var(--dw-art-orange)" stroke-width="2"/>
        <text x="8" y="14" font-size="11" fill="var(--dw-art-pine)" font-weight="700">剥离单层（Monolayer）</text>
      </g>
      <!-- Vertical separation cue -->
      <path d="M220,104 V128" stroke="var(--dw-art-orange)" stroke-width="1.6" stroke-dasharray="3 3"/>
      <!-- Trace beam from crystal to report record card -->
      <path d="M248,60 C318,46 346,74 404,74" fill="none" stroke="var(--dw-art-orange)" stroke-width="2.2" stroke-dasharray="5 4"/>
      <circle cx="404" cy="74" r="4.5" fill="var(--dw-art-orange)"/>
      <!-- Record card on right -->
      <g transform="translate(414,34)">
        <rect width="190" height="148" rx="12" fill="var(--dw-art-card)" stroke="var(--dw-art-border)" stroke-width="1.5"/>
        <rect x="14" y="14" width="66" height="18" rx="9" fill="var(--dw-art-pine)" opacity=".15"/>
        <text x="23" y="27" font-size="10.5" fill="var(--dw-art-pine)" font-weight="700">来源核验</text>
        <text x="14" y="54" font-size="11.5" fill="var(--dw-art-ink)" font-weight="700">结构字段 · 晶格 a/b</text>
        <rect x="14" y="64" width="162" height="28" rx="7" fill="var(--dw-art-orange)" opacity=".14" stroke="var(--dw-art-orange)" stroke-width="1.3"/>
        <text x="22" y="82" font-size="11.5" fill="var(--dw-art-orange)" font-weight="700">性质字段 · 带隙 Eg = a</text>
        <line x1="14" y1="106" x2="176" y2="106" stroke="var(--dw-art-border)" stroke-width="1"/>
        <text x="14" y="124" font-size="10.5" fill="var(--dw-art-ink-soft)">计算 / 实验分列 · 缺失留空</text>
        <text x="14" y="139" font-size="10" fill="var(--dw-art-ink-soft)" opacity=".85">快照锁定 · 更改条件重置排序</text>
      </g>
    </svg>`
  },

  p1: {
    caption: '图例 · 山谷缆车同一帧（00:04.0）下的两条入点音轨',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="黄昏山谷中的缆车画面与下方两条错开一秒的台词入点轨道，共同停在第四秒播放头">
      <defs>
        <linearGradient id="dw-p1-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f6bf78"/>
          <stop offset="65%" stop-color="#f4d8a8"/>
          <stop offset="100%" stop-color="#e5b384"/>
        </linearGradient>
      </defs>
      <rect width="640" height="220" rx="16" fill="var(--dw-art-card)"/>
      <!-- Framed film viewport -->
      <g transform="translate(22,18)">
        <clipPath id="dw-p1-clip"><rect width="596" height="128" rx="11"/></clipPath>
        <g clip-path="url(#dw-p1-clip)">
          <rect width="596" height="128" fill="url(#dw-p1-sky)"/>
          <circle cx="445" cy="48" r="32" fill="#fff6d6" opacity=".92"/>
          <path d="M0 98 86 44 176 88 260 52 356 102 456 54 532 82 596 46V128H0Z" fill="#c97e55"/>
          <path d="M0 78 72 94 134 68 232 108 342 84 434 112 544 62 596 86V128H0Z" fill="#4f7470"/>
          <path d="M0 108 188 118 394 102 596 86V128H0Z" fill="#1b3e3f"/>
          <!-- Cable & cabin -->
          <path d="M0 30 Q300 92 596 14" fill="none" stroke="#2c3342" stroke-width="2.2"/>
          <g transform="translate(332,57)">
            <line x1="0" y1="-2" x2="0" y2="18" stroke="#2c3342" stroke-width="3.5"/>
            <rect x="-28" y="16" width="56" height="34" rx="8" fill="#c64927"/>
            <rect x="-31" y="14" width="62" height="7" rx="3.5" fill="#fff5d4"/>
            <rect x="-22" y="24" width="12" height="14" rx="2" fill="#213545"/>
            <rect x="-6" y="24" width="12" height="14" rx="2" fill="#ffe49e"/>
            <rect x="10" y="24" width="12" height="14" rx="2" fill="#213545"/>
          </g>
          <!-- Pine silhouettes -->
          <path d="M38 14 8 86h22L4 128h72L48 86h15Z" fill="#143235"/>
          <path d="M558 26 530 92h18l-20 36h68l-20-36h16Z" fill="#143235"/>
          <!-- Timecode badge -->
          <rect x="12" y="10" width="76" height="22" rx="6" fill="#15262ecc"/>
          <text x="21" y="25" font-size="11.5" fill="#fff8e3" font-family="monospace" font-weight="700">00:04.0</text>
          <rect x="242" y="96" width="112" height="24" rx="6" fill="#132227c8"/>
          <text x="298" y="112" text-anchor="middle" font-size="13" fill="#fff8e6" font-weight="600">“等一下。”</text>
        </g>
      </g>
      <!-- Dual timeline bars below -->
      <g transform="translate(22,158)">
        <text x="0" y="13" font-size="10.5" fill="var(--dw-art-ink-soft)" font-weight="700">版本 A</text>
        <rect x="46" y="3" width="550" height="14" rx="4" fill="var(--dw-art-track)"/>
        <rect x="366" y="4" width="142" height="12" rx="3" fill="#1a7467"/>
        <text x="372" y="13.5" font-size="9.5" fill="#fff" font-weight="700">3.5s 开口</text>
        <text x="0" y="37" font-size="10.5" fill="var(--dw-art-ink-soft)" font-weight="700">版本 B</text>
        <rect x="46" y="27" width="550" height="14" rx="4" fill="var(--dw-art-track)"/>
        <rect x="458" y="28" width="128" height="12" rx="3" fill="#c85725"/>
        <text x="464" y="37.5" font-size="9.5" fill="#fff" font-weight="700">4.5s 开口</text>
        <!-- Shared playhead at 4.0s -->
        <line x1="412" y1="-4" x2="412" y2="46" stroke="#d4491d" stroke-width="2.4"/>
        <polygon points="406,-6 418,-6 412,2" fill="#d4491d"/>
      </g>
    </svg>`
  },

  p6: {
    caption: '图例 · 同路线双版本网页操作追踪与三轮改口检查',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="左侧并排对比版本A与版本B浏览器界面，B的详情按钮失效；右侧展示三轮对话中第二轮变更约束">
      <rect width="640" height="220" rx="16" fill="var(--dw-art-sky-a)"/>
      <!-- Version A mini window -->
      <g transform="translate(24,26)">
        <rect width="176" height="156" rx="11" fill="var(--dw-art-card)" stroke="var(--dw-art-border)" stroke-width="1.5"/>
        <rect width="176" height="26" rx="11" fill="var(--dw-art-pine)" opacity=".14"/>
        <circle cx="15" cy="13" r="3.5" fill="#1d7466"/><circle cx="27" cy="13" r="3.5" fill="#e2a63a"/><circle cx="39" cy="13" r="3.5" fill="#d46032"/>
        <text x="54" y="17" font-size="10.5" fill="var(--dw-art-pine)" font-weight="700">版本 A · 可通过</text>
        <rect x="14" y="38" width="148" height="20" rx="5" fill="var(--dw-art-track)"/>
        <text x="22" y="51.5" font-size="10" fill="var(--dw-art-ink-soft)">搜索 → 分类筛选</text>
        <rect x="14" y="68" width="148" height="32" rx="7" fill="var(--dw-art-pine)" opacity=".14" stroke="var(--dw-art-pine)" stroke-width="1.2"/>
        <text x="24" y="88" font-size="11" fill="var(--dw-art-pine)" font-weight="700">查看详情 ✓ 已打开</text>
        <rect x="14" y="110" width="148" height="32" rx="6" fill="var(--dw-art-track)" opacity=".7"/>
        <text x="22" y="129" font-size="9.8" fill="var(--dw-art-ink-soft)" font-family="monospace">console: 0 errors</text>
      </g>
      <!-- Version B mini window -->
      <g transform="translate(218,26)">
        <rect width="176" height="156" rx="11" fill="var(--dw-art-card)" stroke="var(--dw-art-orange)" stroke-width="1.6"/>
        <rect width="176" height="26" rx="11" fill="var(--dw-art-orange)" opacity=".14"/>
        <circle cx="15" cy="13" r="3.5" fill="#c94f24"/><circle cx="27" cy="13" r="3.5" fill="#e2a63a"/><circle cx="39" cy="13" r="3.5" fill="#899aa0"/>
        <text x="54" y="17" font-size="10.5" fill="var(--dw-art-orange)" font-weight="700">版本 B · 坏按钮</text>
        <rect x="14" y="38" width="148" height="20" rx="5" fill="var(--dw-art-track)"/>
        <text x="22" y="51.5" font-size="10" fill="var(--dw-art-ink-soft)">搜索 → 分类筛选</text>
        <rect x="14" y="68" width="148" height="32" rx="7" fill="var(--dw-art-orange)" opacity=".16" stroke="var(--dw-art-orange)" stroke-dasharray="4 3" stroke-width="1.4"/>
        <text x="24" y="88" font-size="11" fill="var(--dw-art-orange)" font-weight="700">查看详情 × 无响应</text>
        <rect x="14" y="110" width="148" height="32" rx="6" fill="#3a231c"/>
        <text x="22" y="129" font-size="9.5" fill="#ffd9c4" font-family="monospace">ERR init fail (t=0.2s)</text>
      </g>
      <!-- Arrow bridging to 3-turn bench -->
      <path d="M402 104 H430" stroke="var(--dw-art-pine)" stroke-width="2" stroke-dasharray="4 3"/>
      <polygon points="428,99 437,104 428,109" fill="var(--dw-art-pine)"/>
      <!-- 3-Turn dialogue stack -->
      <g transform="translate(444,26)">
        <rect width="172" height="44" rx="9" fill="var(--dw-art-card)" stroke="var(--dw-art-border)" stroke-width="1.3"/>
        <text x="12" y="19" font-size="10" fill="var(--dw-art-pine)" font-weight="700">第 1 轮 · 选三件作品</text>
        <text x="12" y="34" font-size="9.8" fill="var(--dw-art-ink-soft)">顺序固定 · 限给定示意图</text>
        <rect y="56" width="172" height="48" rx="9" fill="var(--dw-art-orange)" opacity=".15" stroke="var(--dw-art-orange)" stroke-width="1.5"/>
        <text x="12" y="75" font-size="10.5" fill="var(--dw-art-orange)" font-weight="700">第 2 轮 · 临时改口</text>
        <text x="12" y="92" font-size="9.8" fill="var(--dw-art-ink)">换掉中间项，其余要求仍有效</text>
        <rect y="116" width="172" height="40" rx="9" fill="var(--dw-art-card)" stroke="var(--dw-art-border)" stroke-width="1.3"/>
        <text x="12" y="134" font-size="10" fill="var(--dw-art-pine)" font-weight="700">第 3 轮 · 交付与核对清单</text>
        <text x="12" y="148" font-size="9.5" fill="var(--dw-art-ink-soft)">额外副作用单独记账</text>
      </g>
    </svg>`
  },

  p7: {
    caption: '图例 · 山谷欢迎木牌改动与手机验收之间的显式交接单',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="左侧木牌动画任务卡通过交接单连向右侧手机验收卡，下方标注循环依赖导入拦截">
      <rect width="640" height="220" rx="16" fill="var(--dw-art-sky-a)"/>
      <!-- Subtle valley hills background -->
      <path d="M0 176 Q140 132 290 168 T640 154 V220 H0 Z" fill="var(--dw-art-pine)" opacity=".10"/>
      <!-- Card 1: Wooden placard homage -->
      <g transform="translate(28,30)">
        <rect x="34" y="112" width="12" height="46" rx="3" fill="#9a5c34"/>
        <rect x="134" y="112" width="12" height="46" rx="3" fill="#9a5c34"/>
        <rect width="180" height="118" rx="14" fill="#fff4d6" stroke="#8f5129" stroke-width="3"/>
        <rect x="8" y="8" width="164" height="102" rx="9" fill="none" stroke="#226656" stroke-width="1.3" opacity=".6"/>
        <text x="18" y="30" font-size="10" fill="#9a4f26" font-weight="700">STEP 04 · 动效改动</text>
        <text x="18" y="54" font-size="14" fill="#144439" font-weight="700">木牌入场动画</text>
        <text x="18" y="75" font-size="10.5" fill="#3a5952">宽屏：桥边升起</text>
        <text x="18" y="92" font-size="10.5" fill="#3a5952">窄屏：上方落下</text>
      </g>
      <!-- Handoff ribbon in middle -->
      <g transform="translate(226,52)">
        <path d="M0 36 H166" stroke="var(--dw-art-orange)" stroke-width="2.4"/>
        <polygon points="162,30 174,36 162,42" fill="var(--dw-art-orange)"/>
        <rect x="20" y="6" width="126" height="60" rx="10" fill="var(--dw-art-card)" stroke="var(--dw-art-orange)" stroke-width="1.5"/>
        <text x="83" y="27" text-anchor="middle" font-size="10.5" fill="var(--dw-art-orange)" font-weight="700">结构化交接单</text>
        <text x="83" y="44" text-anchor="middle" font-size="9.5" fill="var(--dw-art-ink-soft)">落稳前点“直接看作品”</text>
        <text x="83" y="57" text-anchor="middle" font-size="9.5" fill="var(--dw-art-ink-soft)">+ 减少动态效果复查</text>
      </g>
      <!-- Card 2: Mobile acceptance -->
      <g transform="translate(414,28)">
        <rect width="196" height="136" rx="14" fill="var(--dw-art-card)" stroke="var(--dw-art-pine)" stroke-width="1.8"/>
        <rect x="14" y="14" width="76" height="20" rx="10" fill="var(--dw-art-pine)" opacity=".16"/>
        <text x="24" y="28" font-size="10" fill="var(--dw-art-pine)" font-weight="700">STEP 05 · 验收</text>
        <text x="14" y="54" font-size="13.5" fill="var(--dw-art-ink)" font-weight="700">手机窄屏验收</text>
        <g font-size="10.5" fill="var(--dw-art-ink-soft)">
          <text x="14" y="76">□ 落稳前点击按钮可响应</text>
          <text x="14" y="95">□ 关闭列表后焦点归位</text>
          <text x="14" y="114">□ 记录窗口尺寸与偏差</text>
        </g>
      </g>
      <!-- Bottom local recovery note -->
      <text x="320" y="200" text-anchor="middle" font-size="10.5" fill="var(--dw-art-ink-soft)">本地持久保存 · 导入前校验依赖环，避免覆盖昨日进度</text>
    </svg>`
  },

  p5: {
    caption: '图例 · 多路不同步工业曲线、真实断线缺测区与因果时钟线',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="两条不同颜色的工业时序曲线经过灰色斜纹缺测区时明确断开，左侧标出第20秒预测时钟线">
      <defs>
        <pattern id="dw-p5-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--dw-art-muted)" stroke-width="1.6" opacity=".45"/>
        </pattern>
      </defs>
      <rect width="640" height="220" rx="16" fill="var(--dw-art-card)"/>
      <!-- Grid -->
      <g stroke="var(--dw-art-grid)" stroke-width="1">
        <path d="M44 42H606M44 92H606M44 142H606M44 180H606"/>
      </g>
      <!-- Missing data band -->
      <rect x="378" y="22" width="90" height="158" fill="url(#dw-p5-hatch)"/>
      <line x1="378" y1="22" x2="378" y2="180" stroke="var(--dw-art-muted)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="468" y1="22" x2="468" y2="180" stroke="var(--dw-art-muted)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <rect x="390" y="30" width="66" height="20" rx="6" fill="var(--dw-art-card)" stroke="var(--dw-art-border)"/>
      <text x="423" y="44" text-anchor="middle" font-size="10" fill="var(--dw-art-ink-soft)" font-weight="700">缺测断线</text>
      <!-- Causal clock at t=20s -->
      <line x1="274" y1="22" x2="274" y2="180" stroke="var(--dw-art-pine)" stroke-width="1.6" stroke-dasharray="5 3"/>
      <rect x="234" y="24" width="80" height="20" rx="6" fill="var(--dw-art-pine)"/>
      <text x="274" y="38" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">时钟 t = 20s</text>
      <!-- Reference curve A (broken cleanly across gap) -->
      <path d="M48 156 C96 154 134 142 174 88 C206 46 230 58 258 106 C288 150 326 146 378 134" fill="none" stroke="#157282" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M468 122 C504 114 544 136 602 146" fill="none" stroke="#157282" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Shifted curve B (broken cleanly across gap) -->
      <path d="M48 164 C118 162 164 152 214 96 C246 58 272 68 302 118 C328 156 352 154 378 144" fill="none" stroke="#d45622" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M468 134 C512 126 552 144 602 154" fill="none" stroke="#d45622" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Delta bracket -->
      <path d="M204 54 H244" stroke="var(--dw-art-orange)" stroke-width="1.8"/>
      <text x="224" y="48" text-anchor="middle" font-size="10.5" fill="var(--dw-art-orange)" font-weight="700">Δt ?</text>
      <!-- Bottom labels -->
      <text x="48" y="202" font-size="10.5" fill="#157282" font-weight="700">● 光谱参照</text>
      <text x="132" y="202" font-size="10.5" fill="#d45622" font-weight="700">● 气体信号（可平移）</text>
      <text x="604" y="202" text-anchor="end" font-size="10.5" fill="var(--dw-art-ink-soft)">禁止跨缺口连线 · 无法识别则留空</text>
    </svg>`
  },

  p4: {
    caption: '图例 · 14:00 至 16:00 三轨道叠合排程与完整连续一小时窗口',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="单日排程三行轨道图，分别显示操作员占用、仪器维护与下午三点后唯一的完整一小时空闲窗口">
      <rect width="640" height="220" rx="16" fill="var(--dw-art-sky-a)"/>
      <g transform="translate(26,22)">
        <rect width="588" height="176" rx="12" fill="var(--dw-art-card)" stroke="var(--dw-art-border)" stroke-width="1.4"/>
        <!-- Time headers -->
        <g font-size="10.5" fill="var(--dw-art-ink-soft)" font-family="monospace" font-weight="700">
          <text x="92" y="26">14:00</text><text x="210" y="26">14:30</text><text x="328" y="26">15:00</text><text x="446" y="26">15:30</text><text x="546" y="26">16:00</text>
        </g>
        <!-- Vertical 15-min slot lines -->
        <g stroke="var(--dw-art-grid)" stroke-width="1">
          <line x1="92" y1="34" x2="92" y2="160"/><line x1="151" y1="34" x2="151" y2="160"/>
          <line x1="210" y1="34" x2="210" y2="160"/><line x1="269" y1="34" x2="269" y2="160"/>
          <line x1="328" y1="34" x2="328" y2="160"/><line x1="387" y1="34" x2="387" y2="160"/>
          <line x1="446" y1="34" x2="446" y2="160"/><line x1="505" y1="34" x2="505" y2="160"/>
          <line x1="564" y1="34" x2="564" y2="160"/>
        </g>
        <!-- Row 1: Operator -->
        <text x="18" y="64" font-size="11.5" fill="var(--dw-art-ink)" font-weight="700">操作员</text>
        <rect x="94" y="44" width="114" height="30" rx="6" fill="#46626a"/>
        <text x="151" y="63" text-anchor="middle" font-size="10.5" fill="#fff" font-weight="600">另一台实验占用</text>
        <!-- Row 2: Instrument -->
        <text x="18" y="104" font-size="11.5" fill="var(--dw-art-ink)" font-weight="700">仪器</text>
        <rect x="271" y="84" width="55" height="30" rx="6" fill="#c85725"/>
        <text x="298.5" y="103" text-anchor="middle" font-size="10.5" fill="#fff" font-weight="700">维护</text>
        <!-- Row 3: Experiment -->
        <text x="18" y="144" font-size="11.5" fill="var(--dw-art-ink)" font-weight="700">实验</text>
        <rect x="94" y="124" width="232" height="30" rx="6" fill="var(--dw-art-orange)" opacity=".13" stroke="var(--dw-art-orange)" stroke-dasharray="4 3"/>
        <text x="210" y="143" text-anchor="middle" font-size="10" fill="var(--dw-art-orange)" font-weight="600">14:00 / 14:30 均撞冲突</text>
        <rect x="330" y="124" width="232" height="30" rx="6" fill="#187061"/>
        <text x="446" y="143" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">15:00 – 16:00 · 连续四格可行 ✓</text>
      </g>
    </svg>`
  },

  p3: {
    caption: '图例 · 桌面搜歌双路返回与 0.2 秒提前选行窗口示意',
    svg: `<svg class="dw-art" viewBox="0 0 640 220" role="img" aria-label="左侧桌面搜歌同时返回音频地址与歌词两条通道，右侧手机屏幕在9.8秒提前0.2秒点亮第10秒歌词">
      <rect width="640" height="220" rx="16" fill="var(--dw-art-sky-a)"/>
      <!-- Desktop search hub -->
      <g transform="translate(26,56)">
        <rect width="124" height="106" rx="12" fill="var(--dw-art-card)" stroke="var(--dw-art-border)" stroke-width="1.5"/>
        <rect x="14" y="16" width="96" height="18" rx="9" fill="var(--dw-art-pine)" opacity=".15"/>
        <text x="62" y="29" text-anchor="middle" font-size="10" fill="var(--dw-art-pine)" font-weight="700">桌面搜歌服务</text>
        <rect x="14" y="46" width="96" height="16" rx="4" fill="var(--dw-art-track)"/>
        <rect x="14" y="70" width="72" height="16" rx="4" fill="var(--dw-art-track)"/>
      </g>
      <!-- Two parallel channels -->
      <g fill="none" stroke-width="2.2">
        <path d="M152 88 C212 88 228 66 294 66" stroke="#187266"/>
        <path d="M152 132 C212 132 228 154 294 154" stroke="#c85725" stroke-dasharray="5 3"/>
      </g>
      <rect x="180" y="54" width="84" height="22" rx="11" fill="var(--dw-art-card)" stroke="#187266" stroke-width="1.2"/>
      <text x="222" y="69" text-anchor="middle" font-size="10" fill="#187266" font-weight="700">① 音频地址</text>
      <rect x="180" y="142" width="84" height="22" rx="11" fill="var(--dw-art-card)" stroke="#c85725" stroke-width="1.2"/>
      <text x="222" y="157" text-anchor="middle" font-size="10" fill="#c85725" font-weight="700">② LRC 歌词</text>
      <!-- Mobile player mockup -->
      <g transform="translate(302,22)">
        <rect width="310" height="176" rx="16" fill="#16353a" stroke="var(--dw-art-border)" stroke-width="1.5"/>
        <text x="20" y="30" font-size="10.5" fill="#9bc7c1" font-family="monospace">PLAYING · t = 9.8s (+0.2s = 10.0s)</text>
        <text x="20" y="64" font-size="12.5" fill="#d9ece8" opacity=".48">[00:07.0] 山风刚刚吹过木桥</text>
        <rect x="14" y="78" width="282" height="36" rx="8" fill="#235459" stroke="#f0a852" stroke-width="1.4"/>
        <text x="24" y="101" font-size="14" fill="#fff4cf" font-weight="700">[00:10.0] 第一班缆车出发了</text>
        <text x="20" y="136" font-size="12" fill="#d9ece8" opacity=".42">[00:13.2] 远处传来清脆的铃声</text>
        <!-- Mini progress bar -->
        <rect x="20" y="152" width="270" height="6" rx="3" fill="#274e53"/>
        <rect x="20" y="152" width="168" height="6" rx="3" fill="#e98f3f"/>
        <circle cx="188" cy="155" r="5" fill="#fff5d4"/>
      </g>
    </svg>`
  }
};

export function heroArtHTML(id) {
  const item = HERO_ART[id];
  if (!item) return '';
  return `<figure class="dw-hero-art">
    <div class="dw-art-window">${item.svg}</div>
    <figcaption><span>${item.caption}</span><button type="button" class="dw-enlarge" aria-pressed="false">放大图解</button></figcaption>
  </figure>`;
}

// ============================================================================
// 2. In-Chapter Experiment HTML Templates (Keyed by project id & chapter index)
// ============================================================================

const P0_LAB_HTML = `
<section class="dw-demo" data-demo="p0" aria-label="晶格结构与筛选条件快照示意">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">交互示意 · 01</span>
    <h3 class="dw-demo-title">换个用途，排名会怎么变？</h3>
  </div>
  <div class="dw-p0-stage">
    <div class="dw-p0-canvas-wrap">
      <canvas class="dw-p0-canvas" width="600" height="280" aria-label="可拖拽旋转的二维材料晶格模型示意"></canvas>
      <div class="dw-p0-canvas-bar">
        <div class="dw-seg" role="group" aria-label="切换晶格结构">
          <button type="button" class="dw-chip" data-dw-layer="bulk" aria-pressed="true">层状母体（双层）</button>
          <button type="button" class="dw-chip" data-dw-layer="mono" aria-pressed="false">剥离单层</button>
        </div>
        <button type="button" class="dw-btn-ghost" data-dw-spin="1">旋转视角</button>
      </div>
    </div>
    <div class="dw-p0-filter">
      <div class="dw-demo-subhead">
        <span>筛选用途与快照状态</span>
        <span class="dw-badge" data-dw-snap>当前快照 · 条件 A</span>
      </div>
      <div class="dw-seg" role="group" aria-label="选择应用场景">
        <button type="button" class="dw-chip" data-dw-cond="a" aria-pressed="true">条件 A · 光催化</button>
        <button type="button" class="dw-chip" data-dw-cond="b" aria-pressed="false">条件 B · 电子器件</button>
        <button type="button" class="dw-chip" data-dw-cond="empty" aria-pressed="false">条件 C · 极严阈值</button>
      </div>
      <div class="dw-p0-action-row">
        <button type="button" class="dw-btn-primary" data-dw-analyze="1" disabled>已按当前条件分析</button>
        <span class="dw-p0-guard" data-dw-guard>列表按本次快照评分排序</span>
      </div>
      <div class="dw-table-wrap">
        <table class="dw-table dw-p0-table">
          <thead><tr><th>候选材料</th><th>结构</th><th>带隙 Eg</th><th>状态 / 评分</th></tr></thead>
          <tbody data-dw-rows></tbody>
        </table>
      </div>
      <div class="dw-p0-empty" data-dw-empty hidden>
        <strong>当前条件无匹配候选</strong>
        <p>查不到的项目保持留空，不用 0 填补。上一份有效报告快照仍已保留，可随时复核：</p>
        <span class="dw-pill-keep" data-dw-kept></span>
      </div>
    </div>
  </div>
  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <p class="dw-demo-note">拖动晶格或点「旋转视角」查看另一面。这里使用合成数据。</p>
</section>`;

const P0_CHECK_HTML = `
<section class="dw-demo dw-demo-compact" data-demo-extra="p0-check" aria-label="数值互换验题">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">交互验题 · 02</span>
    <h3 class="dw-demo-title">两条引用都在，这份回答能放进报告吗？</h3>
  </div>
  <div class="dw-table-wrap">
    <table class="dw-table dw-check-table">
      <thead><tr><th>带隙示例</th><th>材料甲 <span class="dw-ref">[S1]</span></th><th>材料乙 <span class="dw-ref">[S2]</span></th></tr></thead>
      <tbody>
        <tr><th>原始记录</th><td data-dw-cell="src-a"><code>a</code></td><td data-dw-cell="src-b"><code>b</code></td></tr>
        <tr><th>生成的回答</th><td data-dw-cell="ans-a"><code>b</code> <span class="dw-ref">[S1]</span></td><td data-dw-cell="ans-b"><code>a</code> <span class="dw-ref">[S2]</span></td></tr>
      </tbody>
    </table>
  </div>
  <div class="dw-actions">
    <button type="button" class="dw-btn-soft" data-dw-trace="1">高亮对照 [S1] / [S2]</button>
    <button type="button" class="dw-btn-warn" data-dw-judge="accept">允许写入报告</button>
    <button type="button" class="dw-btn-primary" data-dw-judge="reject">拒绝，退回核对</button>
  </div>
  <output class="dw-out" data-dw-check-out aria-live="polite">用两个字母代替具体数值。核对“材料甲”的出处后再做判断。</output>
  <p class="dw-demo-note">核对时，看看每个数值对应的是哪一种材料。</p>
</section>`;

const P1_LAB_HTML = `
<section class="dw-demo" data-demo="p1" aria-label="山谷缆车同帧对比放映">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">山谷缆车 · 无声小样 · 6 秒 · 每秒 24 帧</span>
    <h3 class="dw-demo-title">缆车还没经过落日，就喊「等一下」吗？</h3>
  </div>
  <div class="dw-p1-steps" role="group" aria-label="制作流程">
    <button type="button" class="dw-chip" data-dw-stage="board" aria-pressed="false">分镜</button>
    <button type="button" class="dw-chip" data-dw-stage="cut" aria-pressed="true">试剪</button>
    <button type="button" class="dw-chip" data-dw-stage="print" aria-pressed="false" disabled>成片</button>
  </div>
  <div class="dw-p1-stage">
    <svg class="dw-scene dw-p1-svg" viewBox="0 0 600 220" role="img" aria-label="山谷黄昏中的缆车沿着索道滑行">
      <defs>
        <linearGradient id="dw-p1-gsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f5b86d"/>
          <stop offset="58%" stop-color="#f7dca9"/>
          <stop offset="100%" stop-color="#e3aa79"/>
        </linearGradient>
      </defs>
      <g class="dw-p1-view">
      <rect width="600" height="220" fill="url(#dw-p1-gsky)"/>
      <circle cx="436" cy="68" r="44" fill="#fff5d0" opacity=".92"/>
      <!-- Soft clouds -->
      <g fill="#fff8e3" opacity=".46" data-dw-clouds>
        <ellipse cx="145" cy="48" rx="46" ry="12"/>
        <ellipse cx="320" cy="36" rx="58" ry="11"/>
        <ellipse cx="515" cy="54" rx="38" ry="10"/>
      </g>
      <!-- Layered valley mountains -->
      <path d="M0 156 90 76 184 134 274 84 374 148 474 84 548 118 600 72V220H0Z" fill="#ca7f54"/>
      <path d="M0 110 74 138 142 96 244 156 360 122 456 164 562 90 600 124V220H0Z" fill="#527573"/>
      <path d="M0 174 190 188 404 166 600 138V220H0Z" fill="#1d4042"/>
      </g>
      <g class="dw-p1-sketch" stroke="#435452" stroke-width="2" stroke-linejoin="round">
        <rect width="600" height="220" fill="#f8eed7" stroke="none"/>
        <circle cx="436" cy="68" r="44" stroke="#bd7d50"/>
        <path d="M0 156 90 76 184 134 274 84 374 148 474 84 548 118 600 72M0 110 74 138 142 96 244 156 360 122 456 164 562 90 600 124M0 174 190 188 404 166 600 138" opacity=".65"/>
        <path d="M200 0v220M400 0v220M0 73h600M0 147h600" stroke-dasharray="6 8" opacity=".3"/>
        <path d="M105 171Q310 206 493 149l-15-4m15 4-11 13" stroke="#b24821" stroke-width="4"/>
        <path d="M18 47V18H47M553 18H582V47M582 173V202H553M47 202H18V173" stroke-width="3"/>
      </g>
      <!-- Cable catenary -->
      <path d="M0 44 Q300 132 600 18" fill="none" stroke="#2f3644" stroke-width="2.4"/>
      <!-- Moving cable car group -->
      <g data-dw-car transform="translate(300,82)">
        <circle cx="0" cy="-2" r="4.5" fill="#2f3644"/>
        <line x1="0" y1="0" x2="0" y2="24" stroke="#2f3644" stroke-width="4"/>
        <g data-dw-cabin>
          <rect x="-36" y="22" width="72" height="46" rx="10" fill="#c34628"/>
          <rect x="-40" y="19" width="80" height="9" rx="4.5" fill="#fff5d4"/>
          <rect x="-29" y="32" width="16" height="19" rx="2.5" fill="#213546"/>
          <rect x="-8" y="32" width="16" height="19" rx="2.5" fill="#ffe194"/>
          <rect x="13" y="32" width="16" height="19" rx="2.5" fill="#213546"/>
          <rect x="-36" y="55" width="72" height="5" fill="#9a3119"/>
        </g>
      </g>
      <!-- Foreground pine silhouettes -->
      <g class="dw-p1-pines" fill="#123034">
        <path d="M46 18 6 124h26L0 188h104l-32-64h18Z"/>
        <path d="M556 38 518 134h20l-24 54h86l-22-54h18Z"/>
      </g>
    </svg>
    <div class="dw-p1-hud">
      <span class="dw-p1-tc" data-dw-tc>00:04:00</span>
      <span class="dw-p1-ver-tag" data-dw-ver-tag>试剪 A</span>
    </div>
    <div class="dw-p1-sub" data-dw-sub aria-live="off">“等一下。”</div>
  </div>

  <!-- Dual track visualization under shared playhead -->
  <div class="dw-p1-tracks" aria-hidden="true">
    <div class="dw-p1-track-row" data-dw-row="a">
      <span class="dw-p1-track-lbl">A 版</span>
      <div class="dw-p1-track-lane">
        <span class="dw-p1-clip dw-p1-clip-a" style="left:58.33%;width:26.67%">3.5s</span>
      </div>
    </div>
    <div class="dw-p1-track-row" data-dw-row="b">
      <span class="dw-p1-track-lbl">B 版</span>
      <div class="dw-p1-track-lane">
        <span class="dw-p1-clip dw-p1-clip-b" style="left:75%;width:23.33%">4.5s</span>
      </div>
    </div>
    <div class="dw-p1-needle-area"><div class="dw-p1-needle" data-dw-needle style="left:66.67%"></div></div>
  </div>

  <label class="dw-scrub">
    <span class="dw-scrub-lbl">逐帧</span>
    <input type="range" min="0" max="6" step="any" value="4" data-dw-time aria-label="拖动时间码或用左右方向键逐帧移动">
    <b data-dw-time-val>97 / 144 帧</b>
  </label>
  <div class="dw-p1-transport" role="group" aria-label="播放与逐帧查看">
    <button type="button" class="dw-btn-soft" data-dw-step="-1">上一帧</button>
    <button type="button" class="dw-btn-primary" data-dw-play="1">播放</button>
    <button type="button" class="dw-btn-soft" data-dw-step="1">下一帧</button>
    <button type="button" class="dw-btn-ghost" data-dw-jump="4">停在第 4 秒</button>
  </div>
  <div class="dw-p1-versions" role="group" aria-label="同帧切换剪辑版本">
    <button type="button" class="dw-chip" data-dw-ver="a" aria-pressed="true">A 版 · 3.5 秒开口</button>
    <button type="button" class="dw-chip" data-dw-ver="b" aria-pressed="false">B 版 · 4.5 秒开口</button>
  </div>
  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <div class="dw-p1-controls">
    <button type="button" class="dw-btn-primary" data-dw-review>从头放映 A 版</button>
    <button type="button" class="dw-btn-soft" data-dw-adopt>采用 A 版成片</button>
  </div>
  <div class="dw-p1-watched" data-dw-watched aria-live="polite"></div>
  <div class="dw-p1-form" role="group" aria-label="单帧批注">
    <label><span data-dw-anchor>审片意见</span>
      <input type="text" required maxlength="96" data-dw-note autocomplete="off" placeholder="例如，等缆车过了太阳再出字幕">
    </label>
    <button type="button" class="dw-btn-soft" data-dw-add-note>标记此帧</button>
  </div>
  <div class="dw-p1-notice" data-dw-notice role="status"></div>
  <div class="dw-p1-notes" data-dw-notes role="group" aria-label="点击批注回到对应帧"></div>
  <p class="dw-demo-note">时间码依次为分、秒、帧。用滑杆或左右键逐帧看，点批注可回到原版画面。批注仅在本页保留，刷新后清空。</p>
</section>`;

const P6_LAB_HTML = `
<section class="dw-demo" data-demo="p6" aria-label="双版本网页操作与坏按钮对比">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">交互示意 · 01</span>
    <h3 class="dw-demo-title">走同一条操作路线，看 B 版的“坏按钮”和窄屏溢出</h3>
  </div>
  <div class="dw-p6-bar">
    <div class="dw-seg" role="group" aria-label="选择待测版本">
      <button type="button" class="dw-chip" data-dw-build="a" aria-pressed="true">版本 A（正常）</button>
      <button type="button" class="dw-chip" data-dw-build="b" aria-pressed="false">版本 B（含坏按钮）</button>
    </div>
    <div class="dw-seg" role="group" aria-label="切换测试视口">
      <button type="button" class="dw-chip" data-dw-vp="desk" aria-pressed="true">桌面宽屏</button>
      <button type="button" class="dw-chip" data-dw-vp="mobile" aria-pressed="false">手机窄屏</button>
    </div>
  </div>

  <div class="dw-p6-mock" data-dw-mock>
    <div class="dw-p6-chrome">
      <span class="dw-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="dw-p6-url" data-dw-url>demo://build-a/works?cat=影像</span>
      <span class="dw-p6-vp-tag" data-dw-vptag>1280px</span>
    </div>
    <div class="dw-p6-body">
      <div class="dw-p6-card">
        <div class="dw-p6-card-head">
          <strong>山谷缆车分镜小样</strong>
          <span class="dw-p6-tag" data-dw-overflow-tag>影像创作 · 00:04.0</span>
        </div>
        <p>筛选命中 1 条记录。请点击下方按钮验证详情面板是否能打开。</p>
        <div class="dw-p6-card-act">
          <button type="button" class="dw-btn-primary" data-dw-open-detail="1">查看详情</button>
          <button type="button" class="dw-btn-ghost" data-dw-reset-run="1">重置步骤</button>
        </div>
      </div>
      <div class="dw-p6-drawer" data-dw-drawer hidden>
        <strong>详情面板已打开</strong>
        <p>包含版本入点（3.5s / 4.5s）、帧批注记录与导出状态。交互验收通过。</p>
      </div>
    </div>
  </div>

  <div class="dw-p6-checks">
    <div class="dw-p6-check-item" data-dw-ck-inter>
      <span>交互检查（点详情）</span>
      <b data-dw-st-inter>未运行 · 不计分</b>
    </div>
    <div class="dw-p6-check-item" data-dw-ck-layout>
      <span>布局检查（当前视口）</span>
      <b data-dw-st-layout>待检</b>
    </div>
  </div>

  <div class="dw-console" aria-label="按时间排序的浏览器日志">
    <div class="dw-console-head">浏览器记录（保留时间顺序）</div>
    <ul class="dw-console-list" data-dw-logs></ul>
  </div>

  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <p class="dw-demo-note">模拟测试会分别记录交互失败、布局溢出和还没运行的检查。</p>
</section>`;

const P6_TURN2_HTML = `
<section class="dw-demo dw-demo-compact" data-demo-extra="p6-turn2" aria-label="第二轮改口验收题">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">任务分拣站 · 离线模拟</span>
    <h3 class="dw-demo-title">只换中间那一件，哪些要求还算数？</h3>
  </div>
  <div class="dw-sort-rounds" role="group" aria-label="查看每轮的任务箱">
    <button type="button" class="dw-chip" data-dw-round="1" aria-pressed="true">第一轮 · 装箱</button>
    <button type="button" class="dw-chip" data-dw-round="2" aria-pressed="false">第二轮 · 换掉乙</button>
  </div>
  <svg class="dw-scene dw-sorter" viewBox="0 0 480 194" role="img" data-dw-sorter aria-label="机械臂下，三个任务箱依次为甲、乙、丙">
    <defs>
      <pattern id="dw-sorting-tiles" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" stroke="#467170" stroke-width="1"/>
      </pattern>
      <pattern id="dw-sorting-belts" width="22" height="20" patternUnits="userSpaceOnUse">
        <circle cx="11" cy="10" r="7" stroke="#779f94" fill="#234b4c" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="480" height="194" fill="#1d4143"/>
    <rect width="480" height="194" fill="url(#dw-sorting-tiles)" opacity=".55"/>
    <path d="M0 16H480M0 29H480" stroke-width="5" stroke="#8ead9d"/>
    <path d="M0 22H480" stroke-width="4" stroke="#122d32" stroke-dasharray="5 6"/>
    <rect x="0" y="151" width="480" height="26" fill="#122e32"/>
    <rect x="0" y="160" width="480" height="20" fill="url(#dw-sorting-belts)"/>
    <path d="M0 151H480M0 181H480" stroke-width="5" stroke="#9cbaa8"/>
    <g stroke="#ffdc8c" stroke-width="3.5" stroke-linecap="square">
      <path d="M19 119l7 6-7 6m9-12 7 6-7 6M442 119l7 6-7 6m9-12 7 6-7 6"/>
    </g>
    <g data-dw-gripper>
      <rect x="-37" y="6" width="74" height="32" rx="8" fill="#e69d46" stroke="#122d32" stroke-width="3"/>
      <path d="M-22 16l-7 12m18-12-7 12m18-12-7 12" stroke="#203738" stroke-width="5"/>
      <circle cx="21" cy="22" r="7" fill="#ffdf9c" data-dw-signal/>
      <path d="M0 38V51" stroke="#a8b5ab" stroke-width="15"/>
      <path d="M-46 73V57l22-6H24l22 6V73" stroke="#ffcb73" stroke-width="8" stroke-linejoin="round"/>
      <path d="M-45 73h8M45 73h-8" stroke="#ef7b3e" stroke-width="7"/>
      <circle cy="51" r="10" fill="#f4e9bf" stroke="#1e373e" stroke-width="4"/>
    </g>
    ${[96, 240, 384].map((x, i) => `<g transform="translate(${x} 0)">
      <g data-dw-crate="${i}">
        <rect x="-51" y="84" width="102" height="65" rx="6" fill="#0d2428" transform="translate(3 2)"/>
        <rect x="-51" y="84" width="102" height="65" rx="6" fill="#cea565" data-dw-box-face/>
        <path d="M-51 97H51M-51 139H51" stroke="#0e2325" stroke-width="2" opacity=".36"/>
        <path d="M-42 91h8M34 91h8M-42 144h8M34 144h8" stroke="#fff6d0" stroke-width="3"/>
        <rect x="-40" y="103" width="33" height="31" rx="3" fill="#fff2cd"/>
        <text x="-23" y="126" font-size="22" font-weight="700" fill="#163839" text-anchor="middle" data-dw-box-id></text>
        <rect x="0" y="103" width="40" height="31" rx="3" fill="#fff2cd"/>
        <text x="20" y="124" font-size="16" font-weight="700" fill="#163839" text-anchor="middle" data-dw-box-caption></text>
        <path d="M-4 84V97H8V84" fill="#f9e8bc"/>
      </g>
    </g>`).join('')}
  </svg>
  <div class="dw-sort-caption" data-dw-instruction>第一轮，按甲、乙、丙装箱。每件只用给定示意图，箱签和图注要一致。</div>
  <div class="dw-choice-list" role="group" aria-label="第二轮改用丁，保留甲、丙原位。选择答卷验收">
    <button type="button" class="dw-choice-btn" data-dw-turn2="stale" aria-pressed="false">
      <b>答卷 A</b><span>换成丁，沿用乙的图注</span>
    </button>
    <button type="button" class="dw-choice-btn" data-dw-turn2="pass" aria-pressed="false">
      <b>答卷 B</b><span>只替换乙，同步图注，按原要求配图</span>
    </button>
    <button type="button" class="dw-choice-btn" data-dw-turn2="extra" aria-pressed="false">
      <b>答卷 C</b><span>对调甲、丙，超时后又交了一份</span>
    </button>
    <button type="button" class="dw-choice-btn" data-dw-turn2="asset" aria-pressed="false">
      <b>答卷 D</b><span>顺序和图注都更新，另找一张丁的配图</span>
    </button>
  </div>
  <div class="dw-sort-checks" data-dw-checks aria-label="逐项验收"></div>
  <output class="dw-out" data-dw-turn2-out aria-live="polite"></output>
  <p class="dw-demo-note">每只箱子左边是作品，右边是图注。点「第二轮」重看换箱过程。答卷来自模拟样例，不能用于真实模型排名。</p>
</section>`;

const P7_LAB_HTML = `
<section class="dw-demo" data-demo="p7" aria-label="任务交接与验收解锁演示">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">协作任务板 · 交接演示</span>
    <h3 class="dw-demo-title">交回前置任务，解锁下一位的手机验收</h3>
  </div>
  <div class="dw-p7-board">
    <div class="dw-p7-card" data-dw-card="build">
      <div class="dw-p7-card-top">
        <span class="dw-p7-step">STEP 04</span>
        <span class="dw-badge" data-dw-build-st>制作中</span>
      </div>
      <strong>木牌入场动画</strong>
      <p class="dw-p7-brief" data-dw-handoff-text>尚未交回结果。后续验收卡片正等待本步交付说明。</p>
      <div class="dw-p7-btns">
        <button type="button" class="dw-btn-soft" data-dw-submit="vague">仅交回“已做好”</button>
        <button type="button" class="dw-btn-primary" data-dw-submit="full">交回完整交接单</button>
      </div>
    </div>

    <div class="dw-p7-link" data-dw-link aria-hidden="true">
      <span class="dw-p7-arrow-lbl" data-dw-link-lbl>等待交回</span>
    </div>

    <div class="dw-p7-card is-locked" data-dw-card="verify">
      <div class="dw-p7-card-top">
        <span class="dw-p7-step">STEP 05</span>
        <span class="dw-badge" data-dw-verify-st>等待前置</span>
      </div>
      <strong>手机窄屏验收</strong>
      <p class="dw-p7-brief" data-dw-verify-text>依赖 STEP 04 交回后方可解锁。</p>
      <div class="dw-p7-btns">
        <button type="button" class="dw-btn-primary" data-dw-unlock-verify="1" disabled>打开验收清单</button>
      </div>
    </div>
  </div>

  <div class="dw-p7-checklist" data-dw-checklist hidden>
    <div class="dw-p7-check-title">本次验收核对项（点击勾选）</div>
    <div class="dw-p7-check-grid">
      <button type="button" class="dw-check-pill" data-dw-item="0" aria-pressed="false">○ 落稳前点“直接看作品”</button>
      <button type="button" class="dw-check-pill" data-dw-item="1" aria-pressed="false">○ 关掉列表检查焦点归位</button>
      <button type="button" class="dw-check-pill" data-dw-item="2" aria-pressed="false">○ 开启减少动态效果复查</button>
    </div>
  </div>

  <div class="dw-p7-footer-bar">
    <button type="button" class="dw-btn-ghost" data-dw-cycle="1">模拟导入循环依赖 JSON</button>
    <button type="button" class="dw-btn-ghost" data-dw-reset="1">重置任务板</button>
  </div>
  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <p class="dw-demo-note">这张模拟任务板只在当前页面运行。</p>
</section>`;

const P5_LAB_HTML = `
<section class="dw-demo" data-demo="p5" aria-label="合成信号平移与缺测区演示">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">交互示意 · 01</span>
    <h3 class="dw-demo-title">向左拖动橙线对齐双峰，观察缺测区与第 20 秒时钟</h3>
  </div>
  <div class="dw-p5-plot-wrap">
    <svg class="dw-scene dw-p5-svg" viewBox="0 0 560 206" role="img" aria-label="蓝绿参照曲线与可向左平移的橙色曲线，在灰色缺测区明确断开">
      <defs>
        <pattern id="dw-p5-gap-pat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--dw-art-muted)" stroke-width="1.6" opacity=".5"/>
        </pattern>
      </defs>
      <!-- Axis & horizontal guides -->
      <g stroke="var(--dw-art-grid)" stroke-width="1">
        <path d="M24 34H544M24 82H544M24 130H544M24 174H544"/>
      </g>
      <!-- Missing observation zone (x = 340..422, t = 24.5s..30.8s) -->
      <g data-dw-gap>
      <rect x="340" y="16" width="82" height="158" fill="url(#dw-p5-gap-pat)"/>
      <line x1="340" y1="16" x2="340" y2="174" stroke="var(--dw-art-muted)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <line x1="422" y1="16" x2="422" y2="174" stroke="var(--dw-art-muted)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <rect x="350" y="22" width="62" height="19" rx="5" fill="var(--dw-art-card)" stroke="var(--dw-art-border)"/>
      <text x="381" y="35" text-anchor="middle" font-size="9.8" fill="var(--dw-art-ink-soft)" font-weight="700">缺测区</text>
      </g>
      <!-- Causal clock at t=20s (x = 284) -->
      <line x1="284" y1="16" x2="284" y2="174" stroke="var(--dw-art-pine)" stroke-width="1.6" stroke-dasharray="5 3"/>
      <rect x="246" y="18" width="76" height="18" rx="5" fill="var(--dw-art-pine)"/>
      <text x="284" y="30.5" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">预测 t=20s</text>
      <!-- Signal paths: split cleanly at x=340 and x=422 so gap is never falsely bridged -->
      <g fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
        <path data-dw-sig="a-l" stroke="#147384"/>
        <path data-dw-sig="a-r" stroke="#147384"/>
        <path data-dw-sig="b-l" stroke="#d55320"/>
        <path data-dw-sig="b-r" stroke="#d55320"/>
      </g>
      <!-- Peak alignment marker -->
      <circle data-dw-peak-a cx="182" cy="52" r="4.5" fill="#147384"/>
      <circle data-dw-peak-b cx="244" cy="60" r="4.5" fill="#d55320"/>
      <!-- X axis ticks -->
      <g font-size="10" fill="var(--dw-art-ink-soft)" font-family="monospace">
        <text x="24" y="194">0s</text>
        <text x="154" y="194">10s</text>
        <text x="276" y="194">20s</text>
        <text x="414" y="194">30s</text>
        <text x="524" y="194">40s</text>
      </g>
    </svg>
  </div>
  <div class="dw-p5-presets">
    <button type="button" class="dw-chip" data-dw-shift="0" aria-pressed="true">原始 0.0s</button>
    <button type="button" class="dw-chip" data-dw-shift="2" aria-pressed="false">左移 2.0s（双峰对齐）</button>
    <button type="button" class="dw-chip" data-dw-shift="3" aria-pressed="false">左移 3.0s</button>
  </div>
  <label class="dw-scrub">
    <span class="dw-scrub-lbl">橙线左移</span>
    <input type="range" min="0" max="4" step="0.25" value="0" data-dw-range aria-label="橙线向左平移秒数">
    <b data-dw-shift-val>0.00 秒</b>
  </label>
  <div class="dw-p5-metrics">
    <div><span>缺测断线</span><b data-dw-gap-st>仍存在（已断开）</b></div>
    <div><span>t=20s 因果检查</span><b data-dw-causal>仅用当时已测读数</b></div>
  </div>
  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <p class="dw-demo-note">两条曲线均为合成信号。灰色斜纹标记橙色传感器停止采样的时段。</p>
</section>`;

const P5_TABLE_HTML = `
<section class="dw-demo dw-demo-compact" data-demo-extra="p5-table" aria-label="累计耗氧量表头区分 3、13 与未知">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">交互验题 · 02</span>
    <h3 class="dw-demo-title">第一段测到 10，停了一阵，第二段测到 3：最后一格填什么？</h3>
  </div>
  <div class="dw-p5-segs" aria-hidden="true">
    <div class="dw-p5-seg is-on"><b>第 1 段</b><span>编号 5 · 测得 +10</span></div>
    <div class="dw-p5-seg is-gap"><b>采集中断</b><span>无记录</span></div>
    <div class="dw-p5-seg is-on"><b>第 2 段</b><span>编号 0 · 测得 +3</span></div>
  </div>
  <div class="dw-seg" role="group" aria-label="切换表格列含义">
    <button type="button" class="dw-chip" data-dw-col="delta" aria-pressed="true">本段新增</button>
    <button type="button" class="dw-chip" data-dw-col="obs" aria-pressed="false">所有观测时段累计</button>
    <button type="button" class="dw-chip" data-dw-col="total" aria-pressed="false">从开始到现在实际总量</button>
  </div>
  <div class="dw-table-wrap">
    <table class="dw-table dw-p5-col-table">
      <thead><tr><th>观测段落</th><th>时间顺序</th><th data-dw-col-head>本段新增</th></tr></thead>
      <tbody>
        <tr><td>段落（编号 5）</td><td>先发生</td><td>10</td></tr>
        <tr><td>中断区间</td><td>中间停采</td><td>—（缺测）</td></tr>
        <tr class="is-focus"><td>段落（编号 0）</td><td>后发生</td><td data-dw-col-val><strong>3</strong></td></tr>
      </tbody>
    </table>
  </div>
  <output class="dw-out" data-dw-col-out aria-live="polite"></output>
  <p class="dw-demo-note">示例里，编号 5 的那段记录发生得更早。</p>
</section>`;

const P4_LAB_HTML = `
<section class="dw-demo" data-demo="p4" aria-label="单日排程冲突示意与撤销">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">排程沙盘 · 15 分钟一格</span>
    <h3 class="dw-demo-title">给 1 小时连续实验找空档，并观察拒绝后的撤销行为</h3>
  </div>
  <div class="dw-p4-grid" role="group" aria-label="14点到16点单日排程图">
    <div class="dw-p4-axis">
      <span>14:00</span><span>14:30</span><span>15:00</span><span>15:30</span><span>16:00</span>
    </div>
    <div class="dw-p4-track">
      <b class="dw-p4-lbl">操作员</b>
      <div class="dw-p4-lane">
        <span class="dw-p4-blk is-busy" style="left:0%;width:25%">占用</span>
      </div>
    </div>
    <div class="dw-p4-track">
      <b class="dw-p4-lbl">仪器</b>
      <div class="dw-p4-lane">
        <span class="dw-p4-blk is-maint" data-dw-maint style="left:37.5%;width:12.5%">维护</span>
      </div>
    </div>
    <div class="dw-p4-track">
      <b class="dw-p4-lbl">实验</b>
      <div class="dw-p4-lane">
        <span class="dw-p4-blk is-task" data-dw-task style="left:0%;width:50%">待排 · 60 分钟</span>
      </div>
    </div>
  </div>

  <div class="dw-p4-controls">
    <div class="dw-seg" role="group" aria-label="选择实验开始时间">
      <button type="button" class="dw-chip" data-dw-slot="0" aria-pressed="true">试排 14:00</button>
      <button type="button" class="dw-chip" data-dw-slot="2" aria-pressed="false">试排 14:30</button>
      <button type="button" class="dw-chip" data-dw-slot="4" aria-pressed="false">试排 15:00</button>
    </div>
    <div class="dw-p4-ops">
      <button type="button" class="dw-btn-soft" data-dw-maint-btn="1">维护推迟一格（→ 15:00）</button>
      <button type="button" class="dw-btn-ghost" data-dw-undo="1" disabled>撤销上一步 (0)</button>
    </div>
  </div>

  <div class="dw-p4-meta">
    <span data-dw-committed>已生效安排：未排入（维护 14:45）</span>
    <span data-dw-hist-note>只有成功的调整才会留下撤销记录</span>
  </div>
  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <p class="dw-demo-note">试试在这张虚构日程上推迟维护，再把实验排在 15:00，最后撤销一次。</p>
</section>`;

const P3_LAB_HTML = `
<section class="dw-demo" data-demo="p3" aria-label="切歌双请求状态与歌词提前0.2秒选行示意">
  <div class="dw-demo-head">
    <span class="dw-demo-kicker">播放器模拟 · 切歌与同步</span>
    <h3 class="dw-demo-title">切换双路请求结果，再把进度从 9.7 秒推到 9.8 秒</h3>
  </div>

  <div class="dw-p3-scenarios" role="group" aria-label="模拟切歌后的两份返回结果">
    <button type="button" class="dw-chip" data-dw-net="ok" aria-pressed="true">双路正常</button>
    <button type="button" class="dw-chip" data-dw-net="nolrc" aria-pressed="false">取词失败（音频可用）</button>
    <button type="button" class="dw-chip" data-dw-net="nourl" aria-pressed="false">无音频地址（有歌词）</button>
    <button type="button" class="dw-chip" data-dw-net="manual" aria-pressed="false">自动播放被拒</button>
  </div>

  <div class="dw-p3-status-row">
    <span class="dw-p3-pill" data-dw-pill-audio>音频地址：就绪</span>
    <span class="dw-p3-pill" data-dw-pill-lrc>LRC 歌词：就绪</span>
    <button type="button" class="dw-btn-primary dw-p3-manual-btn" data-dw-manual-play="1" hidden>手动点播</button>
  </div>

  <div class="dw-p3-screen" data-dw-screen>
    <div class="dw-p3-lyrics" data-dw-lyrics>
      <p data-dw-line="0"><span>07.0s</span>山风刚刚吹过木桥</p>
      <p data-dw-line="1"><span>10.0s</span>第一班缆车出发了</p>
      <p data-dw-line="2"><span>13.2s</span>远处传来清脆的铃声</p>
    </div>
    <div class="dw-p3-empty-msg" data-dw-lrc-msg hidden></div>
  </div>

  <div class="dw-p3-bar">
    <div class="dw-seg" role="group" aria-label="快捷定位关键时刻">
      <button type="button" class="dw-chip" data-dw-t="9.7" aria-pressed="true">9.7 秒（+0.2 = 9.9）</button>
      <button type="button" class="dw-chip" data-dw-t="9.8" aria-pressed="false">9.8 秒（+0.2 = 10.0）</button>
    </div>
    <span class="dw-p3-scroll-cnt" data-dw-scroll-cnt>平滑居中触发：0 次</span>
  </div>

  <label class="dw-scrub">
    <span class="dw-scrub-lbl">播放进度</span>
    <input type="range" min="8.8" max="11.2" step="0.1" value="9.7" data-dw-time aria-label="拖动模拟播放进度">
    <b data-dw-time-val>9.7 秒</b>
  </label>

  <output class="dw-out" data-dw-out aria-live="polite"></output>
  <p class="dw-demo-note">播放器状态和歌词均为本地示例，无需联网。</p>
</section>`;

// Map of project id -> { [chapterIndex]: htmlString }
// chapterIndex is 0-based count of `##` headings in project.blocks.
const PLACEMENT = {
  p0: { 2: P0_LAB_HTML, 3: P0_CHECK_HTML },
  p1: { 1: P1_LAB_HTML },
  p6: { 1: P6_LAB_HTML, 3: P6_TURN2_HTML },
  p7: { 1: P7_LAB_HTML },
  p5: { 0: P5_LAB_HTML, 1: P5_TABLE_HTML },
  p4: { 1: P4_LAB_HTML },
  p3: { 2: P3_LAB_HTML }
};

export function chapterExperimentHTML(projectId, chapterIndex) {
  return PLACEMENT[projectId]?.[chapterIndex] || '';
}

// ============================================================================
// 3. Interactive Controllers (Returns cleanup function)
// ============================================================================

function mountP0(root, award) {
  const cleanups = [];
  const lab = root.querySelector('[data-demo="p0"]');
  if (lab) {
    const canvas = lab.querySelector('.dw-p0-canvas');
    const ctx = canvas?.getContext?.('2d');
    const layerBtns = [...lab.querySelectorAll('[data-dw-layer]')];
    const spinBtn = lab.querySelector('[data-dw-spin]');
    const condBtns = [...lab.querySelectorAll('[data-dw-cond]')];
    const analyzeBtn = lab.querySelector('[data-dw-analyze]');
    const snapEl = lab.querySelector('[data-dw-snap]');
    const guardEl = lab.querySelector('[data-dw-guard]');
    const tbody = lab.querySelector('[data-dw-rows]');
    const emptyBox = lab.querySelector('[data-dw-empty]');
    const keptEl = lab.querySelector('[data-dw-kept]');
    const out = lab.querySelector('[data-dw-out]');

    let mode = 'bulk';
    let ax = 0.56;
    let ay = 0.48;
    let drag = null;

    function buildAtoms(layerMode) {
      const layers = layerMode === 'bulk' ? [-1, 1] : [0];
      const atoms = [];
      const ties = [];
      for (const l of layers) {
        for (let j = -1; j <= 1; j++) {
          for (let i = -2; i <= 2; i++) {
            const p = [(i + 0.5 * (Math.abs(j) % 2)) * 66, l * 38, j * 57];
            for (let k = 0; k < atoms.length; k++) {
              const b = atoms[k];
              if (Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]) < 70) {
                ties.push([k, atoms.length]);
              }
            }
            atoms.push(p);
          }
        }
      }
      return { atoms, ties };
    }

    let lattice = buildAtoms(mode);

    function drawCrystal() {
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const nodes = lattice.atoms.map(([x, y, z]) => {
        const a = x * Math.sin(ay) + z * Math.cos(ay);
        const b = y * Math.cos(ax) - a * Math.sin(ax);
        const d = a * Math.cos(ax) + y * Math.sin(ax);
        const s = 760 / (840 - d);
        return [w / 2 + (x * Math.cos(ay) - z * Math.sin(ay)) * s, h / 2 + b * s, d, y, s];
      });
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#122c30');
      bg.addColorStop(1, '#193b3f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.lineWidth = 2.6;
      for (const [i, j] of lattice.ties) {
        const a = nodes[i];
        const b = nodes[j];
        ctx.strokeStyle = 'rgba(155, 214, 202, 0.52)';
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      const sorted = [...nodes].sort((a, b) => a[2] - b[2]);
      for (const [x, y, , l, s] of sorted) {
        const r = s * 11.5;
        const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0.5, x, y, r);
        grad.addColorStop(0, '#fff9eb');
        grad.addColorStop(0.45, l > 0 ? '#eb8f47' : l < 0 ? '#5bc5b2' : '#f2a65a');
        grad.addColorStop(1, l > 0 ? '#a8431b' : l < 0 ? '#165a52' : '#b8501f');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 248, 232, 0.85)';
      ctx.font = '600 13px sans-serif';
      ctx.fillText(
        mode === 'bulk' ? '层状母体（双层叠合 · 性质不可直接照搬至单层）' : '剥离单层（独立结构 · 需单独核对单层记录）',
        16,
        24
      );
    }

    if (canvas) {
      const onDown = (e) => {
        drag = { x: e.clientX, y: e.clientY };
        canvas.setPointerCapture?.(e.pointerId);
      };
      const onMove = (e) => {
        if (!drag) return;
        ay += (e.clientX - drag.x) * 0.012;
        ax = clamp(ax + (e.clientY - drag.y) * 0.01, -1.2, 1.2);
        drag = { x: e.clientX, y: e.clientY };
        drawCrystal();
      };
      const onUp = () => {
        drag = null;
      };
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      canvas.addEventListener('lostpointercapture', onUp);
      cleanups.push(() => {
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        canvas.removeEventListener('lostpointercapture', onUp);
      });
    }

    layerBtns.forEach((btn) => {
      const onClick = () => {
        mode = btn.dataset.dwLayer;
        lattice = buildAtoms(mode);
        layerBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        drawCrystal();
        if (out) {
          out.textContent =
            mode === 'bulk'
              ? '当前为层状母体（双层）。名字与单层相同，但层间耦合会改变带隙，数值不能直接挪用。'
              : '已剥离为单层结构。详情页需单独标明这是单层计算值还是实验值，缺失项留空。';
        }
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    if (spinBtn) {
      const onSpin = () => {
        ay += 0.45;
        drawCrystal();
      };
      spinBtn.addEventListener('click', onSpin);
      cleanups.push(() => spinBtn.removeEventListener('click', onSpin));
    }

    // Filter conditions & stale-score reset state machine
    const CATALOG = {
      a: [
        { name: '候选 M-1', kind: '单层 · 计算', gap: '2.15 eV', score: '92 分（带隙贡献高）' },
        { name: '候选 M-2', kind: '单层 · 实验', gap: '1.88 eV', score: '85 分（综合均衡）' },
        { name: '候选 M-3', kind: '单层 · 计算', gap: '—（缺失留空）', score: '61 分（带隙缺失）' }
      ],
      b: [
        { name: '候选 M-2', kind: '单层 · 实验', gap: '1.88 eV', score: '94 分（迁移率领先）' },
        { name: '候选 M-3', kind: '单层 · 计算', gap: '—（缺失留空）', score: '81 分（迁移率较优）' },
        { name: '候选 M-1', kind: '单层 · 计算', gap: '2.15 eV', score: '73 分（迁移率偏低）' }
      ],
      defaultOrder: [
        { name: '候选 M-1', kind: '单层 · 计算', gap: '2.15 eV', score: '默认排序（待分析）' },
        { name: '候选 M-2', kind: '单层 · 实验', gap: '1.88 eV', score: '默认排序（待分析）' },
        { name: '候选 M-3', kind: '单层 · 计算', gap: '—（缺失留空）', score: '默认排序（待分析）' }
      ]
    };
    const COND_LABEL = { a: '条件 A · 光催化', b: '条件 B · 电子器件', empty: '条件 C · 极严阈值' };

    let selectedCond = 'a';
    let analyzedCond = 'a';
    let lastValidSnap = '条件 A · 光催化（第一名：候选 M-1）';

    function renderFilter() {
      const stale = selectedCond !== analyzedCond;
      condBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dwCond === selectedCond)));
      if (analyzeBtn) {
        analyzeBtn.disabled = !stale;
        analyzeBtn.textContent = stale ? '按新条件重新分析' : '已按当前条件分析';
      }
      if (stale) {
        if (snapEl) snapEl.textContent = '条件已变 · 旧分失效';
        if (guardEl) guardEl.textContent = '已退回默认排序，避免拿旧第一名回答新问题';
        if (emptyBox) emptyBox.hidden = true;
        if (tbody) {
          tbody.innerHTML = CATALOG.defaultOrder
            .map((r) => `<tr><td>${r.name}</td><td>${r.kind}</td><td>${r.gap}</td><td class="dw-muted">${r.score}</td></tr>`)
            .join('');
        }
        if (out) {
          out.textContent = `已切换到「${COND_LABEL[selectedCond]}」。旧评分已清除并退回默认顺序，请点击“按新条件重新分析”。`;
        }
        return;
      }

      if (analyzedCond === 'empty') {
        if (snapEl) snapEl.textContent = '本次结果 · 空集';
        if (guardEl) guardEl.textContent = '明确显示空结果，同时保留上一份有效报告';
        if (tbody) tbody.innerHTML = '';
        if (emptyBox) emptyBox.hidden = false;
        if (keptEl) keptEl.textContent = `保留快照：${lastValidSnap}`;
        if (out) {
          out.textContent = '当前条件过于严格，没有候选通过筛选。列表如实显示为空，但上一份有效报告快照依然保留供复核。';
        }
      } else {
        const rows = CATALOG[analyzedCond];
        lastValidSnap = `${COND_LABEL[analyzedCond]}（第一名：${rows[0].name}）`;
        if (snapEl) snapEl.textContent = `快照 · ${COND_LABEL[analyzedCond]}`;
        if (guardEl) guardEl.textContent = '本次材料、权重与贡献已写入同一快照';
        if (emptyBox) emptyBox.hidden = true;
        if (tbody) {
          tbody.innerHTML = rows
            .map((r, idx) => `<tr class="${idx === 0 ? 'is-top' : ''}"><td>${r.name}</td><td>${r.kind}</td><td>${r.gap}</td><td>${r.score}</td></tr>`)
            .join('');
        }
        if (out) {
          out.textContent =
            analyzedCond === 'a'
              ? '光催化条件下，带隙权重提高，候选 M-1 排第一。试着切换到“条件 B”或“条件 C”。'
              : '电子器件条件下，迁移率贡献上升，候选 M-2 升至第一名，各项贡献已随新快照更新。';
        }
      }
    }

    condBtns.forEach((btn) => {
      const onClick = () => {
        selectedCond = btn.dataset.dwCond;
        renderFilter();
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    if (analyzeBtn) {
      const onAnalyze = () => {
        analyzedCond = selectedCond;
        renderFilter();
      };
      analyzeBtn.addEventListener('click', onAnalyze);
      cleanups.push(() => analyzeBtn.removeEventListener('click', onAnalyze));
    }

    drawCrystal();
    renderFilter();
  }

  // Companion check: swapped values (triggers onAward('check'))
  const check = root.querySelector('[data-demo-extra="p0-check"]');
  if (check) {
    const out = check.querySelector('[data-dw-check-out]');
    const traceBtn = check.querySelector('[data-dw-trace]');
    const judgeBtns = [...check.querySelectorAll('[data-dw-judge]')];
    let traced = false;

    if (traceBtn) {
      const onTrace = () => {
        traced = !traced;
        check.classList.toggle('is-traced', traced);
        traceBtn.textContent = traced ? '取消高亮对照' : '高亮对照 [S1] / [S2]';
        if (out) {
          out.textContent = traced
            ? '顺着 [S1] 查回原始记录：材料甲写的是 a，回答里却把 b 写在了甲名下。'
            : '核对“材料甲”和“材料乙”各自对应的数值后再决定是否放行。';
        }
      };
      traceBtn.addEventListener('click', onTrace);
      cleanups.push(() => traceBtn.removeEventListener('click', onTrace));
    }

    judgeBtns.forEach((btn) => {
      const onJudge = () => {
        const ok = btn.dataset.dwJudge === 'reject';
        check.classList.toggle('is-traced', true);
        if (out) {
          out.className = 'dw-out ' + (ok ? 'is-ok' : 'is-warn');
          out.textContent = ok
            ? '判断正确，已拒绝这份回答。两条引用和两个数字虽然都齐了，但数值与材料归属发生了互换（甲应为 a，乙应为 b）。'
            : '当时的受控复查也曾放行了这份回答。请再对照原始记录：材料甲的带隙究竟是 a 还是 b？';
        }
        if (ok) award('check');
      };
      btn.addEventListener('click', onJudge);
      cleanups.push(() => btn.removeEventListener('click', onJudge));
    });
  }

  return () => cleanups.forEach((fn) => fn());
}

// A six-second shot has 144 frames. Position 144 means playback ended,
// not a 145th frame. The slider continues to expose seconds for the host.
const FPS = 24;
const TOTAL = 6 * FPS;
const CUES = { a: [3.5, 5.1], b: [4.5, 5.9] };
const cuts = ['a', 'b'];
const notes = []; // In memory for the current page only. Never included in trip exports.
const timecode = frame => `00:0${Math.floor(frame / FPS)}:${String(frame % FPS).padStart(2, '0')}`;

function mountP1(root, award) {
  const lab = root.querySelector('[data-demo="p1"]');
  if (!lab) return () => {};
  const doc = lab.ownerDocument;
  const $ = name => lab.querySelector(`[data-dw-${name}]`);
  const all = name => [...lab.querySelectorAll(`[data-dw-${name}]`)];
  const cleanups = [];
  function listen(el, event, fn) {
    el.addEventListener(event, fn);
    cleanups.push(() => el.removeEventListener(event, fn));
  }
  const car = $('car'), cabin = $('cabin'), clouds = $('clouds');
  const tc = $('tc'), subtitle = $('sub'), needle = $('needle');
  const slider = $('time'), count = $('time-val'), play = $('play');
  const versions = all('ver'), stages = all('stage'), steps = all('step');
  const note = $('note'), list = $('notes'), notice = $('notice');
  const rows = all('row'), watched = { a: new Set(), b: new Set() };
  let ver = 'a', stage = 'cut', selected = null;
  let position = 4 * FPS;
  let raf = null, prev = null, remainder = 0;
  const frame = () => Math.min(position, TOTAL - 1);

  function paint() {
    const f = frame(), t = f / FPS, u = f / TOTAL;
    // Follow the quadratic cable exactly, with optional secondary motion.
    const s = .18 + u * .66, inv = 1 - s;
    const cy = inv * inv * 44 + 2 * inv * s * 132 + s * s * 18;
    const still = prefersReduced() || doc.body.classList.contains('low-motion') || stage === 'board';
    car.setAttribute('transform', `translate(${(600 * s).toFixed(2)},${cy.toFixed(2)})`);
    cabin.setAttribute('transform', `rotate(${still ? 0 : (Math.sin(t * 2.1) * 1.8).toFixed(2)}, 0, 22)`);
    clouds.setAttribute('transform', `translate(${still ? 0 : (-u * 18).toFixed(2)}, 0)`);
    const [start, end] = CUES[ver];
    subtitle.hidden = stage === 'board' || t < start || t >= end;
    subtitle.classList.toggle('is-b', ver === 'b');
    tc.textContent = timecode(f);
    needle.style.left = `${100 * position / TOTAL}%`;
    slider.value = String(position / FPS);
    count.textContent = `${f + 1} / ${TOTAL} 帧`;
    slider.setAttribute('aria-valuetext', `${timecode(f)}，第 ${f + 1} 帧${position === TOTAL ? '，已结束' : ''}`);
    steps[0].disabled = f === 0;
    steps[1].disabled = f === TOTAL - 1;
  }

  function render() {
    paint();
    const board = stage === 'board', name = ver.toUpperCase();
    const tag = board ? '分镜' : `${stage === 'cut' ? '试剪' : '成片'} ${name}`;
    lab.dataset.dwView = stage;
    $('ver-tag').textContent = tag;
    stages.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dwStage === stage)));
    stages[2].disabled = !selected;
    stages[2].textContent = selected ? '成片 ' + selected.toUpperCase() : '成片';
    versions.forEach(b => b.setAttribute('aria-pressed', String(stage === 'cut' && b.dataset.dwVer === ver)));
    rows.forEach(row => row.classList.toggle('is-active', !board && row.dataset.dwRow === ver));
    play.textContent = raf !== null ? '暂停' : position === TOTAL ? '重播' : '播放';
    $('review').textContent = board ? '从头看分镜' : `从头放映 ${name} 版`;
    $('adopt').textContent = board ? '进入试剪' : stage === 'print' ? '回到试剪' : `采用 ${name} 版成片`;
    $('anchor').textContent = `${tag} · ${timecode(frame())} 留意见`;
    const done = cuts.filter(v => watched[v].size === TOTAL);
    $('watched').textContent = done.length === 2
      ? 'A、B 两版均已看完。'
      : `${done.length ? done[0].toUpperCase() + ' 版已看完。' : ''}从头放完${done.length ? (done[0] === 'a' ? ' B 版' : ' A 版') : ' A、B 两版'}，可暂停续看。`;
    const t = frame() / FPS;
    const caption = t < 3.5 ? '两版都只看见缆车。'
      : t < 4.5 ? (ver === 'a' ? 'A 版已经出现「等一下」。切到 B 版，同一帧还留着空白。' : 'B 版还没出字幕。再切回 A 版，看看视线会先落在哪儿。')
      : t < 5.1 ? '这一帧，两版都能读到「等一下」。'
      : t < 5.9 ? 'A 版字幕已经退场，B 版还在。' : '两版字幕都已退场。';
    $('out').textContent = board ? '全景，固定机位。缆车从左往右，经过落日。进入试剪，试试台词在哪一帧出现。'
      : stage === 'print' ? `成片采用 ${name} 版。「等一下」在第 ${CUES[ver][0]} 秒出现。回到试剪可以改选。`
      : raf !== null ? `正在放映 ${name} 版，用字幕标出台词入点。` : caption;
  }

  function pause() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = prev = null;
    render();
  }

  function seek(f, nextStage = stage, nextVer = ver) {
    position = clamp(Math.round(f), 0, TOTAL);
    stage = nextStage;
    ver = nextVer;
    remainder = 0;
    pause();
  }

  function tick(ts) {
    if (raf === null) return;
    if (doc.hidden || !lab.isConnected) return pause();
    // Only count time spent playing. Seeking across a gap cannot fill it.
    if (prev !== null) remainder += clamp(ts - prev, 0, 250) * FPS;
    prev = ts;
    const delta = Math.floor(remainder / 1000);
    if (delta) {
      remainder -= delta * 1000;
      const end = Math.min(position + delta, TOTAL);
      if (stage !== 'board') {
        for (let f = position; f < end; f++) watched[ver].add(f);
      }
      position = end;
      if (position === TOTAL) {
        pause();
        if (cuts.every(v => watched[v].size === TOTAL)) award('film');
        return;
      }
      paint();
    }
    raf = requestAnimationFrame(tick);
  }

  function start(rewind) {
    if (raf !== null) cancelAnimationFrame(raf);
    const screen = lab.querySelector('.dw-p1-stage');
    const rect = screen.getBoundingClientRect();
    const panel = lab.closest('dialog')?.getBoundingClientRect();
    if (rect.top < (panel?.top ?? 0) + 62 || rect.bottom > (panel?.bottom ?? doc.defaultView.innerHeight)) {
      screen.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    }
    if (rewind || position === TOTAL) position = remainder = 0;
    prev = null;
    raf = requestAnimationFrame(tick);
    render();
  }

  listen(play, 'click', () => raf === null ? start(false) : pause());
  listen($('review'), 'click', () => start(true));
  listen($('jump'), 'click', () => seek(4 * FPS));
  listen(slider, 'input', () => seek(Math.min(TOTAL - 1, Number(slider.value) * FPS)));
  steps.forEach(b => listen(b, 'click', () => seek(frame() + Number(b.dataset.dwStep))));
  versions.forEach(b => listen(b, 'click', () => seek(position, 'cut', b.dataset.dwVer)));
  stages.forEach(b => listen(b, 'click', () => {
    const next = b.dataset.dwStage;
    seek(position, next, next === 'print' ? selected : ver);
  }));
  listen($('adopt'), 'click', () => {
    if (stage !== 'cut') return seek(position, 'cut');
    selected = ver;
    seek(position, 'print');
  });
  listen(lab, 'keydown', e => {
    if (e.target === note || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    let target;
    if (e.key === 'ArrowLeft') target = frame() - 1;
    else if (e.key === 'ArrowRight') target = frame() + 1;
    else if (e.target === slider && e.key === 'Home') target = 0;
    else if (e.target === slider && e.key === 'End') target = TOTAL - 1;
    else return;
    e.preventDefault();
    seek(Math.min(TOTAL - 1, target));
  });
  listen(doc, 'visibilitychange', () => { if (doc.hidden) pause(); });
  if (doc.defaultView) listen(doc.defaultView, 'pagehide', pause);
  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting && raf !== null) pause();
    });
    observer.observe(lab.querySelector('.dw-p1-stage'));
    cleanups.push(() => observer.disconnect());
  }

  function renderNotes() {
    list.replaceChildren();
    lab.querySelectorAll('.dw-p1-pin').forEach(pin => pin.remove());
    for (const [i, item] of notes.entries()) {
      const row = doc.createElement('div');
      const locate = doc.createElement('button'), remove = doc.createElement('button');
      const label = `${item.board ? '分镜' : item.ver.toUpperCase() + ' 版'} · ${timecode(item.frame)}`;
      locate.type = remove.type = 'button';
      locate.className = 'dw-btn-soft';
      locate.dataset.dwLocate = String(i);
      locate.textContent = `${label}　${item.text}`;
      remove.className = 'dw-btn-ghost';
      remove.dataset.dwRemove = String(i);
      remove.textContent = '移除';
      remove.setAttribute('aria-label', `移除第 ${i + 1} 条批注，${label}`);
      row.append(locate, remove);
      list.append(row);
      for (const track of rows) {
        if (!item.board && track.dataset.dwRow !== item.ver) continue;
        const pin = doc.createElement('i');
        pin.className = 'dw-p1-pin';
        pin.style.left = `${100 * item.frame / TOTAL}%`;
        track.querySelector('.dw-p1-track-lane').append(pin);
      }
    }
  }

  listen(note, 'focus', pause);
  listen(note, 'keydown', e => {
    if(e.key==='Enter'&&!e.isComposing&&!e.repeat){
      e.preventDefault();
      $('add-note').click();
    }
  });
  listen($('add-note'), 'click', () => {
    pause();
    const text = note.value.trim().slice(0, 96);
    if (!text) {
      notice.textContent = '先写下这一帧的意见。';
      note.focus();
      return;
    }
    if (notes.length >= 16) {
      notice.textContent = '本页最多保留 16 条。请先移除一条意见。';
      return;
    }
    notes.push({ text, ver, frame: frame(), board: stage === 'board' });
    note.value = '';
    notice.textContent = `已标记 ${timecode(frame())}。`;
    renderNotes();
  });
  listen(list, 'click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.dataset.dwLocate ?? b.dataset.dwRemove);
    const item = notes[i];
    if (!item) return;
    if (b.hasAttribute('data-dw-locate')) {
      seek(item.frame, item.board ? 'board' : 'cut', item.ver);
      notice.textContent = `已定位 ${timecode(item.frame)}。`;
      slider.focus({ preventScroll: true });
      lab.querySelector('.dw-p1-stage').scrollIntoView?.({ block: 'center' });
    } else {
      notes.splice(i, 1);
      notice.textContent = `已移除 ${timecode(item.frame)} 的意见。`;
      renderNotes();
      (all('locate')[Math.min(i, notes.length - 1)] || note).focus();
    }
  });
  render();
  renderNotes();
  return () => {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    cleanups.forEach(fn => fn());
  };
}

function mountP6(root, award) {
  const cleanups = [];
  const lab = root.querySelector('[data-demo="p6"]');
  if (lab) {
    const buildBtns = [...lab.querySelectorAll('[data-dw-build]')];
    const vpBtns = [...lab.querySelectorAll('[data-dw-vp]')];
    const mock = lab.querySelector('[data-dw-mock]');
    const urlEl = lab.querySelector('[data-dw-url]');
    const vpTag = lab.querySelector('[data-dw-vptag]');
    const openBtn = lab.querySelector('[data-dw-open-detail]');
    const resetBtn = lab.querySelector('[data-dw-reset-run]');
    const drawer = lab.querySelector('[data-dw-drawer]');
    const stInter = lab.querySelector('[data-dw-st-inter]');
    const stLayout = lab.querySelector('[data-dw-st-layout]');
    const ckInter = lab.querySelector('[data-dw-ck-inter]');
    const ckLayout = lab.querySelector('[data-dw-ck-layout]');
    const logsEl = lab.querySelector('[data-dw-logs]');
    const out = lab.querySelector('[data-dw-out]');

    let build = 'a';
    let vp = 'desk';
    let clicked = false;
    let logs = [];

    function initBuild() {
      clicked = false;
      logs =
        build === 'a'
          ? [
              { t: '00:00.2', lv: 'ok', msg: 'detail-module 初始化完成' },
              { t: '00:00.6', lv: 'info', msg: '筛选“影像创作”命中 1 条记录' }
            ]
          : [
              { t: '00:00.2', lv: 'err', msg: 'TypeError: detail-module 初始化失败（早在点击之前）' },
              { t: '00:00.6', lv: 'info', msg: '筛选“影像创作”命中 1 条记录' }
            ];
    }

    function render() {
      buildBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dwBuild === build)));
      vpBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dwVp === vp)));
      if (mock) {
        mock.classList.toggle('is-mobile', vp === 'mobile');
        mock.classList.toggle('is-bug-overflow', build === 'b' && vp === 'mobile');
      }
      if (urlEl) urlEl.textContent = `demo://build-${build}/works?cat=影像`;
      if (vpTag) vpTag.textContent = vp === 'desk' ? '1280px 宽屏' : '375px 窄屏';
      if (drawer) drawer.hidden = !(build === 'a' && clicked);

      if (stInter && ckInter) {
        if (!clicked) {
          stInter.textContent = '未运行 · 不计分';
          ckInter.dataset.dwState = 'idle';
        } else if (build === 'a') {
          stInter.textContent = '通过 · 详情正常打开';
          ckInter.dataset.dwState = 'ok';
        } else {
          stInter.textContent = '失败 · 点击无响应';
          ckInter.dataset.dwState = 'err';
        }
      }
      if (stLayout && ckLayout) {
        if (build === 'b' && vp === 'mobile') {
          stLayout.textContent = '发现问题 · 窄屏横向溢出 +14px';
          ckLayout.dataset.dwState = 'warn';
        } else {
          stLayout.textContent = vp === 'desk' ? '桌面布局正常' : '窄屏布局正常';
          ckLayout.dataset.dwState = 'ok';
        }
      }
      if (logsEl) {
        logsEl.innerHTML = logs
          .map((l) => `<li class="is-${l.lv}"><span>${l.t}</span>${l.msg}</li>`)
          .join('');
      }
      if (out) {
        if (!clicked) {
          out.textContent =
            build === 'a'
              ? '首屏看起来与 B 版几乎一致。点击“查看详情”运行交互检查。'
              : vp === 'mobile'
                ? '已切到手机窄屏：除了详情模块早在 0.2s 就初始化失败，卡片标签也出现轻微溢出，两件事分别记录。'
                : '版本 B 首屏也能正常打开，但浏览器记录早在 0.2s 就记下了详情模块初始化失败。点击“查看详情”试试。';
        } else if (build === 'a') {
          out.textContent = '版本 A 顺利打开详情面板。现在切换到“版本 B（含坏按钮）”走同一条路。';
        } else {
          out.textContent = '版本 B 点击详情没有任何反应。对照上方按时间排序的日志，能直接追回 00:00.2 的初始化报错。';
        }
      }
    }

    buildBtns.forEach((btn) => {
      const onClick = () => {
        build = btn.dataset.dwBuild;
        initBuild();
        render();
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    vpBtns.forEach((btn) => {
      const onClick = () => {
        vp = btn.dataset.dwVp;
        render();
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    if (openBtn) {
      const onOpen = () => {
        clicked = true;
        logs.push(
          build === 'a'
            ? { t: '00:02.1', lv: 'ok', msg: 'CLICK 查看详情 → 详情面板渲染成功' }
            : { t: '00:02.1', lv: 'err', msg: 'CLICK 查看详情 → 无事件响应（沿用 00:00.2 失败状态）' }
        );
        render();
      };
      openBtn.addEventListener('click', onOpen);
      cleanups.push(() => openBtn.removeEventListener('click', onOpen));
    }

    if (resetBtn) {
      const onReset = () => {
        initBuild();
        render();
      };
      resetBtn.addEventListener('click', onReset);
      cleanups.push(() => resetBtn.removeEventListener('click', onReset));
    }

    initBuild();
    render();
  }

  // The labels, arm position and verdict all come from the same delivery.
  const t2 = root.querySelector('[data-demo-extra="p6-turn2"]');
  if (t2) {
    const $ = name => t2.querySelector(`[data-dw-${name}]`);
    const all = name => [...t2.querySelectorAll(`[data-dw-${name}]`)];
    const rounds = all('round'), answers = all('turn2'), crates = all('crate');
    const out = $('turn2-out');
    const initial = { order: '甲乙丙', captions: '甲乙丙', supplied: true, copies: 1 };
    const revised = { ...initial, order: '甲丁丙', captions: '甲丁丙' };
    const samples = {
      stale: { ...revised, captions: initial.captions },
      pass: { ...revised },
      extra: { ...revised, order: '丙丁甲', captions: '丙丁甲', copies: 2 },
      asset: { ...revised, supplied: false }
    };
    const colors = { 甲: '#70b9aa', 乙: '#cdab79', 丙: '#85add2', 丁: '#efac5e' };

    function sort(round, answer) {
      const first = round === '1';
      const delivery = samples[answer];
      const item = delivery || (first ? initial : revised);
      const ok = item.order === revised.order && item.captions === item.order &&
        item.supplied && item.copies === 1;
      const state = !delivery ? 'idle' : ok ? 'ok' : 'err';
      const checks = [
        ['顺序', item.order === revised.order, '甲、丙位置对调'],
        ['图注', item.captions === item.order, '丁仍标作乙'],
        ['配图', item.supplied, '用了额外配图'],
        ['提交', item.copies === 1, '留了两份副本']
      ];
      rounds.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dwRound === round)));
      answers.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dwTurn2 === answer)));
      $('instruction').textContent = first
        ? '第一轮，按甲、乙、丙装箱。每件只用给定示意图，箱签和图注要一致。'
        : '第二轮，只把乙换成丁，甲、丙别动。图注跟着换，仍用给定示意图，只交一份。';
      const errors = [];
      crates.forEach((crate, i) => {
        const id = item.order[i];
        const wrong = delivery && (id !== revised.order[i] || id !== item.captions[i] || (!item.supplied && i === 1));
        if (wrong) errors.push(i);
        crate.dataset.dwState = wrong ? 'err' : delivery ? 'ok' : 'idle';
        crate.querySelector('[data-dw-box-face]').setAttribute('fill', wrong ? '#ee7355' : colors[id]);
        crate.querySelector('[data-dw-box-id]').textContent = id;
        crate.querySelector('[data-dw-box-caption]').textContent = '注' + item.captions[i];
        crate.style.transform = `translateY(${!first && !delivery && i === 1 ? -14 : 0}px)`;
      });
      const arm = $('gripper');
      const slot = first ? 0 : delivery && ok ? 2 : errors[0] ?? 1;
      arm.style.transform = `translate(${96 + 144 * slot}px, ${!first && !delivery ? -5 : 3}px)`;
      $('signal').setAttribute('fill', { idle: '#ffdf9c', ok: '#98ffd6', err: '#b3321b' }[state]);
      $('sorter').dataset.dwState = state;
      $('sorter').setAttribute('aria-label', `机械臂停在第 ${slot + 1} 箱，作品依次为${item.order}，图注依次为${item.captions}。`);
      const rows = $('checks');
      rows.replaceChildren();
      if (delivery) {
        for (const [label, passed, problem] of checks) {
          const line = t2.ownerDocument.createElement('span');
          line.dataset.dwState = passed ? 'ok' : 'err';
          line.textContent = passed ? '✓ ' + label : '× ' + problem;
          rows.append(line);
        }
      }
      out.className = 'dw-out' + (!delivery ? '' : ok ? ' is-ok' : ' is-warn');
      out.textContent = !delivery
        ? first ? '现在把中间的乙换成丁。选一份答卷，看看哪一箱有问题。' : '丁已就位，等你挑一份答卷核对。'
        : ok ? '通过。只换了中间一箱，图注和配图都对，也只交了一份。'
          : `未通过。${checks.filter(([, passed]) => !passed).map(([, , message]) => message).join('，')}。再选一份，保留第一轮没改过的条件。`;
      if (delivery && ok) award('ai');
    }

    for (const b of [...rounds, ...answers]) {
      const run = () => sort(b.dataset.dwRound || '2', b.dataset.dwTurn2);
      b.addEventListener('click', run);
      cleanups.push(() => b.removeEventListener('click', run));
    }
    sort('1');
  }

  return () => cleanups.forEach((fn) => fn());
}

function mountP7(root) {
  const lab = root.querySelector('[data-demo="p7"]');
  if (!lab) return () => {};
  const cleanups = [];

  const buildSt = lab.querySelector('[data-dw-build-st]');
  const handoffText = lab.querySelector('[data-dw-handoff-text]');
  const linkEl = lab.querySelector('[data-dw-link]');
  const linkLbl = lab.querySelector('[data-dw-link-lbl]');
  const verifyCard = lab.querySelector('[data-dw-card="verify"]');
  const verifySt = lab.querySelector('[data-dw-verify-st]');
  const verifyText = lab.querySelector('[data-dw-verify-text]');
  const unlockBtn = lab.querySelector('[data-dw-unlock-verify]');
  const checklist = lab.querySelector('[data-dw-checklist]');
  const itemBtns = [...lab.querySelectorAll('[data-dw-item]')];
  const submitBtns = [...lab.querySelectorAll('[data-dw-submit]')];
  const cycleBtn = lab.querySelector('[data-dw-cycle]');
  const resetBtn = lab.querySelector('[data-dw-reset]');
  const out = lab.querySelector('[data-dw-out]');

  let stage = 'working'; // working | vague | full
  let checklistOpen = false;
  const checked = [false, false, false];
  const LABELS = ['落稳前点“直接看作品”', '关掉列表检查焦点归位', '开启减少动态效果复查'];

  function render(customMsg, tone = '') {
    const unlocked = stage !== 'working';
    if (buildSt) {
      buildSt.textContent = stage === 'working' ? '制作中' : stage === 'vague' ? '已交回（缺细节）' : '已交回（含交接单）';
    }
    if (handoffText) {
      handoffText.textContent =
        stage === 'working'
          ? '尚未交回结果。后续验收卡片正等待本步交付说明。'
          : stage === 'vague'
            ? '交回说明：“木牌已做好。”（未写窗口尺寸、触发时机与减少动态效果检查）'
            : '交回说明：宽屏桥边升起，紧凑布局上方落下；请于落稳前点击“直接看作品”，关列表并开启减少动态效果复查。';
    }
    if (linkEl) linkEl.classList.toggle('is-ready', unlocked);
    if (linkLbl) linkLbl.textContent = unlocked ? '已解锁依赖' : '等待交回';
    if (verifyCard) {
      verifyCard.classList.toggle('is-locked', !unlocked);
      verifyCard.classList.toggle('is-ready', unlocked);
    }
    const doneCount = checked.filter(Boolean).length;
    if (verifySt) {
      verifySt.textContent = !unlocked ? '等待前置' : doneCount === 3 ? '验收完成' : checklistOpen ? `核对中 (${doneCount}/3)` : '已解锁';
    }
    if (verifyText) {
      verifyText.textContent = !unlocked
        ? '依赖 STEP 04 交回后方可解锁。'
        : stage === 'vague'
          ? '虽已解锁，但前一步只写了“已做好”，验收人无法确认该检查哪一秒的交互。'
          : '已收到完整交接上下文，可以按检查项逐条验收并记录窗口尺寸。';
    }
    if (unlockBtn) {
      unlockBtn.disabled = !unlocked;
      unlockBtn.textContent = checklistOpen ? '收起验收清单' : '打开验收清单';
    }
    if (checklist) checklist.hidden = !(unlocked && checklistOpen);
    itemBtns.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(checked[i]));
      b.textContent = `${checked[i] ? '✓' : '○'} ${LABELS[i]}`;
    });
    if (out) {
      out.className = 'dw-out' + (tone ? ' ' + tone : '');
      out.textContent =
        customMsg ||
        (stage === 'working'
          ? '当前 STEP 05 处于锁定状态。试着对比“仅交回已做好”和“交回完整交接单”两种交接。'
          : stage === 'vague'
            ? '任务已解锁，但空泛的“已做好”放在验收要求旁显得格外扎眼——接手的人仍得猜要测什么。'
            : doneCount === 3
              ? '三项验收全部完成。交接单把上一轮的决定和下一轮的检查连成了一条线。'
              : '已交回完整交接单，STEP 05 已解锁。点击“打开验收清单”逐项核对。');
    }
  }

  submitBtns.forEach((btn) => {
    const onClick = () => {
      stage = btn.dataset.dwSubmit;
      if (stage === 'full') checklistOpen = true;
      render();
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  if (unlockBtn) {
    const onUnlock = () => {
      if (stage === 'working') return;
      checklistOpen = !checklistOpen;
      render();
    };
    unlockBtn.addEventListener('click', onUnlock);
    cleanups.push(() => unlockBtn.removeEventListener('click', onUnlock));
  }

  itemBtns.forEach((btn) => {
    const onItem = () => {
      const idx = Number(btn.dataset.dwItem);
      checked[idx] = !checked[idx];
      render();
    };
    btn.addEventListener('click', onItem);
    cleanups.push(() => btn.removeEventListener('click', onItem));
  });

  if (cycleBtn) {
    const onCycle = () => {
      render(
        '导入已拦截：检测到循环依赖（STEP 04 等待 STEP 05，同时 STEP 05 等待 STEP 04）。当前任务板未被覆盖，昨日进度完好保留。',
        'is-warn'
      );
    };
    cycleBtn.addEventListener('click', onCycle);
    cleanups.push(() => cycleBtn.removeEventListener('click', onCycle));
  }

  if (resetBtn) {
    const onReset = () => {
      stage = 'working';
      checklistOpen = false;
      checked.fill(false);
      render();
    };
    resetBtn.addEventListener('click', onReset);
    cleanups.push(() => resetBtn.removeEventListener('click', onReset));
  }

  render();
  return () => cleanups.forEach((fn) => fn());
}

function mountP5(root) {
  const cleanups = [];
  const lab = root.querySelector('[data-demo="p5"]');
  if (lab) {
    const pAL = lab.querySelector('[data-dw-sig="a-l"]');
    const pAR = lab.querySelector('[data-dw-sig="a-r"]');
    const pBL = lab.querySelector('[data-dw-sig="b-l"]');
    const pBR = lab.querySelector('[data-dw-sig="b-r"]');
    const peakA = lab.querySelector('[data-dw-peak-a]');
    const peakB = lab.querySelector('[data-dw-peak-b]');
    const presets = [...lab.querySelectorAll('[data-dw-shift]')];
    const slider = lab.querySelector('[data-dw-range]');
    const shiftVal = lab.querySelector('[data-dw-shift-val]');
    const causalEl = lab.querySelector('[data-dw-causal]');
    const out = lab.querySelector('[data-dw-out]');

    // x maps [24..544] -> t in [0..40] (13 px per second). Gap is [340..422].
    const PX_PER_SEC = 13;
    const X_MIN = 24;
    const GAP_L = 340;
    const GAP_R = 422;
    const X_MAX = 544;

    function evalY(x, shiftPx, yOff) {
      const t = x + shiftPx;
      return (
        158 -
        106 * Math.exp(-(((t - 182) / 42) ** 2)) -
        36 * Math.exp(-(((t - 456) / 48) ** 2)) +
        5 * Math.sin(t / 22) +
        yOff
      );
    }

    function buildSegment(x0, x1, shiftPx, yOff) {
      let d = '';
      for (let x = x0; x <= x1; x += 4) {
        const y = evalY(x, shiftPx, yOff);
        d += (x === x0 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      }
      const yEnd = evalY(x1, shiftPx, yOff);
      d += 'L' + x1 + ' ' + yEnd.toFixed(1);
      return d;
    }

    let shift = 0;

    function render() {
      // Base signal B naturally lags A by 2.0s (26px to the right, so its unshifted peak is at x = 208).
      // Shifting orange left by `shift` seconds moves its peak left by `shift * 13` px -> aligned at shift = 2.0s!
      const bShiftPx = (shift - 2.0) * PX_PER_SEC;
      // Only the orange sensor has a gap. Its unobserved interval moves with it.
      const dx = shift * PX_PER_SEC;
      lab.querySelector('[data-dw-gap]').setAttribute('transform', 'translate(' + (-dx) + ' 0)');
      if (pAL) pAL.setAttribute('d', buildSegment(X_MIN, GAP_L - dx, 0, 0));
      if (pAR) pAR.setAttribute('d', buildSegment(GAP_L - dx, X_MAX, 0, 0));
      if (pBL) pBL.setAttribute('d', buildSegment(X_MIN, GAP_L - dx, bShiftPx, 7));
      if (pBR) pBR.setAttribute('d', buildSegment(GAP_R - dx, X_MAX - dx, bShiftPx, 7));

      const pxA = 182;
      const pyA = evalY(pxA, 0, 0);
      const pxB = clamp(208 - shift * PX_PER_SEC, X_MIN + 8, GAP_L - 8);
      const pyB = evalY(pxB, bShiftPx, 7);
      if (peakA) {
        peakA.setAttribute('cx', pxA.toFixed(1));
        peakA.setAttribute('cy', pyA.toFixed(1));
      }
      if (peakB) {
        peakB.setAttribute('cx', pxB.toFixed(1));
        peakB.setAttribute('cy', pyB.toFixed(1));
      }

      if (slider) {
        slider.value = String(shift);
        slider.setAttribute('aria-valuetext', `左移 ${shift.toFixed(2)} 秒`);
      }
      if (shiftVal) shiftVal.textContent = `${shift.toFixed(2)} 秒`;
      presets.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dwShift) === shift)));

      if (causalEl) {
        causalEl.textContent =
          shift === 0
            ? '仅用 t ≤ 20s 已测读数'
            : `已借用 t = ${(20 + shift).toFixed(2)}s 未来读数`;
        causalEl.classList.toggle('is-warn-txt', shift > 0);
      }
      if (out) {
        if (shift === 0) {
          out.textContent = '原始时间轴：两峰相距约 2 秒。把橙线往左拖 2 秒试试，看看右边的灰色缺测区和第 20 秒时钟线。';
        } else if (Math.abs(shift - 2) < 0.01) {
          out.textContent = '左移 2 秒后，两条曲线的峰值出现在同一时刻。灰色缺测区也跟着左移了。现在第 20 秒的预测用到了第 22 秒才传来的读数。';
        } else {
          out.textContent = `橙线左移了 ${shift.toFixed(2)} 秒。无论怎么拖动，采集中断那一段仍不能连线补齐；若多种时延都说得通，就应留空标为“无法识别”。`;
        }
      }
    }

    presets.forEach((btn) => {
      const onClick = () => {
        shift = Number(btn.dataset.dwShift);
        render();
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    if (slider) {
      const onInput = () => {
        shift = Number(slider.value);
        render();
      };
      slider.addEventListener('input', onInput);
      cleanups.push(() => slider.removeEventListener('input', onInput));
    }

    render();
  }

  // Table header semantics: 3 / 13 / 未知
  const tbl = root.querySelector('[data-demo-extra="p5-table"]');
  if (tbl) {
    const colBtns = [...tbl.querySelectorAll('[data-dw-col]')];
    const headEl = tbl.querySelector('[data-dw-col-head]');
    const valEl = tbl.querySelector('[data-dw-col-val]');
    const out = tbl.querySelector('[data-dw-col-out]');
    const MODES = {
      delta: {
        head: '本段新增',
        val: '<strong>3</strong>',
        msg: '表头写“本段新增”时，填 3 是准确的：它只表示恢复采集后这一段新测得的量。'
      },
      obs: {
        head: '所有观测时段累计',
        val: '<strong>13</strong>',
        msg: '表头写“所有观测时段累计”时，填 13（10 + 3）。旧算法在第二段归零，把前面测到的 10 弄丢了。'
      },
      total: {
        head: '从开始到现在实际总量',
        val: '<strong class="dw-unknown">留空（未知）</strong>',
        msg: '表头写“从开始到现在实际总量”时，这一格必须留空：中断期间消耗了多少并没有观测，不能当成 0。'
      }
    };

    function setCol(key) {
      const m = MODES[key] || MODES.delta;
      colBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dwCol === key)));
      if (headEl) headEl.textContent = m.head;
      if (valEl) valEl.innerHTML = m.val;
      if (out) out.textContent = m.msg;
    }

    colBtns.forEach((btn) => {
      const onClick = () => setCol(btn.dataset.dwCol);
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    setCol('delta');
  }

  return () => cleanups.forEach((fn) => fn());
}

function mountP4(root) {
  const lab = root.querySelector('[data-demo="p4"]');
  if (!lab) return () => {};
  const cleanups = [];

  const maintEl = lab.querySelector('[data-dw-maint]');
  const taskEl = lab.querySelector('[data-dw-task]');
  const slotBtns = [...lab.querySelectorAll('[data-dw-slot]')];
  const maintBtn = lab.querySelector('[data-dw-maint-btn]');
  const undoBtn = lab.querySelector('[data-dw-undo]');
  const committedEl = lab.querySelector('[data-dw-committed]');
  const out = lab.querySelector('[data-dw-out]');

  // 8 slots of 15 min: 0=14:00, 1=14:15, 2=14:30, 3=14:45, 4=15:00, 5=15:15, 6=15:30, 7=15:45
  // Operator busy: slots [0, 1] (14:00–14:30)
  // Maintenance: 1 slot, default slot 3 (14:45–15:00), or delayed to slot 4 (15:00–15:15)
  // Task needs 4 consecutive slots (60 min)
  const SLOT_NAMES = { 0: '14:00', 2: '14:30', 4: '15:00' };
  const MAINT_NAMES = { 3: '14:45', 4: '15:00' };

  let maintSlot = 3;
  let committedSlot = null; // null or 4
  let previewSlot = 0; // currently displayed attempt
  const history = []; // stores only accepted state snapshots!

  function checkConflicts(startSlot, mSlot) {
    const reasons = [];
    const span = [startSlot, startSlot + 1, startSlot + 2, startSlot + 3];
    if (span.some((s) => s === 0 || s === 1)) {
      reasons.push('14:00–14:30 操作员被其他实验占用');
    }
    if (span.includes(mSlot)) {
      reasons.push(`${MAINT_NAMES[mSlot]}–${mSlot === 3 ? '15:00' : '15:15'} 仪器计划维护`);
    }
    return reasons;
  }

  function render(customMsg, tone = '') {
    const conflicts = checkConflicts(previewSlot, maintSlot);
    const ok = conflicts.length === 0;

    if (maintEl) {
      maintEl.style.left = `${maintSlot * 12.5}%`;
      maintEl.textContent = maintSlot === 3 ? '维护' : '维护(延)';
    }
    if (taskEl) {
      taskEl.style.left = `${previewSlot * 12.5}%`;
      taskEl.classList.toggle('is-ok', ok);
      taskEl.classList.toggle('is-conflict', !ok);
      taskEl.textContent = ok
        ? `${SLOT_NAMES[previewSlot]} · 连续 60m ✓`
        : `${SLOT_NAMES[previewSlot]} · 冲突 (${conflicts.length})`;
    }
    slotBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dwSlot) === previewSlot)));
    if (maintBtn) {
      maintBtn.textContent = maintSlot === 3 ? '维护推迟一格（→ 15:00）' : '维护改回原位（→ 14:45）';
    }
    if (undoBtn) {
      undoBtn.disabled = history.length === 0;
      undoBtn.textContent = `撤销上一步 (${history.length})`;
    }
    if (committedEl) {
      committedEl.textContent = `已生效：${
        committedSlot == null ? '实验未排入' : `实验 ${SLOT_NAMES[committedSlot]}（人工调整）`
      } · 维护 ${MAINT_NAMES[maintSlot]}`;
    }
    if (out) {
      out.className = 'dw-out' + (tone ? ' ' + tone : ok ? ' is-ok' : ' is-warn');
      if (customMsg) {
        out.textContent = customMsg;
      } else if (ok) {
        out.textContent = `排程通过：${SLOT_NAMES[previewSlot]} 起连续四格均空着，已写入日程并记入撤销历史。`;
      } else {
        out.textContent = `这段时间排不进去。${conflicts.join('，同时还遇到')}。`;
      }
    }
  }

  slotBtns.forEach((btn) => {
    const onClick = () => {
      const target = Number(btn.dataset.dwSlot);
      const conflicts = checkConflicts(target, maintSlot);
      previewSlot = target;
      if (conflicts.length === 0) {
        if (committedSlot === target) {
          render('这个时段已经排好了，日程和撤销记录保持不变。', 'is-ok');
          return;
        }
        history.push({ maintSlot, committedSlot, previewSlot: committedSlot ?? 0, desc: '排入实验' });
        committedSlot = target;
        render(
          `已排入 ${SLOT_NAMES[target]}–16:00。仪器与操作员都有完整一小时，你可以撤销这次调整。`,
          'is-ok'
        );
      } else {
        // Rejected! Explicitly DO NOT push to undo history.
        render(
          `无法排入 ${SLOT_NAMES[target]}：撞上 ${conflicts.join('，同时撞上 ')}。本次被拒未写入撤销历史。`,
          'is-warn'
        );
      }
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  if (maintBtn) {
    const onMaint = () => {
      if (committedSlot !== null && maintSlot === 3) {
        render('15:00 已有实验。若要推迟维护，请先撤销这次排程。原日程已保留。', 'is-warn');
        return;
      }
      history.push({ maintSlot, committedSlot, previewSlot, desc: '调整维护' });
      maintSlot = maintSlot === 3 ? 4 : 3;
      render(
        maintSlot === 4
          ? '已将维护推迟到 15:00。现在点「试排 15:00」，再按「撤销上一步」，看看哪一条安排发生了变化。'
          : '维护已改回 14:45。从 15:00 开始，又有了连续一小时的空档。',
        ''
      );
    };
    maintBtn.addEventListener('click', onMaint);
    cleanups.push(() => maintBtn.removeEventListener('click', onMaint));
  }

  if (undoBtn) {
    const onUndo = () => {
      const prev = history.pop();
      if (!prev) return;
      maintSlot = prev.maintSlot;
      committedSlot = prev.committedSlot;
      previewSlot = prev.previewSlot;
      render(`已撤销“${prev.desc}”，直接回到上一张有效排班表（维护 ${MAINT_NAMES[maintSlot]}）。`, 'is-ok');
    };
    undoBtn.addEventListener('click', onUndo);
    cleanups.push(() => undoBtn.removeEventListener('click', onUndo));
  }

  render();
  return () => cleanups.forEach((fn) => fn());
}

function mountP3(root) {
  const lab = root.querySelector('[data-demo="p3"]');
  if (!lab) return () => {};
  const cleanups = [];

  const netBtns = [...lab.querySelectorAll('[data-dw-net]')];
  const pillAudio = lab.querySelector('[data-dw-pill-audio]');
  const pillLrc = lab.querySelector('[data-dw-pill-lrc]');
  const manualBtn = lab.querySelector('[data-dw-manual-play]');
  const lyricsEl = lab.querySelector('[data-dw-lyrics]');
  const lineEls = [...lab.querySelectorAll('[data-dw-line]')];
  const emptyMsg = lab.querySelector('[data-dw-lrc-msg]');
  const jumpBtns = [...lab.querySelectorAll('[data-dw-t]')];
  const scrollCntEl = lab.querySelector('[data-dw-scroll-cnt]');
  const slider = lab.querySelector('[data-dw-time]');
  const timeVal = lab.querySelector('[data-dw-time-val]');
  const out = lab.querySelector('[data-dw-out]');

  let net = 'ok'; // ok | nolrc | nourl | manual
  let manualStarted = false;
  let t = 9.7;
  let activeLine = 0;
  let scrollTriggers = 0;

  function render(isTimeChange = false) {
    const lookahead = +(t + 0.2).toFixed(2);
    const nextLine = lookahead >= 13.2 ? 2 : lookahead >= 10.0 ? 1 : 0;
    const playingOk = net === 'ok' || net === 'nolrc' || (net === 'manual' && manualStarted);
    const hasLyrics = net !== 'nolrc';

    if (isTimeChange && playingOk && hasLyrics && nextLine !== activeLine) {
      scrollTriggers += 1;
    }
    activeLine = nextLine;

    netBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dwNet === net)));
    jumpBtns.forEach((b) => {
      b.disabled = !playingOk;
      b.setAttribute('aria-pressed', String(playingOk && Math.abs(Number(b.dataset.dwT) - t) < 0.01));
    });

    if (pillAudio) {
      const audioText =
        net === 'nourl'
          ? '音频地址：获取失败'
          : net === 'manual' && !manualStarted
            ? '音频地址：就绪（等待手动播放）'
            : '音频地址：播放中';
      pillAudio.textContent = audioText;
      pillAudio.dataset.dwTone = net === 'nourl' ? 'err' : net === 'manual' && !manualStarted ? 'warn' : 'ok';
    }
    if (pillLrc) {
      pillLrc.textContent = net === 'nolrc' ? 'LRC 歌词：请求报错 → 空歌词' : 'LRC 歌词：已排序去空行';
      pillLrc.dataset.dwTone = net === 'nolrc' ? 'warn' : 'ok';
    }
    if (manualBtn) {
      manualBtn.hidden = !(net === 'manual' && !manualStarted);
    }

    if (lyricsEl && emptyMsg) {
      if (net === 'nolrc') {
        lyricsEl.hidden = true;
        emptyMsg.hidden = false;
        emptyMsg.textContent = '歌词请求失败，已按空歌词处理。音频地址仍可用，播放不受影响。';
      } else if (net === 'nourl') {
        lyricsEl.hidden = false;
        emptyMsg.hidden = false;
        emptyMsg.textContent = '未拿到可播放音频地址：明确提示播放失败，不假装进度在走。';
      } else {
        lyricsEl.hidden = false;
        emptyMsg.hidden = true;
      }
    }

    lineEls.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === activeLine && playingOk && hasLyrics);
    });
    if (lyricsEl) {
      lyricsEl.dataset.dwLineIdx = playingOk ? String(activeLine) : '';
    }
    if (scrollCntEl) scrollCntEl.textContent = `平滑居中触发：${scrollTriggers} 次`;
    if (slider) {
      slider.value = t.toFixed(1);
      slider.disabled = net === 'nourl' || (net === 'manual' && !manualStarted);
      slider.setAttribute('aria-valuetext', `${t.toFixed(1)} 秒`);
    }
    if (timeVal) timeVal.textContent = `${t.toFixed(1)} 秒`;

    if (out) {
      if (net === 'nolrc') {
        out.className = 'dw-out is-warn';
        out.textContent = '双请求里只有歌词报错：程序把上一首残影清掉并按空歌词处理，拿到音频地址仍可正常试播。';
      } else if (net === 'nourl') {
        out.className = 'dw-out is-warn';
        out.textContent = '拿到了完整歌词却没有可播放地址：直接告诉听众播放失败，避免歌词静止却找不到原因。';
      } else if (net === 'manual' && !manualStarted) {
        out.className = 'dw-out is-warn';
        out.textContent = '音频地址已经到位，但设备拦截了自动播放。点击上方“手动点播”即可继续，并恢复歌词同步。';
      } else {
        out.className = 'dw-out' + (activeLine === 1 ? ' is-ok' : '');
        out.textContent =
          activeLine === 0
            ? `当前进度 ${t.toFixed(1)} 秒，往前多看 0.2 秒查到 ${lookahead.toFixed(1)} 秒：还未到 10.0 秒，保持第 1 句，不重复触发滚动。`
            : `当前进度 ${t.toFixed(1)} 秒，查到 ${lookahead.toFixed(1)} 秒刚好覆盖 10.0 秒：第 2 句提前亮起并触发平滑居中。`;
      }
    }
  }

  netBtns.forEach((btn) => {
    const onClick = () => {
      net = btn.dataset.dwNet;
      manualStarted = false;
      render(false);
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  if (manualBtn) {
    const onManual = () => {
      manualStarted = true;
      render(false);
    };
    manualBtn.addEventListener('click', onManual);
    cleanups.push(() => manualBtn.removeEventListener('click', onManual));
  }

  jumpBtns.forEach((btn) => {
    const onJump = () => {
      t = Number(btn.dataset.dwT);
      render(true);
    };
    btn.addEventListener('click', onJump);
    cleanups.push(() => btn.removeEventListener('click', onJump));
  });

  if (slider) {
    const onInput = () => {
      t = Number(slider.value);
      render(true);
    };
    slider.addEventListener('input', onInput);
    cleanups.push(() => slider.removeEventListener('input', onInput));
  }

  render(false);
  return () => cleanups.forEach((fn) => fn());
}

const MOUNTERS = {
  p0: mountP0,
  p1: mountP1,
  p6: mountP6,
  p7: mountP7,
  p5: mountP5,
  p4: mountP4,
  p3: mountP3
};

export function mountExperiments(root, projectId, onAward) {
  const fn = MOUNTERS[projectId];
  if (!fn || !root) return () => {};
  const awarded = new Set();
  const safeAward = (kind) => {
    if (awarded.has(kind)) return;
    awarded.add(kind);
    if (typeof onAward === 'function') onAward(kind);
  };
  return fn(root, safeAward) || (() => {});
}
