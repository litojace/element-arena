/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { settings } from "./en";

const lines: Lines<typeof settings> = {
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
  "settings.motion.note":
    "꺼지지 않고 차분하게: 오라, 등장, 이펙트가 멈춘 채 스르륵 나타났다 사라져요.",

  "settings.display": "화면",
  "settings.graphics": "그래픽",
  "settings.graphics.auto": "자동",
  "settings.graphics.high": "높음",
  "settings.graphics.low": "낮음",
  "settings.graphics.note.high":
    "풀옵션 광장: 동물 친구들, 밤 조명, 모든 빛까지. 고해상도 화면에서도 선명함 실화?",
  "settings.graphics.note.low":
    "공격, 예고, 착용한 건 모두 그대로예요. 선명함, 장식 불꽃, 광장 풍경만 조금 줄여요.",
  "settings.graphics.note.auto":
    "알아서 골라 줘요. 광장이 버벅이면 낮음으로 바뀌고, 전투는 알아서 맞춰지고, 낮출 땐 꼭 알려 드려요.",
  "settings.graphics.note.autoLow":
    "이 기기의 광장은 자동이 {level}을 골랐어요({why}). 전투는 알아서 맞춰져요. 다시 해 보려면 높음을 고르세요.",
  "settings.graphics.lowered.battle":
    "자동이 전투 그래픽을 낮췄어요. 착용한 건 그대로예요.",
  "settings.graphics.lowered.plaza":
    "광장이 느려서 자동이 낮음으로 바꿨어요. 설정에서 되돌릴 수 있어요.",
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
  "settings.match.onlineNote": "이 창을 열어도 온라인 매치는 계속 진행돼요.",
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
  "settings.controls.touchNote": "레이드 시야, 키보드, 마우스, 컨트롤러.",
  "settings.controls.keysNote": "키보드, 마우스, 컨트롤러, 터치.",
  "settings.guide": "시작 가이드",
  "settings.guide.note": "첫걸음마다 보상이 팡팡!",
  "settings.report": "문제 신고",
  "settings.report.note":
    "뭔가 이상하면 알려 주세요. 신고는 하나하나 다 읽어요.",
  "settings.report.button": "신고",

  "settings.profile.guestNote":
    "게스트로 플레이 중: 플레이어 카드에서 진행 상황을 이메일에 저장할 수 있어요.",
  "settings.profile.note": "이름, 프레임, 칭호, 계정은 플레이어 카드에 있어요.",
  "settings.profile.button": "플레이어 카드",
  "settings.logout": "로그아웃",
  "settings.logout.guestNote": "게스트 진행 상황은 이 기기에만 남아요.",
  "settings.logout.note": "언제든 이메일로 다시 로그인할 수 있어요.",

  "settings.server": "서버",
  "settings.server.note": "게임이 알아서 다시 연결하는 중이에요.",
  "settings.version": "버전",
  "settings.version.dev": "개발 빌드",
  "settings.instagram.note": "@tussletails: 소식, 새 캐릭터, 꿀잼 클립.",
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
  "settings.gpuOff.title": "이 브라우저는 그래픽 카드를 안 쓰고 있어요",
  "settings.gpuOff":
    "{title}. 게임을 CPU로 그리고 있어서 어떤 설정에서도 버벅일 수 있어요. 브라우저 설정 → 시스템에서 ‘하드웨어 가속’을 켜고 브라우저를 다시 시작해 주세요. 이미 켜져 있다면 그래픽 드라이버 업데이트가 필요할 수 있어요.",
};
export default lines;
