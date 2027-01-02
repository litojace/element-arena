import {
  CHARACTERS,
  COMBOS,
  type ArenaId,
  type CharacterId,
} from "../../packages/shared/src/index";
import { arenaName } from "../../apps/client/src/court-names";
import { skillName } from "../../apps/client/src/skill-words";
import { titleName } from "../../apps/client/src/cosmetic-names";
import type { AchievementCard } from "../../packages/shared/src/achievements/types";
import type { DraftLang } from "./words";

/** The words of the cards added on 2 January: [name, goal] in each language. */
type Words = Record<DraftLang, readonly [string, string]>;
const w = (
  en: readonly [string, string],
  vi: readonly [string, string],
  es: readonly [string, string],
): Words => ({ en, vi, es });

const MORE: Record<string, Words> = {
  /* first steps */
  "play-days": w(
    ["Regular here", "Play on {n} days, in a row or not"],
    ["Khách quen", "Chơi trong {n} ngày, không cần liền nhau"],
    ["Cliente habitual", "Juega {n} días, seguidos o no"],
  ),
  "daily-gifts": w(
    ["Mail's here", "Open {n} daily gifts"],
    ["Có quà, có quà", "Mở {n} món quà hằng ngày"],
    ["Llegó el correo", "Abre {n} regalos diarios"],
  ),
  "titles-held": w(
    ["Long business card", "Hold {n} titles"],
    ["Danh thiếp dài ngoằng", "Có {n} danh hiệu"],
    ["Tarjeta muy larga", "Consigue {n} títulos"],
  ),
  "try-everybody": w(
    ["Nice to meet you all", "Play {n} different champions"],
    ["Làm quen một vòng", "Chơi thử {n} tướng khác nhau"],
    ["Ronda de presentaciones", "Juega con {n} luchadores distintos"],
  ),
  seasons: w(
    ["Season ticket", "Finish {n} ranked seasons at Spark or higher"],
    ["Vé cả mùa", "Khép lại {n} mùa xếp hạng từ bậc Spark trở lên"],
    ["Abono de temporada", "Termina {n} temporadas en Spark o más"],
  ),
  /* battle */
  ultimates: w(
    ["Press the big one", "Use your ultimate {n} times"],
    ["Bấm nút to nhất", "Tung tuyệt chiêu {n} lần"],
    ["El botón grande", "Usa tu definitiva {n} veces"],
  ),
  knockouts: w(
    ["Nap time, everybody", "Knock out {n} opponents"],
    ["Ru đối thủ ngủ", "Hạ gục {n} đối thủ"],
    ["Hora de la siesta", "Noquea a {n} rivales"],
  ),
  "team-medic": w(
    ["Kiss it better", "Heal teammates for {n}"],
    ["Thổi phù cho hết đau", "Hồi {n} máu cho đồng đội"],
    ["Sana, sana", "Cura {n} de vida a tu equipo"],
  ),
  "low-health": w(
    ["Running on fumes", "Win {n} matches with under 10% health left"],
    ["Còn đúng một hơi", "Thắng {n} trận khi còn dưới 10% máu"],
    ["Con lo justo", "Gana {n} partidas con menos del 10% de vida"],
  ),
  "no-ultimate": w(
    ["Didn't even need it", "Win {n} matches without your ultimate"],
    ["Chưa cần tới tuyệt chiêu", "Thắng {n} trận mà không dùng tuyệt chiêu"],
    ["Ni falta que hizo", "Gana {n} partidas sin usar la definitiva"],
  ),
  dashes: w(
    ["Ants in your pants", "Dash {n} times in fights"],
    ["Chân ngứa ngáy", "Lướt {n} lần trong trận"],
    ["Hormigas en los pies", "Haz dash {n} veces en combate"],
  ),
  "orbs-in-a-fight": w(
    ["Snack break", "Pick up {n} orbs in fights"],
    ["Nghỉ tay ăn vặt", "Nhặt {n} viên ngọc trong trận"],
    ["Pausa para picar", "Recoge {n} orbes en combate"],
  ),
  "clean-sheets": w(
    ["Spotless record", "Win {n} matches without dropping a round"],
    ["Sạch bong kin kít", "Thắng {n} trận không thua hiệp nào"],
    ["Impecable", "Gana {n} partidas sin perder ninguna ronda"],
  ),
  "knockouts-in-one": w(
    ["Who's next?", "Knock out {n} in one match"],
    ["Ai tiếp theo?", "Hạ gục {n} lần trong một trận"],
    ["¿Quién sigue?", "Noquea {n} veces en una partida"],
  ),
  comebacks: w(
    ["Plot twist", "Come back from two rounds down {n} times"],
    ["Lật kèo", "Thua trước hai hiệp rồi thắng ngược {n} lần"],
    ["Giro de guion", "Remonta dos rondas en contra {n} veces"],
  ),
  /* courts */
  "every-court": w(
    ["Been there, won that", "Win on {n} different courts"],
    ["Đi đâu thắng đó", "Thắng trên {n} sân khác nhau"],
    ["Ahí también gané", "Gana en {n} arenas distintas"],
  ),
  "free-for-all": w(
    ["Everybody versus everybody", "Win {n} free-for-alls"],
    ["Loạn đả", "Thắng {n} trận hỗn chiến"],
    ["Todos contra todos", "Gana {n} partidas de todos contra todos"],
  ),
  roulette: w(
    ["Dealer's choice", "Win {n} Roulette matches"],
    ["Trời cho gì chơi nấy", "Thắng {n} trận Quay tướng"],
    ["Lo que toque", "Gana {n} partidas de Ruleta"],
  ),
  "arcade-twists": w(
    ["House rules", "Win in all {n} Arcade twists"],
    ["Luật nhà làm", "Thắng ở cả {n} kiểu Arcade"],
    ["Reglas de la casa", "Gana en las {n} variantes de Arcade"],
  ),
  "golden-hour": w(
    ["Good light tonight", "Win {n} matches in Golden Hour"],
    ["Tối nay đẹp trời", "Thắng {n} trận trong Giờ Vàng"],
    ["Qué buena luz", "Gana {n} partidas en la Hora Dorada"],
  ),
  "cup-podium": w(
    ["Top step, or near it", "Finish a Weekend Cup in the top three"],
    ["Có chỗ trên bục", "Vào top 3 một Cúp cuối tuần"],
    ["Cerca del podio", "Queda entre los 3 primeros de una Copa"],
  ),
  "hard-bots": w(
    ["Bots have feelings too", "Beat {n} Hard bots"],
    ["Bot cũng biết buồn", "Hạ {n} bot Khó"],
    ["Los bots también sienten", "Vence a {n} bots difíciles"],
  ),
  /* champions */
  "raid-crew": w(
    ["Casting call", "Beat bosses with {n} different champions"],
    ["Tuyển diễn viên", "Hạ boss bằng {n} tướng khác nhau"],
    ["Audición abierta", "Vence jefes con {n} luchadores distintos"],
  ),
  /* raids: each boss's own trick */
  "trick-grumblecrag": w(
    ["Mind the pillar", "Bait Cragmuff into {n} pillars"],
    ["Coi chừng cột đó", "Dụ Cragmuff húc {n} cây cột"],
    ["Cuidado con el pilar", "Haz que Cragmuff choque con {n} pilares"],
  ),
  "trick-tidewyrm": w(
    ["Beached", "Strand Crabalot on {n} islands"],
    ["Mắc cạn rồi", "Cho Crabalot mắc cạn {n} lần"],
    ["Varado", "Deja varado a Crabalot {n} veces"],
  ),
  "trick-gloomshade": w(
    ["Leave a light on", "Light {n} lanterns against Inkpurr"],
    ["Để đèn cho ai về", "Thắp {n} lồng đèn khi đấu Inkpurr"],
    ["Deja una luz encendida", "Enciende {n} faroles contra Inkpurr"],
  ),
  "trick-somnara": w(
    ["Sleepwalker", "Step on {n} dream runes with Snoozaku"],
    ["Mộng du đúng chỗ", "Giẫm đúng {n} ô mộng khi đấu Snoozaku"],
    ["Pasos en sueños", "Pisa {n} runas del sueño contra Snoozaku"],
  ),
  "trick-prismatail": w(
    ["Pass the sunshine", "Relay {n} sunbeams at Prismell"],
    ["Chuyền tay tia nắng", "Chuyền {n} tia nắng khi đấu Prismell"],
    ["Pasa el rayo de sol", "Desvía {n} rayos de sol contra Prismell"],
  ),
  "trick-emberwing": w(
    ["Campfire crew", "Light {n} braziers against Lumiwick"],
    ["Hội đốt lửa trại", "Thắp {n} lò lửa khi đấu Lumiwick"],
    ["Club de la fogata", "Enciende {n} braseros contra Lumiwick"],
  ),
  "trick-storm-twins": w(
    ["Opposites attract", "Cancel {n} charge marks with the Storm Twins"],
    ["Trái dấu thì hút", "Khử {n} dấu điện khi đấu Storm Twins"],
    ["Los opuestos se atraen", "Anula {n} cargas contra los Storm Twins"],
  ),
  revives: w(
    ["Need a paw?", "Help friends up {n} times in raids"],
    ["Đưa tay đây", "Đỡ bạn dậy {n} lần trong raid"],
    ["¿Te echo una pata?", "Levanta a tus amigos {n} veces en raids"],
  ),
  /* the Spire */
  blessings: w(
    ["One of each, please", "Pick {n} different blessings"],
    ["Mỗi thứ một cái", "Chọn {n} phước lành khác nhau"],
    ["Uno de cada, por favor", "Elige {n} bendiciones distintas"],
  ),
  "blessing-pairs": w(
    ["Goes well together", "Find all {n} blessing pairs"],
    ["Hợp nhau ghê", "Ghép đủ {n} cặp phước lành"],
    ["Hacen buena pareja", "Junta las {n} parejas de bendiciones"],
  ),
  "rope-team": w(
    ["Hold the rope", "Reach floor {n} with a friend"],
    ["Nắm chắc dây nha", "Lên tầng {n} cùng bạn"],
    ["Agarra la cuerda", "Llega al piso {n} con alguien"],
  ),
  "weekly-hard": w(
    ["Extra spicy, thanks", "Finish {n} weekly challenges on Hard"],
    ["Cho thêm cay", "Xong {n} thử thách tuần ở mức Khó"],
    ["Extra picante, gracias", "Completa {n} retos semanales en difícil"],
  ),
  "weekly-rules": w(
    ["Rules are rules", "Finish weeks under {n} different rules"],
    ["Luật là luật", "Qua {n} luật tuần khác nhau"],
    ["Las reglas son las reglas", "Supera {n} reglas semanales distintas"],
  ),
  "spire-crew": w(
    ["Taking turns", "Clear floors with {n} different champions"],
    ["Thay phiên nhau leo", "Qua tầng bằng {n} tướng khác nhau"],
    ["Por turnos", "Supera pisos con {n} luchadores distintos"],
  ),
  /* the story: never what happens */
  "story-stages": w(
    ["Page turner", "Clear {n} story stages"],
    ["Lật trang không ngừng", "Qua {n} màn truyện"],
    ["No puedo parar de leer", "Supera {n} niveles de la historia"],
  ),
  "story-stars": w(
    ["Written in the stars", "Earn {n} story stars"],
    ["Hái sao", "Gom {n} sao trong truyện"],
    ["Escrito en las estrellas", "Gana {n} estrellas de la historia"],
  ),
  "side-stages": w(
    ["What's over there?", "Clear {n} side stages"],
    ["Đằng kia có gì?", "Qua {n} màn phụ"],
    ["¿Qué hay por allá?", "Supera {n} niveles secundarios"],
  ),
  encores: w(
    ["They want more", "Win {n} Encores"],
    ["Khán giả đòi thêm", "Thắng {n} màn Encore"],
    ["El público pide más", "Gana {n} Encores"],
  ),
  "friend-hearts": w(
    ["Heart to heart", "Fill {n} champions' friendship hearts"],
    ["Tâm sự tới sáng", "Làm đầy tim thân thiết của {n} tướng"],
    ["De corazón a corazón", "Llena la amistad de {n} luchadores"],
  ),
  "story-crew": w(
    ["Guest star", "Clear story stages as {n} different champions"],
    ["Khách mời đặc biệt", "Qua màn truyện bằng {n} tướng khác nhau"],
    ["Estrella invitada", "Supera niveles con {n} luchadores distintos"],
  ),
  /* the Plaza */
  "photo-days": w(
    ["Camera loves you", "Take a Plaza photo on {n} days"],
    ["Ăn ảnh quá trời", "Chụp hình ở Plaza trong {n} ngày"],
    ["La cámara te adora", "Hazte una foto en la Plaza {n} días"],
  ),
  "goal-days": w(
    ["Top corner", "Score at Orb Ball on {n} days"],
    ["Góc chữ A", "Ghi bàn Orb Ball trong {n} ngày"],
    ["A la escuadra", "Marca en Orb Ball {n} días"],
  ),
  "lap-days": w(
    ["Three laps, no brakes", "Run three fast laps on {n} days"],
    ["Ba vòng không phanh", "Chạy ba vòng nhanh trong {n} ngày"],
    ["Tres vueltas sin freno", "Da tres vueltas rápidas {n} días"],
  ),
  "plaza-orbs": w(
    ["Ooh, shiny", "Pick up {n} orbs in the Plaza"],
    ["Ồ, lấp lánh", "Nhặt {n} viên ngọc ở Plaza"],
    ["Uy, brilla", "Recoge {n} orbes en la Plaza"],
  ),
  "gift-boxes": w(
    ["Heads up, presents", "Throw {n} gift boxes"],
    ["Quà nè, chụp lấy", "Ném {n} hộp quà"],
    ["Ahí van regalos", "Lanza {n} cajas de regalo"],
  ),
  "gift-thanks": w(
    ["You shouldn't have", "Others catch {n} orbs from your boxes"],
    ["Ôi bày vẽ quá", "Người khác bắt {n} viên ngọc từ quà của bạn"],
    ["No te hubieras molestado", "Otros atrapan {n} orbes de tus cajas"],
  ),
  "plaza-goals": w(
    ["Errand runner", "Finish {n} Plaza goals"],
    ["Chạy việc vặt", "Xong {n} việc ở Plaza"],
    ["Recados hechos", "Cumple {n} objetivos de la Plaza"],
  ),
  "fountain-scale": w(
    ["Do re mi", "Play the fountain's whole scale"],
    ["Đồ rê mi", "Bấm trọn thang âm ở đài phun nước"],
    ["Do re mi", "Toca la escala entera de la fuente"],
  ),
  "day-fish": w(
    ["Sunny side up", "Catch every fish that only bites by day"],
    ["Câu lúc nắng lên", "Câu đủ mọi loài cá chỉ cắn ban ngày"],
    ["A pleno sol", "Pesca todos los peces que solo pican de día"],
  ),
  "perfect-catches": w(
    ["Smooth as butter", "Land {n} perfect catches"],
    ["Mượt như bơ", "Câu hoàn hảo {n} con cá"],
    ["Suave como la seda", "Logra {n} capturas perfectas"],
  ),
  /* friends */
  "thank-yous": w(
    ["Manners cost nothing", "Honor other players {n} times"],
    ["Cảm ơn là miễn phí", "Khen người khác {n} lần"],
    ["Gracias no cuesta nada", "Honra a otros jugadores {n} veces"],
  ),
  "more-friends": w(
    ["Group chat material", "Have {n} friends"],
    ["Đủ lập nhóm chat", "Có {n} người bạn"],
    ["Ya somos grupo", "Ten {n} amigos"],
  ),
  "fountain-together": w(
    ["Four paws, one song", "Play the fountain's scale with somebody"],
    ["Bốn chân một bài", "Bấm trọn thang âm cùng một người khác"],
    ["A cuatro patas", "Toca la escala de la fuente con alguien"],
  ),
  "same-friend": w(
    ["Salt and Pepper", "Win {n} times with the same friend"],
    ["Muối và Tiêu", "Thắng {n} lần cùng một người bạn"],
    ["Sal y Pimienta", "Gana {n} veces con la misma amistad"],
  ),
  "tour-guide": w(
    ["This way, please", "Win with {n} different newcomers"],
    ["Mời đi lối này", "Thắng cùng {n} người mới khác nhau"],
    ["Por aquí, por favor", "Gana con {n} novatos distintos"],
  ),
};

/** A champion's combo card is called by the title it earns. */
const SIGNATURE: Record<DraftLang, string> = {
  en: "{who}: {a}, then {b}, {n} times",
  vi: "{who}: {a} rồi {b}, {n} lần",
  es: "{who}: {a} y luego {b}, {n} veces",
};
const ON_COURT: Record<DraftLang, string> = {
  en: "Win {n} matches here, bots count",
  vi: "Thắng {n} trận ở sân này, tính cả bot",
  es: "Gana {n} partidas aquí, cuentan los bots",
};
function signature(card: AchievementCard, lang: DraftLang) {
  const id = card.id.replace("signature-", "") as CharacterId,
    combo = COMBOS[id],
    named = (skill: string) =>
      skillName(CHARACTERS[id].skills.find((a) => a.id === skill)!);
  return [
    titleName(card.steps.at(-1)!.gift!.titles![0]),
    SIGNATURE[lang]
      .replace("{who}", CHARACTERS[id].name)
      .replace("{a}", named(combo.setup))
      .replace("{b}", named(combo.payoff)),
  ] as const;
}
/** A card's name and goal. Skills, courts and titles come from the game's own
 *  lines, in the language the page runs in. */
export function moreWords(card: AchievementCard, lang: DraftLang) {
  if (card.id.startsWith("signature-")) return signature(card, lang);
  if (card.id.startsWith("court-"))
    return [
      arenaName(card.id.replace("court-", "") as ArenaId),
      ON_COURT[lang],
    ] as const;
  const words = MORE[card.id];
  if (!words) throw Error(`The card "${card.id}" has no words`);
  return words[lang];
}
