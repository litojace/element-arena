/**
 * The front door: the title screen, the welcome gate's messages, the guest
 * pass warning and the errors an email or sign-in link brings back
 * (title-screen.ts, home-screen.ts welcomeGate, guest-warning.ts,
 * auth-redirect.ts). Keys start with "front.". docs/localization.md: the
 * voice of each language. TussleTails and Elemental Plaza stay as they are.
 */
import { strings } from "../define";

export const front = strings(
  {
    "front.kicker": "Real-time creature duels",
    "front.tap": "Tap to start",
    "front.click": "Click to start",
    "front.connecting": "Connecting…",
    "front.tapHint": "Tap anywhere on the screen",
    "front.clickHint": "Click anywhere, or press Enter",
    "front.who": "{name}, level {level}, signed in with {how}. Switch account",
    "front.whoNew": "{name}, signed in with {how}. Switch account",
    "front.how.email": "email",
    "front.how.guest": "a guest pass",
    "front.switch": "Switch account",
    "front.version": "Version {build}",
    "front.online": "Server online",
    "front.reaching": "Reaching the server…",
    "front.quick.support": "Support",
    "front.quick.repair": "Repair",
    "front.replaced.title": "Playing on another device",
    "front.replaced.text":
      "This account was opened on another device or tab. Only one game session can be active at a time.",
    "front.replaced.note":
      "Continuing here will pause the game on the other device.",
    "front.replaced.here": "Play on this device",
    "front.otherAccount": "Use another account",
    "front.checking": "Checking your account…",
    "front.connectingPlaza": "Connecting to Elemental Plaza…",
    "front.error":
      "We couldn't load your profile. Check your connection and try again.",
    "front.retry": "Try again",
    "front.unavailable":
      "Sign-in isn't available right now. Please try again later.",
    "front.invite":
      "You've been invited to room {room}. Log in or create an account to join.",
    "front.lead":
      "Eighteen elemental fighters. One living Plaza. Your next rival is already here.",
    "front.guest.kicker": "Guest pass",
    "front.guest.title": "You're playing as a guest",
    "front.guest.ok.title": "Everything works",
    "front.guest.ok.text":
      "Matches, raids, friends, the shop: play it all right away.",
    "front.guest.danger.title": "Saved on this device only",
    "front.guest.danger.text":
      "Log out, delete the app or its data, or change devices and it's gone for good. Nobody can bring it back, not even us.",
    "front.guest.keep.title": "Keep it with an email",
    "front.guest.keep.text":
      "Add one on your player card any time. Your records, matches, coins, titles and friends come with you.",
    "front.guest.gotIt": "Got it",
    "front.guest.save": "Save account",
    "front.link.resetExpired":
      "This password reset link has expired or was already used. Use “Forgot password?” to get a new one.",
    "front.link.resetFailed":
      "That password reset link didn't work. Use “Forgot password?” to get a new one.",
    "front.link.signIn": "Sign-in didn't finish. Please try again.",
    "front.link.emailExpired":
      "This email link has expired or was already used. If you already confirmed your email, just log in.",
    "front.link.emailFailed": "That email link didn't work. Please try again.",
  },
  {
    vi: {
      "front.kicker": "Đấu pet nguyên tố real-time",
      "front.tap": "Chạm để bắt đầu",
      "front.click": "Bấm để bắt đầu",
      "front.connecting": "Đang kết nối…",
      "front.tapHint": "Chạm vào đâu cũng được",
      "front.clickHint": "Bấm vào đâu cũng được, hoặc nhấn Enter",
      "front.who": "{name}, cấp {level}, đăng nhập bằng {how}. Đổi tài khoản",
      "front.whoNew": "{name}, đăng nhập bằng {how}. Đổi tài khoản",
      "front.how.email": "email",
      "front.how.guest": "vé khách",
      "front.switch": "Đổi tài khoản",
      "front.version": "Phiên bản {build}",
      "front.online": "Server đang chạy ngon",
      "front.reaching": "Đang gọi server…",
      "front.quick.support": "Hỗ trợ",
      "front.quick.repair": "Sửa game",
      "front.replaced.title": "Đang chơi trên máy khác",
      "front.replaced.text":
        "Tài khoản này vừa được mở trên máy hoặc tab khác. Mỗi lúc chỉ chơi được một phiên thôi nha.",
      "front.replaced.note": "Chơi tiếp ở đây thì máy kia sẽ tạm dừng.",
      "front.replaced.here": "Chơi trên máy này",
      "front.otherAccount": "Dùng tài khoản khác",
      "front.checking": "Đang kiểm tra tài khoản…",
      "front.connectingPlaza": "Đang kết nối tới Elemental Plaza…",
      "front.error":
        "Không tải được hồ sơ của bạn. Kiểm tra mạng rồi thử lại nha.",
      "front.retry": "Thử lại",
      "front.unavailable": "Đăng nhập đang tạm nghỉ. Lát nữa thử lại nha.",
      "front.invite":
        "Bạn được mời vào phòng {room}. Đăng nhập hoặc tạo tài khoản để vào nha.",
      "front.lead":
        "Mười tám tướng nguyên tố. Một Plaza sống động. Đối thủ tiếp theo đang chờ bạn đó.",
      "front.guest.kicker": "Vé khách",
      "front.guest.title": "Bạn đang chơi bằng vé khách",
      "front.guest.ok.title": "Chơi được hết",
      "front.guest.ok.text": "Đấu, raid, bạn bè, Shop: quẩy hết ngay luôn.",
      "front.guest.danger.title": "Chỉ lưu trên máy này",
      "front.guest.danger.text":
        "Đăng xuất, xoá app hay dữ liệu của app, hoặc đổi máy là mất luôn. Không ai lấy lại được, kể cả tụi mình.",
      "front.guest.keep.title": "Giữ lại bằng email",
      "front.guest.keep.text":
        "Thêm email trong thẻ người chơi lúc nào cũng được. Thành tích, trận đấu, xu, danh hiệu và bạn bè đều theo bạn.",
      "front.guest.gotIt": "Hiểu rồi",
      "front.guest.save": "Lưu tài khoản",
      "front.link.resetExpired":
        "Link đặt lại mật khẩu này hết hạn hoặc đã dùng rồi. Bấm “Quên mật khẩu?” để nhận link mới nha.",
      "front.link.resetFailed":
        "Link đặt lại mật khẩu không chạy. Bấm “Quên mật khẩu?” để nhận link mới nha.",
      "front.link.signIn": "Đăng nhập chưa xong. Thử lại nha.",
      "front.link.emailExpired":
        "Link email này hết hạn hoặc đã dùng rồi. Nếu bạn xác nhận email rồi thì cứ đăng nhập thôi.",
      "front.link.emailFailed": "Link email này không chạy. Thử lại nha.",
    },
    es: {
      "front.kicker": "Duelos de criaturas en tiempo real",
      "front.tap": "Toca para empezar",
      "front.click": "Haz clic para empezar",
      "front.connecting": "Conectando…",
      "front.tapHint": "Toca donde quieras",
      "front.clickHint": "Haz clic donde quieras o pulsa Enter",
      "front.who": "{name}, nivel {level}, con {how}. Cambiar de cuenta",
      "front.whoNew": "{name}, con {how}. Cambiar de cuenta",
      "front.how.email": "email",
      "front.how.guest": "pase de invitado",
      "front.switch": "Cambiar de cuenta",
      "front.version": "Versión {build}",
      "front.online": "Servidor en línea",
      "front.reaching": "Buscando el servidor…",
      "front.quick.support": "Soporte",
      "front.quick.repair": "Reparar",
      "front.replaced.title": "Jugando en otro dispositivo",
      "front.replaced.text":
        "Esta cuenta se abrió en otro dispositivo o pestaña. Solo puede haber una sesión de juego a la vez.",
      "front.replaced.note":
        "Si sigues aquí, el juego se pausa en el otro dispositivo.",
      "front.replaced.here": "Jugar aquí",
      "front.otherAccount": "Usar otra cuenta",
      "front.checking": "Revisando tu cuenta…",
      "front.connectingPlaza": "Conectando a Elemental Plaza…",
      "front.error":
        "No pudimos cargar tu perfil. Revisa tu conexión e inténtalo otra vez.",
      "front.retry": "Reintentar",
      "front.unavailable":
        "Iniciar sesión no está disponible ahora. Inténtalo más tarde.",
      "front.invite":
        "Te invitaron a la sala {room}. Inicia sesión o crea una cuenta para entrar.",
      "front.lead":
        "Dieciocho luchadores elementales. Una Plaza llena de vida. Tu próximo rival ya está aquí.",
      "front.guest.kicker": "Pase de invitado",
      "front.guest.title": "Estás jugando como invitado",
      "front.guest.ok.title": "Todo funciona",
      "front.guest.ok.text":
        "Partidas, raids, amigos, la tienda: juega todo ya mismo.",
      "front.guest.danger.title": "Guardado solo en este dispositivo",
      "front.guest.danger.text":
        "Si cierras sesión, borras la app o sus datos, o cambias de dispositivo, se pierde para siempre. Nadie puede recuperarlo, ni siquiera nosotros.",
      "front.guest.keep.title": "Guárdalo con un email",
      "front.guest.keep.text":
        "Añade uno en tu tarjeta de jugador cuando quieras. Tus récords, partidas, monedas, títulos y amigos se vienen contigo.",
      "front.guest.gotIt": "Entendido",
      "front.guest.save": "Guardar cuenta",
      "front.link.resetExpired":
        "Este enlace para restablecer la contraseña expiró o ya se usó. Usa “¿Olvidaste tu contraseña?” para pedir otro.",
      "front.link.resetFailed":
        "Ese enlace para restablecer la contraseña no funcionó. Usa “¿Olvidaste tu contraseña?” para pedir otro.",
      "front.link.signIn":
        "No se terminó de iniciar sesión. Inténtalo otra vez.",
      "front.link.emailExpired":
        "Este enlace del email expiró o ya se usó. Si ya confirmaste tu email, solo inicia sesión.",
      "front.link.emailFailed":
        "Ese enlace del email no funcionó. Inténtalo otra vez.",
    },
    "zh-Hans": {
      "front.kicker": "实时萌兽对战",
      "front.tap": "轻触开始",
      "front.click": "点击开始",
      "front.connecting": "连接中…",
      "front.tapHint": "轻触屏幕任意位置",
      "front.clickHint": "点击任意位置，或按 Enter",
      "front.who": "{name}，{level} 级，通过{how}登录。切换账号",
      "front.whoNew": "{name}，通过{how}登录。切换账号",
      "front.how.email": "邮箱",
      "front.how.guest": "游客通行证",
      "front.switch": "切换账号",
      "front.version": "版本 {build}",
      "front.online": "服务器在线",
      "front.reaching": "正在连接服务器…",
      "front.quick.support": "客服",
      "front.quick.repair": "修复",
      "front.replaced.title": "账号正在别的设备上玩",
      "front.replaced.text":
        "这个账号刚在另一台设备或标签页打开。同一时间只能有一个游戏会话。",
      "front.replaced.note": "在这里继续，另一台设备上的游戏会暂停。",
      "front.replaced.here": "在这台设备上玩",
      "front.otherAccount": "换个账号",
      "front.checking": "正在检查账号…",
      "front.connectingPlaza": "正在连接 Elemental Plaza…",
      "front.error": "没能加载你的资料。检查一下网络再试试。",
      "front.retry": "再试一次",
      "front.unavailable": "暂时无法登录，请稍后再试。",
      "front.invite": "你被邀请进入房间 {room}。登录或注册账号就能加入。",
      "front.lead":
        "十八位元素英雄。一座热闹的广场。你的下一个对手已经在这儿了。",
      "front.guest.kicker": "游客通行证",
      "front.guest.title": "你正在以游客身份游玩",
      "front.guest.ok.title": "全都能玩",
      "front.guest.ok.text": "对战、团本、好友、商店：马上全都能玩。",
      "front.guest.danger.title": "只存在这台设备上",
      "front.guest.danger.text":
        "退出登录、删除应用或它的数据，或者换设备，就永远没了。谁也找不回来，我们也不行。",
      "front.guest.keep.title": "绑定邮箱就能留住",
      "front.guest.keep.text":
        "随时在玩家名片里添加邮箱。你的战绩、对战、金币、称号和好友都会跟着你。",
      "front.guest.gotIt": "知道了",
      "front.guest.save": "保存账号",
      "front.link.resetExpired":
        "这个重置密码链接已过期或已被使用。点“忘记密码？”获取新链接。",
      "front.link.resetFailed":
        "这个重置密码链接没生效。点“忘记密码？”获取新链接。",
      "front.link.signIn": "登录没完成，请再试一次。",
      "front.link.emailExpired":
        "这个邮件链接已过期或已被使用。如果你已经验证过邮箱，直接登录就好。",
      "front.link.emailFailed": "这个邮件链接没生效，请再试一次。",
    },
    ja: {
      "front.kicker": "リアルタイム・クリーチャーバトル",
      "front.tap": "タップでスタート",
      "front.click": "クリックでスタート",
      "front.connecting": "接続中…",
      "front.tapHint": "画面のどこでもタップ",
      "front.clickHint": "どこでもクリック、またはEnter",
      "front.who":
        "{name}、レベル{level}、{how}でログイン中。アカウントを切り替え",
      "front.whoNew": "{name}、{how}でログイン中。アカウントを切り替え",
      "front.how.email": "メール",
      "front.how.guest": "ゲストパス",
      "front.switch": "アカウント切替",
      "front.version": "バージョン {build}",
      "front.online": "サーバー接続OK",
      "front.reaching": "サーバーに接続中…",
      "front.quick.support": "サポート",
      "front.quick.repair": "修復",
      "front.replaced.title": "別の端末でプレイ中",
      "front.replaced.text":
        "このアカウントが別の端末かタブで開かれました。同時にプレイできるのは1つだけです。",
      "front.replaced.note":
        "ここで続けると、もう一方の端末のゲームは一時停止します。",
      "front.replaced.here": "この端末でプレイ",
      "front.otherAccount": "別のアカウントを使う",
      "front.checking": "アカウントを確認中…",
      "front.connectingPlaza": "Elemental Plazaに接続中…",
      "front.error":
        "プロフィールを読み込めませんでした。接続を確認してもう一度試してね。",
      "front.retry": "もう一度",
      "front.unavailable":
        "今はログインできません。しばらくしてからまた試してね。",
      "front.invite":
        "ルーム{room}に招待されたよ。ログインかアカウント作成で参加しよう。",
      "front.lead":
        "18体の属性キャラ。にぎやかなプラザ。次のライバルはもうここにいる。",
      "front.guest.kicker": "ゲストパス",
      "front.guest.title": "ゲストでプレイ中",
      "front.guest.ok.title": "全部遊べる",
      "front.guest.ok.text":
        "試合、レイド、フレンド、ショップ：今すぐ全部遊べるよ。",
      "front.guest.danger.title": "この端末だけに保存",
      "front.guest.danger.text":
        "ログアウト、アプリやデータの削除、端末の変更で永久に消えます。誰にも戻せません、運営にもです。",
      "front.guest.keep.title": "メールで残そう",
      "front.guest.keep.text":
        "プロフィールからいつでもメールを追加できるよ。記録、試合、コイン、称号、フレンドがそのまま引き継がれます。",
      "front.guest.gotIt": "OK",
      "front.guest.save": "アカウントを保存",
      "front.link.resetExpired":
        "このパスワード再設定リンクは期限切れか使用済みです。「パスワードを忘れた？」から新しいリンクをもらってね。",
      "front.link.resetFailed":
        "そのパスワード再設定リンクは使えませんでした。「パスワードを忘れた？」から新しいリンクをもらってね。",
      "front.link.signIn": "ログインが完了しませんでした。もう一度試してね。",
      "front.link.emailExpired":
        "このメールのリンクは期限切れか使用済みです。メール確認が済んでいるなら、そのままログインしてね。",
      "front.link.emailFailed":
        "そのメールのリンクは使えませんでした。もう一度試してね。",
    },
    ko: {
      "front.kicker": "실시간 크리처 배틀",
      "front.tap": "탭해서 시작",
      "front.click": "클릭해서 시작",
      "front.connecting": "연결 중…",
      "front.tapHint": "화면 아무 데나 탭",
      "front.clickHint": "아무 데나 클릭하거나 Enter",
      "front.who": "{name}, 레벨 {level}, 로그인: {how}. 계정 전환",
      "front.whoNew": "{name}, 로그인: {how}. 계정 전환",
      "front.how.email": "이메일",
      "front.how.guest": "게스트 패스",
      "front.switch": "계정 전환",
      "front.version": "버전 {build}",
      "front.online": "서버 온라인",
      "front.reaching": "서버 연결 중…",
      "front.quick.support": "고객지원",
      "front.quick.repair": "복구",
      "front.replaced.title": "다른 기기에서 플레이 중",
      "front.replaced.text":
        "이 계정이 다른 기기나 탭에서 열렸어요. 게임은 한 번에 한 곳에서만 할 수 있어요.",
      "front.replaced.note": "여기서 계속하면 다른 기기의 게임은 일시정지돼요.",
      "front.replaced.here": "이 기기에서 플레이",
      "front.otherAccount": "다른 계정 쓰기",
      "front.checking": "계정 확인 중…",
      "front.connectingPlaza": "Elemental Plaza에 연결 중…",
      "front.error":
        "프로필을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.",
      "front.retry": "다시 시도",
      "front.unavailable":
        "지금은 로그인할 수 없어요. 잠시 후 다시 시도해 주세요.",
      "front.invite":
        "{room} 방에 초대받았어요. 로그인하거나 계정을 만들면 들어갈 수 있어요.",
      "front.lead":
        "원소 캐릭터 18명. 살아 숨 쉬는 광장. 다음 라이벌이 벌써 와 있어요.",
      "front.guest.kicker": "게스트 패스",
      "front.guest.title": "게스트로 플레이 중이에요",
      "front.guest.ok.title": "전부 플레이 가능",
      "front.guest.ok.text": "매치, 레이드, 친구, 상점: 지금 바로 다 즐겨요.",
      "front.guest.danger.title": "이 기기에만 저장돼요",
      "front.guest.danger.text":
        "로그아웃하거나, 앱이나 데이터를 지우거나, 기기를 바꾸면 영영 사라져요. 아무도 되돌릴 수 없어요, 저희도요.",
      "front.guest.keep.title": "이메일로 지켜요",
      "front.guest.keep.text":
        "플레이어 카드에서 언제든 이메일을 추가하세요. 기록, 매치, 코인, 칭호, 친구가 그대로 따라와요.",
      "front.guest.gotIt": "알겠어요",
      "front.guest.save": "계정 저장",
      "front.link.resetExpired":
        "이 비밀번호 재설정 링크는 만료됐거나 이미 사용됐어요. “비밀번호를 잊었나요?”에서 새 링크를 받으세요.",
      "front.link.resetFailed":
        "비밀번호 재설정 링크가 작동하지 않았어요. “비밀번호를 잊었나요?”에서 새 링크를 받으세요.",
      "front.link.signIn": "로그인이 끝나지 않았어요. 다시 시도해 주세요.",
      "front.link.emailExpired":
        "이 이메일 링크는 만료됐거나 이미 사용됐어요. 이미 이메일을 인증했다면 그냥 로그인하세요.",
      "front.link.emailFailed":
        "이메일 링크가 작동하지 않았어요. 다시 시도해 주세요.",
    },
  },
);
