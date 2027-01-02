import type { LadderId } from "./ladders";

/** The drafts' words. The pictures need three languages; the names of new
 *  ranks and titles are in all six (docs/rankings-2-0.md prints them). */
export type DraftLang = "en" | "vi" | "es";
type Six = Record<DraftLang | "zh" | "ja" | "ko", string>;
type Words = Record<DraftLang, string>;
const six = (
  en: string,
  vi: string,
  es: string,
  zh: string,
  ja: string,
  ko: string,
): Six => ({ en, vi, es, zh, ja, ko });
const w = (en: string, vi: string, es: string): Words => ({ en, vi, es });

/** New names only: the others are the game's own titles. */
export const NEW_NAMES: Record<string, Six> = {
  "Warm-Up": six(
    "Warm-Up",
    "Khởi Động",
    "Calentando",
    "热身中",
    "準備運動",
    "몸풀기",
  ),
  "Good Week": six(
    "Good Week",
    "Tuần Ngon Lành",
    "Semana rica",
    "这周不错",
    "いい感じの週",
    "알찬 한 주",
  ),
  "Big Week": six(
    "Big Week",
    "Tuần Bung Nóc",
    "Semanón",
    "超棒一周",
    "神回ウィーク",
    "폼 미친 한 주",
  ),
  "Perfect Week": six(
    "Perfect Week",
    "Tuần Hoàn Hảo",
    "Semana redonda",
    "满分一周",
    "パーフェクトな週",
    "완벽한 한 주",
  ),
  "Doorbell Ringer": six(
    "Doorbell Ringer",
    "Kẻ Bấm Chuông",
    "Tocatimbres",
    "按门铃的",
    "ピンポン係",
    "초인종 담당",
  ),
  "Boss Botherer": six(
    "Boss Botherer",
    "Chuyên Quấy Boss",
    "Molestajefes",
    "专烦Boss",
    "ボスいじり担当",
    "보스 귀찮게 하기",
  ),
  "Boss Headache": six(
    "Boss Headache",
    "Nỗi Đau Đầu Của Boss",
    "Dolor de jefes",
    "Boss的头疼事",
    "ボスの頭痛のタネ",
    "보스의 두통",
  ),
  "Boss Nightmare": six(
    "Boss Nightmare",
    "Ác Mộng Của Boss",
    "Pesadilla de jefes",
    "Boss的噩梦",
    "ボスの悪夢",
    "보스의 악몽",
  ),
  "Good Egg": six(
    "Good Egg",
    "Người Tốt Việc Tốt",
    "Buena gente",
    "小好人",
    "いい子",
    "착한 애",
  ),
  "Ray of Sunshine": six(
    "Ray of Sunshine",
    "Cục Nắng",
    "Solecito",
    "小太阳",
    "ひだまり",
    "햇살 그 자체",
  ),
  "Everybody's Favorite": six(
    "Everybody's Favorite",
    "Ai Cũng Quý",
    "Te quiere todo el mundo",
    "人见人爱",
    "みんなの推し",
    "모두의 최애",
  ),
  "Creature of Habit": six(
    "Creature of Habit",
    "Chăm Thấy Ghét",
    "Animal de costumbres",
    "打卡达人",
    "皆勤の生き物",
    "출석 요정",
  ),
  "Clockwork Paws": six(
    "Clockwork Paws",
    "Đều Như Đồng Hồ",
    "Patitas de reloj",
    "准点小爪",
    "時計じかけの肉球",
    "칼같은 발바닥",
  ),
  // The game names these two already, as a frame and a victory
  // (shop.reward.besties-frame, high-five-finale); a rank drops the "frame".
  Besties: six(
    "Besties",
    "Đôi Bạn Thân",
    "Mejores Amigos",
    "死党",
    "親友",
    "단짝",
  ),
  "High Five": six(
    "High Five",
    "Đập Tay Ăn Mừng",
    "Choca Esos Cinco",
    "击掌庆祝",
    "ハイタッチ",
    "하이파이브",
  ),
  // The achievements' milestones (docs/achievements-2-0.md), as they are there.
  "Shelf Starter": six(
    "Shelf Starter",
    "Mới Mở Hàng",
    "Estrenando vitrina",
    "开张大吉",
    "メダル棚デビュー",
    "진열장 개시",
  ),
  "Medal Magnet": six(
    "Medal Magnet",
    "Nam Châm Huy Chương",
    "Imán de medallas",
    "奖牌磁铁",
    "メダル磁石",
    "메달 자석",
  ),
  Overachiever: six(
    "Overachiever",
    "Con Nhà Người Ta",
    "Matrícula de honor",
    "别人家的孩子",
    "やりこみの鬼",
    "모범생 그 자체",
  ),
  "Main Character": six(
    "Main Character",
    "Nhân Vật Chính",
    "Prota total",
    "主角光环",
    "主人公補正",
    "주인공 버프",
  ),
  "Nothing Left to Prove": six(
    "Nothing Left to Prove",
    "Hết Gì Để Chứng Minh",
    "Nada que demostrar",
    "没什么好证明的了",
    "もう証明いらず",
    "더 증명할 게 없음",
  ),
};
export type PageId =
  "mine" | "pvp" | "champions" | Exclude<LadderId, "kindness">;
export const PAGES: Record<PageId, Words> = {
  mine: w("My ranks", "Của tôi", "Mis rangos"),
  week: w("This week", "Tuần này", "Esta semana"),
  pvp: w("PvP", "Đấu hạng", "PvP"),
  collector: w("Medals", "Huy chương", "Medallas"),
  champions: w("Champions", "Tướng", "Campeones"),
  raids: w("Raids", "Raid", "Raids"),
  spire: w("The Spire", "Spire", "La Spire"),
  fishing: w("Fishing", "Câu cá", "Pesca"),
  friends: w("Together", "Cùng bạn bè", "Con amigos"),
};
/** What a count is, under its number. */
export const UNITS: Record<LadderId | "wins", Words> = {
  week: w("{n} stars", "{n} sao", "{n} estrellas"),
  collector: w("{n} medals", "{n} huy chương", "{n} medallas"),
  raids: w("{n} stars", "{n} sao", "{n} estrellas"),
  spire: w("Floor {n}", "Tầng {n}", "Piso {n}"),
  fishing: w("{n} kinds", "{n} loài", "{n} especies"),
  friends: w("{n} days", "{n} ngày", "{n} días"),
  kindness: w("{n} people", "{n} người", "{n} personas"),
  wins: w("{n} wins", "{n} trận thắng", "{n} victorias"),
};
export const UI = {
  title: w("Ranks", "Xếp hạng", "Rangos"),
  ladder: w("Ranks", "Bậc", "Rangos"),
  bosses: w("Bosses", "Boss", "Jefes"),
  friends: w("Friends", "Bạn bè", "Amigos"),
  everyone: w("Everyone", "Mọi người", "Todos"),
  race: w("Weekly race", "Đua tuần", "Carrera semanal"),
  you: w("You", "Bạn", "Tú"),
  next: w(
    "{n} more for {rank}",
    "Còn {n} nữa là {rank}",
    "{n} más para {rank}",
  ),
  top: w(
    "Top rank. Nowhere left to climb!",
    "Kịch trần rồi, hết chỗ leo!",
    "Rango máximo. ¡No queda más!",
  ),
  /** Your row, instead of a place, in a board's lower half. */
  catch: w(
    "{n} more to catch {name}",
    "Thêm {n} là bắt kịp {name}",
    "{n} más y alcanzas a {name}",
  ),
  best: w("Your best: {n}", "Kỷ lục của bạn: {n}", "Tu récord: {n}"),
  ends: w("Ends in 2d 5h", "Còn 2 ngày 5h", "Quedan 2 d 5 h"),
  closed: w(
    "Everyone's board opens when the crowd shows up",
    "Bảng Mọi người mở khi đông vui hơn",
    "El tablón de todos abre cuando haya más gente",
  ),
  closedNote: w(
    "Meanwhile, your ranks and your friends are right here.",
    "Trong lúc chờ: leo bậc của mình, so kè với bạn bè nha.",
    "Mientras tanto: sube de rango y pícate con tus amigos.",
  ),
  seeFriends: w("See friends", "Xem bạn bè", "Ver amigos"),
  solo: w("Solo", "Một mình", "En solitario"),
  party: w("Party", "Theo nhóm", "En grupo"),
  badge: w("Badge", "Huy hiệu", "Insignia"),
  titleWord: w("Title", "Danh hiệu", "Título"),
  starKey: w(
    "3 stars: win, nobody down, in time",
    "3 sao: thắng, không ai gục, kịp giờ",
    "3 estrellas: ganar, sin caídas, a tiempo",
  ),
  none: w("Not yet", "Chưa có", "Aún no"),
  today: w("Today's 5 stars", "5 sao hôm nay", "Las 5 de hoy"),
  kind: w("Kind people", "Tử tế", "Buena onda"),
  kindNote: w(
    "Different people who honored you. Nobody is ranked against anybody here.",
    "Số người khác nhau đã khen bạn. Chỗ này không so ai hơn ai.",
    "Personas distintas que te han felicitado. Aquí no se compara a nadie.",
  ),
  days: w("Wins with friends", "Thắng cùng bạn bè", "Victorias con amigos"),
  back: w("All ranks", "Tất cả", "Todos"),
};
/** The five things a day's stars come from. */
export const DAY_STARS: Words[] = [
  w("1 match", "1 trận", "1 combate"),
  w("1 raid", "1 raid", "1 raid"),
  w("1 floor", "1 tầng", "1 piso"),
  w("1 stage", "1 màn truyện", "1 fase"),
  w("1 Plaza goal", "1 việc Plaza", "1 meta"),
];
