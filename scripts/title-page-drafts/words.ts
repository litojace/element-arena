/**
 * The drafts' words in Vietnamese and Spanish (the layouts are judged in
 * the longest two) and English. In the game they go through t() in all six.
 */
export type DraftLang = "en" | "vi" | "es";
type Line = Record<DraftLang, string>;
const line = (en: string, vi: string, es: string): Line => ({ en, vi, es });

export const UI = {
  wear: line("Wear it", "Đeo", "Ponérmelo"),
  worn: line("Wearing", "Đang đeo", "Puesto"),
  off: line("Take off", "Tháo ra", "Quitar"),
  owned: line("Yours", "Đã có", "Es tuyo"),
  fight: line("In a fight", "Trong trận", "En combate"),
  plaza: line("In the Plaza", "Ở Plaza", "En la Plaza"),
  tryOn: line("Try it on", "Ngắm thử", "Probar"),
  back: line("All titles", "Mọi danh hiệu", "Títulos"),
  medal: line("See the medal", "Xem huy chương", "Ver medalla"),
  raid: line("Go to raids", "Tới Raid", "Ir a raids"),
  spire: line("Go to the Spire", "Tới Spire", "Ir a la Spire"),
  play: line("Go play", "Vào trận", "A jugar"),
  pond: line("Go to the Plaza", "Ra Plaza", "Ir a la Plaza"),
  story: line("Open the story", "Mở cốt truyện", "Abrir historia"),
  ownBadge: line("Own badge", "Huy hiệu riêng", "Insignia propia"),
  lobby: line("In the Lobby", "Ở Sảnh", "En el Lobby"),
  shownIn: line(
    "Shows in: Lobby, Plaza, Profile, before and during a fight",
    "Hiện ở: Sảnh, Plaza, Hồ sơ, trước trận và trong trận",
    "Se ve en: Lobby, Plaza, perfil, antes y durante el combate",
  ),
  limited: line("Limited", "Giới hạn", "Limitado"),
  ended: line(
    "No longer given out. Whoever has it keeps it for good.",
    "Đã ngừng phát. Ai có rồi thì giữ luôn.",
    "Ya no se entrega. Quien lo tiene, se lo queda.",
  ),
  endedHead: line("No longer given out", "Đã ngừng phát", "Ya no se entregan"),
  hidden: line("A secret title", "Danh hiệu bí mật", "Título secreto"),
  hint: line("Hint", "Gợi ý", "Pista"),
  firstHead: line(
    "Your first title",
    "Danh hiệu đầu tiên nè",
    "Tu primer título",
  ),
  firstNote: line(
    "Win one and wear it right away.",
    "Đạt một cái là đeo được ngay.",
    "Consigue uno y póntelo ya.",
  ),
};

export const KINDS = {
  mine: line("Mine", "Của tôi", "Míos"),
  near: line("Almost there", "Sắp đạt", "Casi listos"),
  all: line("All", "Tất cả", "Todos"),
  badges: line("Own badge", "Huy hiệu riêng", "Con insignia"),
  arena: line("Arena", "Đấu trường", "Arena"),
  raid: line("Raids", "Raid", "Raids"),
  spire: line("Spire", "Spire", "Spire"),
  story: line("Story", "Cốt truyện", "Historia"),
  plaza: line("Plaza & pond", "Plaza, hồ cá", "Plaza y pesca"),
  champions: line("Champions", "Tướng", "Por luchador"),
  friends: line("Friends", "Bạn bè", "Amigos"),
  collection: line("Levels & sets", "Cấp, sưu tầm", "Nivel y colección"),
  events: line("Events", "Mùa, sự kiện", "Eventos"),
  secret: line("Secret", "Bí mật", "Secretos"),
};
export type Kind = keyof typeof KINDS;

/** Made-up hints, to show a secret's row: no real secret is told here. */
export const SECRET_HINTS: readonly Line[] = [
  line(
    "Somebody in the Plaza likes to be greeted twice.",
    "Ở Plaza có người thích được chào hai lần.",
    "Alguien en la Plaza quiere que lo saludes dos veces.",
  ),
  line(
    "Lose with style, then win with the same style.",
    "Thua cho đẹp, rồi thắng cũng đẹp y vậy.",
    "Pierde con estilo y gana con el mismo estilo.",
  ),
  line(
    "The Spire looks different to those who don't hurry.",
    "Ai leo Spire mà không vội sẽ thấy khác.",
    "La Spire se ve distinta si no tienes prisa.",
  ),
];

/** How each named achievement title is won (its English goal is shared data). */
export const GOALS: Record<string, readonly [vi: string, es: string]> = {
  "First Victory": ["Thắng một trận", "Gana una partida"],
  "Seasoned Brawler": ["Thắng 10 trận", "Gana 10 partidas"],
  "Arena Legend": ["Thắng 50 trận", "Gana 50 partidas"],
  Flawless: [
    "Thắng trận mà không thua hiệp nào",
    "Gana sin perder ni una ronda",
  ],
  "Comeback Kid": [
    "Thua hai hiệp đầu rồi lội ngược dòng thắng",
    "Gana tras perder las dos primeras rondas",
  ],
  "Combo Artist": [
    "Tung 5 combo đặc trưng trong một trận",
    "Haz 5 combos de autor en una partida",
  ],
  "Dynamic Duo": ["Thắng 10 trận đội", "Gana 10 partidas en equipo"],
  "Bot Breaker": ["Hạ một bot Khó", "Vence a un bot Difícil"],
  "Sworn Rivals": [
    "Đấu 10 trận với cùng một người",
    "Juega 10 partidas contra la misma persona",
  ],
  "Elemental Master": [
    "Thắng với 8 tướng khác nhau",
    "Gana con 8 luchadores distintos",
  ],
  "Good Sport": ["Được khen 50 lần sau trận", "Recibe 50 honores"],
  "Rival Slayer": [
    "Thắng người từng hạ bạn 3 lần",
    "Vence a quien te ganó 3 veces",
  ],
  "Weekend Champion": ["Vô địch Cúp Cuối Tuần", "Gana una Copa del Finde"],
  "Twice Mythic": [
    "Có cả hai skin Thần thoại của một tướng",
    "Ten los dos Míticos de un luchador",
  ],
  "Rule Bender": [
    "Xong 4 thử thách tuần của Spire",
    "Completa 4 retos semanales de la Spire",
  ],
  "Eighth Note": ["Chơi hết cốt truyện", "Termina la historia"],
  Founder: [
    "Ủng hộ game bằng gói Sáng Lập",
    "Apoya el juego con el Pack Fundador",
  ],
  "Better Together": [
    "Thắng raid hoặc một tầng Spire cùng một người bạn",
    "Gana una raid o un piso de la Spire con un amigo",
  ],
  "Squad Goals": [
    "Thắng cùng lúc với hai người bạn trở lên",
    "Gana con dos amigos o más a la vez",
  ],
  "Partners in Climb": [
    "Qua tầng 10 của Spire cùng bạn",
    "Supera el piso 10 de la Spire con un amigo",
  ],
  "Dream Team": [
    "Hạ đủ 7 boss raid cùng bạn bè",
    "Vence a los 7 jefes con amigos",
  ],
  Inseparable: [
    "Thắng cùng bạn trong 30 ngày khác nhau",
    "Gana con un amigo en 30 días distintos",
  ],
};
/** Goals by rule: `{n}` a number, `{who}` a champion's or boss's name. */
export const RULES = {
  spire: line(
    "Spire floor {n}",
    "Qua tầng {n} của Spire",
    "Supera el piso {n} de la Spire",
  ),
  level: line("Reach level {n}", "Lên cấp {n}", "Llega al nivel {n}"),
  rank: line(
    "{n} ranked points",
    "Đạt {n} điểm đấu hạng",
    "Consigue {n} puntos de rango",
  ),
  rankStart: line(
    "Play a ranked match",
    "Đánh một trận đấu hạng",
    "Juega una partida de rango",
  ),
  medals: line("Earn {n} medals", "Gom {n} huy chương", "Reúne {n} medallas"),
  mastery: line(
    "Play 60 matches with {who}",
    "Đánh 60 trận với {who}",
    "Juega 60 partidas con {who}",
  ),
  story: line(
    "Win over {who} in the story",
    "Dỗ được {who} trong cốt truyện",
    "Gánate a {who} en la historia",
  ),
  storyWaits: line(
    "Waits in Story mode",
    "Chờ bạn trong Cốt truyện",
    "Te espera en la Historia",
  ),
  section: line(
    "Finish every medal of {who}",
    "Gom đủ huy chương khu {who}",
    "Completa las medallas de {who}",
  ),
  oldRank: line(
    "A rank from the first seasons",
    "Bậc hạng của những mùa đầu",
    "Un rango de las primeras temporadas",
  ),
  farm: line(
    "From the old Farm",
    "Từ Nông trại ngày xưa",
    "De la antigua Granja",
  ),
};
