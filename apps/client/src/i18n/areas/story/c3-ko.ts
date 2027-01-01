/** Korean: every line of c3-en.ts, and why each fight happens (c3-why.ts). */
import type { Lines } from "../../define";
import type { storyC3 } from "./c3-en";
import type { storyC3SoFar } from "./c3-sofar";
import type { storyC3Why } from "./c3-why";

const lines: Lines<typeof storyC3 & typeof storyC3Why & typeof storyC3SoFar> = {
  "story.win.c3-t8":
    "그림자 있는 쪽을 때려요. 랜턴이 다 꺼지면 그만 때리고, 빛을 비추며 곁을 지켜요.",
  "story.ch3.gardener.title": "정원사",
  "story.ch3.teahouse.hintTitle": "힌트 하나",
  "story.ch3.workshop.backOnTitle": "다시 붙었다",
  "story.ch3.gate.title": "무서운 쪽",
  "story.ch3.gate.heldTitle": "끝까지",
  "story.ch3.boat.title": "아직 기다리는 중",
  "story.ch3.before.hum":
    "일곱 키퍼가 울림을 지켜요. 울림은 모든 것 밑에 흐르는 노래예요.",
  "story.ch3.before.count":
    "그런데 지금은 어긋나 있어요. 키퍼 둘이 자기 음을 되찾았고, 이제 다섯 남았어요.",
  "story.ch3.previously":
    "지난 이야기: 바닷물이 돌아왔어요. 옛날에 한 정원사가 울림을 고쳤대요.",
  "story.ch3.before.rowed":
    "물 건너 정원이 깜깜해졌어요. 정원사를 찾으러 노를 저어 갔어요.",
  "story.ch3.opening.place":
    "잉크병 정원. 등불이 모두 꺼졌어요. 그리고 고양이가 너무 많아요.",
  "story.ch3.opening.wait": "정원사를 찾아봐요. 저는 배에서 기다릴게요.",
  "story.ch3.row.okay":
    "알았어요. 저보다 더 무섭네요. 저는 Duskveil이에요. 안녕하세요.",
  "story.ch3.row.oneCat":
    "저게 Inkpurr예요. 우리 키퍼죠. 원래는 딱 한 마리였어요.",
  "story.ch3.row.findIt":
    "지금은 분신을 만들어요. 진짜를 찾으면 등불을 되찾을 수 있어요.",
  "story.ch3.row.heardOfYou": "산을 앉힌 게 그쪽이군요.",
  "story.ch3.row.witnesses": "저는 Shadopus예요. 팔은 여덟, 목격자는 없음.",
  "story.ch3.row.game":
    "분신들이 놀재요. 모두 얼굴을 바꿔 놓을 테니, 각자 자기를 찾아보래요.",
  "story.ch3.gardener.stay":
    "제 불빛에서 벗어나지 마요. 여기선 다들 길을 잃거든요.",
  "story.ch3.gardener.evenTheMaze": "미로도 길을 잃어요.",
  "story.ch3.gardener.ask":
    "실례해요. 혹시 그 정원사예요? 오래전에 울림을 고친?",
  "story.ch3.gardener.hedges":
    "정원사는 정원사죠! 울타리 나무를 다듬어요. 거의 다 고양이 모양으로요.",
  "story.ch3.gardener.wheelbarrow":
    "울림을 고쳐요? 전 손수레도 못 고쳐요. 찾는 건 그 나이 많은 정원사겠네요.",
  "story.ch3.gardener.forgets":
    "그 나이 많은 정원사는 뭘 심고는 어디 심었는지 잊어버려요.",
  "story.ch3.gardener.favorite":
    "이 고양이들은 Inkpurr 거예요. 이젠 어느 걸 제일 좋아했는지도 모른대요.",
  "story.ch3.gardener.meAgain": "휴, 제 얼굴로 돌아왔네요.",
  "story.ch3.gardener.oneInTheMaze":
    "정원사를 찾아요? 미로에 한 명 있어요. 가요!",
  "story.ch3.maze.smudging": "저 분신 봐요. 가장자리가 번지고 있어요.",
  "story.ch3.maze.notFun":
    "저는 재미로 숨어요. Inkpurr는 재미있어서 숨는 게 아니에요.",
  "story.ch3.maze.hide":
    "그러니 쫓지 마요. 지붕 위에 숨으면 알아서 찾아올 거예요.",
  "story.ch3.maze.grinning": "진짜는 히죽거리지 않을 거예요. 그걸 찾아요.",
  "story.ch3.wick.kettle":
    "화덕 불로 등을 켤 수 있어요. 근데 에코가 불 켜진 창문을 좋아해요.",
  "story.ch3.wick.lostOnes":
    "제가 보려고 켜는 게 아니에요. 길 잃은 이가 저를 찾으라고 켜는 거예요.",
  "story.ch3.wick.huh": "…그렇군요.",
  "story.ch3.teahouse.nope": "없네요. 다 히죽거려요. 하나도 빠짐없이.",
  "story.ch3.teahouse.owl":
    "뭐든 다 아는 부엉이를 알아요. 안 알려 줘서 문제지만요.",
  "story.ch3.teahouse.ask":
    "Mystowl! 진짜 Inkpurr는 어느 쪽이에요? 그리고 정원사는 누구예요?",
  "story.ch3.teahouse.nineDays":
    "차를 아흐레나 기다렸는데. 이젠 노래까지 들리는구먼.",
  "story.ch3.teahouse.askThem": "저 둘을 내보내죠. 조용히요. 궁극기 없이.",
  "story.ch3.teahouse.hint":
    "조용하니 좋네요. 그럼 힌트 하나. 빛을 비춰서 그림자가 있는 쪽을 찾아요.",
  "story.ch3.workshop.yours": "저거 그쪽 그림자예요? 여기 두고 갔네요.",
  "story.ch3.workshop.wantsATussle":
    "대련하려고 친구까지 데려왔네요. 그럴 만하죠. 그쪽 그림자잖아요.",
  "story.ch3.workshop.backOn":
    "자, 다시 붙었어요. …조금 삐뚤네요. 잘 어울려요.",
  "story.ch3.roof.properly": "저를 좀 무서워해 줄래요? 딱 한 번만? 제대로?",
  "story.ch3.roof.booLetters": "왁!",
  "story.ch3.roof.aaah": "으아아악!",
  "story.ch3.roof.aah": "…으악?",
  "story.ch3.roof.kindAndBad": "…정말 착하네요. 연기는 정말 못하고요.",
  "story.ch3.gate.isScary":
    "…저 에코, 저랑 똑같은데 진짜 무서워요. 어떻게 하는 거죠?",
  "story.ch3.gate.hands":
    "Inkpurr의 어둠 속에 너무 오래 살아서 손까지 자랐어요.",
  "story.ch3.gate.doesntAsk": "게다가 “무서웠어요?” 하고 묻지도 않죠.",
  "story.ch3.gate.lantern": "밝은 칸만 밟아요. 랜턴은 제가 들게요.",
  "story.ch3.gate.didntRun": "끝까지 들고 있었어요. “왁”도 안 했어요.",
  "story.ch3.gate.proud": "봤어요. 눈이란 눈은 다 뜨고요.",
  "story.ch3.gate.darkFirst":
    "등불 마당이 제일 먼저 어두워졌어요. 진짜 Inkpurr는 분명 거기 있어요.",
  "story.ch3.gate.bringMyLight": "그럼 제 불빛을 가져가요. 제가 앞장설게요.",
  "story.ch3.shadow.runny": "울림이 이상해지더니, 내 가장자리가 번졌어.",
  "story.ch3.shadow.spareMe":
    "그래서 예비용 나를 만들었어. 또 만들었어. 그러다 몇이나 되는지 까먹었어.",
  "story.ch3.shadow.lightsOut":
    "아무도 못 보게 불을 껐어. 그랬더니 나도 내가 안 보였어.",
  "story.ch3.shadow.whatMakes":
    "그럼 뭐가 울림을 망치는 걸까요? 여기저기 눈이 많잖아요.",
  "story.ch3.shadow.looked": "찾아봤어. 구석구석 다.",
  "story.ch3.boat.waited": "기다렸어요. 처음부터 끝까지요! 누가 봤어요?",
  "story.ch3.boat.otherOar": "제가 봤어요. 다른 쪽 노가 저였거든요.",
  "story.ch3.boat.didYouFind": "…정원사는 찾았어요?",
  "story.ch3.boat.aGardener":
    "정원사를 찾긴 했어요. 그 정원사는 아니고요. 고양이는 참 예뻤어요.",
  "story.ch3.boat.keepLooking": "그럼 계속 찾아요. 배는 제가 맡을게요.",
  "story.ch3.yawn.thereYouAre": "…아. 거기 있었군요.",
  "story.ch3.kicker": "3장",
  "story.ch3.title": "그림자 있는 고양이",
  "story.ch3.copy": "분신",
  "story.ch3.opening.waiting": "…기다리는 중이에요. 봐요. 기다리죠?",
  "story.ch3.opening.lightsOut": "불을 끄면—",
  "story.ch3.opening.nobody": "—아무한테도—",
  "story.ch3.opening.sees": "—안 보이지.",
  "story.ch3.opening.boo": "왁!",
  "story.ch3.opening.terrifying": "완전 무서웠어요.",
  "story.ch3.opening.aww": "아유, 귀여워라.",
  "story.ch3.opening.notAww": "귀엽다니요! 저는 어둠 속의 그것이라고요!",
  "story.ch3.opening.beingNice": "정말요? …그냥 해 주는 말이죠.",
  "story.ch3.opening.tussle": "대련 한판 해요. 무서운 게 뭔지 보여 줄게요.",
  "story.ch3.row.title": "문을 잘못 찾았다",
  "story.ch3.row.moved":
    "분신들이 다 옮겨 놨어요. 다들 자기 집 문을 못 찾아요.",
  "story.ch3.row.thisOne": "이 문이에요. 거의 확실해요.",
  "story.ch3.row.winThemBack": "이기면 얼굴을 돌려준대요. 준비됐어요?",
  "story.ch3.maze.title": "번졌다",
  "story.ch3.maze.echoesOnRoof":
    "옛 대련이 남긴 에코예요. 먼저 대련하고, 그다음 안 웃는 쪽을 찾아요.",
  "story.ch3.wick.title": "등불지기",
  "story.ch3.wick.scared": "저는 등불지기예요. 어둠이 무서워요.",
  "story.ch3.wick.why": "그래서 등불지기가 됐어요.",
  "story.ch3.wick.imWick": "저는 Wick이에요. 등불지기죠.",
  "story.ch3.wick.guard": "창문 좀 지켜 줄래요? 잠깐이면 돼요.",
  "story.ch3.wick.thanks": "불이 켜졌어요! 고마워요. 이제 덜 무서워요.",
  "story.ch3.wickLit.title": "이제 덜 무서워요",
  "story.ch3.teahouse.title": "쉿",
  "story.ch3.teahouse.which": "무슨 결말이요? Inkpurr 얘길 물었는데요!",
  "story.ch3.teahouse.hush": "네. 그리고 쉿. 찻집 규칙이에요.",
  "story.ch3.teahouse.oldFights":
    "저건 옛 대련이 남긴 에코예요. Inkpurr의 분신이 아니에요.",
  "story.ch3.workshop.title": "두고 간 것",
  "story.ch3.workshop.goodSide":
    "너무하네요. 본인보다 그림자가 더 잘 나왔어요.",
  "story.ch3.roof.title": "길 잃은 아이",
  "story.ch3.roof.never": "아무도 저를 무서워한 적이 없어요. 한 번도요.",
  "story.ch3.roof.lost": "어둠 속의 그것이 되고 싶었어요. 길 잃은 애 말고요.",
  "story.ch3.roof.foundMe": "그 랜턴이 저를 먼저 찾아 줬잖아요.",
  "story.ch3.roof.bitScary": "조금은 무서웠어요.",
  "story.ch3.roof.oh": "…아.",
  "story.ch3.roof.aBit": "조금요?!",
  "story.ch3.roof.lamplighter": "봐요. 등불지기가 등불을 몇 개 다시 켰어요.",
  "story.ch3.roof.lostOnce":
    "전에 미로에서 길을 잃었어요. 이걸 켜고 누가 오길 기다렸죠.",
  "story.ch3.yard.title": "어느 쪽?",
  "story.ch3.yard.welcome": "어서 와—",
  "story.ch3.yard.toThe": "—여기는—",
  "story.ch3.yard.name": "—등불 마당.",
  "story.ch3.yard.whichOne": "우리 중에 누굴 찾아?",
  "story.ch3.yard.boo": "왁.",
  "story.ch3.yard.aww": "…귀여워라.",
  "story.ch3.yard.shineTheLight":
    "대답하지 마요. 불을 비춰요. 그림자가 있는 쪽이 진짜예요.",
  "story.ch3.yard.litWhatICould":
    "켤 수 있는 건 다 켰어요. 그런데 자꾸 꺼지네요.",
  "story.ch3.shadow.title": "그림자는 딱 하나",
  "story.ch3.shadow.whichWasI": "…내가 어느 쪽이었지?",
  "story.ch3.shadow.copiesDont": "분신한테는 이게 없어요.",
  "story.ch3.shadow.thatsYou": "Inkpurr한테는 있어요. 그게 바로 Inkpurr예요.",
  "story.ch3.shadow.allAlong":
    "그림자는 처음부터 있었어요. 빛을 가져올 누군가가 필요했죠.",
  "story.ch3.shadow.whatever": "그게 뭐든 간에—",
  "story.ch3.shadow.hidesBetter": "—우리보다 더 잘 숨어.",
  "story.ch3.shadow.veryGood": "우리도 진짜 잘 숨는데.",
  "story.ch3.shadow.noNeedToHide": "우린 이제 안 숨어도 돼.",
  "story.ch3.shadow.meNow": "고마워, 예비용 나들. 이젠 내가 나로 있을게.",
  "story.ch3.note.mi": "미~",
  "story.ch3.note.witnesses": "팔 여덟. 등불 여덟. 목격자 여러분, 안녕.",
  "story.ch3.note.oneShadow":
    "등불이 모두 켜졌어요. 그림자는 누구나 딱 하나씩.",
  "story.ch3.noteBack":
    "“미”의 키퍼가 자기 음을 되찾았어요. 이제 셋, 남은 건 넷이에요.",
  "story.ch3.yawn.title": "말하다 말고",
  "story.ch3.yawn.notYet": "…아직은 아니에요.",
  "story.ch3.yawn.bo": "와—",
  "story.ch3.yawn.tea": "차 다 됐어요, 손니—",
  "story.ch3.yawn.sentence":
    "북쪽 구름에서 하품이 밀려왔어요. 아무도 말을 못 끝냈어요.",
  "story.keeper.hiding": "{title} · 숨는 중",
  "story.keeper.light.fetch": "꺼지기 전에 랜턴을 주워요!",
  "story.keeper.light.carry": "빛을 들고 찾아요. 그림자는 하나뿐이에요.",
  "story.keeper.light.hang": "저기! 때리지 마요. 기둥 옆에 가만히 서요.",
  "story.keeper.light.stay":
    "빛 밖으로 나가지 마요. 그림자 있는 쪽은 때리지 마요.",
  "story.keeper.light.back": "다시 빛 안으로!",
  "story.ch3.twin.duskveil": "왁. …어, 저네요.",
  "story.ch3.twin.shadopus": "팔 여덟, 팔 열여섯. 목격자는 없음.",
  "story.rule.random.c3": "분신들이 캐릭터를 골라 줘요. 라운드마다 새로!",
  "story.rule.noUltimate.c3": "찻집 규칙: 궁극기 금지. 쉿!",
  "story.line.c3LanternUp": "Duskveil: 랜턴 걸었어요. 그림자를 찾아요.",
  "story.line.c3Gone": "Shadopus: 보이죠? 이제 안 보이죠.",
  "story.line.c3WhichOne": "Inkpurr: 어느 게—",
  "story.line.c3WhichOneIs": "Inkpurr: —어느 게 진짜—",
  "story.line.c3Me": "Inkpurr: —나야?",
  "story.line.c3StopHitting":
    "Shadopus: 다 꺼졌어요. 그만 때려요. 빛을 가져와요!",
  "story.line.c3YouCarry": "Duskveil: 이거 들어요. 무서운 역할은 제가 할게요.",
  "story.line.c3RealOne": "Shadopus: 쉿. 그쪽이 진짜예요.",
  "story.line.c3Another": "Duskveil: 하나 더 있어요. 언제나 하나 더 있어요.",
  "story.line.c3StepsIn": "Inkpurr가 빛 속으로 걸어 들어와요.",
  "story.why.c3-t1": "Duskveil이 겁주고 싶대요. 한번 해 보게 해 줘요.",
  "story.why.c3-t2": "분신들이 얼굴을 바꿔 놨어요. 이기고 내 얼굴을 되찾아요.",
  "story.why.c3-s1": "Wick이 등을 켜는 동안 창문을 지켜요.",
  "story.why.c3-t4": "지붕에 에코가 있어요! 이긴 다음 안 웃는 고양이를 찾아요.",
  "story.why.c3-t5": "시끄러운 에코 둘. 조용한 찻집 하나. 궁극기 금지.",
  "story.why.c3-s2": "그림자를 두고 왔어요. 가서 찾아와요.",
  "story.why.c3-t7": "에코가 등불 마당의 문을 막고 있어요. 밝은 칸에 서요.",
  "story.why.c3-t8": "고양이 수십 마리. 그림자는 하나. 빛을 가져가요.",
  "story.encore.c3-t8": "Inkpurr의 공격이 60% 더 아파요.",
  "story.name.c3-t1": "왁!",
  "story.name.c3-t2": "나는 어느 쪽?",
  "story.name.c3-t4": "숨바꼭질",
  "story.name.c3-t5": "쉿. 찻집 규칙.",
  "story.name.c3-t7": "문 앞의 손들",
  "story.sofar.c3.one":
    "Inkpurr는 분신 속에 숨다가 자기를 잃어버렸어요. 우리가 찾아냈어요.",
  "story.sofar.c3.two":
    "더 잘 숨는 무언가가 있어요. 그리고 Mystowl은 뭔가 더 알고 있어요.",
  // Its stages, in a briefing's first line (story/stage-label.ts).
  "story.name.c3-t8": "그림자 있는 고양이",
  "story.name.c3-s1": "등불지기",
  "story.name.c3-s2": "두고 간 것",
};

export default lines;
