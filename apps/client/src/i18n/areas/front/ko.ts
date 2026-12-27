/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { front } from "./en";

const lines: Lines<typeof front> = {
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
  "front.terms.name": "이용약관",
  "front.terms.title": "하나만 확인할게요",
  "front.terms.accept":
    "동의를 누르면 이용약관을 받아들이는 거예요. 공정한 플레이, 계정, 코인에 관한 내용이에요.",
  "front.terms.minors":
    "18세 미만인가요? 부모님이나 보호자의 허락을 받고 플레이하고 구매하세요. 함께 읽어 보세요.",
  "front.terms.agree": "동의",
  "front.suspended.title": "이 계정은 정지됐어요",
  "front.suspended.text":
    "이 계정으로는 플레이할 수 없어요. 계정과 그 안의 모든 것을 삭제할 수는 있어요.",
  "front.unavailable": "지금은 로그인할 수 없어요. 잠시 후 다시 시도해 주세요.",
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
  "front.quick.language": "언어",
  "front.curtain.title": "아레나 여는 중…",
  "front.curtain.paused": "연결이 잠깐 멈췄어요",
  "front.curtain.offline": "오프라인이에요",
  "front.curtain.connecting": "게임 서버에 연결 중…",
  "front.curtain.waking":
    "서버가 일어나는 중이에요. 준비되면 자동으로 들어가요.",
  "front.curtain.offlineText":
    "오프라인이에요. 인터넷이 돌아오면 다시 연결할게요.",
  "front.curtain.failed":
    "연결이 생각보다 오래 걸려요. 인터넷을 확인하고 다시 시도해 주세요.",
  "front.curtain.retry": "다시 시도",
  "front.curtain.connected": "연결됐어요. 아레나 입장 중…",
  "front.curtain.entering": "아레나 입장 중…",
  "front.curtain.aria": "TussleTails에 연결 중",
  "front.curtain.bar": "게임 서버 연결",
  "front.curtain.barReady": "연결됨",
  "front.curtain.barOffline": "인터넷 연결 대기 중",
  "front.curtain.barFailed": "연결이 멈췄어요. 다시 시도해 주세요.",
  "front.curtain.barWaiting": "게임 서버 대기 중",
  "front.curtain.account": "계정 확인 중…",
  "front.curtain.profile": "프로필 불러오는 중…",
  "front.curtain.plaza": "Elemental Plaza 입장 중…",
  "front.curtain.fighter": "캐릭터 준비 중…",
  "front.curtain.lobby": "로비 준비 중…",
};
export default lines;
