/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { misc } from "./en";

const lines: Lines<typeof misc> = {
  "misc.pwa.updateNow": "지금 업데이트",
  "misc.pwa.later": "나중에",
  "misc.pwa.readyKicker": "업데이트 준비 완료",
  "misc.pwa.newVersion": "새 버전",
  "misc.pwa.takeoverNote":
    "업데이트는 몇 초면 끝나요. 코인과 진행 상황은 그대로예요.",
  "misc.pwa.updating": "최신 아레나 버전으로 업데이트 중…",
  "misc.pwa.accepted":
    "업데이트 수락 · 메뉴를 닫고 로비나 광장으로 돌아가면 적용돼요.",
  "misc.pwa.asking": "새 버전 준비 완료. 업데이트는 몇 초면 끝나요.",
  "misc.pwa.ready":
    "업데이트 준비 완료 · 메뉴를 닫고 로비나 광장으로 돌아가면 설치할 수 있어요.",
  "misc.pwa.afterPractice": "연습 후 업데이트",
  "misc.pwa.afterMatch": "이번 경기 후 업데이트",
  "misc.pwa.installOff":
    "지금은 앱을 설치할 수 없어요. 브라우저로는 계속 플레이할 수 있어요.",
  "misc.pwa.installed": "TussleTails 설치 완료. 홈 화면에서 열어 보세요.",
  "misc.pwa.noProblem": "괜찮아요. 언제든 홈 화면에 추가할 수 있어요.",
  "misc.pwa.blocked":
    "이 브라우저가 전체 화면을 막았어요. 대신 게임을 홈 화면에 추가해 보세요.",
  "misc.pwa.offline":
    "오프라인이에요. 실시간 배틀은 연결이 필요해요. 게임이 다시 연결을 시도할게요.",

  "misc.fs.alreadyTitle": "이미 전체 화면이에요",
  "misc.fs.already.phone":
    "TussleTails가 홈 화면에서 실행 중이라 브라우저 막대가 가리지 않아요. 휴대폰을 가로로 돌리면 제일 잘 보여요.",
  "misc.fs.already.ipad":
    "TussleTails가 홈 화면에서 실행 중이라 브라우저 막대가 가리지 않아요. iPad를 가로로 돌리면 제일 잘 보여요.",
  "misc.fs.ipadNote":
    "위쪽의 시계와 배터리는 iPadOS 것이라 홈 화면 앱에서는 항상 보여요. 웹 게임은 숨길 수 없어요. 게임이 창으로 열리면 창 버튼(왼쪽 위)으로 전체 화면으로 만들어 주세요.",
  "misc.fs.openIn": "이 페이지를 {app}에서 열어 주세요.",
  "misc.fs.apple.share":
    "{share}을 탭하세요(화살표가 있는 네모. 최신 iOS에서는 {more} 버튼 안에 있을 수 있어요).",
  "misc.fs.apple.add": "{add}을 고른 뒤 {confirm}.",
  "misc.fs.openGame": "홈 화면에서 {app}을 열고 휴대폰을 가로로 돌리세요.",
  "misc.fs.android.menu": "위쪽 모서리의 {menu} 메뉴를 탭하세요.",
  "misc.fs.android.install": "{install}(또는 {add})을 고르세요.",
  "misc.fs.desktop.install":
    "Chrome이나 Edge에서 주소창 오른쪽 끝의 {install} 아이콘을 클릭하세요.",
  "misc.fs.desktop.key":
    "또는 {key}(Mac에서는 {mac})를 눌러 브라우저를 전체 화면으로 만드세요.",
  "misc.fs.ui.share": "공유",
  "misc.fs.ui.addHome": "홈 화면에 추가",
  "misc.fs.ui.add": "추가",
  "misc.fs.ui.installApp": "앱 설치",
  "misc.fs.ui.addHomeAndroid": "홈 화면에 추가",
  "misc.fs.ui.install": "설치",
  "misc.fs.addButton": "홈 화면에 추가",
  "misc.fs.nowButton": "일단 전체 화면",
  "misc.fs.title": "전체 화면으로 할까요?",
  "misc.fs.intro":
    "TussleTails를 홈 화면에 추가하세요. 앱처럼 열려서 주소창이나 브라우저 버튼이 자리를 차지하지 않고, 다음엔 더 빨리 시작해요.",
  "misc.fs.oneTap": "브라우저에서 한 번만 탭하면 돼요:",
  "misc.fs.iphoneNote":
    "iPhone 브라우저는 홈 화면 앱에서만 막대를 숨겨서, 전체 화면으로 하려면 이 방법이에요.",
  "misc.fs.free":
    "무료이고 따로 설정할 것도 없어요. 온라인 배틀에는 여전히 인터넷 연결이 필요해요.",

  "misc.connect.connected": "연결됨",
  "misc.connect.waitingYou": "연결을 기다리는 중",
  "misc.connect.pausedRetry": "연결이 일시 중지됐어요. 다시 시도해 주세요.",
  "misc.connect.waitingServer": "게임 서버를 기다리는 중",
  "misc.connect.entering": "연결됨. 아레나에 들어가는 중…",
  "misc.connect.aria": "TussleTails에 연결 중",
  "misc.connect.opening": "아레나를 여는 중…",
  "misc.connect.barAria": "게임 서버 연결",
  "misc.connect.tryAgain": "다시 시도",
  "misc.connect.connecting": "게임 서버에 연결 중…",
  "misc.connect.waking":
    "서버가 깨어나는 중이에요. 준비되면 자동으로 들어가요.",
  "misc.connect.offline": "오프라인이에요. 연결이 돌아오면 다시 연결할게요.",
  "misc.connect.failed":
    "연결이 평소보다 오래 걸려요. 연결을 확인하고 다시 시도해 주세요.",
  "misc.connect.paused": "연결 일시 중지",
  "misc.connect.offlineTitle": "오프라인이에요",
  "misc.connect.enteringArena": "아레나에 들어가는 중…",
  "misc.connect.slow": "게임 서버 연결이 오래 걸려요. 다시 시도해 주세요.",
  "misc.curtain.account": "계정 확인 중…",
  "misc.curtain.profile": "프로필 불러오는 중…",
  "misc.curtain.connecting": "Elemental Plaza에 들어가는 중…",
  "misc.curtain.fighter": "파이터 준비 중…",
  "misc.curtain.lobby": "로비 준비 중…",

  "misc.drop.hidden":
    "게임이 백그라운드에 있는 동안 연결이 끊겼어요. 다시 연결 중…",
  "misc.drop.offline": "기기의 인터넷 연결이 끊겼어요. 다시 연결 중…",
  "misc.drop.timeout": "연결이 응답하지 않아요. 다시 연결 중…",
  "misc.drop.dropped": "네트워크 연결이 끊겼어요. 다시 연결 중…",
  "misc.renderer.restoring": "아레나 화면 복구 중…",
  "misc.renderer.reload": "새로고침하고 다시 연결",

  "misc.invite.room": "방 초대",
  "misc.invite.partyTitle": "파티 초대",
  "misc.invite.waiting": "{n}개 대기 중",
  "misc.invite.play": "{name}님이 같이 놀자고 초대했어요",
  "misc.invite.party": "{name}님이 자기 파티에 초대했어요",
  "misc.invite.partyOf": "{name}님이 {leader}님의 파티에 초대했어요",
  "misc.invite.partyNote": "로비에서 같이 서 있다가 플레이해요",
  "misc.invite.joinParty": "파티 참가",
  "misc.invite.joinRoom": "방 참가",
  "misc.invite.joining": "참가 중…",
  "misc.invite.leaveFirst": "참가하기 전에 지금 방에서 나가 주세요.",
  "misc.invite.partyGone": "그 파티는 꽉 찼거나 더 이상 열려 있지 않아요.",
  "misc.invite.roomGone":
    "방에 들어갈 수 없어요. 꽉 찼거나 이미 시작했을 수 있어요.",
  "misc.invite.joinFailed":
    "참가하지 못했어요. 연결을 확인하고 다시 시도해 주세요.",
  "misc.invite.readyTitle": "준비 확인",
  "misc.invite.seconds": "{n}초",
  "misc.invite.readyAsk": "{name}님이 플레이할 준비 됐는지 물어봐요",
  "misc.invite.readyNote": "시간이 끝나기 전에 답해 주세요",
  "misc.invite.notReady": "아직이요",
  "misc.invite.ready": "준비 완료",
  "misc.invite.askTitle": "참가 요청",
  "misc.invite.ask": "{name}님이 내 파티에 들어오고 싶어 해요",
  "misc.invite.askNote": "로비에서 나와 함께 서 있을 거예요",
  "misc.invite.accepting": "수락 중…",

  "misc.rank.unrankedLabel": "내 랭크: 랭크 없음",
  "misc.rank.placing": "배치 {n}/{of}",
  "misc.rank.placingLabel": "배치 경기: {of}판 중 {n}판 진행",
  "misc.rank.label": "내 랭크: {rank}",
  "misc.rank.labelShield": "내 랭크: {rank}. 방패 준비됨",
  "misc.rank.shieldHeld": "방패가 막아 줬어요: {tier}에 그대로 있어요.",
  "misc.rank.placed": "랭크 배치 완료: {rank}. {tier} 칭호는 영원히 내 거예요.",
  "misc.rank.newTier": "새 티어: {tier}! 칭호와 방패를 받았어요.",
  "misc.rank.newTierCoins":
    "새 티어: {tier}! 칭호, {coins} 코인, 방패를 받았어요.",
  "misc.rank.up": "랭크 업! 이제 {rank}예요.",

  "misc.share.lastStanding": "최후의 생존자!",
  "misc.share.victory": "승리 {mine}–{best}",
  "misc.share.foughtHard": "끝까지 싸웠다 {mine}–{best}",
  "misc.share.won":
    "TussleTails에서 {versus} 상대로 {mine}–{best}로 이겼어요. 나 이길 수 있을 것 같아?",
  "misc.share.wonWith":
    "TussleTails에서 {fighter}로 {versus} 상대로 {mine}–{best}로 이겼어요. 나 이길 수 있을 것 같아?",
  "misc.share.lost":
    "TussleTails에서 {versus} 상대로 아깝게 졌어요({mine}–{best}). 재대결 가자!",
  "misc.share.you": "나",
  "misc.share.stats": "{dmg} 피해 · {kos} KO",
  "misc.share.statsRounds": "{rounds}라운드 · {dmg} 피해 · {kos} KO",
  "misc.share.mvp": "{stats} · MVP",
  "misc.share.playFree": "무료 플레이 · {site}",
  "misc.share.scan": "스캔하고 플레이",
  "misc.share.scanTop": "스캔하고",
  "misc.share.scanBottom": "플레이",
  "misc.share.label": "경기 결과 이미지",
  "misc.share.close": "닫기",
  "misc.share.save": "이미지 저장",
  "misc.share.share": "공유",
  "misc.share.failedSave":
    "여기서는 공유가 안 열렸어요. 이미지 저장으로 사진을 남길 수 있어요.",
  "misc.share.failedHold":
    "여기서는 공유가 안 열렸어요. 이미지를 길게 눌러 저장하세요.",
  "misc.share.saved": "다운로드에 저장했어요.",
  "misc.share.holdPhotos": "이미지를 길게 누른 뒤 {photos}을 고르세요.",
  "misc.share.ui.photos": "사진 앱에 저장",
  "misc.share.holdDownload": "또는 이미지를 길게 눌러 다운로드하세요.",

  "misc.app.outTitle": "새 버전이 나왔어요",
  "misc.app.outText":
    "TussleTails {version}이 App Store에 나왔어요. 최신 파이터, 스킬, 수정 사항이 담겼어요. 코인과 진행 상황은 그대로예요.",
  "misc.app.update": "업데이트",
  "misc.app.comingTitle": "업데이트가 오고 있어요",
  "misc.app.comingText":
    "이 버전의 앱이 아직 모르는 새 스킬이 게임에 생겼어요. 계속 플레이할 수 있지만 배틀에서는 보이지 않아요. 새 버전의 앱이 곧 나와요.",
  "misc.beta.kicker": "iPhone 베타",
  "misc.beta.title": "앱으로 플레이하기",
  "misc.beta.text":
    "iPhone용 TussleTails가 TestFlight(새 앱을 테스트하는 Apple 앱)에서 베타 중이에요. 자리는 {places}개. 같은 계정, 같은 진행 상황: App Store에서 TestFlight를 설치한 뒤 참가하세요.",
  "misc.beta.join": "베타 참가",
  "misc.beta.notNow": "나중에",

  "misc.appIcon.failed": "앱 아이콘이 바뀌지 않았어요: {reason}.",
  "misc.appIcon.tryAgain": "다시 시도해 주세요",

  "misc.xp.aria": "획득한 경험치",
  "misc.xp.run": "이번 판 {n}",
  "misc.xp.firstWin": "첫 승리 보너스 {n}",
  "misc.xp.missions": "일일 미션 {n}",
  "misc.xp.spark": "일일 스파크 보너스 {n}",
  "misc.xp.levelUp": "레벨 업 · {before} → {after}",

  "misc.news.event": "이벤트",
  "misc.news.warning": "알림",
  "misc.news.info": "공지",
  "misc.news.ok": "확인",

  "misc.price.was": "기존 가격",
  "misc.price.coins": "코인",
  "misc.price.shards": "공허의 조각",

  "misc.moved.room":
    "게임이 새 버전으로 바뀌었어요: 방을 다시 열거나 참가해 주세요.",
  "misc.records.failed": "이 경기를 기록에 저장하지 못했어요.",
  "misc.gpu.off": "이 브라우저는 그래픽 카드를 쓰지 않고 있어요",
  "misc.gpu.note":
    "{off}. 그래서 게임을 프로세서가 그리고, 어떤 설정에서도 끊길 수 있어요. Edge에서: 설정 → 시스템 및 성능 → “가능한 경우 그래픽 가속 사용”을 켜고 Edge를 다시 시작하세요(Chrome에서는: 설정 → 시스템). 이미 켜져 있다면 컴퓨터의 그래픽 드라이버를 업데이트해야 할 수도 있어요.",
  "misc.credits.title": "크레딧",
  "misc.credits.tagline": "Elemental Plaza에서 펼쳐지는 실시간 크리처 대결.",
  "misc.credits.world": "크리처와 세계",
  "misc.credits.worldText":
    "오리지널 크리처 {n}마리. 모두 관절과 음영이 있는 벡터 리그로 앞, 뒤, 옆모습이 있어요. 광장과 콜로세움도 함께.",
  "misc.credits.music": "음악",
  "misc.credits.musicText":
    "오리지널 음악은 {vcsl}와 {vsco}의 악기 녹음으로 연주했어요(CC0 퍼블릭 도메인).",
  "misc.credits.built": "사용 기술",

  "misc.photo.pick": "사진(이미지 파일)을 골라 주세요.",
  "misc.photo.big": "그 사진은 10 MB가 넘어요. 더 작은 걸 골라 주세요.",
  "misc.photo.open": "그 사진을 열 수 없어요. 다른 사진을 시도해 보세요.",
  "misc.photo.small":
    "그 사진을 충분히 작게 만들 수 없어요. 다른 사진을 시도해 보세요.",
};
export default lines;
