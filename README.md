# 草原帝国 · 数字博物馆 · Steppe Empires

> 仓库地址：https://github.com/FQM-0/culiu-Lucas

## 项目简介

以勒内·格鲁塞《草原帝国》为底本的中文数字展览网站，讲述 **1206—1368 年**蒙古帝国与欧亚草原文明的历史。网站提供多条参观路径——时间之路、文明之路、疆域之路、体验之路——用户既可以按时间顺序浏览 13 个展项，也可以在地图上推演疆域变化、参与知识问答，或动手体验搭毡帐、四季迁徙、围猎等游牧生活小游戏。

项目本体为纯前端静态站点（HTML/CSS/原生 JS + SVG/GeoJSON），外层用一个极简 **Flask** `app.py` 托管，满足 deploy-kit-v1 部署规范。

## 主要功能

- **首页与展厅平面图**：`index.html` 展览入口、`hall.html` 展厅导览
- **时间之路**：`p01.html`—`p13.html` 共 13 个历史展项页面
- **疆域之路（互动地图，`map.html`）**：加载 `countries.geojson` 绘制 108 个国家路径，展示 6 个疆域、7 座城市，支持 1206—1279 时间轴推演、区域点击查看、URL hash 定位
- **知识之路（`knowledge.html`）**：18 组快问快答、分类与搜索、可交互关系网
- **体验之路（`experience.html`）**：毡帐搭建、四季迁徙、围猎等互动小游戏
- **纯静态、零依赖**：无前端框架、无构建步骤、无数据库；所有图片/数据均随仓库本地提供

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | HTML5、CSS3、原生 JavaScript、SVG、Fetch、GeoJSON |
| 后端 | Python 3、Flask 3（仅静态托管 + `/healthz`） |
| 部署 | gunicorn（`gunicorn app:app`）、`requirements.txt`、`check.py` 自检 |

## 项目架构

```
草原帝国博物馆/
├─ app.py                    # Flask：static_url_path=""，GET / → index.html，GET /healthz
├─ requirements.txt          # flask==3.1.3 / gunicorn==23.0.0
├─ .gitignore                # 忽略 data/、__pycache__ 等
├─ check.py                  # deploy-kit-v1 部署自检脚本
├─ data/                     # 运行数据目录占位（当前无持久化数据，自动创建且已 gitignore）
└─ static/
   ├─ index.html             # 首页
   ├─ hall.html              # 展厅平面图
   ├─ map.html               # 互动疆域地图
   ├─ knowledge.html         # 快问快答 / 知识关系网
   ├─ experience.html        # 体验之路小游戏
   ├─ p01.html … p13.html    # 13 个时间线展项
   └─ assets/
      ├─ css/                # style.css、knowledge.css、experience.css
      ├─ js/                 # site.js、map.js、knowledge.js、experience.js
      ├─ data/countries.geojson
      └─ img/                # 展览配图（hero、城市、草原、文物等）
```

### 路由与托管方式

- `static/` 同时是站点根目录：`app = Flask(..., static_folder="static", static_url_path="")`
  - `GET /` → 返回 `static/index.html`
  - `GET /healthz` → 返回 `ok`（200）
  - `GET /<页面>.html`、`GET /assets/...` → Flask 静态路由直接返回文件，页面间相对链接保持不变
- 无后端 API、无数据库、无写入操作

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DATA_DIR` | 运行数据目录（当前无持久化数据） | 项目下 `data/` |

## 本地运行

```powershell
pip install -r requirements.txt
python -m flask --app app run --port 5000
# 打开 http://127.0.0.1:5000/
```

由于是纯静态站点，也可以不经过 Flask，直接用任意静态文件服务器托管 `static/` 目录，例如：

```powershell
cd static
python -m http.server 5000
```

## 部署

```bash
pip install -r requirements.txt
gunicorn app:app
```

提交前可运行 `python check.py` 检查是否符合 deploy-kit-v1 规范。
