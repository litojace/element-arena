/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import c1 from "./c1-ko";
import c2 from "./c2-ko";
import c3 from "./c3-ko";
import c4 from "./c4-ko";
import c5 from "./c5-ko";
import c6 from "./c6-ko";
import c7 from "./c7-ko";
import type { story } from "./en";
import finale from "./finale-ko";

const lines: Lines<typeof story> = {
  ...c1,
  ...c2,
  ...c3,
  ...c4,
  ...c5,
  ...c6,
  ...c7,
  ...finale,

  "story.comic.label": "스토리",
  "story.comic.skip": "건너뛰기",
  "story.comic.auto": "자동",
  "story.comic.back": "이전",
  "story.comic.next": "다음",
  "story.comic.you": "나",

  "story.title.ally": "아군",
  "story.escort.mortar": "절구",
  "story.echo.name": "{name} 에코",
  "story.rule.noUltimate": "이 스테이지는 궁극기 금지.",
  "story.keeper.count": "페이즈 진행도",
  "story.hud.wave.one": "{wave}/{waves}웨이브 · 에코 {n}",
  "story.hud.wave.other": "{wave}/{waves}웨이브 · 에코 {n}",
  "story.hud.echoes.one": "남은 에코 {n}",
  "story.hud.echoes.other": "남은 에코 {n}",
  "story.hud.beat": "에코를 전부 쓰러뜨려요!",
  "story.brief.label": "스테이지 안내",
  "story.brief.waves.one":
    "에코 한 무리: 캐릭터의 복제본이라 스킬도 전부 써요. 모두 돌려보내요.",
  "story.brief.waves.other":
    "에코 {n}웨이브: 캐릭터의 복제본이라 스킬도 전부 써요. 모두 돌려보내요.",
  "story.rule.turbo": "스킬이 두 배 빨리 돌아와요.",
  "story.rule.glass": "모든 공격이 50% 더 아파요.",
  "story.rule.orbs": "오브가 두 배 자주 나와요.",
  "story.rule.crown": "가운데 원을 혼자 지키면 라운드 승리.",
  "story.rule.random": "깜짝! 라운드마다 랜덤 캐릭터.",
  "story.rule.speed": "모두가 훨씬 빨리 달려요.",
  "story.rule.giants": "모두 거대해 보여요. 공격 범위는 그대로예요.",
  "story.rule.rush": "보석을 주워 집으로 가져와요.",
  "story.rule.crown-chase": "움직이는 원을 혼자 지키면 라운드 승리.",
  "story.rule.meteor-mayhem": "별이 떨어져요. 표시된 원을 피해요!",
  "story.rule.ultimate-overload": "궁극기가 네 배 빨리 차요.",

  "story.result.kicker": "스토리 · {chapter}장 · {stage}",
  "story.result.kickerFinale": "스토리 · {finale} · {stage}",
  "story.stage.main": "스테이지 {n}",
  "story.stage.side": "서브 스테이지 {n}",
  "story.stage.encore": "{stage} · 앙코르",
  "story.result.cleared": "스테이지 클리어!",
  "story.result.lost": "이번엔 아쉽네요.",
  "story.result.saving": "별 저장 중…",
  "story.result.saved": "별 저장 완료.",
  "story.result.lostNote": "잃은 건 없어요. 언제든 다시 도전해요.",
  "story.result.unavailable":
    "이번엔 별을 저장하지 못했어요. 다시 이기면 남길 수 있어요.",
  "story.result.new": "NEW",
  "story.result.time": "시간 {time}",
  "story.result.firstClear": "첫 클리어",
  "story.result.xp": "+{n} XP",
  "story.result.again": "다시 하기",
  "story.result.leave": "나가기",
  "story.result.stars": "별 {n}/3",
  "story.goal.clear": "스테이지 클리어",
  "story.goal.under": "{s}초 안에 승리",
  "story.goal.lastWaveUnder": "마지막 웨이브를 {s}초 안에 처치",
  "story.goal.eachWaveUnder": "모든 웨이브를 {s}초 안에 처치",
  "story.goal.noDown": "한 번도 쓰러지지 않기",
  "story.goal.teamNoDown": "우리 편 아무도 쓰러지지 않기",
  "story.goal.allyNoDown": "{names} 쓰러지지 않게 하기",
  "story.goal.everyRound": "모든 라운드 승리",
  "story.goal.roundAbove": "체력 {pct}% 초과로 한 라운드 승리",
  "story.goal.roundFromBelow": "체력 {pct}% 미만까지 떨어지고도 라운드 승리",
  "story.goal.allKos": "한 라운드에 적을 전부 직접 쓰러뜨리기",
  "story.goal.roundsOnCircle": "모든 라운드를 원 점령으로 승리",
  "story.goal.ultimate": "궁극기 {n}회 적중",
  "story.goal.teamUltimates": "우리 편 모두 궁극기를 맞힌 라운드 승리",
  "story.goal.noUltimate": "궁극기 없이 승리",
  "story.goal.hazardHits.one": "필드 함정에 1번 넘게 안 맞기",
  "story.goal.hazardHits.other": "필드 함정에 {n}번 넘게 안 맞기",
  "story.goal.hazardNone": "필드 함정에 한 번도 안 맞기",
  "story.goal.hazardOnEnemy": "필드 함정으로 적 {n}회 맞히기",
  "story.goal.dodgeBorrowed": "대장이 빌려 쓰는 기술에 한 번도 안 맞기",
  "story.goal.pillars.grumblecrag": "Cragmuff의 돌진을 기둥으로 {n}번 유도하기",
  "story.goal.pillars.tidewyrm": "Tidelotl을 섬에 {n}번 좌초시키기",
  "story.goal.pillars.gloomshade": "랜턴 직접 {n}번 다시 켜기",
  "story.goal.pillars.somnara": "정답 룬을 직접 {n}번 밟기",
  "story.goal.pillars.prismatail": "보호막을 깨는 빛 {n}번 이어 주기",
  "story.goal.pillars.emberwing": "화로 직접 {n}번 켜기",
  "story.goal.pillars.storm-twins": "내 극성 표식 {n}번 상쇄하기",
  "story.goal.feat.grumblecrag":
    "Cragmuff의 돌진을 전부 기둥으로 유도하기 (3번 이상)",
  "story.goal.feat.tidewyrm": "Tidelotl 4번 좌초시키기",
  "story.goal.feat.gloomshade": "내 손으로 분신 안 치기",
  "story.goal.feat.somnara": "룬 실수도 시간 초과도 없이 꿈 풀기",
  "story.goal.feat.prismatail": "8초 안에 보호막 깨기 3번",
  "story.goal.feat.emberwing": "이륙 20초 안에 Lumiwick 떨어뜨리기 3번",
  "story.goal.feat.storm-twins": "쌍둥이를 2초 안에 연달아 쓰러뜨리기",
  "story.goal.firstTry": "키퍼의 마지막 기술을 한 번에 깨기",
  "story.goal.answer.bubbles": "대장의 거품 {n}번 터뜨리기",
  "story.goal.answer.polarity": "우리 편 옆에서 극성 {n}번 상쇄하기",
  "story.goal.answer.dive": "급강하 직후의 대장 {n}번 맞히기",
  "story.goal.skillHits.none": "{skill} 한 번도 안 맞기",
  "story.goal.skillHits.one": "{skill}에 1번 넘게 안 맞기",
  "story.goal.skillHits.other": "{skill}에 {n}번 넘게 안 맞기",
  "story.goal.skillHitsRound.none": "{skill} 안 맞고 한 라운드 승리",
  "story.goal.skillHitsRound.one": "{skill}에 1번 넘게 안 맞고 한 라운드 승리",
  "story.goal.skillHitsRound.other":
    "{skill}에 {n}번 넘게 안 맞고 한 라운드 승리",
  "story.goal.bankGems": "한 라운드에 보석 {n}개 직접 저장",
  "story.goal.bankGemsKept":
    "한 라운드에 보석 {n}개 직접 저장, 하나도 안 떨어뜨리기",
  "story.goal.orbs": "오브 {n}개 줍기",
  "story.goal.orbsRound": "한 라운드에 오브 {n}개 줍기",
  "story.goal.noDash": "대시 없이 승리",
  "story.goal.noDashRound": "대시 없이 한 라운드 승리",
  "story.goal.kosWithin": "적 {n}명을 {s}초 안에 연달아 쓰러뜨리기",
  "story.goal.roundElements": "서로 다른 속성으로 {n}라운드 승리",
  "story.goal.escortAbove.mortar": "절구 체력을 끝까지 {pct}% 넘게 지키기",
  "story.goal.escortAbove.fawnfare": "그 아이 체력을 끝까지 {pct}% 넘게 지키기",
  "story.goal.noNoteMissed": "음을 하나도 놓치지 않기",
  "story.goal.bumpBack": "박치기를 받으면 0.5초 안에 되받아 주기",
  "story.goal.landsUnder": "{s}초 안에 박치기 맞아 주기",
  "story.goal.championOf": "{names}(으)로 승리",

  // Knockout finishes.
  "shop.preview.kind.knockout": "KO 연출",
  "shop.reward.woolly-boulder-finish": "복슬 바위",
  "shop.reward.woolly-boulder-finish.text":
    "KO시키면 복슬복슬한 바위가 떨어져요. 거의 다 털인데 Cragmuff는 산이라고 우겨요",
  "shop.reward.royal-bubble-finish": "로열 버블",
  "shop.reward.royal-bubble-finish.text":
    "KO시키면 왕명에 따라 거품이 상대를 들어 올리고 퐁 터져요. Tidelotl은 퍼레이드래요",
  "shop.reward.copycat-splat-finish": "짝퉁냥 철퍼덕",
  "shop.reward.copycat-splat-finish.text":
    "KO시키면 잉크 고양이 셋이 튀어나와 포즈를 잡아요. Inkpurr는 진짜는 없다고 맹세해요",
  "shop.reward.nap-time-finish": "낮잠 시간",
  "shop.reward.nap-time-finish.text":
    "KO시키면 방석과 이불, 작은 코골이까지 챙겨 줘요. Snoozaku는 이게 힐링이래요",
  "shop.reward.curtain-call-finish": "커튼콜",
  "shop.reward.curtain-call-finish.text":
    "KO시키면 무지개와 조명, 장미가 쏟아져요. Prismell은 퇴장에도 박수가 필요하대요",
  "shop.reward.lights-out-finish": "소등 시간",
  "shop.reward.lights-out-finish.text":
    "KO시키면 작은 등불이 촛불처럼 후 불어 꺼요. Lumiwick은 소원을 빌래요",
  "shop.reward.bad-hair-day-finish": "폭탄 머리",
  "shop.reward.bad-hair-day-finish.text":
    "KO시키면 쌍둥이가 새 머리를 해 줘요. 공짜예요, 전기만 조금 들어요",
  "fighters.slot.knockout": "KO",
  "fighters.slot.none.knockout": "KO 연출 없음",
  "fighters.wardrobe.emptyStory":
    "스토리 모드에서 얻어요. 챕터의 별을 전부 모으면 그 키퍼의 KO 연출이 와요.",
  "results.slot.knockout": "KO 연출",
};
export default lines;
