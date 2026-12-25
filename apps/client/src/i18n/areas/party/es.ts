/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { party } from "./en";

const lines: Lines<typeof party> = {
  "party.note.paid": "¡Tu primera victoria con un amigo hoy!",
  "party.note.already":
    "¡Otra victoria con un amigo! Las {n} monedas de hoy ya son tuyas, y mañana hay más.",
  "party.note.guest":
    "Estás jugando como invitado. Guarda tu cuenta y tu primera victoria del día con un amigo dará {n} monedas.",
  "party.note.no-friend":
    "Agréguense como amigos para ganar {n} monedas la próxima vez.",
  "party.note.sat-out":
    "Esta vez casi no te tocó pelear. La próxima, golpea al jefe o reanima a tu equipo para ganar {n} monedas.",
  "party.note.friend-guest":
    "Tu amigo juega como invitado. Cuando guarde su cuenta, ganar juntos dará {n} monedas.",
  "party.note.friend-sat-out":
    "A tu amigo casi no le tocó pelear. La próxima, luchen codo a codo para ganar {n} monedas.",

  "party.card.label": "Ganar con amigos",
  "party.card.kicker": "Con amigos",
  "party.card.today": "Primera victoria con un amigo hoy",
  "party.card.how": "Superen juntos un raid o un piso de la Spire.",
  "party.card.done": "¡Hoy ya ganaste con un amigo!",
  "party.card.tomorrow": "Mañana, {n} monedas más.",
  "party.card.play": "Raids",
  "party.card.rewards": "Ver todo lo que puedes ganar con amigos",
  "party.card.next": "Sigue: {reward}",
  "party.card.all": "¡Ya tienes todas las recompensas!",
  "party.card.earned": "Conseguido",
  "party.card.rule":
    "Cuenta si se tienen en la lista de amigos y los dos participan.",

  "party.goal.days.one": "Gana con un amigo",
  "party.goal.days.other": "Gana con un amigo en {n} días distintos",
  "party.goal.friends": "Gana con {n} amigos a la vez",
  "party.goal.floor": "Supera el piso {n} de la Spire con un amigo",
  "party.goal.bosses": "Vence a los {n} jefes de raid con un amigo",
};
export default lines;
