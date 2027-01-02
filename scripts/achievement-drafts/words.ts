import type { AchievementSection } from "../../packages/shared/src/achievements/types";

/**
 * The drafts' words: English, Vietnamese and Spanish (the longest two are
 * what the layouts are judged in). In the game they go through t() with all
 * six languages; the milestones' titles have all six here.
 */
export type DraftLang = "en" | "vi" | "es";
type Line = Record<DraftLang, string>;
const line = (en: string, vi: string, es: string): Line => ({ en, vi, es });

export const UI = {
  tab: line("Medals", "Thành tích", "Logros"),
  all: line("All", "Tất cả", "Todo"),
  near: line("Almost there", "Sắp xong", "Casi listos"),
  easy: line("Easy to hard", "Dễ đến khó", "De fácil a difícil"),
  todo: line("Not done", "Chưa xong", "Pendientes"),
  sort: line("Sort", "Sắp xếp", "Ordenar"),
  claim: line("Claim", "Nhận", "Cobrar"),
  claimAll: line("Claim all", "Nhận hết", "Cobrar todo"),
  waiting: line(
    "{n} waiting for you",
    "{n} món đang chờ bạn",
    "{n} te esperan",
  ),
  nothing: line(
    "Next gift at {n} medals",
    "Mốc quà kế: {n} huy chương",
    "Próximo regalo: {n} medallas",
  ),
  medals: line("medals", "huy chương", "medallas"),
  gift: line("Gift shelf", "Kệ quà theo mốc", "Estante de regalos"),
  open: line("See all", "Xem hết", "Ver todo"),
  gifts: line("Gift shelf", "Kệ quà", "Regalos"),
  lastNeeds: line(
    "Also: the Spire's summit, and all 7 bosses solo without going down",
    "Thêm: lên đỉnh tháp, và một mình hạ cả 7 boss không gục",
    "Además: la cima de la Torre y los 7 jefes en solitario sin caer",
  ),
  done: line("Done", "Xong", "Hecho"),
  title: line("Title", "Danh hiệu", "Título"),
  look: line("A look", "Đồ diện", "Un look"),
  step: line("Step {n} of {of}", "Bậc {n}/{of}", "Nivel {n} de {of}"),
  profileLink: line(
    "See all medals in the Journey",
    "Xem hết trong Lộ trình",
    "Ver todas en la Travesía",
  ),
};

export const SECTIONS: Record<AchievementSection, Line> = {
  "first-steps": line("First steps", "Khởi động", "Primeros pasos"),
  battle: line("Battle", "Đấu trường", "Combate"),
  champions: line("Champions", "Tướng", "Luchadores"),
  raids: line("Raids", "Raid", "Raids"),
  spire: line("The Spire", "Tháp", "La Torre"),
  story: line("Story", "Cốt truyện", "Historia"),
  plaza: line("Plaza", "Plaza", "Plaza"),
  friends: line("Friends", "Bạn bè", "Amigos"),
};

/** Name and goal of each card ("{n}": the step's count). */
export const CARDS: Record<string, [Line, Line]> = {
  "first-win": [
    line("First blood, politely", "Thắng trận đầu", "Primera victoria"),
    line("Win a match", "Thắng 1 trận bất kỳ", "Gana una partida"),
  ],
  "a-bit-of-everything": [
    line("A bite of everything", "Món gì cũng thử", "Probar de todo"),
    line(
      "Play {n} of: match, raid, Spire, story, Plaza",
      "Chơi {n} trong 5 món: đấu, boss, tháp, truyện, Plaza",
      "Juega {n} de 5: partida, raid, Torre, historia, Plaza",
    ),
  ],
  "first-friend": [
    line("Plus one", "Có bạn rồi nè", "Ya somos dos"),
    line("Add {n} friend", "Kết bạn với {n} người", "Añade a {n} amigo"),
  ],
  "mission-days": [
    line("Nothing left on the list", "Dọn sạch nhiệm vụ", "Lista terminada"),
    line(
      "Finish every daily mission on {n} days",
      "Xong hết nhiệm vụ ngày trong {n} ngày",
      "Completa todas las misiones diarias {n} días",
    ),
  ],
  wins: [
    line("Winning habit", "Thắng quen tay", "Ya es costumbre"),
    line(
      "Win {n} matches against people",
      "Thắng {n} trận với người thật",
      "Gana {n} partidas contra personas",
    ),
  ],
  flawless: [
    line("Not a scratch", "Không rớt hiệp nào", "Ni un rasguño"),
    line(
      "Win without dropping a round",
      "Thắng mà không thua hiệp nào",
      "Gana sin perder ninguna ronda",
    ),
  ],
  "combo-artist": [
    line("Combo Artist", "Nghệ sĩ combo", "Artista del combo"),
    line(
      "Land {n} signature combos in one match",
      "Tung {n} combo đặc trưng trong một trận",
      "Conecta {n} combos en una partida",
    ),
  ],
  "bot-breaker": [
    line("Bot Breaker", "Khắc tinh của bot", "Rompebots"),
    line("Beat a Hard bot", "Hạ bot Khó", "Vence a un bot difícil"),
  ],
  rivals: [
    line("Sworn Rivals", "Kỳ phùng địch thủ", "Rivales jurados"),
    line(
      "Play the same person {n} times",
      "Gặp cùng một người {n} trận",
      "Juega {n} veces contra la misma persona",
    ),
  ],
  "rival-slayer": [
    line("Rival Slayer", "Hạ gục kình địch", "Cazarrivales"),
    line(
      "Beat your rival of the day",
      "Thắng kình địch của ngày",
      "Vence a tu rival del día",
    ),
  ],
  comeback: [
    line("Comeback Kid", "Lội ngược dòng", "Remontada"),
    line(
      "Win after losing the first two rounds",
      "Thua hai hiệp đầu mà vẫn thắng",
      "Gana tras perder las dos primeras rondas",
    ),
  ],
  streak: [
    line("On a roll", "Chuỗi thắng", "En racha"),
    line(
      "Win {n} in a row against people",
      "Thắng liền {n} trận với người thật",
      "Gana {n} seguidas contra personas",
    ),
  ],
  "weekend-cup": [
    line("Cup night", "Cúp cuối tuần", "Noche de Copa"),
    line(
      "Win a Weekend Cup",
      "Vô địch một Cúp cuối tuần",
      "Gana una Copa de fin de semana",
    ),
  ],
  "rank-road": [
    line("Up the rank road", "Leo hạng", "Camino de rangos"),
    line("Reach rank {rank}", "Lên hạng {rank}", "Llega al rango {rank}"),
  ],
  "win-with": [
    line(
      "Plays well with others",
      "Tướng nào cũng thắng",
      "Gano con cualquiera",
    ),
    line(
      "Win with {n} different fighters",
      "Thắng với {n} tướng khác nhau",
      "Gana con {n} luchadores distintos",
    ),
  ],
  "bronze-mastery": [
    line("Getting to know you", "Quen mặt cả đội", "Conociendo al equipo"),
    line(
      "Reach Bronze mastery with {n} champions",
      "Thông thạo Đồng với {n} tướng",
      "Maestría Bronce con {n} luchadores",
    ),
  ],
  "crystal-mastery": [
    line("Crystal clear", "Thuộc nằm lòng", "Maestría de cristal"),
    line(
      "Reach Crystal mastery with {n} champions",
      "Thông thạo Pha lê với {n} tướng",
      "Maestría Cristal con {n} luchadores",
    ),
  ],
  "twice-mythic": [
    line("Twice Mythic", "Huyền thoại nhân đôi", "Doble mítico"),
    line(
      "Own both Mythical skins of one fighter",
      "Có cả hai skin Thần thoại của một tướng",
      "Consigue las dos skins míticas de un luchador",
    ),
  ],
  "bosses-beaten": [
    line("Boss tour", "Điểm danh boss", "Gira de jefes"),
    line(
      "Beat {n} different bosses",
      "Hạ {n} boss khác nhau",
      "Vence a {n} jefes distintos",
    ),
  ],
  "bosses-thrice": [
    line("Regular visitor", "Khách quen của boss", "Visita habitual"),
    line(
      "Beat {n} bosses 3 times each",
      "Hạ {n} boss, mỗi con 3 lần",
      "Vence a {n} jefes 3 veces cada uno",
    ),
  ],
  "bosses-ten": [
    line("They know my name", "Boss nhớ mặt", "Ya me conocen"),
    line(
      "Beat {n} bosses 10 times each",
      "Hạ {n} boss, mỗi con 10 lần",
      "Vence a {n} jefes 10 veces cada uno",
    ),
  ],
  "raid-clears": [
    line("Boss Hunter", "Thợ săn boss", "Cazajefes"),
    line("Win {n} raids", "Thắng {n} raid", "Gana {n} raids"),
  ],
  "boss-jobs": [
    line("Right paws for the job", "Đúng người đúng việc", "Patitas a la obra"),
    line(
      "Finish {n} bosses' special jobs",
      "Xong việc riêng của {n} boss",
      "Completa el encargo de {n} jefes",
    ),
  ],
  "boss-feats": [
    line("Showing off", "Màn trình diễn", "Puro lucimiento"),
    line(
      "Pull off {n} bosses' feats",
      "Làm được kỳ tích của {n} boss",
      "Logra la hazaña de {n} jefes",
    ),
  ],
  "no-downs": [
    line("Nobody naps", "Không ai nằm sàn", "Nadie al suelo"),
    line(
      "Beat {n} bosses with nobody going down",
      "Hạ {n} boss mà không ai gục",
      "Vence a {n} jefes sin que nadie caiga",
    ),
  ],
  "boss-speed": [
    line("In a hurry", "Đánh nhanh về sớm", "Con prisa"),
    line(
      "Beat {n} bosses solo, against the clock",
      "Một mình hạ {n} boss trong giờ quy định",
      "Vence a {n} jefes en solitario y a tiempo",
    ),
  ],
  "boss-solo": [
    line("Just me, thanks", "Một mình cân hết", "Yo solo, gracias"),
    line(
      "Beat {n} bosses solo without going down",
      "Một mình hạ {n} boss, không gục lần nào",
      "Vence a {n} jefes en solitario sin caer",
    ),
  ],
  "spire-climb": [
    line("Mind the stairs", "Leo tháp", "Escalera arriba"),
    line("Clear floor {n}", "Qua tầng {n}", "Supera el piso {n}"),
  ],
  "spire-weekly": [
    line("Rules? Bent.", "Luật tuần này", "Reglas dobladas"),
    line(
      "Finish {n} weekly challenges",
      "Xong {n} thử thách tuần",
      "Completa {n} retos semanales",
    ),
  ],
  keepers: [
    line("Keepers' friend", "Bạn của các Hộ Vệ", "Amigo Guardián"),
    line("Calm {n} Keepers", "Dỗ dành {n} Hộ Vệ", "Calma a {n} Guardianes"),
  ],
  "gold-chapters": [
    line("Gold all over", "Chương nào cũng vàng", "Todo dorado"),
    line(
      "Earn {n} gold chapter stamps",
      "Có {n} con dấu chương vàng",
      "Consigue {n} sellos dorados",
    ),
  ],
  finale: [
    line("The Eighth Note", "Nốt thứ tám", "La octava nota"),
    line("Finish the story", "Đi hết cốt truyện", "Termina la historia"),
  ],
  "fish-kinds": [
    line("Fish album", "Sổ cá", "Álbum de peces"),
    line(
      "Catch {n} kinds of fish",
      "Câu được {n} loài cá",
      "Pesca {n} especies",
    ),
  ],
  "plaza-days": [
    line("Plaza regular", "Dân chơi Plaza", "De paseo por la Plaza"),
    line(
      "Finish a Plaza goal on {n} days",
      "Xong mục tiêu Plaza trong {n} ngày",
      "Cumple un objetivo de la Plaza {n} días",
    ),
  ],
  "steady-paws": [
    line("Steady Paws", "Tay vững như bàn thạch", "Pulso firme"),
    line(
      "Land a perfect catch",
      "Một cú giật cần hoàn hảo",
      "Consigue una captura perfecta",
    ),
  ],
  "big-fish": [
    line("Big Fish Energy", "Khí chất cá to", "Aires de pez gordo"),
    line(
      "Catch a Legendary fish",
      "Câu một con cá Huyền thoại",
      "Pesca un pez legendario",
    ),
  ],
  "fish-caught": [
    line("Gone Fishing", "Nghiện câu cá", "Me fui a pescar"),
    line("Catch {n} fish", "Câu {n} con cá", "Pesca {n} peces"),
  ],
  "night-fish": [
    line("Night Shift", "Ca đêm", "Turno de noche"),
    line(
      "Catch every night fish",
      "Câu đủ cá ban đêm",
      "Pesca todos los peces nocturnos",
    ),
  ],
  "rare-fish": [
    line("Rare Breed", "Giống hiếm", "Rara especie"),
    line(
      "Catch every rare fish",
      "Câu đủ cá hiếm",
      "Pesca todos los peces raros",
    ),
  ],
  "first-fish-book": [
    line("Master Angler", "Cần thủ lão luyện", "Maestro pescador"),
    line(
      "Fill the first pond's book: {n} kinds",
      "Đủ sổ cá đầu tiên: {n} loài",
      "Completa el primer libro: {n} especies",
    ),
  ],
  "party-days": [
    line("Better Together", "Đi chung mới vui", "Mejor en equipo"),
    line(
      "Win with a friend on {n} days",
      "Thắng cùng bạn trong {n} ngày",
      "Gana con un amigo {n} días",
    ),
  ],
  honors: [
    line("Good Sport", "Chơi đẹp", "Buen deportista"),
    line("Receive {n} honors", "Nhận {n} lời khen", "Recibe {n} honores"),
  ],
  "duo-wins": [
    line("Dynamic Duo", "Cặp đôi ăn ý", "Dúo dinámico"),
    line(
      "Win {n} team matches against people",
      "Thắng {n} trận đội với người thật",
      "Gana {n} partidas por equipos",
    ),
  ],
  squad: [
    line("Squad Goals", "Đủ hội đủ vui", "Equipazo"),
    line(
      "Win with {n} friends at once",
      "Thắng cùng lúc với {n} người bạn",
      "Gana con {n} amigos a la vez",
    ),
  ],
  "climb-together": [
    line("Partners in Climb", "Bạn leo tháp", "Cordada perfecta"),
    line(
      "Clear Spire floor {n} with a friend",
      "Cùng bạn qua tầng {n} của tháp",
      "Supera el piso {n} con un amigo",
    ),
  ],
  "bosses-together": [
    line("Dream Team", "Đội hình trong mơ", "Equipo de ensueño"),
    line(
      "Beat {n} bosses with a friend",
      "Cùng bạn hạ {n} boss",
      "Vence a {n} jefes con un amigo",
    ),
  ],
};

/** The milestones' titles, in the game's six languages. */
export const MILESTONE_TITLES: Record<
  string,
  Record<"vi" | "es" | "zh-Hans" | "ja" | "ko", string>
> = {
  "Shelf Starter": {
    vi: "Mới Mở Hàng",
    es: "Estrenando vitrina",
    "zh-Hans": "开张大吉",
    ja: "メダル棚デビュー",
    ko: "진열장 개시",
  },
  "Medal Magnet": {
    vi: "Nam Châm Huy Chương",
    es: "Imán de medallas",
    "zh-Hans": "奖牌磁铁",
    ja: "メダル磁石",
    ko: "메달 자석",
  },
  Overachiever: {
    vi: "Con Nhà Người Ta",
    es: "Matrícula de honor",
    "zh-Hans": "别人家的孩子",
    ja: "やりこみの鬼",
    ko: "모범생 그 자체",
  },
  "Main Character": {
    vi: "Nhân Vật Chính",
    es: "Prota total",
    "zh-Hans": "主角光环",
    ja: "主人公補正",
    ko: "주인공 버프",
  },
  "Nothing Left to Prove": {
    vi: "Hết Gì Để Chứng Minh",
    es: "Nada que demostrar",
    "zh-Hans": "没什么好证明的了",
    ja: "もう証明いらず",
    ko: "더 증명할 게 없음",
  },
};

/** The milestones' things to wear (ideas, to be drawn in phase 2). */
export const GIFT_ITEMS: Record<string, Line> = {
  "trophy-shelf-frame": line(
    "Trophy Shelf frame",
    "Khung Kệ Cúp",
    "Marco Vitrina",
  ),
  "winners-podium-entrance": line(
    "Winners' Podium entrance",
    "Màn ra sân Bục Vinh Quang",
    "Entrada Podio",
  ),
  "champions-belt-aura": line(
    "Champion's Belt aura",
    "Hào quang Đai Vô Địch",
    "Aura Cinturón de campeón",
  ),
  "hall-of-fame-victory": line(
    "Hall of Fame victory",
    "Màn ăn mừng Tượng Vàng",
    "Victoria Estatua de oro",
  ),
};
