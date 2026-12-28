/* 草原帝国 · 知识厅 —— 快问快答 + 部族关系网 */
(function () {
  "use strict";

  var byId = function (id) { return document.getElementById(id); };

  /* ==========================================================
     01 · 快问快答
     ========================================================== */
  var QA = [
    {
      cat: "常见误解",
      q: "匈奴和蒙古帝国是一回事吗？",
      a: "不是。匈奴是公元前 3 世纪至公元 1 世纪蒙古高原上的部族联盟，蒙古帝国建立于 1206 年，两者相隔约一千年。语言、制度与统治家族都不同，史学界一般不以匈奴为蒙古的直系前身。",
      href: "p02.html",
      more: "看草原三千年"
    },
    {
      cat: "常见误解",
      q: "“草原帝国”指的是哪一个帝国？",
      a: "格鲁塞用“草原帝国”统称欧亚草原上先后出现的政权：斯基泰、匈奴、突厥、回鹘、蒙古等。本展标题中的“草原帝国”特指 1206—1368 年的蒙古帝国。",
      href: "p01.html",
      more: "这本书的视野"
    },
    {
      cat: "政权",
      q: "蒙古帝国和元朝是什么关系？",
      a: "元朝是蒙古帝国的一部分。1271 年忽必烈定国号“大元”，直接统治中国本部与蒙古高原；钦察、察合台、伊利等汗国名义上尊大汗为共主。",
      href: "p07.html",
      more: "从草原到中原"
    },
    {
      cat: "政权",
      q: "四大汗国是哪些？",
      a: "通常指钦察（金帐）、察合台、窝阔台与伊利四个汗国；元朝是帝国本部与宗主，有时也被一并算入继承国。它们由成吉思汗后裔统治，14 世纪后陆续独立或衰亡。",
      href: "p11.html",
      more: "看四大汗国"
    },
    {
      cat: "政权",
      q: "四大汗国为什么会分裂？",
      a: "汗位继承争议（1259 年蒙哥去世后，忽必烈与阿里不哥争位）加上地理距离与本地化治理，使各汗国逐渐自行其是。1260 年代后，帝国只保持名义上的统一。",
      href: "p11.html",
      more: "一体之名，分治之实"
    },
    {
      cat: "时间",
      q: "1206 年发生了什么？",
      a: "铁木真在斡难河源召开忽里台，被推举为“成吉思汗”，建立大蒙古国，并用千户制重组草原诸部。",
      href: "p03.html",
      more: "斡难河畔的盟誓"
    },
    {
      cat: "时间",
      q: "蒙古帝国什么时候结束？",
      a: "作为统一政权，它在 1260 年代后实际分裂。元朝 1368 年退出大都，伊利汗国 1335 年后解体，金帐汗国延续到 1502 年。",
      href: "p12.html",
      more: "最后的回响"
    },
    {
      cat: "制度",
      q: "千户制是什么？",
      a: "把人口按十、百、千户编制，分封给功臣与宗室。千户既是军事单位，也是征税与征役单位；它打散旧部落，把效忠对象转向大汗。",
      href: "p03.html",
      more: "统一与编制"
    },
    {
      cat: "制度",
      q: "《札撒》是什么？",
      a: "成吉思汗颁布的法令与习惯法汇编，涉及军事、狩猎、继承与治安。原文未完整留存，今人依据史书转述了解其内容。",
      href: "p03.html",
      more: "建国与法令"
    },
    {
      cat: "制度",
      q: "蒙古文字是怎么来的？",
      a: "1204 年灭乃蛮后，成吉思汗命乃蛮掌印官塔塔统阿用回鹘字母拼写蒙古语，形成回鹘式蒙古文；元朝又行八思巴字。",
      href: "p09.html",
      more: "文书与治理"
    },
    {
      cat: "制度",
      q: "站赤（驿站）怎么运作？",
      a: "沿主要道路设站，备马匹、饲料与住所，持牌符的使臣可换马疾行。驿站连接大都、哈拉和林与各汗国，也服务商旅。",
      href: "p09.html",
      more: "道路与文书"
    },
    {
      cat: "军事",
      q: "蒙古军队为什么能打那么远？",
      a: "通常举出的因素包括：骑兵机动与复合弓、十进制组织与训练、吸收被征服地区的攻城技术和工匠、利用对手的分裂。原因是多重的，学界仍有讨论。",
      href: "p04.html",
      more: "越过戈壁"
    },
    {
      cat: "军事",
      q: "围猎只是打猎吗？",
      a: "不只是。大规模围猎兼有演武、补给与外交功能；札撒规定狩猎季节与猎物分配，并禁止猎杀幼兽与孕兽。",
      href: "experience.html#hunt",
      more: "去围一场猎"
    },
    {
      cat: "生活",
      q: "蒙古人信仰什么宗教？",
      a: "早期以长生天与萨满传统为主；帝国境内佛教、伊斯兰教、基督教（聂斯托利派）与道教并存，大汗通常对各教采取保护与豁免。",
      href: "p10.html",
      more: "商队与信仰"
    },
    {
      cat: "生活",
      q: "毡帐为什么门朝南？",
      a: "与采光、避北风有关，也便于确定方位与营地布局。毡帐可数小时拆装，适合四季迁徙。",
      href: "p08.html",
      more: "可以移动的家"
    },
    {
      cat: "地理",
      q: "蒙古帝国最大时有多大？",
      a: "常被估计为约 2400 万平方公里，是历史上最大的连续陆上帝国之一。不同研究对边界的估算差别较大。",
      href: "map.html",
      more: "在互动地图上看"
    },
    {
      cat: "地理",
      q: "草原与农耕之间怎么交换？",
      a: "以马、羊、皮毛换取粮食、布匹、铁器与茶，商队沿绿洲与草原通道往来。帝国统一后商路安全改善，同时征收商税。",
      href: "p10.html",
      more: "贸易如何维持帝国"
    },
    {
      cat: "政权",
      q: "突厥、回鹘与蒙古是什么关系？",
      a: "突厥与回鹘是蒙古之前的草原政权，使用突厥语族语言；蒙古诸部与它们有通婚、结盟与战争，蒙古文字则借用了回鹘字母。三者不是同一民族。",
      href: "p02.html",
      more: "三次浪潮"
    }
  ];

  (function qa() {
    var grid = byId("qa-grid");
    if (!grid) return;

    var input = byId("qa-input");
    var count = byId("qa-count");
    var empty = byId("qa-empty");
    var chips = byId("qa-chips").querySelectorAll(".qa-chip");
    var state = { cat: "全部", term: "" };

    grid.innerHTML = QA.map(function (item) {
      return '<article class="qa-card" data-cat="' + item.cat + '">' +
        '<span class="qa-cat">' + item.cat + "</span>" +
        "<h3>" + item.q + "</h3>" +
        "<p>" + item.a + "</p>" +
        '<a class="qa-more" href="' + item.href + '">' + item.more + "</a>" +
        "</article>";
    }).join("");

    var cards = grid.querySelectorAll(".qa-card");

    function apply() {
      var term = state.term;
      var shown = 0;
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var item = QA[i];
        var okCat = state.cat === "全部" || item.cat === state.cat;
        var hay = (item.q + item.a + item.cat + " " + item.href).toLowerCase();
        var okTerm = !term || hay.indexOf(term) !== -1;
        var show = okCat && okTerm;
        card.classList.toggle("is-hide", !show);
        if (show) shown += 1;
      }
      count.textContent = shown + " 条";
      empty.hidden = shown !== 0;
    }

    input.addEventListener("input", function () {
      state.term = input.value.trim().toLowerCase();
      apply();
    });

    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener("click", function (event) {
        for (var j = 0; j < chips.length; j++) chips[j].classList.remove("is-active");
        event.currentTarget.classList.add("is-active");
        state.cat = event.currentTarget.getAttribute("data-cat");
        apply();
      });
    }

    apply();
  })();

  /* ==========================================================
     02 · 部族关系网
     ========================================================== */
  (function network() {
    var svg = byId("net-svg");
    if (!svg) return;

    var NS = "http://www.w3.org/2000/svg";
    var edgesG = byId("net-edges");
    var nodesG = byId("net-nodes");
    var riversG = byId("net-rivers");
    var panelName = byId("net-name");
    var panelType = byId("net-type");
    var panelMeta = byId("net-meta");
    var panelDesc = byId("net-desc");
    var panelRel = byId("net-rel");
    var filters = byId("net-filters").querySelectorAll(".net-filter");

    var REL = {
      feud: "世仇",
      ally: "盟约",
      kin: "姻亲",
      submit: "归附"
    };

    var NODES = {
      qiyan: {
        name: "乞颜 · 孛儿只斤", type: "蒙古部", x: 440, y: 240,
        meta: "牧地 · 斡难河、克鲁伦河上游",
        desc: "蒙古部的核心氏族，成吉思汗所属。12 世纪末与泰赤乌等支系争夺领导权；1206 年统一草原后成为黄金家族。"
      },
      taichi: {
        name: "泰赤乌", type: "蒙古部", x: 600, y: 200,
        meta: "牧地 · 斡难河中下游",
        desc: "与乞颜同源的蒙古部支系。12 世纪末与铁木真争领导权，曾俘获并囚禁他；1201—1202 年间被并入蒙古。"
      },
      jadaran: {
        name: "札答阑", type: "蒙古部", x: 500, y: 330,
        meta: "牧地 · 斡难河一带",
        desc: "札木合的部族，与蒙古部有通婚关系。札木合与铁木真幼年结为安答，后成为其主要对手；1204 年被俘处死。"
      },
      tatar: {
        name: "塔塔儿", type: "蒙古语族部族", x: 720, y: 370,
        meta: "牧地 · 呼伦贝尔与克鲁伦河下游",
        desc: "强大的游牧部族，与蒙古部长期敌对：俺巴孩汗被塔塔儿执送金朝，也速该亦死于塔塔儿人的毒酒。1202 年被成吉思汗吞并。"
      },
      kerait: {
        name: "克烈", type: "蒙古语族部族", x: 320, y: 390,
        meta: "牧地 · 土拉河、鄂尔浑河流域",
        desc: "草原中部的强部。王汗与也速该结为安答，铁木真曾称其为父；克烈上层信仰聂斯托利派基督教。1203 年被铁木真兼并。"
      },
      naiman: {
        name: "乃蛮", type: "蒙古语族部族 · 有争议", x: 150, y: 320,
        meta: "牧地 · 阿尔泰山一带",
        desc: "西部的强部，受回鹘文化影响，使用回鹘文字。语言族属学界尚有讨论。1204 年塔阳汗败亡，乃蛮并入蒙古；掌印官塔塔统阿带来了文字。"
      },
      merkit: {
        name: "蔑儿乞", type: "蒙古语族部族", x: 290, y: 160,
        meta: "牧地 · 色楞格河下游、贝加尔湖以南",
        desc: "与蒙古部多次冲突，曾掠走铁木真的妻子孛儿帖。1204—1205 年被击败，部众一部分西迁。"
      },
      kongirad: {
        name: "弘吉剌", type: "蒙古语族部族", x: 710, y: 270,
        meta: "牧地 · 呼伦湖、额尔古纳河一带",
        desc: "与乞颜部世代通婚，孛儿帖出身于此。归附后成为黄金家族最重要的姻亲部族之一。"
      },
      ongud: {
        name: "汪古", type: "阴山部族", x: 470, y: 480,
        meta: "牧地 · 阴山以北，守金朝边墙",
        desc: "居住于长城沿线，长期为金朝守边；语言与族属尚有讨论。1204 年前后归附蒙古，此后与黄金家族联姻。"
      },
      oyirat: {
        name: "斡亦剌", type: "森林部族", x: 140, y: 120,
        meta: "牧地 · 贝加尔湖以西的森林地带",
        desc: "“林木中百姓”之一。1207 年术赤北征时归附，此后与黄金家族通婚。"
      },
      jin: {
        name: "金 · 女真", type: "女真王朝", x: 740, y: 490, dynasty: true,
        meta: "1115 — 1234 · 华北与东北",
        desc: "女真王朝，利用塔塔儿等部制衡蒙古诸部。1211 年起遭蒙古进攻，1234 年在蔡州灭亡。"
      }
    };

    var EDGES = [
      { from: "qiyan", to: "tatar", rel: "feud", label: "世仇" },
      { from: "qiyan", to: "merkit", rel: "feud", label: "世仇" },
      { from: "qiyan", to: "taichi", rel: "feud", label: "争领导权" },
      { from: "qiyan", to: "jadaran", rel: "ally", label: "安答，后决裂" },
      { from: "qiyan", to: "kerait", rel: "ally", label: "安答 / 义父，后决裂" },
      { from: "qiyan", to: "naiman", rel: "feud", label: "敌对" },
      { from: "qiyan", to: "kongirad", rel: "kin", label: "世代通婚" },
      { from: "qiyan", to: "ongud", rel: "submit", label: "归附" },
      { from: "qiyan", to: "oyirat", rel: "submit", label: "归附" },
      { from: "tatar", to: "jin", rel: "submit", label: "受金利用" },
      { from: "ongud", to: "jin", rel: "submit", label: "守边" },
      { from: "kerait", to: "naiman", rel: "feud", label: "敌对" },
      { from: "jadaran", to: "taichi", rel: "ally", label: "1201 年联盟" },
      { from: "jadaran", to: "tatar", rel: "ally", label: "1201 年联盟" }
    ];

    var state = { selected: "qiyan", rel: "all" };

    function el(tag, attrs) {
      var node = document.createElementNS(NS, tag);
      for (var key in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, key)) node.setAttribute(key, attrs[key]);
      }
      return node;
    }

    // 河流装饰
    var rivers = [
      { d: "M382 150 C430 200 470 250 520 286 C560 314 610 322 656 316", label: "斡难河", x: 556, y: 300 },
      { d: "M286 430 C340 402 400 372 470 382 C520 390 560 404 600 396", label: "土拉河", x: 372, y: 392 },
      { d: "M250 196 C286 238 300 280 276 330 C262 360 250 386 252 414", label: "色楞格河", x: 222, y: 268 }
    ];
    rivers.forEach(function (river) {
      riversG.appendChild(el("path", { d: river.d, class: "net-river" }));
      var label = el("text", { x: river.x, y: river.y, class: "net-river-label" });
      label.textContent = river.label;
      riversG.appendChild(label);
    });

    var edgeEls = [];
    EDGES.forEach(function (edge) {
      var a = NODES[edge.from];
      var b = NODES[edge.to];
      var line = el("line", {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        class: "net-edge " + edge.rel
      });
      edgesG.appendChild(line);
      edgeEls.push({ data: edge, node: line });
    });

    var nodeEls = {};
    Object.keys(NODES).forEach(function (id) {
      var data = NODES[id];
      var group = el("g", { class: "net-node" + (data.dynasty ? " is-dynasty" : ""), tabindex: "0", role: "button" });
      group.setAttribute("aria-label", data.name);

      group.appendChild(el("circle", { cx: data.x, cy: data.y, r: 30, class: "node-halo" }));
      group.appendChild(el("circle", { cx: data.x, cy: data.y, r: data.dynasty ? 8 : 7, class: "node-dot" }));

      var label = el("text", {
        x: data.x, y: data.y + 24, "text-anchor": "middle", class: "node-label"
      });
      label.textContent = data.name;
      group.appendChild(label);

      group.addEventListener("click", function (event) {
        event.stopPropagation();
        select(id);
      });
      group.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select(id);
        }
      });

      nodesG.appendChild(group);
      nodeEls[id] = group;
    });

    function neighbors(id) {
      var list = [];
      EDGES.forEach(function (edge) {
        if (edge.from === id || edge.to === id) {
          list.push({ edge: edge, other: edge.from === id ? edge.to : edge.from });
        }
      });
      return list;
    }

    function paintHighlight() {
      var selected = state.selected;
      var linked = {};
      if (selected) {
        neighbors(selected).forEach(function (item) { linked[item.other] = true; });
      }

      edgeEls.forEach(function (item) {
        var edge = item.data;
        var touches = selected && (edge.from === selected || edge.to === selected);
        var relOk = state.rel === "all" || edge.rel === state.rel;
        item.node.classList.toggle("is-hot", !!touches && relOk);
        item.node.classList.toggle("is-dim", !relOk || (!!selected && !touches));
      });

      Object.keys(nodeEls).forEach(function (id) {
        var group = nodeEls[id];
        group.classList.toggle("is-on", id === selected);
        group.classList.toggle("is-dim", !!selected && id !== selected && !linked[id]);
      });
    }

    function paintPanel(id) {
      var data = NODES[id];
      panelType.textContent = data.type;
      panelName.textContent = data.name;
      panelMeta.textContent = data.meta;
      panelDesc.textContent = data.desc;

      panelRel.innerHTML = neighbors(id).map(function (item) {
        return '<div class="net-rel__row"><b>' + NODES[item.other].name + "</b><span>" +
          item.edge.label + ' <em>' + REL[item.edge.rel] + "</em></span></div>";
      }).join("") || '<p class="net-source">暂未录入与蒙古部的关系。</p>';
    }

    function select(id) {
      state.selected = id;
      paintHighlight();
      paintPanel(id);
    }

    svg.addEventListener("click", function () {
      if (state.selected === null) return;
      state.selected = null;
      paintHighlight();
      panelType.textContent = "提示";
      panelName.textContent = "点击一个部族";
      panelMeta.textContent = "节点 · 11 个";
      panelDesc.textContent = "每个节点写着牧地与大致方位，连线表示 12 世纪末至 1206 年前后的主要关系；点击节点可查看该部的处境。";
      panelRel.innerHTML = "";
    });

    for (var i = 0; i < filters.length; i++) {
      filters[i].addEventListener("click", function (event) {
        for (var j = 0; j < filters.length; j++) filters[j].classList.remove("is-active");
        event.currentTarget.classList.add("is-active");
        state.rel = event.currentTarget.getAttribute("data-rel");
        paintHighlight();
      });
    }

    paintHighlight();
    paintPanel("qiyan");
  })();
})();
