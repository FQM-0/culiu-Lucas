(function () {
  const svg = document.querySelector(".map-svg");
  if (!svg) return;

  const NS = "http://www.w3.org/2000/svg";
  const W = 1000;
  const H = 620;
  const VIEW = { lon0: 20, lon1: 145, lat0: 15, lat1: 62 };

  function mercY(lat) {
    return Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 180 / 2));
  }

  const MERC_TOP = mercY(VIEW.lat1);
  const MERC_BOTTOM = mercY(VIEW.lat0);
  const XRANGE = ((VIEW.lon1 - VIEW.lon0) * Math.PI) / 180;
  const SCALE = Math.min((W - 50) / XRANGE, (H - 40) / (MERC_TOP - MERC_BOTTOM));
  const XOFF = (W - XRANGE * SCALE) / 2;
  const YOFF = (H - (MERC_TOP - MERC_BOTTOM) * SCALE) / 2;

  function project(lon, lat) {
    return [
      XOFF + ((lon - VIEW.lon0) * Math.PI * SCALE) / 180,
      YOFF + (MERC_TOP - mercY(lat)) * SCALE
    ];
  }

  const REGIONS = {
    mongolia: {
      year: 1206,
      title: "蒙古高原",
      latin: "MONGOLIAN PLATEAU",
      years: "1206 · 帝国核心",
      image: "assets/img/hero.jpg",
      text:
        "斡难河、克鲁伦河与杭爱山之间的草原，是蒙古诸部的故乡。1206 年忽里台之后，这里成为帝国的政治核心；哈拉和林在 1235 年后逐渐建成为都城。",
      stats: [["统一", "1206"], ["都城", "哈拉和林"]],
      points: [[85,50],[89,52],[95,53],[102,52.5],[109,52],[114,50.5],[118,48],[119,45],[117,42],[112,40.2],[106,38.8],[99,39.5],[92,41.5],[87,44.5],[84,47]],
      labelAt: [96, 48.3]
    },
    chagatai: {
      year: 1227,
      title: "察合台汗国",
      latin: "CHAGATAI KHANATE",
      years: "1227 · 中亚与塔里木",
      image: "assets/img/samarkand.jpg",
      text:
        "成吉思汗去世后，中亚与塔里木盆地被分封给次子察合台。撒马尔罕、布哈拉等绿洲城市延续商业与学术传统，草原军事贵族与当地行政体系在这里长期共存。",
      stats: [["分封", "1227"], ["核心", "撒马尔罕"]],
      points: [[54,45],[58,46.5],[63,46.8],[69,46],[74,44.5],[79,43],[85,43],[90,42.5],[92,40],[91,36],[86,35],[80,36],[75,34],[69,34.5],[63,35.5],[58,37.5],[54,41]],
      labelAt: [71, 42]
    },
    golden: {
      year: 1243,
      title: "金帐汗国",
      latin: "GOLDEN HORDE",
      years: "1243 · 钦察草原",
      image: "assets/img/sarai.jpg",
      text:
        "拔都与速不台西征后，钦察草原、伏尔加河流域与罗斯诸公国纳入金帐汗国。萨莱成为政治与贸易中心，连接草原、俄罗斯与黑海商路。",
      stats: [["西征", "1236—1242"], ["都城", "萨莱"]],
      points: [[28,49],[30,52],[34,55],[40,57],[47,58],[53,58],[58,56],[61,53],[62,50],[60,47],[57,46],[54,45],[50,45],[47,46],[44,46],[41,45],[38,46],[35,45.5],[32,45.5],[29,46.5]],
      labelAt: [45, 52.5]
    },
    tibet: {
      year: 1247,
      title: "吐蕃 · 宣政院",
      latin: "TIBET",
      years: "1247 · 高原归附",
      image: "assets/img/mountains.jpg",
      text:
        "1247 年，萨迦班智达与蒙古王子阔端在凉州会面，吐蕃纳入蒙古的政治秩序。元朝设立宣政院管理高原，藏传佛教与蒙古宫廷建立了长期关系。",
      stats: [["归附", "1247"], ["治理", "宣政院"]],
      points: [[78,36],[84,37],[90,36],[96,34],[99,31],[98,28],[94,27],[89,28],[84,30],[80,32]],
      labelAt: [88, 32]
    },
    ilkhanate: {
      year: 1256,
      title: "伊利汗国",
      latin: "ILKHANATE",
      years: "1256 · 波斯与两河",
      image: "assets/img/baghdad.jpg",
      text:
        "旭烈兀西征后建立伊利汗国，统治波斯、两河流域与高加索。1258 年巴格达陷落，阿拔斯哈里发制度终结；波斯的行政传统与蒙古军事贵族在此嵌合。",
      stats: [["建国", "1256"], ["首都", "大不里士"]],
      points: [[43,39],[47,40],[52,40],[57,38],[61,37],[63,35],[66,33],[68,30],[66,27],[62,25],[58,25],[54,26],[50,29],[47,30],[44,32],[43,35]],
      labelAt: [55, 34.5]
    },
    yuan: {
      year: 1271,
      title: "元朝",
      latin: "YUAN DYNASTY",
      years: "1271 · 中国本部",
      image: "assets/img/yuancity.jpg",
      text:
        "忽必烈于 1271 年建国号“大元”，1279 年崖山之战后南宋覆灭。元朝保留草原与中原两套治理传统，行省、海运与纸币把中国本部与草原、海路连在一起。",
      stats: [["建国号", "1271"], ["都城", "大都"]],
      points: [[103,33],[106,34],[110,35],[113,36],[116,37],[119,38],[121,40],[122,42],[124,42],[125,41],[124,38],[122,35],[121.5,32],[121,29],[120,26],[118,23.5],[115,22.5],[112,21.7],[110,21.5],[108.2,21.7],[106.5,22.8],[105,24.5],[104,27.5],[103,30]],
      labelAt: [111, 30.5]
    }
  };

  const CITIES = {
    karakorum: {
      year: 1206,
      title: "哈拉和林",
      latin: "KARAKORUM",
      years: "1220s—1260s · 都城",
      image: "assets/img/karakorum.jpg",
      text:
        "位于鄂尔浑河谷，是蒙古帝国的早期都城。城内有宫殿、作坊与多宗教场所，也是驿站网络与东西方使节往来的节点。",
      stats: [["建都", "1235"], ["今址", "蒙古国"]],
      at: [102.83, 47.2]
    },
    dadu: {
      year: 1271,
      title: "大都（今北京）",
      latin: "DADU",
      years: "1271 · 元朝都城",
      image: "assets/img/yuancity.jpg",
      text:
        "忽必烈在金中都东北新建大都，作为元朝都城。宫殿、集市与运河码头连接草原、江南与海路，是当时欧亚大陆最重要的城市之一。",
      stats: [["定都", "1271"], ["前身", "中都"]],
      at: [116.4, 39.9]
    },
    samarkand: {
      year: 1220,
      title: "撒马尔罕",
      latin: "SAMARKAND",
      years: "1220 · 陷落",
      image: "assets/img/samarkand.jpg",
      text:
        "中亚最重要的商业城市之一。1220 年蒙古军攻陷撒马尔罕，城市的工匠、商人与学者被迁往东方，丝路贸易的格局随之改变。",
      stats: [["陷落", "1220"], ["今址", "乌兹别克斯坦"]],
      at: [66.96, 39.65]
    },
    sarai: {
      year: 1242,
      title: "萨莱",
      latin: "SARAI",
      years: "1240s · 金帐汗国都城",
      image: "assets/img/sarai.jpg",
      text:
        "伏尔加河下游的都城，金帐汗国的政治与贸易中心。它连接草原、俄罗斯公国与黑海商路，是北方丝路的重要枢纽。",
      stats: [["都城", "1240s"], ["位置", "伏尔加河"]],
      at: [47.2, 46.6]
    },
    baghdad: {
      year: 1258,
      title: "巴格达",
      latin: "BAGHDAD",
      years: "1258 · 陷落",
      image: "assets/img/baghdad.jpg",
      text:
        "阿拔斯王朝的首都。1258 年旭烈兀攻陷巴格达，哈里发制度终结。城市的图书馆、工匠与学术传统随后在伊利汗国中被重新组织。",
      stats: [["陷落", "1258"], ["王朝", "阿拔斯"]],
      at: [44.36, 33.31]
    },
    linan: {
      year: 1276,
      title: "临安（今杭州）",
      latin: "LIN'AN",
      years: "1276 · 投降",
      image: "assets/img/yuancity.jpg",
      text:
        "南宋都城。1276 年临安投降，南宋政权南逃；1279 年崖山之战后彻底覆灭。江南的财政与海运体系被元朝继承。",
      stats: [["投降", "1276"], ["崖山", "1279"]],
      at: [120.16, 30.27]
    },
    lhasa: {
      year: 1247,
      title: "逻些（今拉萨）",
      latin: "LHASA",
      years: "1247 · 吐蕃归附",
      image: "assets/img/mountains.jpg",
      text:
        "青藏高原的政治与宗教中心。1247 年凉州会面后，吐蕃纳入蒙古秩序；元朝通过宣政院与当地宗教领袖共同治理高原。",
      stats: [["归附", "1247"], ["治理", "宣政院"]],
      at: [91.1, 29.65]
    }
  };

  const CAMPAIGNS = [
    { year: 1211, label: "1211 攻金", points: [[102.8,47.2],[110,43],[116.4,39.9]], labelAt: [111,44.8] },
    { year: 1219, label: "1219 西征", points: [[102.8,47.2],[90,44],[75,41],[66.96,39.65]], labelAt: [82,44.6] },
    { year: 1236, label: "1236 长子西征", points: [[102.8,47.2],[80,50],[60,52],[47.2,46.6]], labelAt: [78,52.4] },
    { year: 1247, label: "1247 吐蕃", points: [[102.8,47.2],[98,38],[91.1,29.65]], labelAt: [97,36.5] },
    { year: 1258, label: "1258 巴格达", points: [[66.96,39.65],[55,36],[44.36,33.31]], labelAt: [57,35.4] }
  ];

  const SEA_LABELS = [
    { name: "里海", at: [50.5, 41.8] },
    { name: "黑海", at: [34, 43.3] },
    { name: "地中海", at: [24.5, 34.5] },
    { name: "阿拉伯海", at: [61, 17.5] },
    { name: "东海", at: [126, 27.5] },
    { name: "咸海", at: [59.5, 45.2] }
  ];

  const MILESTONES = [
    { year: 1206, title: "建国", text: "成吉思汗统一草原诸部，建立大蒙古国。" },
    { year: 1211, title: "南下", text: "蒙古军攻金，野狐岭之战后华北门户洞开。" },
    { year: 1219, title: "西征", text: "西征花剌子模，中亚城市与商道易主。" },
    { year: 1227, title: "分封", text: "成吉思汗去世，诸子分封，察合台汗国成形。" },
    { year: 1243, title: "金帐", text: "长子西征结束，钦察草原与罗斯纳入金帐汗国。" },
    { year: 1247, title: "吐蕃", text: "凉州会面后，吐蕃纳入蒙古政治秩序。" },
    { year: 1256, title: "伊利", text: "旭烈兀建立伊利汗国，波斯进入蒙古统治。" },
    { year: 1258, title: "巴格达", text: "巴格达陷落，阿拔斯哈里发制度终结。" },
    { year: 1271, title: "大元", text: "忽必烈建国号“大元”，定都大都。" },
    { year: 1279, title: "一统", text: "崖山之战后南宋覆灭，元朝完成统一。" }
  ];

  const slider = document.getElementById("year-range");
  const yearEl = document.getElementById("year");
  const playBtn = document.getElementById("play");
  const playLabel = playBtn ? playBtn.querySelector("span") : null;
  const panelImg = document.getElementById("panel-img");
  const panelMedia = document.getElementById("panel-media");
  const panelYears = document.getElementById("panel-years");
  const panelTitle = document.getElementById("panel-title");
  const panelText = document.getElementById("panel-text");
  const panelStats = document.getElementById("panel-stats");
  const milestoneEl = document.getElementById("milestone");

  const viewport = document.getElementById("map-viewport");
  const graticule = document.getElementById("graticule");
  const basemap = document.getElementById("basemap");
  const borders = document.getElementById("borders");
  const regionsGroup = document.getElementById("regions");
  const labelsGroup = document.getElementById("region-labels");
  const campaignsGroup = document.getElementById("campaigns");
  const campaignLabelsGroup = document.getElementById("campaign-labels");
  const seaGroup = document.getElementById("sea-labels");
  const citiesGroup = document.getElementById("cities");
  const clip = document.getElementById("landClip");
  const waterMask = document.getElementById("water-mask");
  const loading = document.getElementById("map-loading");

  function node(name, attrs) {
    const el = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (key) {
      el.setAttribute(key, attrs[key]);
    });
    return el;
  }

  function ringPath(points) {
    const pts = points.map(function (point) {
      return project(point[0], point[1]);
    });
    let d = "M " + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (let i = 0; i < pts.length; i += 1) {
      const p0 = pts[(i - 1 + pts.length) % pts.length];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const p3 = pts[(i + 2) % pts.length];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d + " Z";
  }

  function curvePath(points) {
    const projected = points.map(function (p) {
      return project(p[0], p[1]);
    });
    let d = "M " + projected[0][0].toFixed(1) + " " + projected[0][1].toFixed(1);
    for (let i = 1; i < projected.length; i += 1) {
      const x0 = projected[i - 1][0];
      const y0 = projected[i - 1][1];
      const x1 = projected[i][0];
      const y1 = projected[i][1];
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const cx = (x0 + x1) / 2 - (dy / len) * 16;
      const cy = (y0 + y1) / 2 + (dx / len) * 16;
      d += " Q " + cx.toFixed(1) + " " + cy.toFixed(1) + " " + x1.toFixed(1) + " " + y1.toFixed(1);
    }
    return d;
  }

  /* Graticule */
  for (let lon = 20; lon <= 140; lon += 20) {
    const top = project(lon, VIEW.lat1);
    const bottom = project(lon, VIEW.lat0);
    graticule.appendChild(node("line", {
      x1: top[0], y1: top[1], x2: bottom[0], y2: bottom[1], class: "graticule-line"
    }));
  }
  for (let lat = 20; lat <= 60; lat += 10) {
    const left = project(VIEW.lon0, lat);
    const right = project(VIEW.lon1, lat);
    graticule.appendChild(node("line", {
      x1: left[0], y1: left[1], x2: right[0], y2: right[1], class: "graticule-line"
    }));
  }

  /* Sea labels */
  SEA_LABELS.forEach(function (sea) {
    const p = project(sea.at[0], sea.at[1]);
    const text = node("text", {
      x: p[0].toFixed(1), y: p[1].toFixed(1), class: "sea-label", "text-anchor": "middle"
    });
    text.textContent = sea.name;
    seaGroup.appendChild(text);
  });

  /* Historical regions */
  const regionEls = [];
  Object.keys(REGIONS).forEach(function (key) {
    const data = REGIONS[key];
    const path = node("path", {
      class: "region",
      "data-key": key,
      "data-year": data.year,
      tabindex: "0",
      role: "button",
      "aria-label": data.title
    });
    path.setAttribute("d", ringPath(data.points));
    regionsGroup.appendChild(path);
    regionEls.push(path);

    const labelPos = project(data.labelAt[0], data.labelAt[1]);
    const label = node("text", {
      x: labelPos[0].toFixed(1), y: labelPos[1].toFixed(1),
      class: "region-label", "data-key": key, "text-anchor": "middle"
    });
    label.textContent = data.title;
    labelsGroup.appendChild(label);
  });

  /* Campaign routes */
  const campaignEls = [];
  CAMPAIGNS.forEach(function (campaign) {
    const path = node("path", {
      class: "campaign", "data-year": campaign.year, d: curvePath(campaign.points)
    });
    campaignsGroup.appendChild(path);
    campaignEls.push(path);

    const lp = project(campaign.labelAt[0], campaign.labelAt[1]);
    const label = node("text", {
      x: lp[0].toFixed(1), y: lp[1].toFixed(1),
      class: "campaign-label", "data-year": campaign.year
    });
    label.textContent = campaign.label;
    campaignLabelsGroup.appendChild(label);
    campaignEls.push(label);
  });

  /* Cities */
  const cityEls = [];
  Object.keys(CITIES).forEach(function (key) {
    const data = CITIES[key];
    const p = project(data.at[0], data.at[1]);
    const group = node("g", {
      class: "city", "data-key": key, "data-year": data.year,
      tabindex: "0", role: "button", "aria-label": data.title
    });
    group.appendChild(node("circle", { class: "pulse", cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: "6" }));
    group.appendChild(node("circle", { class: "dot", cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: "4.2" }));
    const text = node("text", { x: (p[0] + 9).toFixed(1), y: (p[1] + 4).toFixed(1) });
    text.textContent = data.title;
    group.appendChild(text);
    citiesGroup.appendChild(group);
    cityEls.push(group);
  });

  /* Basemap (Natural Earth 1:50m via local geojson) */
  function countryPath(feature) {
    let d = "";
    feature.geometry.coordinates.forEach(function (polygon) {
      polygon.forEach(function (ring, index) {
        if (index > 0) return;
        d += ring.map(function (point, i) {
          const p = project(point[0], point[1]);
          return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1);
        }).join(" ") + " Z";
      });
    });
    return d;
  }

  fetch("assets/data/countries.geojson")
    .then(function (response) {
      return response.ok ? response.json() : Promise.reject();
    })
    .then(function (geojson) {
      const baseFragment = document.createDocumentFragment();
      const clipFragment = document.createDocumentFragment();
      const borderFragment = document.createDocumentFragment();
      geojson.features.forEach(function (feature) {
        const d = countryPath(feature);
        if (!d) return;
        baseFragment.appendChild(node("path", { class: "country", d: d }));
        clipFragment.appendChild(node("path", { d: d }));
        borderFragment.appendChild(node("path", { class: "border-line", d: d }));
      });
      basemap.appendChild(baseFragment);
      clip.appendChild(clipFragment);
      borders.appendChild(borderFragment);
    })
    .catch(function () {
      regionsGroup.removeAttribute("clip-path");
    })
    .finally(function () {
      if (loading) loading.remove();
    });

  /* Mask inland lakes that Natural Earth country polygons treat as land */
  [
    { at: [59.5, 45.0], rx: 1.8, ry: 1.1 },
    { at: [74.0, 46.3], rx: 1.4, ry: 0.7 },
    { at: [108.0, 53.4], rx: 0.9, ry: 0.6 }
  ].forEach(function (lake) {
    const center = project(lake.at[0], lake.at[1]);
    const edgeX = project(lake.at[0] + lake.rx, lake.at[1]);
    const edgeY = project(lake.at[0], lake.at[1] + lake.ry);
    waterMask.appendChild(node("ellipse", {
      class: "water-shape",
      cx: center[0].toFixed(1),
      cy: center[1].toFixed(1),
      rx: Math.abs(edgeX[0] - center[0]).toFixed(1),
      ry: Math.abs(center[1] - edgeY[1]).toFixed(1)
    }));
  });

  /* Zoom & pan */
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragDistance = 0;
  let lastX = 0;
  let lastY = 0;
  let pressedTarget = null;

  function clampPan() {
    const minX = W * (1 - zoom);
    const minY = H * (1 - zoom);
    panX = Math.min(0, Math.max(minX, panX));
    panY = Math.min(0, Math.max(minY, panY));
  }

  function applyView() {
    viewport.setAttribute(
      "transform",
      "translate(" + panX.toFixed(2) + " " + panY.toFixed(2) + ") scale(" + zoom.toFixed(3) + ")"
    );
  }

  function setZoom(next) {
    const target = Math.max(1, Math.min(6, next));
    const cx = W / 2;
    const cy = H / 2;
    const k = target / zoom;
    panX = cx - (cx - panX) * k;
    panY = cy - (cy - panY) * k;
    zoom = target;
    if (zoom === 1) {
      panX = 0;
      panY = 0;
    }
    clampPan();
    applyView();
  }

  const zoomButtons = document.querySelectorAll(".map-zoom [data-zoom]");
  zoomButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const action = button.dataset.zoom;
      if (action === "in") setZoom(zoom * 1.4);
      else if (action === "out") setZoom(zoom / 1.4);
      else setZoom(1);
    });
  });

  svg.addEventListener("wheel", function (event) {
    event.preventDefault();
    setZoom(zoom * (event.deltaY < 0 ? 1.14 : 1 / 1.14));
  }, { passive: false });

  svg.addEventListener("pointerdown", function (event) {
    if (event.button !== 0) return;
    dragging = true;
    dragDistance = 0;
    lastX = event.clientX;
    lastY = event.clientY;
    pressedTarget = event.target.closest(".city, .region");
    svg.classList.add("is-panning");
    try { svg.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
  });

  svg.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    const rect = svg.getBoundingClientRect();
    const dx = ((event.clientX - lastX) * W) / rect.width;
    const dy = ((event.clientY - lastY) * H) / rect.height;
    dragDistance += Math.abs(event.clientX - lastX) + Math.abs(event.clientY - lastY);
    lastX = event.clientX;
    lastY = event.clientY;
    if (zoom > 1) {
      panX += dx;
      panY += dy;
      clampPan();
      applyView();
    }
  });

  function endDrag() {
    dragging = false;
    svg.classList.remove("is-panning");
  }
  svg.addEventListener("pointerup", function (event) {
    endDrag();
    if (dragDistance <= 6 && pressedTarget) {
      const key = pressedTarget.dataset.key;
      if (key) select(key, true);
    }
    pressedTarget = null;
  });
  svg.addEventListener("pointercancel", endDrag);
  svg.addEventListener("pointerleave", function () {
    if (!dragging) return;
    endDrag();
  });

  let selectedKey = "mongolia";
  let timer = null;

  function setYear(year) {
    const value = Math.max(1206, Math.min(1279, Number(year)));
    yearEl.textContent = value;

    regionEls.forEach(function (region) {
      const data = REGIONS[region.dataset.key];
      region.classList.toggle("conquered", Boolean(data) && Number(data.year) <= value);
      region.classList.toggle("selected", region.dataset.key === selectedKey);
    });
    Array.from(labelsGroup.children).forEach(function (label) {
      const data = REGIONS[label.dataset.key];
      label.classList.toggle("on", Boolean(data) && Number(data.year) <= value);
    });
    cityEls.forEach(function (city) {
      city.classList.toggle("future", Number(city.dataset.year) > value);
      city.classList.toggle("selected", city.dataset.key === selectedKey);
    });
    campaignEls.forEach(function (element) {
      element.classList.toggle("visible", Number(element.dataset.year) <= value);
    });

    const current = MILESTONES.filter(function (item) {
      return item.year <= value;
    }).pop() || MILESTONES[0];
    milestoneEl.innerHTML =
      "<strong>" + current.year + " · " + current.title + "</strong><br>" + current.text;
  }

  function renderPanel(data) {
    if (!data) return;
    panelMedia.dataset.latin = data.latin;
    panelYears.textContent = data.years;
    panelTitle.textContent = data.title;
    panelText.textContent = data.text;
    panelStats.innerHTML = data.stats
      .map(function (pair) {
        return '<div><div class="k">' + pair[0] + '</div><div class="v">' + pair[1] + "</div></div>";
      })
      .join("");

    if (panelImg.getAttribute("src") !== data.image) {
      panelMedia.classList.add("swap");
      const swap = function () {
        panelMedia.classList.remove("swap");
      };
      panelImg.onload = swap;
      panelImg.onerror = swap;
      panelImg.src = data.image;
      panelImg.alt = data.title;
    }
  }

  function select(key, fromUser) {
    const data = REGIONS[key] || CITIES[key];
    if (!data) return;
    selectedKey = key;
    regionEls.forEach(function (region) {
      region.classList.toggle("selected", region.dataset.key === key);
    });
    cityEls.forEach(function (city) {
      city.classList.toggle("selected", city.dataset.key === key);
    });
    renderPanel(data);
    try {
      history.replaceState(null, "", "#" + key);
    } catch (error) {
      /* file:// may refuse history updates */
    }
    if (fromUser && window.matchMedia("(max-width: 1080px)").matches) {
      const panel = document.querySelector(".map-panel");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function stopPlay() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (playBtn) {
      playBtn.setAttribute("aria-pressed", "false");
      if (playLabel) playLabel.textContent = "播放征服进程";
    }
  }

  function startPlay() {
    if (timer) {
      stopPlay();
      return;
    }
    if (Number(slider.value) >= 1279) {
      slider.value = 1206;
      setYear(1206);
    }
    playBtn.setAttribute("aria-pressed", "true");
    if (playLabel) playLabel.textContent = "暂停播放";
    timer = setInterval(function () {
      const next = Number(slider.value) + 1;
      slider.value = Math.min(next, 1279);
      setYear(slider.value);
      if (next >= 1279) stopPlay();
    }, 110);
  }

  slider.addEventListener("input", function () {
    stopPlay();
    setYear(slider.value);
  });

  if (playBtn) {
    playBtn.addEventListener("click", startPlay);
  }

  regionEls.forEach(function (region) {
    region.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(region.dataset.key, true);
      }
    });
  });

  cityEls.forEach(function (city) {
    city.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(city.dataset.key, true);
      }
    });
  });

  let hashKey = "";
  try {
    hashKey = decodeURIComponent(location.hash.replace("#", ""));
  } catch (e) {
    hashKey = "";
  }
  if (REGIONS[hashKey] || CITIES[hashKey]) selectedKey = hashKey;

  const initialData = REGIONS[selectedKey] || CITIES[selectedKey];
  const initialYear = initialData && initialData.year ? initialData.year : 1206;
  slider.value = initialYear;
  setYear(initialYear);
  select(selectedKey, false);
})();
