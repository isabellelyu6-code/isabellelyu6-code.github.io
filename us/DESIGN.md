# 我们的小宇宙 · 设计规范（给开发的 Agent 看）

**原则：不再手写 UI。** 所有界面用 [Framework7](https://framework7.io)（iOS 主题，MIT，已内置在 `/vendor/f7`）的现成组件拼出来；`css/app.css` 只放主题变量和极少数 `.us-` 前缀的专属组件。

## 文件结构
| 文件 | 职责 |
|---|---|
| `index.html` | 外壳：navbar、`.tabs`（3 个 tab）、底部 tabbar、`login-screen` 锁屏 |
| `css/app.css` | 主题变量 + `.us-*` 专属组件 |
| `css/birthday.css` | 生日全屏体验（独立舞台 `#bday`，不用 F7 布局） |
| `js/core.js` | 配置、加密、Supabase、登录、数据读取。**不写界面** |
| `js/photos.js` | 照片压缩/加密上传、懒加载队列、通用小工具 |
| `js/ui.js` | 全部界面（F7 组件拼装）、弹窗、表单；导出 `UI.init/render/enter` |
| `js/birthday.js` | 生日体验：礼物盒 → 蜡烛 → 气球 → 照片爱心结局 |
| `js/main.js` | 启动 |

## 设计令牌
- 主题：深色 iOS。`--f7-theme-color:#ff5c93`（粉），页面底 `#0e0b1c`，卡片 `#1a1530`，强调渐变 `#ff5c93 → #a24dff`，金色点缀 `#ffd98a`。
- 字体：正文系统无衬线；标题/数字/信纸用 `--us-serif`。
- 圆角：卡片 18px，英雄卡 24px，按钮用 `button-round`。

## 组件对应表（要加功能先从这里找）
| 需求 | 用这个 F7 组件 |
|---|---|
| 页面结构 | `.page` + `.navbar` + `.page-content` |
| 底部导航 | `.toolbar.tabbar.tabbar-icons` + `.tabs`（链接用 `href="#tab-id"`，**不要**用 `data-tab`） |
| 时间线 | `.timeline > .timeline-year > .timeline-month > .timeline-item` |
| 记录卡片 | `.card.card-outline`（header/content/footer） |
| 列表（信） | `.list.media-list.inset` |
| 表单 | `list()` + `row(label,input)`（见 ui.js），放进 `popup()` |
| 新建/编辑 | `popup({title,body,right})` |
| 轻量展示（随机回忆） | `sheet(...)` |
| 确认删除 | `app.dialog.confirm` |
| 提示 | `toast(text)` → `app.toast` |
| 照片大图 | `openLB(ids,start,caps)`：popup + Swiper zoom |
| 进度 | `app.dialog.progress` |
| 图标 | `<i class="f7-icons">图标名</i>`，名字见 framework7-icons 的 svg 目录（先确认存在） |

## 规则
1. 先用 F7 现成组件；没有再写 `.us-` 组件，并在此文档登记。
2. 颜色、圆角只用上面的令牌，不要写死新颜色。
3. 按钮统一 `button` + `button-round`（主操作 `button-fill`，次要 `button-tonal`，危险 `color-red`）。
4. 数据写入走 `Store.put/del`，一律加密，不要新增明文字段。
5. 照片一律走 `uploadPhoto`（缩略图 `th` + 大图 `ph`），显示用 `photoEl` 懒加载。
6. 改动后跑一遍手机宽度（430px）截图检查。

## 《我们的一年》故事页
- 全屏滚动电影：`js/story.js` + `css/story.css`，入口是时间线顶部的 `.us-storycard`。
- 内容不在仓库里：它是一份加密的 `story` 记录，由「设置 → 导入《我们的一年》」从私人 JSON 文件导入。**不要把日记、信件的内容提交到仓库。**
- JSON 结构：`intro`、`chapters[{date,title,theme,lines[],quote{who,text},from,to}]`、`voices[]`、`ending`。文字里可用 `{{ME}}` `{{TA}}`。`from/to` 之间已上传的照片会自动飘成拍立得。
- 主题名：dusk rose snow night spring sakura warm sky london gold aurora。
- 制作阶段编辑模式：`js/story.js` 顶部 `STORY_EDIT=true`。开启时每页底部有「编辑本页 / 新章节 / 开场·话语·结尾」，可改文字、换主题色、上下移、删除章节、插入图片（加密保存）。**做完把它改成 `false` 即可关闭所有编辑入口。**

## 「见面」页与音乐
- `js/dates.js`：每次见面一条加密记录（kind `date`）：日期、标题、地点、文字、照片。支持「批量粘贴」整份日期清单，和全屏「约会回放」（Ken Burns + 逐字文字 + 进度条）。
- `js/music.js`：内置 WebAudio 即兴轻柔钢琴（原创，无版权问题）；也可上传自己的歌（≤14MB，分块加密存 kind `au`）。浏览器需要点击才能出声。

## 手账 (scrapbook) language — css/scrap.css (loaded last)
No pill / fully rounded rectangles anywhere. Use: cream paper (`--paper`) with grain, washi tape (`.tape`, clip-path zigzag), postmarks (`.dt-pm`), polaroids (`.dt-pola`, `.dpola`), ticket stubs with perforation (CSS mask), uneven corners (`--cut`), hard offset shadows on stickers, handwritten titles (`--us-hand`, Kaiti). Popups use `popup-tablet-fullscreen` so iPad has no dark frame; wide screens centre content at ≤720px (见面 grid goes 2/3 columns). Devices resync on focus/visibility and every 60s (main.js) besides Supabase realtime.
