# Ego 日记 (Ego Journal)

**在线使用 Live:** 
- 主页 Lyra 的终端: https://isabellelyu6-code.github.io/
- Lyra 日记: https://isabellelyu6-code.github.io/journal/

主页和日记共用同一个账号（同一个网址下，登录一次两边都能用）。配置 Supabase 后就是云端账号，任何浏览器都能登录。

## 主页 Hub (`index.html`)
- A terminal-style command line: `todo 内容 明天`, `ddl`, `today`, `sites`, `help`
- Links to all my sites, a to-do list, and a coursework and exam tracker
- Encrypted per account with the same scheme as the journal. Back up or restore with JSON from 账号 › 导出/导入

The public version contains no personal timetable, coursework, or travel data.

An open-source, single-file journal app inspired by Apple Journal. MIT licensed.

## 功能 Features
- **分区 Notebooks**: create as many as you want, each with its own colour; move entries between them
- **检索 Search**: full-text search over titles, body, places, `#tags`, and notebook names, with highlighted matches; filters for favourites, photos, mood, and a calendar day
- **识别 Recognition**: photograph a handwritten or printed page and turn it into text. It uses Claude when running as a Claude artifact; otherwise it uses [Tesseract.js](https://github.com/naptha/tesseract.js) in the browser (`chi_sim+eng`)
- **AI reports** (Claude artifact only): daily, weekly, and monthly reports covering what you were busy with, mood changes, important people and moments, and gentle suggestions. Reports are cached, encrypted
- **AI auto-organise** (Claude artifact only): after an import, it creates notebooks such as 学习, 梦境, or 朋友, files each entry, and fills in mood, place, and tags
- **智能标签 Smart tags** (Claude artifact only): suggests a title, tags, and a mood
- **Remember me**: you only log in once per device. A non-extractable copy of the account key is kept in that browser's IndexedDB; logging out removes it
- **Auto-lock**: optionally ask for the password again after 1–60 minutes away (per device, shared by the hub and the journal)
- Deep-navy theme with a jade-green accent
- Mood (7-point scale like Apple's State of Mind), places, tags, favourites, photos, voice dictation
- Calendar with mood dots, streaks, "on this day", and a yearly review (entries, words, months, moods, tags)
- Writing prompts
- **Import from Apple Journal**: the export ZIP (Settings › Apps › Journal › Export), or the `.html` files in `Entries/`. It brings in the title, text, reflection prompt, photos, places, and State of Mind words, which become tags. HEIC photos only decode in Safari
- **Import**: `.txt` / `.md` files, which are split into entries automatically at date lines such as `2025-11-24`, `2025年11月24日 星期一`, `11月24日`, `2025/11/24 20:30`; a JSON backup; or photos (one entry each, with optional OCR). You can also paste a large block of text
- **Export**: a full JSON backup (including photos) or Markdown

## 账号与加密 Accounts & encryption
- This copy is private: only the owner's username (`OWNER` at the top of the script) can log in, and new sign-ups are closed (`REGISTRATION_CLOSED`). Also switch off sign-ups in Supabase (Authentication › Sign In / Providers › *Allow new users to sign up*), because the page check alone can be bypassed.
- Each account has a random 256-bit data key. Every notebook, entry, and photo is encrypted with AES-GCM before it is saved.
- The data key is wrapped with a key derived from your password (PBKDF2-SHA256, 310,000 iterations). The password itself is never stored.
- Changing the password only re-wraps the data key. **Forgetting the password means the data cannot be recovered.**
- JSON exports are *not* encrypted, so keep them safe.

## 云端同步（任何浏览器都能登录）Cloud sync with Supabase
Set the same two constants at the top of **both** `index.html` and `journal/index.html`.
Without this, accounts live only in the browser where they were created.
1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste [`supabase.sql`](supabase.sql), and click Run.
3. Go to **Authentication → Sign In / Providers → Email** and turn off **Confirm email**, or keep it on and confirm by email.
4. In **Project Settings → API**, copy the **Project URL** and the **anon public** key into the two constants at the top of the `<script>` in `index.html` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).

Notes:
- The anon key is meant to be public. Row Level Security limits each user to their own rows.
- Everything is encrypted in the browser before upload, so Supabase only stores ciphertext.
- The login password is also the encryption password. Resetting it through Supabase's "forgot password" makes old entries unreadable. Change the password inside the app instead.

## 数据存储 Storage
- **As a Claude artifact**: encrypted records are kept in the artifact's private per-user database (`data/users/<id>/acc-<account>/...`) and sync across your devices.
- **Self-hosted** (open `index.html`, or host it on GitHub Pages or any static host): encrypted records are kept in the browser's IndexedDB on that device (`ego-accounts`, `ego-acc-<account>`). Export backups regularly.

## 自己部署 Self-host
Each page is a small HTML shell plus `css/` and `js/` files (plain scripts, no build step, no bundler). The Supabase client is kept in `vendor/supabase.js` (MIT) so it loads from the same site; a CDN copy is the fallback:
```
git clone https://github.com/isabellelyu6-code/isabellelyu6-code.github.io
# push to GitHub → Settings → Pages → deploy from branch
```

## Data model
```json
{ "app": "ego-journal", "version": 1,
  "notebooks": [{ "id", "name", "color", "created", "order" }],
  "entries":   [{ "id", "nb", "date": "YYYY-MM-DDTHH:MM", "title", "body", "mood": 1-7|null,
                  "tags": [], "place", "photos": [photoId], "thumbs": {photoId: dataURL}, "fav", "created", "updated" }],
  "photos":    [{ "id", "data": "data:image/jpeg;base64,..." }] }
```

## 我们的小宇宙 (`us/`)
情侣共用的加密回忆相册：https://isabellelyu6-code.github.io/us/
- 一个共用账号（`us@isabellelyu6-code.github.io`，两个人输同一个密码），内容在设备上加密后才上传
- 动态玻璃拟态界面：极光背景、跳动的爱心和「在一起第 N 天」、底部悬浮导航
- 时间线（照片拼图预览、滚动入场）、相册（按月份瀑布流、点开可滑动）、回忆放映（Ken Burns 自动播放）、随机回忆、那年今日
- 信：可设「某天才能打开」，打开时打字机效果
- 生日页（两个生日已预设，岁数自动算）：点 3 下礼物盒 → 吹蜡烛 → 戳破 19 个气球（里面是你们的照片或小纸条）→ 结局：照片拼成的爱心、数字滚动、最后的惊喜文字、给 TA 的信
- 设置里可改名字、纪念日、生日、小纸条、每个生日的「最后的惊喜」；每个生日旁有「预览」，也可打开 `/us/#birthday1`、`#birthday2`
- 沿用 `supabase.sql` 里的 `records` 表，无需新建


> `us/` 的界面基于 Framework7（iOS 深色主题，已内置于 `vendor/f7`），设计规范和组件对应表见 `us/DESIGN.md`。
