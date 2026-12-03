/**
 * Settings: its four tabs, Skills and the Language list (main.ts,
 * app-icon-setting.ts). docs/localization.md: the voice of each language.
 */
import { strings } from "../define";

export const settings = strings(
  {
    "common.on": "On",
    "common.off": "Off",
    "common.open": "Open",
    "common.add": "Add",

    "settings.title": "Settings",
    "settings.tab.game": "Game",
    "settings.tab.help": "Help",
    "settings.tab.account": "Account",
    "settings.tab.about": "About",

    "settings.sound": "Sound",
    "settings.music": "Music",
    "settings.effects": "Sound effects",
    "settings.vibration": "Vibration",
    "settings.vibration.note": "Buzz when hits land.",
    "settings.motion": "Reduce motion",
    "settings.motion.note": "Calmer fighters, effects and menus.",

    "settings.display": "Display",
    "settings.graphics": "Graphics",
    "settings.graphics.auto": "Auto",
    "settings.graphics.high": "High",
    "settings.graphics.low": "Low",
    "settings.graphics.note.high":
      "The living Plaza: animals, night glow and every light, sharp on high-resolution screens.",
    "settings.graphics.note.low":
      "A lighter Plaza at 30 fps for older phones: no animals or night glow. Battles keep every attack, telegraph and skill but draw fewer decorative sparks.",
    "settings.graphics.note.auto":
      "Starts on High. The Plaza switches to Low if it runs slowly; battles trim decorative sparks only while frames stay slow.",
    "settings.graphics.note.autoLow":
      "Auto picked {level} for the Plaza on this device ({why}). Battles adapt on their own. Pick High to try it again.",
    "settings.graphics.why.gpu": "it draws without a graphics card",
    "settings.graphics.why.fps": "the Plaza ran at {fps} fps",
    "settings.graphics.why.slow": "it ran slowly",

    "settings.fullscreen": "Full screen",
    "settings.fullscreen.note": "Hide the browser's bars while you play.",
    "settings.fullscreen.homeNote":
      "Add the game to your Home Screen to play without the browser's bars.",
    "settings.fullscreen.how": "How",
    "settings.fullscreen.unavailable":
      "Full screen isn't available in this browser.",
    "settings.install": "Home screen",
    "settings.install.note": "Add the game: it opens like an app, full screen.",

    "settings.language": "Language",
    "settings.language.note": "The game's words, in your language.",

    "settings.appIcon": "App icon",

    "settings.match": "This match",
    "settings.match.onlineNote":
      "Online matches keep running while this is open.",
    "settings.practice": "Solo test",
    "settings.practice.note": "Fighter, cooldowns, target and your numbers.",
    "settings.practice.button": "Tools",
    "settings.skills": "Your skills",
    "settings.skills.note": "What each one does, and its cooldown.",
    "settings.skills.button": "Skills",

    "settings.howto": "How to play",
    "settings.howto.note": "Fighters, skills, modes and the Plaza.",
    "settings.controls": "Controls",
    "settings.controlsKeys": "Controls & keys",
    "settings.controls.touchNote": "Move and resize your buttons.",
    "settings.controls.keysNote": "Keys, mouse, controller and touch.",
    "settings.guide": "Getting started",
    "settings.guide.note": "Your first steps, each with a reward.",
    "settings.report": "Report a problem",
    "settings.report.note": "Tell us what went wrong. We read every report.",
    "settings.report.button": "Report",

    "settings.profile.guestNote":
      "Playing as a guest: your player card can save your progress to an email.",
    "settings.profile.note":
      "Your name, frame, titles and account are on your player card.",
    "settings.profile.button": "Player card",
    "settings.logout": "Log out",
    "settings.logout.guestNote":
      "A guest's progress stays only on this device.",
    "settings.logout.note": "Log in again any time with your email.",

    "settings.server": "Server",
    "settings.server.note": "The game keeps trying on its own.",
    "settings.version": "Version",
    "settings.version.dev": "Development build",
    "settings.beta": "Open beta",
    "settings.beta.note":
      "The game is still growing, and things may change. Tell us what you think.",
    "settings.beta.button": "Support",
    "settings.instagram.note":
      "@elementarena.usa: news, new fighters and clips.",
    "settings.credits": "Credits",
    "settings.credits.note": "Who and what made the game.",
    "settings.privacy": "Privacy policy",
    "settings.privacy.note": "What the game keeps, and why.",

    "settings.leave.room": "Leave room",
    "settings.leave.raid": "Leave raid",
    "settings.leave.raidTeam": "Your team carries on without you",
    "settings.leave.raidEnds": "Ends this run",
    "settings.leave.match": "Leave match",
    "settings.leave.matchCost": "Counts as a forfeit",
    "settings.stopWatching": "Stop watching",

    "skills.title": "{name}'s skills",
    "skills.basic": "Basic attack · no cooldown",
    "skills.ultimate": "Ultimate · fills by fighting",
    "skills.slot": "Skill {n} · {seconds}s cooldown",
  },
  {
    vi: {
      "common.on": "Bật",
      "common.off": "Tắt",
      "common.open": "Mở",
      "common.add": "Thêm",

      "settings.title": "Cài đặt",
      "settings.tab.game": "Game",
      "settings.tab.help": "Trợ giúp",
      "settings.tab.account": "Tài khoản",
      "settings.tab.about": "Thông tin",

      "settings.sound": "Âm thanh",
      "settings.music": "Nhạc nền",
      "settings.effects": "Hiệu ứng âm",
      "settings.vibration": "Rung",
      "settings.vibration.note": "Rung rung mỗi lần ra đòn trúng nè.",
      "settings.motion": "Giảm chuyển động",
      "settings.motion.note": "Tướng, hiệu ứng và menu chill hơn hẳn.",

      "settings.display": "Hiển thị",
      "settings.graphics": "Đồ hoạ",
      "settings.graphics.auto": "Tự động",
      "settings.graphics.high": "Cao",
      "settings.graphics.low": "Thấp",
      "settings.graphics.note.high":
        "Plaza full topping: thú nhỏ dạo chơi, đèn đêm lung linh, nét căng trên màn hình xịn.",
      "settings.graphics.note.low":
        "Plaza nhẹ tênh, 30 fps cho máy đời cũ: tạm vắng thú nhỏ và đèn đêm. Vào trận vẫn đủ mọi đòn, cảnh báo và chiêu, chỉ bớt mấy tia lấp lánh trang trí thôi.",
      "settings.graphics.note.auto":
        "Mở màn ở mức Cao. Plaza tự hạ xuống Thấp nếu bị giật; trong trận chỉ bớt tia lấp lánh khi khung hình còn chậm.",
      "settings.graphics.note.autoLow":
        "Tự động đã chọn {level} cho Plaza trên máy này ({why}). Trận đấu tự điều chỉnh. Chọn Cao để thử lại nha.",
      "settings.graphics.why.gpu": "máy đang vẽ mà không có card đồ hoạ",
      "settings.graphics.why.fps": "Plaza chỉ chạy {fps} fps",
      "settings.graphics.why.slow": "máy chạy hơi đuối",

      "settings.fullscreen": "Toàn màn hình",
      "settings.fullscreen.note": "Giấu thanh trình duyệt đi cho đỡ vướng.",
      "settings.fullscreen.homeNote":
        "Thêm game vào Màn hình chính để chơi không vướng thanh trình duyệt.",
      "settings.fullscreen.how": "Cách làm",
      "settings.fullscreen.unavailable":
        "Trình duyệt này hổng hỗ trợ toàn màn hình rồi.",
      "settings.install": "Màn hình chính",
      "settings.install.note":
        "Thêm game vào: mở lên y như app, full màn hình.",

      "settings.language": "Ngôn ngữ",
      "settings.language.note": "Game nói tiếng của bạn luôn.",

      "settings.appIcon": "Biểu tượng app",

      "settings.match": "Trận này",
      "settings.match.onlineNote":
        "Trận online vẫn chạy tiếp khi bạn mở bảng này nha.",
      "settings.practice": "Tập solo",
      "settings.practice.note": "Tướng, hồi chiêu, mục tiêu và chỉ số của bạn.",
      "settings.practice.button": "Công cụ",
      "settings.skills": "Chiêu của bạn",
      "settings.skills.note": "Chiêu nào làm gì, hồi bao lâu.",
      "settings.skills.button": "Chiêu",

      "settings.howto": "Cách chơi",
      "settings.howto.note": "Tướng, chiêu, chế độ và Plaza, có đủ hết.",
      "settings.controls": "Điều khiển",
      "settings.controlsKeys": "Điều khiển & phím",
      "settings.controls.touchNote": "Kéo nút đi đâu, to nhỏ tuỳ bạn.",
      "settings.controls.keysNote": "Phím, chuột, tay cầm và cảm ứng.",
      "settings.guide": "Hướng dẫn tân thủ",
      "settings.guide.note": "Mấy bước đầu tiên, bước nào cũng có quà.",
      "settings.report": "Báo lỗi",
      "settings.report.note":
        "Kể tụi mình nghe chỗ nào sai sai. Báo cáo nào tụi mình cũng đọc hết.",
      "settings.report.button": "Báo cáo",

      "settings.profile.guestNote":
        "Đang chơi với tư cách khách: thẻ người chơi giúp lưu tiến trình vào email.",
      "settings.profile.note":
        "Tên, khung, danh hiệu và tài khoản đều nằm trên thẻ người chơi.",
      "settings.profile.button": "Thẻ người chơi",
      "settings.logout": "Đăng xuất",
      "settings.logout.guestNote":
        "Tiến trình của khách chỉ nằm trên máy này thôi đó.",
      "settings.logout.note": "Đăng nhập lại bằng email lúc nào cũng được.",

      "settings.server": "Máy chủ",
      "settings.server.note": "Game đang tự kết nối lại, chờ xíu nha.",
      "settings.version": "Phiên bản",
      "settings.version.dev": "Bản phát triển",
      "settings.beta": "Open beta",
      "settings.beta.note":
        "Game vẫn đang lớn, mọi thứ còn có thể đổi. Góp ý cho tụi mình nha.",
      "settings.beta.button": "Hỗ trợ",
      "settings.instagram.note":
        "@elementarena.usa: tin mới, tướng mới và clip cực cháy.",
      "settings.credits": "Ghi công",
      "settings.credits.note": "Ai và những gì đã làm nên game.",
      "settings.privacy": "Chính sách riêng tư",
      "settings.privacy.note": "Game lưu gì, và vì sao.",

      "settings.leave.room": "Rời phòng",
      "settings.leave.raid": "Rời raid",
      "settings.leave.raidTeam": "Đồng đội sẽ chiến tiếp không có bạn",
      "settings.leave.raidEnds": "Lượt này sẽ kết thúc",
      "settings.leave.match": "Rời trận",
      "settings.leave.matchCost": "Bị tính là thua",
      "settings.stopWatching": "Thôi xem",

      "skills.title": "Chiêu của {name}",
      "skills.basic": "Đánh thường · không hồi chiêu",
      "skills.ultimate": "Tuyệt chiêu · nạp đầy khi chiến",
      "skills.slot": "Chiêu {n} · hồi {seconds} giây",
    },
    es: {
      "common.on": "Sí",
      "common.off": "No",
      "common.open": "Abrir",
      "common.add": "Agregar",

      "settings.title": "Ajustes",
      "settings.tab.game": "Juego",
      "settings.tab.help": "Ayuda",
      "settings.tab.account": "Cuenta",
      "settings.tab.about": "Info",

      "settings.sound": "Sonido",
      "settings.music": "Música",
      "settings.effects": "Efectos de sonido",
      "settings.vibration": "Vibración",
      "settings.vibration.note": "Bzz bzz cada vez que conectas un golpe.",
      "settings.motion": "Reducir movimiento",
      "settings.motion.note": "Luchadores, efectos y menús en modo zen.",

      "settings.display": "Pantalla",
      "settings.graphics": "Gráficos",
      "settings.graphics.auto": "Auto",
      "settings.graphics.high": "Alto",
      "settings.graphics.low": "Bajo",
      "settings.graphics.note.high":
        "La Plaza a todo lo que da: animalitos, brillo nocturno y todas las luces, nítida en pantallas de alta resolución.",
      "settings.graphics.note.low":
        "Una Plaza ligerita a 30 fps para celulares viejitos: sin animalitos ni brillo nocturno. En combate siguen todos los ataques, avisos y habilidades, solo con menos chispitas decorativas.",
      "settings.graphics.note.auto":
        "Empieza en Alto. La Plaza baja a Bajo si va lenta; en combate solo se quitan chispitas mientras los fotogramas vayan lentos.",
      "settings.graphics.note.autoLow":
        "Auto eligió {level} para la Plaza en este dispositivo ({why}). Los combates se ajustan solos. Elige Alto para intentarlo otra vez.",
      "settings.graphics.why.gpu": "dibuja sin tarjeta gráfica",
      "settings.graphics.why.fps": "la Plaza iba a {fps} fps",
      "settings.graphics.why.slow": "iba lento",

      "settings.fullscreen": "Pantalla completa",
      "settings.fullscreen.note":
        "Esconde las barras del navegador mientras juegas.",
      "settings.fullscreen.homeNote":
        "Agrega el juego a tu pantalla de inicio para jugar sin las barras del navegador.",
      "settings.fullscreen.how": "Cómo",
      "settings.fullscreen.unavailable":
        "Ni modo: este navegador no tiene pantalla completa.",
      "settings.install": "Pantalla de inicio",
      "settings.install.note":
        "Agrega el juego: se abre como app, en pantalla completa.",

      "settings.language": "Idioma",
      "settings.language.note": "El juego, hablando tu idioma.",

      "settings.appIcon": "Ícono de la app",

      "settings.match": "Esta partida",
      "settings.match.onlineNote":
        "Las partidas online siguen corriendo mientras esto está abierto.",
      "settings.practice": "Práctica solo",
      "settings.practice.note":
        "Luchador, enfriamientos, objetivo y tus números.",
      "settings.practice.button": "Herramientas",
      "settings.skills": "Tus habilidades",
      "settings.skills.note": "Qué hace cada una y su enfriamiento.",
      "settings.skills.button": "Habilidades",

      "settings.howto": "Cómo jugar",
      "settings.howto.note": "Luchadores, habilidades, modos y la Plaza.",
      "settings.controls": "Controles",
      "settings.controlsKeys": "Controles y teclas",
      "settings.controls.touchNote": "Mueve tus botones y cambia su tamaño.",
      "settings.controls.keysNote":
        "Teclado, mouse, control y pantalla táctil.",
      "settings.guide": "Primeros pasos",
      "settings.guide.note": "Tus primeros pasos, y cada uno trae premio.",
      "settings.report": "Reportar un problema",
      "settings.report.note":
        "Cuéntanos qué salió mal. Leemos todos los reportes, en serio.",
      "settings.report.button": "Reportar",

      "settings.profile.guestNote":
        "Juegas como invitado: tu tarjeta de jugador puede guardar tu progreso en un email.",
      "settings.profile.note":
        "Tu nombre, marco, títulos y cuenta están en tu tarjeta de jugador.",
      "settings.profile.button": "Mi tarjeta",
      "settings.logout": "Cerrar sesión",
      "settings.logout.guestNote":
        "El progreso de un invitado solo vive en este dispositivo.",
      "settings.logout.note": "Vuelve a entrar cuando quieras con tu email.",

      "settings.server": "Servidor",
      "settings.server.note": "El juego sigue intentando solito.",
      "settings.version": "Versión",
      "settings.version.dev": "Versión de desarrollo",
      "settings.beta": "Beta abierta",
      "settings.beta.note":
        "El juego sigue creciendo y las cosas pueden cambiar. Dinos qué te parece.",
      "settings.beta.button": "Soporte",
      "settings.instagram.note":
        "@elementarena.usa: noticias, nuevos luchadores y clips épicos.",
      "settings.credits": "Créditos",
      "settings.credits.note": "Quién y qué hizo el juego.",
      "settings.privacy": "Política de privacidad",
      "settings.privacy.note": "Qué guarda el juego, y por qué.",

      "settings.leave.room": "Salir de la sala",
      "settings.leave.raid": "Abandonar raid",
      "settings.leave.raidTeam": "Tu equipo sigue sin ti",
      "settings.leave.raidEnds": "Termina este intento",
      "settings.leave.match": "Abandonar partida",
      "settings.leave.matchCost": "Cuenta como rendición",
      "settings.stopWatching": "Dejar de ver",

      "skills.title": "Habilidades de {name}",
      "skills.basic": "Ataque básico · sin enfriamiento",
      "skills.ultimate": "Definitiva · se carga peleando",
      "skills.slot": "Habilidad {n} · {seconds} s de enfriamiento",
    },
    "zh-Hans": {
      "common.on": "开",
      "common.off": "关",
      "common.open": "打开",
      "common.add": "添加",

      "settings.title": "设置",
      "settings.tab.game": "游戏",
      "settings.tab.help": "帮助",
      "settings.tab.account": "账号",
      "settings.tab.about": "关于",

      "settings.sound": "声音",
      "settings.music": "音乐",
      "settings.effects": "音效",
      "settings.vibration": "振动",
      "settings.vibration.note": "打中的时候嗡嗡一下～",
      "settings.motion": "减弱动态效果",
      "settings.motion.note": "英雄、特效和菜单都更佛系。",

      "settings.display": "显示",
      "settings.graphics": "画质",
      "settings.graphics.auto": "自动",
      "settings.graphics.high": "高",
      "settings.graphics.low": "低",
      "settings.graphics.note.high":
        "满配广场：小动物、夜光和所有灯效全开，高分屏上清晰到爆。",
      "settings.graphics.note.low":
        "轻量版广场，30 帧，老手机也能跑：没有小动物和夜光。对战里的攻击、预警和技能一个不少，只是装饰火花少一点。",
      "settings.graphics.note.auto":
        "默认从高画质开始。广场卡了会自动切到低；对战只在掉帧时少放点装饰火花。",
      "settings.graphics.note.autoLow":
        "自动已为这台设备的广场选了{level}画质（{why}）。对战会自己调整。想再试试就选高。",
      "settings.graphics.why.gpu": "没有用上显卡",
      "settings.graphics.why.fps": "广场只跑到 {fps} 帧",
      "settings.graphics.why.slow": "运行有点卡",

      "settings.fullscreen": "全屏",
      "settings.fullscreen.note": "玩的时候藏起浏览器栏，清清爽爽。",
      "settings.fullscreen.homeNote":
        "把游戏添加到主屏幕，就能不带浏览器栏畅玩。",
      "settings.fullscreen.how": "怎么弄",
      "settings.fullscreen.unavailable": "这个浏览器不支持全屏哦。",
      "settings.install": "主屏幕",
      "settings.install.note": "添加游戏：像 App 一样全屏打开。",

      "settings.language": "语言",
      "settings.language.note": "游戏也能说你的语言啦。",

      "settings.appIcon": "应用图标",

      "settings.match": "本场对战",
      "settings.match.onlineNote": "打开这里时，在线对战还在继续哦。",
      "settings.practice": "单人练习",
      "settings.practice.note": "英雄、冷却、目标和你的数据。",
      "settings.practice.button": "工具",
      "settings.skills": "你的技能",
      "settings.skills.note": "每个技能干嘛的、冷却多久。",
      "settings.skills.button": "技能",

      "settings.howto": "玩法介绍",
      "settings.howto.note": "英雄、技能、模式和广场，一网打尽。",
      "settings.controls": "操作",
      "settings.controlsKeys": "操作与按键",
      "settings.controls.touchNote": "按钮想放哪就放哪，大小随你调。",
      "settings.controls.keysNote": "键盘、鼠标、手柄和触屏。",
      "settings.guide": "新手指引",
      "settings.guide.note": "新手的每一步都有奖励～",
      "settings.report": "反馈问题",
      "settings.report.note": "哪里不对劲就告诉我们，每条反馈都会认真看。",
      "settings.report.button": "反馈",

      "settings.profile.guestNote":
        "正在以游客身份游玩：玩家名片能把进度保存到邮箱。",
      "settings.profile.note": "你的名字、头像框、称号和账号都在玩家名片上。",
      "settings.profile.button": "玩家名片",
      "settings.logout": "退出登录",
      "settings.logout.guestNote": "游客的进度只存在这台设备上哦。",
      "settings.logout.note": "随时都能用邮箱重新登录。",

      "settings.server": "服务器",
      "settings.server.note": "游戏正在自动重连，稍等一下～",
      "settings.version": "版本",
      "settings.version.dev": "开发版",
      "settings.beta": "公测",
      "settings.beta.note": "游戏还在长大，内容可能会变。快来说说你的想法！",
      "settings.beta.button": "支持",
      "settings.instagram.note": "@elementarena.usa：新闻、新英雄和高能片段。",
      "settings.credits": "制作名单",
      "settings.credits.note": "是谁、用什么做出了这款游戏。",
      "settings.privacy": "隐私政策",
      "settings.privacy.note": "游戏保存了什么，为什么保存。",

      "settings.leave.room": "离开房间",
      "settings.leave.raid": "退出团本",
      "settings.leave.raidTeam": "队友会继续战斗",
      "settings.leave.raidEnds": "本次挑战结束",
      "settings.leave.match": "退出对战",
      "settings.leave.matchCost": "算作认输",
      "settings.stopWatching": "停止观战",

      "skills.title": "{name}的技能",
      "skills.basic": "普通攻击 · 无冷却",
      "skills.ultimate": "大招 · 战斗中充能",
      "skills.slot": "技能 {n} · 冷却 {seconds} 秒",
    },
    ja: {
      "common.on": "オン",
      "common.off": "オフ",
      "common.open": "開く",
      "common.add": "追加",

      "settings.title": "設定",
      "settings.tab.game": "ゲーム",
      "settings.tab.help": "ヘルプ",
      "settings.tab.account": "アカウント",
      "settings.tab.about": "情報",

      "settings.sound": "サウンド",
      "settings.music": "BGM",
      "settings.effects": "効果音",
      "settings.vibration": "バイブ",
      "settings.vibration.note": "攻撃が当たるとブルッと震えるよ。",
      "settings.motion": "モーションを減らす",
      "settings.motion.note": "キャラも演出もメニューも、まったりモードに。",

      "settings.display": "表示",
      "settings.graphics": "グラフィック",
      "settings.graphics.auto": "オート",
      "settings.graphics.high": "高",
      "settings.graphics.low": "低",
      "settings.graphics.note.high":
        "全部のせプラザ：動物たち、夜の光、すべてのライトがキラキラ。高解像度の画面でもくっきり。",
      "settings.graphics.note.low":
        "軽量プラザ、30fpsで古いスマホにもやさしい：動物と夜の光はお休み。バトルの攻撃・予兆・スキルはそのまま、飾りの火花だけ控えめに。",
      "settings.graphics.note.auto":
        "最初は高でスタート。プラザが重いときは低に切り替え、バトルはカクつく間だけ飾りの火花をカット。",
      "settings.graphics.note.autoLow":
        "この端末のプラザには、オートが{level}を選んだよ（{why}）。バトルは自動で調整。もう一回試すなら高を選んでね。",
      "settings.graphics.why.gpu": "グラフィックカードなしで描画中",
      "settings.graphics.why.fps": "プラザが{fps}fpsだった",
      "settings.graphics.why.slow": "動きが重かった",

      "settings.fullscreen": "全画面",
      "settings.fullscreen.note": "プレイ中はブラウザのバーをかくすよ。",
      "settings.fullscreen.homeNote":
        "ホーム画面に追加すれば、ブラウザのバーなしで遊べるよ。",
      "settings.fullscreen.how": "やり方",
      "settings.fullscreen.unavailable":
        "このブラウザは全画面に対応してないみたい。",
      "settings.install": "ホーム画面",
      "settings.install.note": "ゲームを追加：アプリみたいに全画面で開くよ。",

      "settings.language": "言語",
      "settings.language.note": "ゲームがあなたの言葉でしゃべるよ。",

      "settings.appIcon": "アプリアイコン",

      "settings.match": "この試合",
      "settings.match.onlineNote":
        "ここを開いていても、オンライン試合は進んでるよ。",
      "settings.practice": "ソロ練習",
      "settings.practice.note":
        "キャラ、クールダウン、ターゲット、自分の数値。",
      "settings.practice.button": "ツール",
      "settings.skills": "自分のスキル",
      "settings.skills.note": "スキルごとの効果とクールダウン。",
      "settings.skills.button": "スキル",

      "settings.howto": "遊び方",
      "settings.howto.note": "キャラ、スキル、モード、プラザをまるっと解説。",
      "settings.controls": "操作",
      "settings.controlsKeys": "操作とキー",
      "settings.controls.touchNote": "ボタンの位置もサイズも自由自在。",
      "settings.controls.keysNote":
        "キーボード、マウス、コントローラー、タッチ。",
      "settings.guide": "はじめてガイド",
      "settings.guide.note": "最初の一歩、どれもごほうび付き！",
      "settings.report": "不具合を報告",
      "settings.report.note":
        "何か変だったら教えてね。報告はぜんぶ読んでるよ。",
      "settings.report.button": "報告",

      "settings.profile.guestNote":
        "ゲストでプレイ中：プロフィールから進行状況をメールに保存できるよ。",
      "settings.profile.note":
        "名前、フレーム、称号、アカウントはプロフィールにあるよ。",
      "settings.profile.button": "プロフィール",
      "settings.logout": "ログアウト",
      "settings.logout.guestNote":
        "ゲストの進行状況は、この端末にしか残らないよ。",
      "settings.logout.note": "メールでいつでもログインし直せるよ。",

      "settings.server": "サーバー",
      "settings.server.note": "ゲームが自動で再接続中。ちょっと待ってね。",
      "settings.version": "バージョン",
      "settings.version.dev": "開発版",
      "settings.beta": "オープンβ",
      "settings.beta.note":
        "ゲームはまだまだ成長中で、変わることもあるよ。感想を聞かせてね！",
      "settings.beta.button": "サポート",
      "settings.instagram.note":
        "@elementarena.usa：最新情報、新キャラ、神クリップ。",
      "settings.credits": "クレジット",
      "settings.credits.note": "このゲームを作った人と、使ったもの。",
      "settings.privacy": "プライバシーポリシー",
      "settings.privacy.note": "ゲームが何を保存して、それはなぜか。",

      "settings.leave.room": "部屋を出る",
      "settings.leave.raid": "レイドを抜ける",
      "settings.leave.raidTeam": "チームはあなた抜きで続行",
      "settings.leave.raidEnds": "この挑戦は終了",
      "settings.leave.match": "試合を抜ける",
      "settings.leave.matchCost": "降参あつかいになるよ",
      "settings.stopWatching": "観戦をやめる",

      "skills.title": "{name}のスキル",
      "skills.basic": "通常攻撃 · クールダウンなし",
      "skills.ultimate": "必殺技 · 戦うとたまる",
      "skills.slot": "スキル{n} · クールダウン{seconds}秒",
    },
    ko: {
      "common.on": "켬",
      "common.off": "끔",
      "common.open": "열기",
      "common.add": "추가",

      "settings.title": "설정",
      "settings.tab.game": "게임",
      "settings.tab.help": "도움말",
      "settings.tab.account": "계정",
      "settings.tab.about": "정보",

      "settings.sound": "사운드",
      "settings.music": "배경음",
      "settings.effects": "효과음",
      "settings.vibration": "진동",
      "settings.vibration.note": "공격이 맞으면 징~ 하고 울려요.",
      "settings.motion": "동작 줄이기",
      "settings.motion.note": "캐릭터, 이펙트, 메뉴 모두 차분 모드로.",

      "settings.display": "화면",
      "settings.graphics": "그래픽",
      "settings.graphics.auto": "자동",
      "settings.graphics.high": "높음",
      "settings.graphics.low": "낮음",
      "settings.graphics.note.high":
        "풀옵션 광장: 동물 친구들, 밤 조명, 모든 빛까지. 고해상도 화면에서도 선명함 실화?",
      "settings.graphics.note.low":
        "가벼운 광장, 30fps로 오래된 폰도 쌩쌩: 동물과 밤 조명은 잠깐 쉬어요. 전투의 공격, 예고, 스킬은 그대로, 장식 불꽃만 줄여요.",
      "settings.graphics.note.auto":
        "처음엔 높음으로 시작해요. 광장이 버벅이면 낮음으로 바뀌고, 전투는 프레임이 느린 동안만 장식 불꽃을 줄여요.",
      "settings.graphics.note.autoLow":
        "이 기기의 광장은 자동이 {level}을 골랐어요({why}). 전투는 알아서 맞춰져요. 다시 해 보려면 높음을 고르세요.",
      "settings.graphics.why.gpu": "그래픽 카드 없이 그리는 중",
      "settings.graphics.why.fps": "광장이 {fps}fps로 돌아감",
      "settings.graphics.why.slow": "느리게 돌아감",

      "settings.fullscreen": "전체 화면",
      "settings.fullscreen.note": "플레이 중엔 브라우저 바를 숨겨요.",
      "settings.fullscreen.homeNote":
        "홈 화면에 추가하면 브라우저 바 없이 플레이할 수 있어요.",
      "settings.fullscreen.how": "방법",
      "settings.fullscreen.unavailable":
        "이 브라우저에선 전체 화면을 쓸 수 없어요.",
      "settings.install": "홈 화면",
      "settings.install.note": "게임 추가: 앱처럼 전체 화면으로 열려요.",

      "settings.language": "언어",
      "settings.language.note": "게임이 내 언어로 말해요.",

      "settings.appIcon": "앱 아이콘",

      "settings.match": "이번 매치",
      "settings.match.onlineNote":
        "이 창을 열어도 온라인 매치는 계속 진행돼요.",
      "settings.practice": "솔로 연습",
      "settings.practice.note": "캐릭터, 쿨타임, 타깃, 내 수치.",
      "settings.practice.button": "도구",
      "settings.skills": "내 스킬",
      "settings.skills.note": "스킬마다 효과와 쿨타임.",
      "settings.skills.button": "스킬",

      "settings.howto": "플레이 방법",
      "settings.howto.note": "캐릭터, 스킬, 모드, 광장까지 한 번에.",
      "settings.controls": "조작",
      "settings.controlsKeys": "조작과 키",
      "settings.controls.touchNote": "버튼 위치도 크기도 내 맘대로.",
      "settings.controls.keysNote": "키보드, 마우스, 컨트롤러, 터치.",
      "settings.guide": "시작 가이드",
      "settings.guide.note": "첫걸음마다 보상이 팡팡!",
      "settings.report": "문제 신고",
      "settings.report.note":
        "뭔가 이상하면 알려 주세요. 신고는 하나하나 다 읽어요.",
      "settings.report.button": "신고",

      "settings.profile.guestNote":
        "게스트로 플레이 중: 플레이어 카드에서 진행 상황을 이메일에 저장할 수 있어요.",
      "settings.profile.note":
        "이름, 프레임, 칭호, 계정은 플레이어 카드에 있어요.",
      "settings.profile.button": "플레이어 카드",
      "settings.logout": "로그아웃",
      "settings.logout.guestNote": "게스트 진행 상황은 이 기기에만 남아요.",
      "settings.logout.note": "언제든 이메일로 다시 로그인할 수 있어요.",

      "settings.server": "서버",
      "settings.server.note": "게임이 알아서 다시 연결하는 중이에요.",
      "settings.version": "버전",
      "settings.version.dev": "개발 빌드",
      "settings.beta": "오픈 베타",
      "settings.beta.note":
        "게임은 아직 쑥쑥 크는 중이라 바뀔 수 있어요. 의견 들려주세요!",
      "settings.beta.button": "지원",
      "settings.instagram.note":
        "@elementarena.usa: 소식, 새 캐릭터, 꿀잼 클립.",
      "settings.credits": "크레딧",
      "settings.credits.note": "이 게임을 만든 사람들과 도구.",
      "settings.privacy": "개인정보 처리방침",
      "settings.privacy.note": "게임이 무엇을 왜 보관하는지.",

      "settings.leave.room": "방 나가기",
      "settings.leave.raid": "레이드 나가기",
      "settings.leave.raidTeam": "팀은 나 없이 계속해요",
      "settings.leave.raidEnds": "이번 도전이 끝나요",
      "settings.leave.match": "매치 나가기",
      "settings.leave.matchCost": "항복으로 처리돼요",
      "settings.stopWatching": "관전 그만하기",

      "skills.title": "{name}의 스킬",
      "skills.basic": "기본 공격 · 쿨타임 없음",
      "skills.ultimate": "궁극기 · 싸우면 충전",
      "skills.slot": "스킬 {n} · 쿨타임 {seconds}초",
    },
  },
);
