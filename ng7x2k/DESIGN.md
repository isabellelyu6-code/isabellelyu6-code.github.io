# 设计与结构说明

静态页面，无构建步骤。UI 基于 Framework7（iOS 主题，MIT，位于仓库根的 `vendor/f7`）。

## 文件
| 文件 | 职责 |
|---|---|
| `index.html` | 外壳：导航栏、4 个 tab、锁屏 |
| `css/app.css` | 主题变量与基础组件 |
| `css/ui.css` | 视觉语言（最后加载，覆盖前面的样式） |
| `css/dates.css` / `story.css` / `birthday.css` | 各全屏体验 |
| `js/core.js` | 配置、加密、云端读写、登录 |
| `js/photos.js` | 图片处理与懒加载 |
| `js/ui.js` | 主界面 |
| `js/dates.js` | 约会页与回放 |
| `js/story.js` | 故事页 |
| `js/music.js` | 背景音乐 |
| `js/birthday.js` | 生日体验 |

## 视觉语言：杂志式深色
- 大号 Didot 数字、衬线正文、细线分隔，不用卡片和投影。
- 照片满幅、直角（2–3px）。不使用药丸形按钮。
- 背景是一层缓慢流动的极光渐变；弹窗为不透明深色，iPad 上铺满。

## 数据
所有记录在浏览器里加密后再同步，仓库里不含任何个人内容。
