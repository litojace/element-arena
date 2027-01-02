/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { welcome } from "./en";

const lines: Lines<typeof welcome> = {
  "welcome.cancel": "취소",
  "welcome.age.month": "월",
  "welcome.age.year": "연도",
  "welcome.age.cancel": "취소",
  "welcome.age.continue": "계속",
  "welcome.tools.aria": "빠른 메뉴",
  "welcome.tools.menu": "메뉴",
  "welcome.auth.login.title": "다시 만나 반가워요",
  "welcome.auth.login.lead": "로그인하고 Elemental Plaza로 돌아가요.",
  "welcome.auth.signup.title": "계정 만들기",
  "welcome.auth.signup.lead":
    "무료로 플레이해요. 레벨, 스킨, 친구가 어디서든 함께해요.",
  "welcome.auth.forgot.title": "비밀번호 재설정",
  "welcome.auth.forgot.lead": "이메일을 입력하면 복구 링크를 보내 드려요.",
  "welcome.auth.reset.title": "새 비밀번호 정하기",
  "welcome.auth.reset.lead": "8자 이상으로 해 주세요.",
  "welcome.auth.tabs": "계정",
  "welcome.auth.login": "로그인",
  "welcome.auth.signup": "계정 만들기",
  "welcome.auth.displayName": "표시 이름",
  "welcome.auth.displayName.placeholder": "내 이름",
  "welcome.auth.email": "이메일",
  "welcome.auth.email.placeholder": "내 이메일",
  "welcome.auth.password": "비밀번호",
  "welcome.auth.newPassword": "새 비밀번호",
  "welcome.auth.password.placeholder": "8자+",
  "welcome.auth.confirmPassword": "비밀번호 확인",
  "welcome.auth.confirmPassword.placeholder": "재입력",
  "welcome.auth.showPassword": "비밀번호 보기",
  "welcome.auth.hidePassword": "비밀번호 숨기기",
  "welcome.auth.remember": "로그인 유지",
  "welcome.auth.forgot": "비밀번호를 잊었나요?",
  "welcome.auth.forgot.submit": "복구 링크 보내기",
  "welcome.auth.reset.submit": "비밀번호 변경",
  "welcome.auth.or": "또는",
  "welcome.auth.guest": "게스트로 플레이",
  "welcome.auth.guest.placeholder": "닉네임",
  "welcome.auth.guest.aria": "게스트 닉네임(선택)",
  "welcome.auth.guest.note":
    "이메일 없이 OK. 나중에 프로필에서 계정을 저장하면 진행 상황도 지킬 수 있어요.",
  "welcome.auth.back": "← 로그인으로 돌아가기",
  "welcome.auth.appleReveal": "Apple로 가입했나요?",
  "welcome.auth.apple": "Apple로 계속하기",
  "welcome.auth.google": "Google로 계속하기",
  "welcome.auth.unavailable":
    "지금은 로그인할 수 없어요. 잠시 후 다시 시도해 주세요.",
  "welcome.auth.signingIn": "로그인 중…",
  "welcome.auth.appleFailed": "Apple로 로그인하지 못했어요.",
  "welcome.auth.googleFailed": "Google로 로그인하지 못했어요.",
  "welcome.auth.guest.wait": "게스트 패스 준비 중…",
  "welcome.auth.guest.off":
    "게스트 플레이는 아직 열리지 않았어요. 가입하거나 로그인해 주세요.",
  "welcome.auth.mismatch": "비밀번호가 서로 달라요.",
  "welcome.auth.nameNotAllowed":
    "그 이름은 쓸 수 없어요. 다른 이름을 골라 주세요.",
  "welcome.auth.wait": "잠시만요…",
  "welcome.auth.created": "계정이 만들어졌어요. 로그인 완료!",
  "welcome.auth.problem.wrong":
    "이메일이나 비밀번호가 맞지 않아요. 둘 다 확인하고 다시 해 보세요.",
  "welcome.auth.problem.inUse":
    "이미 가입된 이메일이에요. 이 이메일로 로그인하거나 다른 이메일을 써 주세요.",
  "welcome.auth.problem.weak":
    "너무 쉬운 비밀번호예요. 더 길게 하거나 숫자와 기호를 섞어 주세요.",
  "welcome.auth.problem.leaked":
    "유출된 적이 있는 비밀번호라 안전하지 않아요. 다른 걸로 골라 주세요.",
  "welcome.auth.problem.samePassword":
    "지금 쓰는 비밀번호예요. 새 비밀번호를 골라 주세요.",
  "welcome.auth.problem.email":
    "쓸 수 없는 이메일이에요. 오타가 없는지 확인하거나 다른 이메일을 써 주세요.",
  "welcome.auth.problem.tries":
    "너무 많이 시도했어요. 몇 분 쉬었다가 다시 해 보세요.",
  "welcome.auth.problem.emails":
    "이메일을 연달아 너무 많이 요청했어요. 시간을 좀 두고 다시 해 보세요.",
  "welcome.auth.reset.needLink":
    "먼저 이메일의 비밀번호 복구 링크를 열어 주세요.",
  "welcome.auth.reset.done": "비밀번호를 바꿨어요.",
  "welcome.auth.profileFailed": "프로필을 불러오지 못했어요.",
  "welcome.nav.shopCoins": "상점: 코인 {coins}개",
  "welcome.nav.shopUnlimited": "상점: 코인 무제한",
  "welcome.nav.shopYour": "상점: 내 코인",
  "welcome.nav.level": "Lv {level}",
  "welcome.nav.logout": "로그아웃",
  "welcome.nav.signup": "가입하기",
  "welcome.guestLogout.kicker": "게스트 계정",
  "welcome.guestLogout.title": "게스트 패스에서 로그아웃할까요?",
  "welcome.guestLogout.text":
    "게스트 계정은 로그아웃하면 되찾을 수 없어요. 기록과 칭호가 사라져요. 지키고 싶다면 먼저 이메일로 계정을 저장하세요.",
  "welcome.guestLogout.save": "내 계정 저장",
  "welcome.guestLogout.leave": "그래도 로그아웃",
  "welcome.block.kicker": "플레이어 차단",
  "welcome.block.title": "{name} 님을 차단할까요?",
  "welcome.block.friends": "친구",
  "welcome.block.friendsWhat": "요청과 함께 삭제돼요",
  "welcome.block.requests": "요청과 초대",
  "welcome.block.requestsWhat": "더 이상 보낼 수 없어요",
  "welcome.block.plaza": "광장",
  "welcome.block.plazaWhat": "서로 안 보여요",
  "welcome.block.note":
    "상대에게 알리지 않아요. 친구 → 최근에서 차단을 풀 수 있어요.",
  "welcome.block.confirm": "차단",
  "welcome.photo.needAccount": "내 사진을 쓰려면 계정을 만들어 주세요.",
  "welcome.photo.saveFailed": "그 사진은 저장하지 못했어요.",
  "welcome.avatar.pick": "라이브러리에서 아바타를 골라 주세요.",
  "welcome.photoReport.kicker": "사진 신고",
  "welcome.photoReport.title": "{name} 님의 사진을 신고할까요?",
  "welcome.photoReport.what": "이후 진행",
  "welcome.photoReport.whatText":
    "운영진이 확인해요. 규칙을 어긴 사진은 삭제돼요.",
  "welcome.photoReport.confirm": "신고",
  "welcome.photoReport.done": "고마워요. 사진을 신고했어요.",
  "welcome.party.unavailable": "지금은 파티를 쓸 수 없어요.",
  "welcome.invites.unavailable": "여기서는 초대할 수 없어요.",
  "welcome.raids.unavailable":
    "레이드 기록을 불러오지 못해 보스가 잠긴 것처럼 보일 수 있어요. 나갔다가 다시 들어와 보세요.",
  "welcome.fit.raidsFailed":
    "레이드 보상을 불러오지 못했어요. 닫았다가 다시 열어 보세요.",
  "welcome.fit.shopFailed":
    "상점 셔터가 걸려서 안 열려요. “다시 시도”를 눌러 힘껏 올려 주세요.",
  "welcome.journey.unavailable":
    "레벨과 시즌이 오다가 길을 잃었어요. “다시 시도”를 눌러 불러 보세요.",
  "welcome.missions.unavailable":
    "미션이 조금 늦고 있어요. “다시 시도”를 눌러 재촉해 보세요.",
  "welcome.accounts.unavailable": "지금은 계정을 이용할 수 없어요.",
  "welcome.records.failed": "지금은 기록을 불러오지 못했어요.",
  "welcome.ranks.failed": "순위를 불러오지 못했어요.",
  "welcome.ranks.friendsFailed": "친구 랭크를 불러오지 못했어요.",
  "welcome.session.shop": "세션이 바뀌었어요. 상점을 다시 열어 주세요.",
  "welcome.session.journey": "세션이 바뀌었어요. 여정을 다시 열어 주세요.",
  "welcome.session.missions": "세션이 바뀌었어요. 미션을 다시 열어 주세요.",
  "welcome.session.card": "세션이 바뀌었어요. 내 카드를 다시 열어 주세요.",
  "welcome.session.friendCard": "세션이 바뀌었어요. 카드를 다시 열어 주세요.",
  "welcome.friends.now": "이제 친구예요!",
  "welcome.friends.already": "이미 친구예요.",
  "welcome.friends.sent": "친구 요청을 보냈어요.",
  "welcome.friends.sendFailed": "요청을 보내지 못했어요.",
  "welcome.friends.failed": "친구 목록을 불러오지 못했어요.",
  "welcome.friends.recentFailed": "최근 플레이어를 불러오지 못했어요.",
  "welcome.friends.onlyFriends": "친구끼리만 서로의 매치를 볼 수 있어요.",
  "welcome.friends.incoming.one":
    "{name} 님이 친구가 되고 싶대요. 친구를 열어 답해 주세요.",
  "welcome.friends.incoming.other":
    "플레이어 {count}명이 친구가 되고 싶대요. 친구를 열어 답해 주세요.",
  "welcome.report.needLogin": "문제를 신고하려면 로그인해 주세요.",
  "welcome.report.kicker": "고치는 걸 도와주세요",
  "welcome.report.title": "문제 신고",
  "welcome.report.player": "{name} 님 신고",
  "welcome.report.intro":
    "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면은 자동으로 함께 보내져요.",
  "welcome.report.intro.player":
    "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 신고 대상은 자동으로 함께 보내져요.",
  "welcome.report.intro.room":
    "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 방 코드({room})는 자동으로 함께 보내져요.",
  "welcome.report.intro.playerRoom":
    "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면, 신고 대상, 방 코드({room})는 자동으로 함께 보내져요.",
  "welcome.report.kind": "어떤 문제인가요?",
  "welcome.report.category.bug": "버그 또는 오류",
  "welcome.report.category.player": "플레이어 행동",
  "welcome.report.category.account": "계정 또는 로그인",
  "welcome.report.category.other": "기타",
  "welcome.report.what": "무슨 일이 있었나요?",
  "welcome.report.placeholder": "무엇을 하다가, 무엇이 잘못됐나요?",
  "welcome.report.send": "신고 보내기",
  "welcome.report.thanks": "고마워요! 신고가 운영진에게 전달됐어요.",
  "welcome.report.failed": "신고를 보내지 못했어요.",
  "welcome.shards.gained": "+{got} 공허의 조각 · {fighter} {have}/{need}",
  "welcome.shards.gainedOne": "+1 공허의 조각 · {fighter} {have}/{need}",
  "welcome.shards.ready":
    "+{got} 공허의 조각 · {fighter} {have}/{need}: 신화 해금 준비 완료",
  "welcome.rival.beat": "라이벌을 이겼어요! [coins]코인 +{coins}[/coins]",
  "welcome.cup.points": "컵 점수 +{got} · 이번 주말 {points}점",
  "welcome.cup.prize": "주말 컵: {place}위 · [coins]코인 +{coins}[/coins]",
  "welcome.cup.prizeShards":
    "주말 컵: {place}위 · [coins]코인 +{coins}[/coins], 공허의 조각 +{shards}",
  "welcome.cup.prizeChampion":
    "주말 컵 우승! [coins]코인 +{coins}[/coins], 공허의 조각 +{shards}, 컵 프레임도 내 거",
  "welcome.bounty.claimed": "현상금 획득: [coins]코인 +{coins}[/coins]",
  "welcome.bounty.onYou":
    "{wins}연승! 현상금이 걸렸어요: [coins]코인 {coins}[/coins]개",
  "welcome.guide.title": "시작 가이드",
  "welcome.guide.kicker": "{count}/{total}",
  "welcome.guide.cardKicker": "시작 가이드 · {count}/{total}",
  "welcome.guide.allDone": "모두 완료",
  "welcome.guide.bot.title": "첫 매치 하기",
  "welcome.guide.bot.hint":
    "쉬움 봇과 짧은 매치. 움직이고, 피하고, 스킬을 써 봐요.",
  "welcome.guide.story.title": "스토리 첫 스테이지 깨기",
  "welcome.guide.story.hint":
    "음 하나가 어긋났어요. 누구 음인지 알아보러 가요.",
  "welcome.guide.raid.title": "Cragmuff 물리치기",
  "welcome.guide.raid.hint":
    "첫 보스예요. 솔로도 괜찮아요: 자가 부활이 한 번 있어요.",
  "welcome.guide.wear.title": "첫 보상 장착하기",
  "welcome.guide.wear.hint": "Cragmuff가 등장 연출을 줘요. 옷장에서 착용해요.",
  "welcome.guide.lead":
    "몇 분이면 게임을 쭉 둘러볼 수 있어요. 순서는 자유, 건너뛰어도 돼요.",
  "welcome.guide.leadDone":
    "준비 완료! 새 플레이어에게 필요한 건 다 해 봤어요. 즐겁게 플레이해요!",
  "welcome.guide.done": "완료",
  "welcome.guide.go": "가기",
  "welcome.guide.goAria": "{step}: 가기",
  "welcome.guide.opensAt": "레벨 {level}에 열려요",
  "welcome.guide.footDone": "{count}/{total} 완료",
  "welcome.guide.footHidden": "{count}/{total} 완료 · 로비에서 숨김",
  "welcome.guide.hide": "가이드 숨기기",
  "welcome.guide.show": "로비에 표시",
  "welcome.guide.complete": "시작 가이드 완료. 준비 끝!",
  "welcome.guide.progressToast": "시작 가이드 · {count}/{total} 완료",
  "welcome.tour.play.title": "시작을 눌러 싸워요",
  "welcome.tour.play.text":
    "“시작” 버튼에서 모든 모드를 열어요. 솔로든 파티든: 빠른 매치, 봇, 방, 보스 레이드, Spire, 연습.",
  "welcome.tour.rail.title": "나머지는 전부 여기",
  "welcome.tour.rail.text":
    "캐릭터(모든 스킬 구성과 스킨), 상점, 일일 미션, 랭크, 친구. 자물쇠는 레벨이 오르면 열려요.",
  "welcome.tour.cards.title": "다음 단계",
  "welcome.tour.cards.text":
    "시작 가이드가 다음 단계를 알려줘요. 그다음엔 이 별로 시즌 여정을 열어요. ×2가 보이면 오늘 XP 두 배!",
  "welcome.tour.fighter.title": "내 캐릭터",
  "welcome.tour.fighter.text":
    "화살표로 캐릭터를 바꿔요. 캐릭터마다 기본 공격, 스킬 3개, 궁극기가 있어요.",
  "welcome.tour.scenes.title": "로비와 광장",
  "welcome.tour.scenes.text":
    "광장은 다른 플레이어와 산책하는 곳이에요. 코인을 주는 작은 일일 퀘스트도 있어요.",
  "welcome.tour.menu.title": "설정과 도움말",
  "welcome.tour.menu.text":
    "톱니바퀴로 설정을 열어요. 도움말 탭에 플레이 방법, 조작, 시작 가이드가 있고, 플레이 방법에서 이 투어를 다시 볼 수 있어요.",
  "welcome.tour.skip": "건너뛰기",
  "welcome.tour.back": "이전",
  "welcome.tour.next": "다음",
  "welcome.tour.done": "알겠어요",
  "welcome.help.title": "플레이 방법",
  "welcome.help.topics": "주제",
  "welcome.help.replayTour": "로비 투어 다시 보기",
  "welcome.help.guide": "시작 가이드",
  "welcome.help.basics": "기본",
  "welcome.help.basics.lead":
    "원소 캐릭터들의 실시간 배틀. 핵심은 여기 다 있어요.",
  "welcome.help.win.title": "매치에서 이기기",
  "welcome.help.win.text":
    "1대1과 2v2는 {bestOf}판 승부예요: 먼저 {rounds}라운드를 이기는 쪽이 승리. 개인전은 먼저 {rounds}승 하는 사람이 승리, 몇 라운드가 걸리든 상관없어요. 한 라운드는 최대 {minutes}분이에요.",
  "welcome.help.play.title": "시작 누르기",
  "welcome.help.play.text":
    "“시작” 버튼은 바로 위에 보이는 모드를 시작해요. 빠른 매치는 다른 플레이어를 찾고, 아무도 없으면 연습 봇을 추천해요.",
  "welcome.help.fighter.title": "캐릭터 고르기",
  "welcome.help.fighter.text":
    "캐릭터 {count}명, 모두 기본 공격, 스킬 3개, 궁극기를 가지고 있어요. 로비의 화살표로 바꾸고, 캐릭터 화면에서 모든 스킬과 콤보를 볼 수 있어요.",
  "welcome.help.practise.title": "먼저 연습",
  "welcome.help.practise.text":
    "솔로 연습에선 훈련용 과녁이 있는 아레나에서 모든 스킬을 써 볼 수 있어요. AI 대전 쉬움은 부담 없는 첫 실전이에요.",
  "welcome.help.battle": "배틀",
  "welcome.help.battle.lead": "이기는 법. 모든 캐릭터가 이 규칙을 따라요.",
  "welcome.help.attack.title": "계속 공격",
  "welcome.help.attack.text":
    "기본 공격은 쿨타임이 없어요. 한 번 맞힐 때마다 스킬 3개의 쿨타임이 {seconds}초 줄어요.",
  "welcome.help.ultimate.title": "궁극기 충전",
  "welcome.help.ultimate.text":
    "금색 게이지는 피해를 주고받을 때 차요. 가득 차면 네 번째 스킬이 준비돼요. 라운드를 지면 다음 라운드를 조금 충전된 채로 시작해요.",
  "welcome.help.ex.title": "EX로 파워 업",
  "welcome.help.ex.text":
    "게이지가 차기 전에 궁극기를 누르면 EX 발동(게이지 {cost}%): 다음 스킬이 {damage}% 더 세고 {radius}% 더 넓어져요.",
  "welcome.help.jump.title": "대시와 점프",
  "welcome.help.jump.text":
    "대시({seconds}초마다)로 탄을 피해요. 빛나는 바닥은 점프로 넘어가요.",
  "welcome.help.cover.title": "엄폐하기",
  "welcome.help.cover.text":
    "돌 블록은 탄을 막아요. 내 것도 상대 것도요. 블록을 끼고 싸워요.",
  "welcome.help.orbs.title": "오브 줍기",
  "welcome.help.orbs.text":
    "오브는 아레나 위쪽과 아래쪽에 나와요. 초록은 체력 {heal}% 회복, 금색은 궁극기 충전 {energy}. 1v1에선 한 번에 하나만, 2v2와 개인전에선 자리마다 하나씩 나와요.",
  "welcome.help.ring.title": "링 안에 있기",
  "welcome.help.ring.text":
    "라운드 마지막 {seconds}초에는 안전 구역이 가운데로 줄어요. 밖에 있으면 체력이 깎여요.",
  "welcome.help.time.title": "시간이 다 되면",
  "welcome.help.time.text":
    "체력이 더 많이 남은 쪽이 라운드를 이겨요. 동점이면 연장전: 누군가 쓰러질 때까지 모두 체력이 깎여요.",
  "welcome.help.controls": "조작",
  "welcome.help.controls.lead":
    "이 기기의 조작법이에요. 바꿔서 다른 것도 볼 수 있어요.",
  "welcome.help.modes": "모드",
  "welcome.help.modes.lead":
    "시작으로 할 수 있는 모든 것. 시작 위의 바에서 골라요.",
  "welcome.help.quick.title": "빠른 매치",
  "welcome.help.quick.text":
    "다른 플레이어와 1v1. 찾는 사람이 없으면 기다리는 동안 봇과 연습할 수 있어요.",
  "welcome.help.bots.title": "AI 대전",
  "welcome.help.bots.text":
    "쉬움, 보통, 어려움 봇과 5판 승부. 처음 두 번은 짧아요: 단판, 그다음은 2판 선승. 봇 매치는 랭크를 바꾸지 않아요.",
  "welcome.help.rooms.title": "비공개 방",
  "welcome.help.rooms.text":
    "1v1, 2v2 팀전, 개인전(3–4명). 방 코드를 공유하면 친구가 참가하거나 관전할 수 있어요.",
  "welcome.help.raids.title": "보스 레이드",
  "welcome.help.raids.text":
    "팀(1–4명)을 짜서 거대 보스에 도전해요. 전투 전에 각자 의식 {offer}개 중 {picks}개를 골라요. 쓰러진 동료 옆에 서 있으면 부활시켜요. 쉬운 보스는 솔로에게 자가 부활 한 번을 줘요.",
  "welcome.help.spire.title": "Spire",
  "welcome.help.spire.text":
    "한 층씩 오르며 에코 무리와 각 구역 꼭대기의 보스를 상대해요. 층마다 축복을 하나 고르고, 클리어한 층은 바로 저장돼요.",
  "welcome.help.progress": "성장",
  "welcome.help.progress.lead":
    "플레이로 얻는 것들. 레벨은 전투 능력치를 바꾸지 않아요.",
  "welcome.help.level.title": "레벨과 XP",
  "welcome.help.level.text":
    "매치, 레이드, 미션으로 XP를 얻어요. 레벨이 오르면 착용할 보상이 열려요. 전투는 모두에게 공평해요.",
  "welcome.help.missions.title": "일일 미션",
  "welcome.help.missions.text":
    "매일 새 미션, 보상은 코인과 XP. 미션을 탭하면 정확히 뭐가 인정되는지 볼 수 있어요.",
  "welcome.help.journey.title": "여정",
  "welcome.help.journey.text":
    "시즌 트랙이에요: 플레이해서 티어를 오르고 프레임과 보상을 열어요.",
  "welcome.help.ranks.title": "랭크",
  "welcome.help.ranks.text":
    "다른 플레이어와의 매치로 점수가 바뀌어요. Sprout부터 Legend까지 올라가요: 단계마다 칭호는 영원히 내 거예요.",
  "welcome.help.shop.title": "상점과 옷장",
  "welcome.help.shop.text":
    "코인으로 스킨과 외형을 사요. 가진 것(레이드 보상 포함)은 옷장에서 착용해요.",
  "welcome.help.social": "광장과 친구",
  "welcome.help.social.lead": "같이 플레이하거나, 그냥 같이 놀아요.",
  "welcome.help.plaza.title": "광장",
  "welcome.help.plaza.text":
    "다른 플레이어와 산책하고, 이모트하고, 채팅해요. 오늘의 광장에는 코인을 주는 작은 일일 퀘스트(골 넣기, 한 바퀴, 떨어지는 오브 잡기)가 있어요.",
  "welcome.help.gifts.title": "선물 상자",
  "welcome.help.gifts.text":
    "광장에서 선물 버튼(T)을 탭해 상자를 던져요: 안의 오브는 근처 플레이어 몫이에요. {every}개 잡을 때마다 코인 {coins}개(하루 최대 {daily}개). 하루 {free}개를 받고, 퀘스트와 희귀 물고기로 더 받아요.",
  "welcome.help.catch.title": "오브 잡기",
  "welcome.help.catch.text":
    "다른 플레이어의 선물 오브 위를 걸어요. 금화 오브는 코인 {coins}개(하루 {daily}개). 오브 샤워의 오브 {orbs}개를 다 잡으면 무료 선물 상자. 희귀한 무지개 상자는 근처 모두를 반짝반짝하게 해요.",
  "welcome.help.friends.title": "친구와 파티",
  "welcome.help.friends.text":
    "친구를 추가하고, 누가 온라인인지 보고, 로비의 빈자리에서 초대해요. 파티는 함께 매치하고 함께 레이드해요.",
  "welcome.help.chat.title": "채팅",
  "welcome.help.chat.text":
    "프로필 옆 채팅 버튼: 파티, 팀, 방, 광장과 이야기하고 친구에게 메시지를 보내요.",
  "welcome.help.go.mode": "모드 고르기",
  "welcome.help.go.fighters": "캐릭터 보기",
  "welcome.help.go.practice": "솔로 연습",
  "welcome.help.go.raids": "레이드 열기",
  "welcome.help.go.spire": "Spire 열기",
  "welcome.help.go.missions": "미션 열기",
  "welcome.help.go.journey": "여정 열기",
  "welcome.help.go.ranks": "랭크 열기",
  "welcome.help.go.shop": "상점 열기",
  "welcome.help.go.plaza": "광장으로",
  "welcome.help.go.friends": "친구 열기",
  "welcome.help.go.keys": "키 바꾸기",
  "welcome.help.device": "기기",
  "welcome.help.device.touch": "터치",
  "welcome.help.device.keys": "키보드",
  "welcome.help.device.pad": "컨트롤러",
  "welcome.help.touch.move": "왼쪽",
  "welcome.help.touch.moveWhat": "왼쪽 절반 아무 데나 드래그해서 이동",
  "welcome.help.touch.attack": "공격",
  "welcome.help.touch.attackWhat":
    "큰 버튼. 꾹 누르면 계속 공격해요. 가장 가까운 적을 자동 조준",
  "welcome.help.touch.skills": "스킬",
  "welcome.help.touch.skillsWhat":
    "둥근 버튼 3개. 큰 네 번째가 궁극기(차기 전엔 EX)",
  "welcome.help.touch.dash": "대시 · 점프",
  "welcome.help.touch.dashWhat": "탄 피하기 · 바닥 공격 뛰어넘기",
  "welcome.help.touch.target": "타깃",
  "welcome.help.touch.targetWhat": "조준 버튼으로 노릴 적을 골라요",
  "welcome.help.touch.settings": "설정",
  "welcome.help.touch.settingsWhat": "톱니바퀴: 사운드, 그래픽, 조작 등",
  "welcome.help.keys.move": "이동 · 마우스로 조준",
  "welcome.help.keys.movePad": "이동 · 오른쪽 스틱으로 조준",
  "welcome.help.keys.basic": "기본 공격 · 꾹 누르면 연속 공격",
  "welcome.help.keys.skills": "스킬 · 마지막이 궁극기(차기 전엔 EX)",
  "welcome.help.keys.skillsPreview":
    "스킬 · 마지막이 궁극기(차기 전엔 EX) · 누르고 있으면 미리 보기, 떼면 발동",
  "welcome.help.keys.dash": "대시",
  "welcome.help.keys.jump": "점프",
  "welcome.help.keys.settings": "설정 · 조작에서 키 변경",
  "welcome.controls.title": "조작",
  "welcome.controls.heading": "내 스타일대로.",
  "welcome.controls.back": "설정으로 돌아가기",
  "welcome.controls.touch": "터치",
  "welcome.controls.raidCourt": "레이드에서 아레나 전체 보기",
  "welcome.controls.raidCourtHint":
    "보스전에서 내 캐릭터를 따라가지 않고 아레나 전체를 보여 줘요. 캐릭터는 작게 보여요.",
  "welcome.controls.touchNote":
    "조이스틱과 버튼은 화면에 맞게 알아서 배치돼요. 가장 가까운 상대를 조준하고, 조준 버튼으로 다른 상대를 골라요.",
  "welcome.controls.more": "키보드, 마우스, 컨트롤러",
  "welcome.controls.cast": "스킬 발동",
  "welcome.controls.cast.preview": "조준 미리 보기",
  "welcome.controls.cast.previewHint":
    "스킬 키를 누르고 있으면 맞는 곳이 보이고, 떼면 발동해요. 짧게 탭하면 바로 발동.",
  "welcome.controls.cast.instant": "즉시 발동",
  "welcome.controls.cast.instantHint": "키를 누르는 순간 발동해요.",
  "welcome.controls.assist": "조준 보조(마우스)",
  "welcome.controls.assistHint":
    "기본 공격은 커서 가까운 상대에게 착 붙어요. 스킬은 늘 조준한 곳으로 정확히 가요.",
  "welcome.controls.bindingsAria": "키 설정",
  "welcome.controls.groupAria": "{group} 키",
  "welcome.controls.group.movement": "이동",
  "welcome.controls.group.combat": "전투",
  "welcome.controls.head.action": "동작",
  "welcome.controls.head.main": "기본",
  "welcome.controls.head.backup": "보조",
  "welcome.controls.mainKeyAria": "{action}, 기본 키",
  "welcome.controls.backupKeyAria": "{action}, 보조 키",
  "welcome.controls.action.up": "위로 이동",
  "welcome.controls.action.left": "왼쪽으로 이동",
  "welcome.controls.action.down": "아래로 이동",
  "welcome.controls.action.right": "오른쪽으로 이동",
  "welcome.controls.action.basic": "기본 공격(꾹 누르기)",
  "welcome.controls.action.skill1": "스킬 1",
  "welcome.controls.action.skill2": "스킬 2",
  "welcome.controls.action.skill3": "스킬 3",
  "welcome.controls.action.skill4": "궁극기(스킬 4)",
  "welcome.controls.action.dash": "대시",
  "welcome.controls.action.jump": "점프",
  "welcome.controls.bindingNote":
    "칸을 클릭한 다음 키를 누르거나, 원하는 마우스 버튼으로 클릭해요. Delete는 지우기, Esc는 취소.",
  "welcome.controls.reset": "기본값으로",
  "welcome.controls.resetDone": "기본 키로 돌아왔어요.",
  "welcome.controls.listening": "키를 눌러 주세요…",
  "welcome.controls.reserved":
    "{key} 키는 브라우저가 쓰고 있어요. 다른 키를 골라 주세요.",
  "welcome.controls.clearedMain": "{action}: 기본 키를 지웠어요.",
  "welcome.controls.clearedBackup": "{action}: 보조 키를 지웠어요.",
  "welcome.controls.bound": "{action}: 이제 {key} 키예요.",
  "welcome.controls.boundTaken":
    "{action}: 이제 {key} 키예요({from}에서 가져왔어요).",
  "welcome.controls.pad": "컨트롤러",
  "welcome.controls.pad.connected": "연결됨",
  "welcome.controls.pad.waiting":
    "컨트롤러를 연결하거나 페어링하고 아무 버튼이나 눌러요.",
  "welcome.controls.pad.menu": "메뉴",
  "welcome.controls.pad.move": "이동",
  "welcome.controls.pad.aim": "조준(가운데: 가장 가까운 상대 조준)",

  "welcome.sent.kicker.signup": "거의 다 왔어요",
  "welcome.sent.kicker.reset": "비밀번호 재설정",
  "welcome.sent.kicker.change": "새 이메일",
  "welcome.sent.kicker.save": "계정 저장",
  "welcome.sent.kicker.unconfirmed": "아직 인증 전",
  "welcome.sent.title.signup": "이메일을 확인해요",
  "welcome.sent.title.reset": "이메일을 확인해요",
  "welcome.sent.title.change": "새 이메일을 인증해요",
  "welcome.sent.title.unconfirmed": "이메일부터 인증해요",
  "welcome.sent.to.signup": "인증 링크를 보냈어요:",
  "welcome.sent.to.reset":
    "이 주소로 된 계정이 있다면 재설정 링크가 가는 중이에요:",
  "welcome.sent.to.change": "링크를 보냈어요:",
  "welcome.sent.to.unconfirmed":
    "계정이 이 주소로 보낸 링크를 기다리고 있어요:",
  "welcome.sent.note.signup":
    "링크를 눌러 계정을 인증한 다음 로그인하세요. 앱이 있는 휴대폰이라면 링크가 TussleTails를 열어요.",
  "welcome.sent.note.reset": "링크를 눌러 새 비밀번호를 정하세요.",
  "welcome.sent.note.change":
    "링크를 누르면 변경이 끝나요. 예전 주소에도 링크가 오면 둘 다 인증하세요. 그전까지는 지금 이메일로 로그인하세요.",
  "welcome.sent.note.save":
    "인증한 다음 로그인 화면의 “비밀번호를 잊었나요?”에서 비밀번호를 정하세요. 그동안 계속 플레이해도 돼요!",
  "welcome.sent.note.unconfirmed":
    "그 이메일의 링크를 누른 다음 로그인하세요. 못 찾겠다면 다시 보내 드려요.",
  "welcome.sent.spam": "안 보이나요? 스팸함이나 프로모션함도 확인해 보세요.",
  "welcome.sent.resend": "다시 보내기",
  "welcome.sent.resendIn": "{seconds}초 후 다시 보내기",
  "welcome.sent.sending": "보내는 중…",
  "welcome.sent.again": "다시 보냈어요! 받은편지함을 확인하세요.",
  "welcome.sent.failed": "보내지 못했어요. 잠시 후 다시 해 보세요.",
  "welcome.sent.ok": "확인",
  "welcome.link.checking": "링크 확인 중…",
  "welcome.link.confirmed.kicker": "이메일 인증 완료",
  "welcome.link.confirmed.title": "준비 끝!",
  "welcome.link.confirmed.text":
    "TussleTails 계정이 준비됐어요. 아레나에서 만나요.",
  "welcome.link.changed.kicker": "이메일 변경 완료",
  "welcome.link.changed.title": "다 됐어요!",
  "welcome.link.changed.text":
    "이제 이 주소가 계정 이메일이에요. 다음엔 이걸로 로그인하세요.",
  "welcome.link.halfway.kicker": "이메일 변경",
  "welcome.link.halfway.title": "링크 하나만 더",
  "welcome.link.halfway.text":
    "이 주소는 인증됐어요. 다른 주소로 보낸 링크를 열면 변경이 끝나요.",
  "welcome.link.reset.kicker": "비밀번호 재설정",
  "welcome.link.reset.title": "새 비밀번호 정하기",
  "welcome.link.reset.save": "비밀번호 저장",
  "welcome.link.reset.short": "8자 이상으로 정해 주세요.",
  "welcome.link.resetDone.kicker": "비밀번호 변경 완료",
  "welcome.link.resetDone.title": "새 비밀번호를 저장했어요!",
  "welcome.link.resetDone.text": "다음 로그인부터 사용하세요.",
  "welcome.link.expired.kicker": "링크 만료",
  "welcome.link.expired.title": "이 링크는 만료됐어요",
  "welcome.link.expired.text":
    "이메일 링크는 한 번, 잠깐 동안만 쓸 수 있어요. 이미 인증했다면 그냥 로그인하세요. 아니라면 게임에서 새 링크를 받으세요.",
  "welcome.link.failed.kicker": "링크 문제",
  "welcome.link.failed.title": "잘 안 됐어요",
  "welcome.link.failed.text": "연결을 확인하고 다시 해 보세요.",
  "welcome.link.app.login":
    "앱에서 플레이하나요? TussleTails로 돌아가 로그인하세요.",
  "welcome.link.app.newEmail":
    "앱에서 플레이하나요? TussleTails로 돌아가 새 이메일로 로그인하세요.",
  "welcome.link.app.newPassword":
    "앱에서 플레이하나요? TussleTails로 돌아가 새 비밀번호로 로그인하세요.",
  "welcome.link.play": "웹에서 플레이",
  "welcome.link.retry": "다시 시도",
};
export default lines;
