/* ---------- site icons ---------- */
const ICON_KW={"app": "应用 App", "doc": "文档 文件", "book": "书 日记 阅读", "snow": "雪 冬天 圣诞", "mountain": "山 旅行 徒步", "table": "表格 Excel", "calendar": "日历 课表 日程", "flask": "化学 实验 烧瓶", "egg": "蛋 奶蛋", "code": "代码 编程", "cap": "帽子 学校 课程 Moodle", "heart": "爱心 喜欢 收藏", "music": "音乐 歌", "camera": "相机 拍照 摄影", "game": "游戏 手柄", "home": "家 主页", "mail": "邮件 邮箱", "star": "星 收藏", "link": "链接 网址", "globe": "网站 地球 网页", "search": "搜索 查找", "chat": "聊天 消息 微信", "phone": "电话 手机", "laptop": "电脑 笔记本", "cloud": "云 网盘 云端", "folder": "文件夹 资料", "pen": "笔 写作 编辑", "note": "笔记 便签 记事", "list": "清单 待办 列表", "check": "完成 打卡 勾", "clock": "时钟 时间 闹钟", "bell": "提醒 通知 铃", "bookmark": "书签 收藏", "tag": "标签", "pin": "地点 定位 地图钉", "map": "地图 路线", "plane": "飞机 航班 旅行", "train": "火车 地铁 交通", "bus": "公交 巴士", "car": "车 开车", "bike": "自行车 单车", "compass": "指南针 探索", "sun": "太阳 晴 天气", "moon": "月亮 夜 睡觉", "cloudsun": "天气 多云", "rain": "雨 下雨", "leaf": "叶子 植物 自然", "flower": "花 植物", "tree": "树 公园", "wave": "海 波浪 游泳", "fire": "火 热门", "coffee": "咖啡 下午茶", "food": "吃 饭 餐厅 美食", "cake": "蛋糕 生日 甜点", "cart": "购物 买 淘宝", "bag": "包 购物袋", "gift": "礼物 生日", "wallet": "钱包 记账 钱", "card": "银行卡 付款 银行", "chart": "图表 数据 统计", "trend": "趋势 股票 增长", "brief": "工作 公事包 实习", "school": "学校 大学 UCL", "grad": "毕业 学位 课程", "atom": "原子 物理 科学 化学", "dna": "DNA 生物 基因", "molecule": "分子 化学 结构", "microscope": "显微镜 实验 化学 生物", "calc": "计算器 数学 化学", "sigma": "数学 公式", "brain": "大脑 思考 神经 心理", "pill": "药 健康 医疗", "run": "运动 跑步 健身", "dumbbell": "健身 锻炼", "headphone": "耳机 播客 音乐", "mic": "麦克风 唱歌 录音", "guitar": "吉他 乐队 乐器", "piano": "钢琴 键盘", "film": "电影 视频 影视", "tv": "电视 追剧 番剧 动漫", "play": "播放 视频 B站", "image": "图片 相册 照片", "palette": "画 画画 调色 设计", "brush": "画笔 绘画", "sparkle": "闪光 灵感 特别", "crown": "皇冠 王者 排名", "trophy": "奖杯 比赛 成就", "dice": "骰子 游戏 抽卡", "puzzle": "拼图 插件", "sword": "剑 RPG 冒险", "cat": "猫 宠物", "paw": "爪子 宠物 狗", "smile": "笑脸 开心 表情", "ghost": "幽灵 可爱", "rocket": "火箭 项目 启动", "bulb": "灯泡 想法 灵感", "key": "钥匙 密码 账号", "lock": "锁 隐私 安全", "gear": "设置 工具", "terminal": "终端 命令行 编程", "github": "GitHub 仓库 代码 git", "robot": "机器人 AI Claude ChatGPT", "translate": "翻译 语言 英语", "video": "视频 会议 Teams Zoom", "users": "人 朋友 小组 社团", "user": "我 个人 账号", "send": "发送 投稿 提交", "download": "下载", "news": "新闻 报纸 资讯", "flag": "旗 目标 计划", "target": "目标 靶 专注", "hourglass": "沙漏 倒计时", "umbrella": "雨伞", "bed": "睡觉 酒店 住宿", "tent": "露营 户外", "ticket": "票 演唱会 门票 活动", "aurora": "极光 北欧 星空", "star4": "星星 闪亮", "heartpulse": "健康 心跳", "chick": "小鸡 蛋 可爱 奶蛋"};
const ICONS={
 app:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
 snow:'<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2M4 10.6l3.1-.5-1-3M20 13.4l-3.1.5 1 3M4 13.4l3.1.5-1 3M20 10.6l-3.1-.5 1-3"/>',
 mountain:'<path d="M2.5 20 9 8.5l4 6.5 2.5-3.5 6 8.5z"/><path d="M4 6c3-2 6-2.5 9-1.5s5.5.5 7.5-1"/>',
 table:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>',
 calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
 flask:'<path d="M9 3h6M10 3v6.2L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3"/><path d="M7.2 15h9.6"/>',
 egg:'<path d="M12 3c3.7 0 6.5 5.4 6.5 10a6.5 6.5 0 0 1-13 0C5.5 8.4 8.3 3 12 3z"/><circle cx="10" cy="12.5" r=".9" fill="currentColor"/><circle cx="14" cy="12.5" r=".9" fill="currentColor"/><path d="M10.5 15.5c.9.7 2.1.7 3 0"/>',
 code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
 cap:'<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11M21.5 9v5"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 game:'<rect x="3" y="8" width="18" height="10" rx="4"/><path d="M8 11v4M6 13h4M15.5 12.5h.01M18 14.5h.01"/>',
 home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.4A8 8 0 1 1 21 12z"/>',
 phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
 laptop:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
 cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 pen:'<path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16z"/><path d="m14 7 3 3"/>',
 note:'<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8 9h8M8 13h4"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 bookmark:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
 tag:'<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.4"/>',
 pin:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 map:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
 plane:'<path d="M21 15.5 13.5 12V5.5a1.5 1.5 0 0 0-3 0V12L3 15.5V17l7.5-2v3.5L8.5 20v1.5l3.5-1 3.5 1V20l-2-1.5V15l7.5 2z"/>',
 train:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l2-4M15 21l-2-4"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/>',
 bus:'<rect x="4" y="3.5" width="16" height="14" rx="2.5"/><path d="M4 11h16M7 21v-3.5M17 21v-3.5"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
 car:'<path d="M5 16V12l2-5h10l2 5v4z"/><path d="M5 12h14"/><circle cx="8" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/>',
 bike:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9 8 6H6M12.5 16 15 9"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 cloudsun:'<path d="M8 6.5a3.5 3.5 0 0 1 6.5-1M4 11a3.5 3.5 0 0 1 .5-1.7"/><path d="M9 20a4 4 0 0 1-.5-8 5 5 0 0 1 9.5 1.5 3.3 3.3 0 0 1-.5 6.5z"/>',
 rain:'<path d="M7 15a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 6.5a4 4 0 0 1-.5 8.5z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15z"/><path d="M5 19 13 11"/>',
 flower:'<circle cx="12" cy="10" r="2.5"/><path d="M12 7.5a2.5 2.5 0 1 1 2.4-3.3 2.5 2.5 0 1 1 2.2 4.3 2.5 2.5 0 1 1-1.5 4 2.5 2.5 0 1 1-6.2 0 2.5 2.5 0 1 1-1.5-4 2.5 2.5 0 1 1 2.2-4.3A2.5 2.5 0 0 1 12 7.5z"/><path d="M12 12.5V21M12 17c2 0 3.5-1 4-2.5"/>',
 tree:'<path d="M12 21v-5M12 3 6 11h3l-4 5h14l-4-5h3z"/>',
 wave:'<path d="M2 9c2 0 2-1.5 4-1.5S8 9 10 9s2-1.5 4-1.5S16 9 18 9s2-1.5 4-1.5M2 15c2 0 2-1.5 4-1.5S8 15 10 15s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>',
 fire:'<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-4-1-4S6 9 6 15a6 6 0 0 0 6 6z"/>',
 coffee:'<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
 food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 0-3 3-3 7h3v11"/>',
 cake:'<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 15c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1M12 11V7M12 4.5v-.01"/>',
 cart:'<path d="M3 4h2.5l2 11h10.5l2-8H6.5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
 bag:'<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
 gift:'<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8c-2-4-6-3.5-5-1 .7 1.5 5 1 5 1zm0 0c2-4 6-3.5 5-1-.7 1.5-5 1-5 1z"/>',
 wallet:'<path d="M4 7a2 2 0 0 1 2-2h12v4"/><rect x="4" y="7" width="16" height="13" rx="2"/><path d="M15 13.5h2"/>',
 card:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
 chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
 trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3 12.5h18"/>',
 school:'<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5M12 10.5v.01"/>',
 grad:'<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c2.5 2.5 8.5 2.5 11 0v-5M21.5 9v5"/>',
 atom:'<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>',
 dna:'<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12s10 6 10 6"/><path d="M8.5 6.5h7M8.5 17.5h7M10 12h4"/>',
 molecule:'<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="17" r="2.5"/><path d="M8 8.2l2.8 6.6M16 8.2l-2.8 6.6M8.2 7h7.6"/>',
 microscope:'<path d="M6 21h12M9 17h6M12 17a6 6 0 0 0 6-6M10 4l4 2-3 6-4-2z"/><path d="M9 12.5 8 14"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
 sigma:'<path d="M18 5H6l6 7-6 7h12"/>',
 brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
 pill:'<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
 run:'<circle cx="14" cy="4.5" r="1.8"/><path d="M6 21l3.5-5.5 3 2.5V13l-3-2 2-4 3 3h3M9.5 11 7 12.5"/>',
 dumbbell:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
 headphone:'<path d="M4 16v-4a8 8 0 0 1 16 0v4"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
 guitar:'<path d="M19 3l2 2-5 5M14.5 9.5l-3-3"/><path d="M11 9a4 4 0 0 0-5 1 3 3 0 0 1-2.5 3.5 4 4 0 0 0 7 7A3 3 0 0 1 14 18a4 4 0 0 0 1-5z"/><circle cx="10" cy="14" r="1.3"/>',
 piano:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M8 5v14M13 5v14M18 5v14M6.5 5v7M10.5 5v7M15.5 5v7"/>',
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 tv:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="m8 2.5 4 3.5 4-3.5M8 21h8"/>',
 play:'<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
 image:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4.5 4.5"/>',
 palette:'<path d="M12 21a9 9 0 1 1 9-9c0 2.5-2 3.5-4 3.5h-2a1.8 1.8 0 0 0-1.3 3c.8.9.2 2.5-1.7 2.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/>',
 brush:'<path d="M18.5 3.5 10 12l2 2 8.5-8.5a1.4 1.4 0 0 0-2-2z"/><path d="M10 12c-3 0-4.5 1.5-4.5 4 0 1.5-1 2.5-2 3 3 1.5 8 1 8.5-5z"/>',
 sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8.5 20.5h7M9.5 17h5"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".9"/><circle cx="15" cy="15" r=".9"/><circle cx="15" cy="9" r=".9"/><circle cx="9" cy="15" r=".9"/><circle cx="12" cy="12" r=".9"/>',
 puzzle:'<path d="M4 8h3.5a2 2 0 1 1 4 0H15v3.5a2 2 0 1 1 0 4V20H4z"/>',
 sword:'<path d="M14.5 3.5H20v5.5L9 20l-2-2-2 1 1-2-2-2L15 4z"/><path d="m6 14 4 4"/>',
 cat:'<path d="M5 9V3.5l4 3h6l4-3V9a7 7 0 0 1-7 11 7 7 0 0 1-7-11z"/><path d="M9.5 12.5v.01M14.5 12.5v.01M11 15.5l1 .8 1-.8"/>',
 paw:'<circle cx="7" cy="9.5" r="1.8"/><circle cx="17" cy="9.5" r="1.8"/><circle cx="10" cy="5.5" r="1.8"/><circle cx="14" cy="5.5" r="1.8"/><path d="M12 12.5c-3 0-5 3.5-5 5.5 0 1.5 1.5 2 3 1.5s2.5-.5 4 0 3 0 3-1.5c0-2-2-5.5-5-5.5z"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5v.01M15 9.5v.01"/>',
 ghost:'<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.3-1.5L14.3 20 12 18.5 9.7 20l-2.4-1.5z"/><path d="M9.5 10.5v.01M14.5 10.5v.01"/>',
 rocket:'<path d="M12 15.5 8.5 12C10 6 14 3 20.5 3.5 21 10 18 14 12 15.5z"/><path d="M8.5 12H5l2.5-3.5h3.5M12 15.5V19l3.5-2.5V13M6 18c-1 1-1.5 3-1.5 3s2-.5 3-1.5"/><circle cx="15.5" cy="8.5" r="1.3"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14.5 8.5l2 2"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 terminal:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5"/>',
 github:'<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 8.2v7.6M18 10.2c0 4-6 3-10.5 6.5"/>',
 robot:'<rect x="4.5" y="7.5" width="15" height="12" rx="3"/><path d="M12 7.5V4.5M12 3.5v.01M2.5 12.5v3M21.5 12.5v3"/><circle cx="9.5" cy="13" r="1.2"/><circle cx="14.5" cy="13" r="1.2"/><path d="M10 16.5h4"/>',
 translate:'<path d="M4 5h9M8.5 3v2M6 5c0 3.5 2.5 6.5 6 8M11 5c-.5 4-3 7.5-7 9"/><path d="m12 21 4-9 4 9M13.5 18h5"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10.5 5-3v9l-5-3z"/>',
 users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3.2 3.2 0 0 1 0 6.3M18 14a5.5 5.5 0 0 1 3 6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 send:'<path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m21 3-11 10"/>',
 download:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>',
 news:'<path d="M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v10a2 2 0 0 1-2 2M7.5 9h6M7.5 13h6M7.5 17h3.5"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
 hourglass:'<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
 umbrella:'<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6.5a2 2 0 0 0 4 0"/>',
 bed:'<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="2"/>',
 tent:'<path d="M3 20 12 4l9 16zM12 4v16M8.5 20 12 13l3.5 7"/>',
 ticket:'<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v1.5h18V16a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6.5H3z"/><path d="M14 6.5v11" stroke-dasharray="2 2"/>',
 aurora:'<path d="M3 17c3-6 5-9 9-9s5 4 9 2"/><path d="M3 21c3-5 6-7 9-7s6 2 9 0" opacity=".6"/><path d="M17 3.5v.01M8 4.5v.01M20 7v.01"/>',
 star4:'<path d="M12 2.5c.8 5 4.5 8.7 9.5 9.5-5 .8-8.7 4.5-9.5 9.5-.8-5-4.5-8.7-9.5-9.5 5-.8 8.7-4.5 9.5-9.5z"/>',
 heartpulse:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M4.5 12h3.5l1.5-2.5 2.5 5 1.5-2.5h6"/>',
 chick:'<path d="M12 21c-4 0-6.5-2.5-6.5-6.5S8 6 12 6s6.5 4.5 6.5 8.5S16 21 12 21z"/><path d="M10 11v.01M14 11v.01M11 13.5h2l-1 1z"/><path d="M10.5 6c0-2 1-3 1.5-3.5.5.5 1.5 1.5 1.5 3.5"/>',
};
const CHARMAP={'记':'book','北':'snow','极':'mountain','课':'table','酶':'flask','蛋':'egg','源':'code','M':'cap'};
const iconKey=x=>ICONS[x.icon]?x.icon:(CHARMAP[x.icon]||'link');
const svgIcon=k=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||ICONS.link}</svg>`;
/* ---------- sites ---------- */
/* drag to reorder: mouse drag directly, long-press on phones */
let DG=null,DRAGGED=0;
$('#sites').addEventListener('pointerdown',e=>{const a=e.target.closest('a.site');if(!a||(e.pointerType==='mouse'&&e.button!==0)||e.target.closest('.ed'))return;
  DG={a,x:e.clientX,y:e.clientY,on:false,touch:e.pointerType!=='mouse'};if(DG.touch)DG.t=setTimeout(()=>startDrag(e.clientX,e.clientY),380)});
function startDrag(x,y){if(!DG||DG.on)return;DG.on=true;const r=DG.a.getBoundingClientRect();const g=DG.a.cloneNode(true);g.classList.add('ghost');Object.assign(g.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.appendChild(g);
  DG.g=g;DG.ox=x-r.left;DG.oy=y-r.top;DG.a.classList.add('dragging');$('#sites').classList.add('reordering');try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}
addEventListener('pointermove',e=>{if(!DG)return;const d=Math.hypot(e.clientX-DG.x,e.clientY-DG.y);
  if(!DG.on){if(DG.touch){if(d>8){clearTimeout(DG.t);DG=null}return}if(d<6)return;startDrag(DG.x,DG.y)}
  DG.g.style.left=(e.clientX-DG.ox)+'px';DG.g.style.top=(e.clientY-DG.oy)+'px';
  const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('a.site');if(!over||over===DG.a)return;
  const all=[...$('#sites').children],i=all.indexOf(DG.a),j=all.indexOf(over);over.parentNode.insertBefore(DG.a,i<j?over.nextSibling:over)});
addEventListener('touchmove',e=>{if(DG&&DG.on)e.preventDefault()},{passive:false});
function endDrag(){if(!DG)return;clearTimeout(DG.t);if(DG.on){DG.g.remove();DG.a.classList.remove('dragging');$('#sites').classList.remove('reordering');DRAGGED=Date.now();
    [...$('#sites').querySelectorAll('a.site')].forEach((el,i)=>{const x=S.sites.find(y=>y.id===el.dataset.site);if(x&&x.order!==i){x.order=i;DB.put('sites',x)}});toast('位置已保存')}
  DG=null}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
$('#sites').addEventListener('click',e=>{if(Date.now()-DRAGGED<400){e.preventDefault();e.stopPropagation()}},true);
$('#sites').addEventListener('contextmenu',e=>{if(e.target.closest('a.site')&&(DG||Date.now()-DRAGGED<800))e.preventDefault()});
$('#sites').addEventListener('dragstart',e=>e.preventDefault());
/* other websites open in a new page, so closing it brings you straight back to Lyra */
const extUrl=u=>{try{const x=new URL(u,location.href);if(!/^https?:$/.test(x.protocol))return false;const base=location.pathname.replace(/[^/]*$/,'');return !(x.origin===location.origin&&(x.pathname===location.pathname||x.pathname.startsWith(base+'journal')))}catch(e){return false}};
function renderSites(){
  const list=[...S.sites].sort((a,b)=>(a.order??0)-(b.order??0));const safeUrl=siteUrl;
  $('#sites').className='sites'+(S.editing?' editing':'');$('#editBtn').textContent=S.editing?'完成':'编辑';
  $('#sites').innerHTML=list.map(x=>{const u=safeUrl(x.url);return `<a class="site" draggable="false" style="--c:${esc(COLORS.includes(x.color)?x.color:'#a9b8cc')}" ${u?`href="${esc(u)}"${extUrl(u)?' target="_blank" rel="noopener"':''}`:''} data-site="${esc(x.id)}"><span class="ic">${svgIcon(iconKey(x))}</span><b>${esc(x.name)}</b>${appUrl(x.url)?'<i class="apptag">App</i>':''}<button class="ed" data-editsite="${esc(x.id)}" aria-label="编辑 ${esc(x.name)}">✎</button></a>`}).join('')||'<div class="empty">还没有网站</div>';
}
function siteModal(x){
  const it=x||{name:'',url:'https://',desc:'',color:COLORS[0],icon:'link'};let color=it.color,icon=iconKey(it);let appsOff=false;try{appsOff=localStorage.getItem('lyra-appsoff')==='1'}catch(e){}
  modal(`<h3>${x?'编辑':'添加网站或应用'}</h3><div class="field"><label for="sN">名字</label><input type="text" id="sN" value="${esc(it.name)}"></div>
  <div class="field"><label for="sU">网址或应用</label><input type="text" id="sU" inputmode="url" autocapitalize="off" spellcheck="false" value="${esc(it.url)}" placeholder="https://… 或者点下面的应用"></div>
  <div class="field"><button type="button" class="appstog" data-appstog aria-expanded="${!appsOff}">电脑上的应用<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="apps" id="sA"${appsOff?' hidden':''}>${APPS.map(([n,u,i,c])=>`<button type="button" data-app="${esc(u)}" data-n="${esc(n)}" data-i="${i}" data-cc="${c}">${n}</button>`).join('')}</div></div>
  <div class="field"><label>图标 <span style="color:var(--mut);font-weight:400">· ${Object.keys(ICONS).length} 个</span></label><input id="sIq" type="search" placeholder="搜图标：比如 化学、飞机、音乐" autocomplete="off" style="margin-bottom:8px;width:100%;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font:inherit;font-size:14px"><div class="icpick" id="sI">${Object.keys(ICONS).map(k=>`<button data-ic="${k}" data-kw="${esc((ICON_KW[k]||'')+' '+k)}" aria-pressed="${k===icon}" aria-label="${esc((ICON_KW[k]||k).split(' ')[0])}" title="${esc((ICON_KW[k]||k).split(' ')[0])}">${svgIcon(k)}</button>`).join('')}</div></div>
  <div class="field"><label>颜色</label><div class="sw" id="sC">${COLORS.map(c=>`<button style="background:${c}" data-c="${c}" aria-pressed="${c===color}" aria-label="颜色"></button>`).join('')}</div></div>
  <div class="row">${x?'<button class="btn danger sp" data-a="del">删除</button>':''}<button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
  $('#sIq').oninput=()=>{const q=$('#sIq').value.trim().toLowerCase();$('#sI').querySelectorAll('button').forEach(b=>b.hidden=!!q&&!b.dataset.kw.toLowerCase().includes(q))};
  {const cur=$('#sI').querySelector('[aria-pressed=true]');if(cur)setTimeout(()=>cur.scrollIntoView({block:'nearest'}),0)}
  $('#box').onclick=async e=>{const tg=e.target.closest('[data-appstog]');if(tg){const h=!$('#sA').hidden;$('#sA').hidden=h;tg.setAttribute('aria-expanded',!h);try{localStorage.setItem('lyra-appsoff',h?'1':'0')}catch(x){}return}const sw=e.target.closest('[data-c]');if(sw){color=sw.dataset.c;$('#sC').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===sw));return}
    const ap=e.target.closest('[data-app]');if(ap){$('#sU').value=ap.dataset.app;if(!$('#sN').value.trim())$('#sN').value=ap.dataset.n;icon=ap.dataset.i;color=ap.dataset.cc;$('#sI').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ic===icon));$('#sC').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===color));return}
    const ic=e.target.closest('[data-ic]');if(ic){icon=ic.dataset.ic;$('#sI').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===ic));return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
    if(a==='no')return closeModal();
    if(a==='del'){closeModal();delUndo('sites',x,x.name);return}
    const name=$('#sN').value.trim(),url=$('#sU').value.trim();if(!name)return $('#sN').focus();if(!siteUrl(url))return toast('网址要以 https:// 开头，或者从上面选一个应用');
    const o=x||{id:uid(),order:S.sites.length};Object.assign(o,{name:name.slice(0,40),url,icon,color});
    if(!x)S.sites.push(o);DB.put('sites',o);closeModal();renderSites()};
}

/* ---------- plans ---------- */
function parseDue(text){
  const n=new Date();let due=null,t=' '+text+' ',m;
  const add=k=>{const d=new Date(n.getFullYear(),n.getMonth(),n.getDate()+k);due=dk(d)};
  const num=c=>'零一二三四五六七八九十'.indexOf(c);
  const cn=x=>/^\d+$/.test(x)?+x:x==='十'?10:x.length===2&&x[0]==='十'?10+num(x[1]):x.length===2&&x[1]==='十'?num(x[0])*10:x.length===3?num(x[0])*10+num(x[2]):num(x);
  const cut=r=>{t=t.replace(r,' ')};
  if((m=t.match(/(大后天|后天|明天|明早|明晚|今天|今晚|今早|今晨|今日|明日|后日)/))){add({'大后天':3,'后天':2,'后日':2,'明天':1,'明早':1,'明晚':1,'明日':1}[m[1]]||0);cut(m[0])}
  else if((m=t.match(/([一二两三四五六七八九十\d]{1,3})\s*天[后後]/))){add(cn(m[1]==='两'?'二':m[1]));cut(m[0])}
  else if((m=t.match(/(下下|下个?|这个?|本)?(周|星期|礼拜)([一二三四五六日天末])/))){const w=m[3]==='末'?6:'日一二三四五六'.indexOf(m[3]==='天'?'日':m[3]);const pre=m[1]||'',dow=n.getDay(),mon=(dow+6)%7,tgt=(w+6)%7;let diff;if(pre.startsWith('下下'))diff=14-mon+tgt;else if(pre.startsWith('下'))diff=7-mon+tgt;else if(pre)diff=tgt-mon;else diff=(w-dow+7)%7;add(diff);cut(m[0])}
  else if((m=t.match(/(\d{1,2})\s*[\/.月]\s*(\d{1,2})\s*[日号]?/))){let d=new Date(n.getFullYear(),+m[1]-1,+m[2]);if(d<new Date(n.getFullYear(),n.getMonth(),n.getDate()-30))d.setFullYear(d.getFullYear()+1);due=dk(d);cut(m[0])}
  else if((m=t.match(/(\d{1,2})\s*[日号]/))){let d=new Date(n.getFullYear(),n.getMonth(),+m[1]);if(d<new Date(n.getFullYear(),n.getMonth(),n.getDate()))d.setMonth(d.getMonth()+1);due=dk(d);cut(m[0])}
  return{text:t.replace(/\s+/g,' ').trim(),due}}
function dueLabel(due){if(!due)return{t:'',c:''};const t0=pd(dk(new Date())),d=pd(due),x=Math.round((d-t0)/864e5);
  return{t:x===0?'今天':x===1?'明天':x===-1?'昨天':x<0?`过期 ${-x} 天`:x<7?`周${WD[d.getDay()]}`:`${d.getMonth()+1}/${d.getDate()}`,c:x<0?'late':x<=1?'soon':''}}
function parseTime(text){let t=' '+text+' ',at=null,m;
  if((m=t.match(/(上午|早上|早|中午|下午|晚上|晚)?\s*(\d{1,2})\s*(?:[:：]\s*(\d{2})|点\s*(半|\d{1,2})?\s*分?)/))){let h=+m[2],mi=m[3]!=null?+m[3]:m[4]==='半'?30:m[4]?+m[4]:0;const pre=m[1]||'';
    if(h<=24&&mi<60){if(/下午|晚/.test(pre)&&h<12)h+=12;else if(!pre&&h>=1&&h<=6&&!m[3])h+=12;if(h===24)h=0;at=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');t=t.replace(m[0],' ')}}
  return{text:t.replace(/\s+/g,' ').trim(),at}}
function addPlan(raw){const lg=/^\s*长期\s*[:：]?\s*|\s*[（(]长期[）)]\s*$/.test(raw);if(lg)raw=raw.replace(/^\s*长期\s*[:：]?\s*|\s*[（(]长期[）)]\s*$/,'');const tm=lg?{text:raw,at:null}:parseTime(raw);const {text,due}=parseDue(tm.text);if(!text)return null;const p=lg?{id:uid(),text:text.slice(0,200),due:null,long:true,checks:[],done:false,created:Date.now()}:{id:uid(),text:text.slice(0,200),due:due||dk(new Date()),done:false,created:Date.now()};if(tm.at){p.at=tm.at;p.dur=60}S.plans.push(p);DB.put('plans',p);renderPlans();return p}
function lgInfo(p){const ck=(p.checks||[]).slice().sort(),last=ck[ck.length-1],t=dk(new Date());
  if(last===t)return{t:'今天已打卡',c:'ok',on:true,n:ck.length};
  if(!last){const d=Math.floor((Date.now()-(p.created||Date.now()))/864e5);return{t:d>0?`${d} 天没做`:'还没开始',c:d>=14?'late':d>=7?'soon':'',on:false,n:0}}
  const d=Math.round((pd(t)-pd(last))/864e5);return{t:`${d} 天没做`,c:d>=14?'late':d>=7?'soon':'',on:false,n:ck.length}}
function toggleCheck(p){const t=dk(new Date());p.checks=p.checks||[];const i=p.checks.indexOf(t);if(i>=0)p.checks.splice(i,1);else p.checks.push(t);DB.put('plans',p);renderPlans()}
const PH0=8,PH1=22,PHH=56,mm=t=>{const[h,m]=String(t).split(':').map(Number);return h*60+(m||0)},hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const subsOf=p=>p.subs||[];
function planDetail(p){return `<div class="dt">${subsOf(p).map((x,i)=>`<div class="sub ${x.d?'done':''}"><button class="chk" data-sub="${esc(p.id)}" data-i="${i}" aria-pressed="${!!x.d}"><i>${x.d?'✓':''}</i></button><span class="s">${esc(x.t)}</span><button class="sdel" data-subdel="${esc(p.id)}" data-i="${i}" aria-label="删除小项">×</button></div>`).join('')}
  <div class="addsub"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><input type="text" data-addsub="${esc(p.id)}" placeholder="加一个小项" enterkeyhint="done"></div>
  <div class="tm"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><input type="time" data-pat="${esc(p.id)}" value="${esc(p.at||'')}"><select data-pdur="${esc(p.id)}">${[30,60,90,120].map(d=>`<option value="${d}"${(p.dur||60)==d?' selected':''}>${d>=60?d/60+' 小时':d+' 分钟'}</option>`).join('')}</select>${p.at?`<button data-unat="${esc(p.id)}">清除</button>`:''}<button class="sp" data-editplan="${esc(p.id)}">编辑</button></div></div>`}
function planRow(p){const dl=p.done?{t:p.due?(()=>{const q=pd(p.due);return `${q.getMonth()+1}/${q.getDate()}`})():'',c:''}:dueLabel(p.due),n=subsOf(p).length,dn=subsOf(p).filter(x=>x.d).length,op=S.openPlan===p.id;
  return `<div class="todo ${p.done?'done':''} ${op?'open':''}"><div class="prow"><button class="chk" data-chk="${esc(p.id)}" aria-pressed="${p.done}" aria-label="完成"><i>${p.done?'✓':''}</i></button><button class="tx" data-openplan="${esc(p.id)}">${esc(p.text)}</button><span class="mt">${n?`<span class="prog">${dn}/${n}<s><i style="width:${dn/n*100}%"></i></s></span>`:''}${p.at&&!p.done?`<span class="pill">${p.at}</span>`:`<span class="due ${dl.c}">${dl.t}</span>`}</span></div>${op?planDetail(p):''}</div>`}
function planBusy(except){const t=new Date(),b=classesOn(t).map(c=>[mm(c.s),mm(c.e)]),k=dk(t);S.plans.filter(p=>p.at&&p.due===k&&!p.done&&p.id!==except).forEach(p=>b.push([mm(p.at),mm(p.at)+(p.dur||60)]));return b}
function planSlots(p){const d=p.dur||60,b=planBusy(p.id),o=[];for(let x=PH0*60;x+d<=PH1*60;x+=30)if(!b.some(([a,c])=>x<c&&x+d>a))o.push(x);return o}
function renderTimeline(){const now=new Date(),k=dk(now),nm=now.getHours()*60+now.getMinutes(),Y=m=>(m-PH0*60)/60*PHH+14;
  let h='';for(let i=PH0;i<=PH1;i++)h+=`<div class="hr" style="top:${(i-PH0)*PHH+14}px"><em>${String(i).padStart(2,'0')}:00</em></div>`;
  classesOn(now).forEach(c=>{const a=Math.max(mm(c.s),PH0*60),b=Math.min(mm(c.e),PH1*60);if(b>a)h+=`<div class="blk c" style="top:${Y(a)+1}px;height:${Y(b)-Y(a)-2}px"><b>${esc(c.course)}</b> ${esc(c.type||'')}<small>${c.s}–${c.e}${c.room?' · '+esc(c.room):''}</small></div>`});
  const tp=S.plans.filter(p=>p.at&&p.due===k&&!p.long);
  tp.forEach(p=>{const a=mm(p.at),d=p.dur||60;h+=`<button class="blk p ${p.done?'done':''} ${S.selBlk===p.id?'sel':''}" data-blk="${esc(p.id)}" style="top:${Y(a)+1}px;height:${d/60*PHH-2}px">${esc(p.text)}<small>${p.at}–${hm(a+d)}</small></button>`});
  if(nm>=PH0*60&&nm<=PH1*60)h+=`<div class="now" style="top:${Y(nm)}px"></div>`;
  const free=S.plans.filter(p=>!p.done&&!p.long&&!p.at&&((p.due&&p.due<=k)||subsOf(p).some(x=>!x.d))),sp=S.selBlk&&S.plans.find(p=>p.id===S.selBlk);
  return `<div class="tl" style="height:${(PH1-PH0)*PHH+28}px">${h}</div>`+(sp?`<div class="act"><button data-bdone="${esc(sp.id)}" class="${sp.done?'on':''}">${sp.done?'已完成':'标记完成'}</button>${[30,60,90,120].map(d=>`<button data-bdur="${esc(sp.id)}" data-d="${d}" class="${(sp.dur||60)==d?'on':''}">${d>=60?d/60+'h':d+'m'}</button>`).join('')}<button data-bun="${esc(sp.id)}">移出时间线</button></div>`:'')
   +`<div class="grp">还没排时间 · ${free.length}</div>`+(free.length?free.map(p=>{const op=S.pickPlan===p.id,sl=op?planSlots(p):null;return `<div class="ti"><span class="n">${esc(p.text)}</span><button data-pickplan="${esc(p.id)}">${op?'收起':'排进去'}</button></div>`+(sl?`<div class="slots">${sl.length?sl.slice(0,14).map(x=>`<button data-slot="${esc(p.id)}" data-s="${x}">${hm(x)}</button>`).join(''):'<span class="none">今天没有连续的空档了</span>'}</div>`:'')}).join(''):'<div class="empty">今天的都排好了</div>')}
function renderPlans(){
  const today=dk(new Date());const lg=S.plans.filter(p=>p.long).sort((a,b)=>(lgInfo(b).on-lgInfo(a).on)||a.created-b.created),open=S.plans.filter(p=>!p.done&&!p.long),done=S.plans.filter(p=>p.done&&!p.long).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));
  const g1=open.filter(p=>p.due&&p.due<=today).sort((a,b)=>a.due.localeCompare(b.due)||(a.at||'99').localeCompare(b.at||'99')),g2=open.filter(p=>p.due&&p.due>today).sort((a,b)=>a.due.localeCompare(b.due)),g3=open.filter(p=>!p.due).sort((a,b)=>a.created-b.created);
  const row=planRow;
  const lrow=p=>{const i=lgInfo(p);return `<div class="todo lg"><div class="prow"><button class="chk" data-chk="${esc(p.id)}" aria-pressed="${i.on}" aria-label="打卡"><i>${i.on?'✓':''}</i></button><button class="tx" data-editplan="${esc(p.id)}">${esc(p.text)}</button><span class="due ${i.c}">${i.t}</span></div></div>`};
  const grp=(n,l)=>l.length?`<div class="grp">${n} · ${l.length}</div>${l.map(row).join('')}`:'';
  $('#planCount').textContent=open.length?`${open.length} 件待办`:'';
  document.querySelectorAll('.pseg button').forEach(b=>b.classList.toggle('on',b.dataset.v===(S.planView||'list')));
  if(S.planView==='tl'){$('#plans').innerHTML=renderTimeline();return}
  $('#plans').innerHTML=(lg.length?`<div class="grp">长期 · ${lg.length}</div>${lg.map(lrow).join('')}`:'')+(open.length?grp('今天 / 已到期',g1)+grp('接下来',g2)+grp('没有日期',g3):(lg.length?'':'<div class="empty">没有待办</div>'))+
   (done.length?`<div class="grp"><button data-act="togdone" style="color:var(--mut)">${S.showDone?'收起':'显示'}已完成 · ${done.length}</button></div>${S.showDone?done.slice(0,50).map(row).join(''):''}`:'');
}
function planModal(p){
  modal(`<h3>编辑计划</h3><div class="field"><label for="pT">内容</label><input type="text" id="pT" value="${esc(p.text)}"></div><div class="field"><label for="pD">日期</label><input type="date" id="pD" value="${esc(p.due||'')}"></div>
  <label class="lgopt"><input type="checkbox" id="pL"${p.long?' checked':''}><span>长期计划：不会完成，做了就打卡${p.long&&(p.checks||[]).length?`（已打卡 ${(p.checks||[]).length} 次）`:''}</span></label>
  <div class="row"><button class="btn danger sp" data-a="del">删除</button><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
  $('#box').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no')return closeModal();
    if(a==='del'){closeModal();delUndo('plans',p,p.text);return}else{const t=$('#pT').value.trim();if(!t)return;p.text=t.slice(0,200);p.long=$('#pL').checked||undefined;if(p.long){p.due=null;p.checks=p.checks||[];p.done=false}else p.due=$('#pD').value||null;DB.put('plans',p)}
    closeModal();renderPlans()};
}


/* ---------- inbox: new items found by the daily check (Outlook / Moodle e-mails) ---------- */
let INBOX=null;S.inbox=[];
const nk=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const dupDDL=x=>S.work.some(w=>w.date===x.date&&(nk(w.task)===nk(x.task)||nk(w.task).includes(nk(x.task))||nk(x.task).includes(nk(w.task))));
async function loadInbox(){if(S.mode==='supa'&&sb){try{const r=await sb.from('inbox').select('id,data,created_at').eq('status','new').order('created_at').limit(200);if(r.error)throw r.error;
    const L=r.data.map(x=>({...(x.data||{}),_id:x.id})).filter(x=>typeof x.task==='string');S.inbox=[];const dup=[];for(const x of L)(x.date&&dupDDL(x)?dup:S.inbox).push(x);
    S.inbox.sort((a,b)=>String(a.date||'9').localeCompare(String(b.date||'9')));if(dup.length)sb.from('inbox').update({status:'dup'}).in('id',dup.map(x=>x._id)).then(()=>{},()=>{})}catch(e){S.inbox=[]}return renderInbox()}
  if(!INBOX)return;try{const q=await INBOX.limit(100).get();S.inbox=q.docs.filter(d=>d.exists).map(d=>({...structuredClone(d.data()),_id:d.id})).filter(x=>x&&typeof x.task==='string').sort((a,b)=>String(a.date||'9').localeCompare(String(b.date||'9')))}catch(e){S.inbox=[]}renderInbox()}
function renderInbox(){const el=$('#inbox');if(!el)return;if(!S.inbox.length){el.innerHTML='';return}
  el.innerHTML=`<div class="inbox"><div class="ih"><b>新消息 · ${S.inbox.length}</b></div>${S.inbox.map(x=>{const u=safeUrl(x.link);const isD=x.kind!=='notice'&&x.date;return `<div class="ii" style="--c:${cColor(x.course||'')}"><div style="min-width:0">${x.course?`<span class="crs" style="font-size:15px">${esc(x.course)}</span> `:''}<span class="itk">${esc(x.task)}</span><div class="m">${x.date?`<span class="when"><b>${md(String(x.date))}</b>${x.time?' · '+esc(x.time):''}</span>`:''}${x.weight?`<span>${esc(x.weight)}</span>`:''}${x.note?`<span>${esc(x.note)}</span>`:''}${u?`<a href="${esc(u)}"${extUrl(u)?' target="_blank" rel="noopener"':''} style="color:var(--acc)">查看 →</a>`:''}</div></div><div class="ib">${isD?`<button class="btn pri" data-inadd="${esc(x._id)}">加入 DDL</button>`:''}<button class="btn line" data-inno="${esc(x._id)}">${isD?'忽略':'知道了'}</button></div></div>`}).join('')}</div>`}
async function inboxResolve(id,add){const x=S.inbox.find(y=>y._id===id);if(!x)return;
  if(add){const it={id:uid(),status:S0,course:String(x.course||'').slice(0,40),task:String(x.task).slice(0,140),date:/^\d{4}-\d\d-\d\d$/.test(x.date)?x.date:null,time:/^\d\d:\d\d$/.test(x.time||'')?x.time:'',weight:String(x.weight||'').slice(0,40),note:String(x.note||'').slice(0,300)};S.work.push(it);await DB.put('work',it);renderWork();toast('已加入 DDL')}
  S.inbox=S.inbox.filter(y=>y!==x);renderInbox();try{if(S.mode==='supa')await sb.from('inbox').update({status:add?'added':'ignored'}).eq('id',id);else await INBOX.doc(id).delete()}catch(e){}}
