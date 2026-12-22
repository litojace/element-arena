/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storykeepers } from "./en";

const lines: Lines<typeof storykeepers> = {
  "keepers.say.grumblecrag": "Hmpf. Este sitio es mío.",
  "keepers.say.tidewyrm": "Por orden real: ¡más burbujas!",
  "keepers.say.gloomshade": "¿Llamabas? …¿abas? …¿bas?",
  "keepers.say.somnara": "Mm… ¿traes algo rico? …zzz",
  "keepers.say.prismatail": "Sin fotos, cariño. Bueno, una.",
  "keepers.say.emberwing": "¡No me alcanzas! ¡Ñaca, ñaca!",
  "keepers.say.fizz": "¡¡HOLA!! ¡HOLA, HOLA!",
  "keepers.say.crackle": "…hola. Y ya está.",
  // What a twin says when it was the other that was tapped.
  "keepers.aside.fizz": "¡Ahora yo! ¡Yo, yo, yo!",
  "keepers.aside.crackle": "Eso, molesta a Fizz.",

  "keepers.pick.title": "Guardianes",
  "keepers.pick.note": "Toca uno para que salga o vuelva a casa",
  "keepers.pick.home": "{name}, en tu guarida",
  "keepers.pick.waiting": "{name}, amigo nuevo, espera para entrar",
  "keepers.pick.away": "{name}, de paseo",
  "keepers.pick.locked": "{name}, aún no es tu amigo",
  "keepers.pick.how": "¡Gana a {name} en la Historia y se muda contigo!",
  "keepers.pick.failed": "{name} no te oyó. ¿Otra vez?",
  "keepers.prize.kind": "Amigo de guarida",
  "keepers.prize.card": "{name} se muda a tu guarida",
  "keepers.prize.won": "¡{name} se acaba de mudar a tu guarida!",
  "keepers.prize.waits": "¡{name} ya es tu amigo! Llámalo desde Tu guarida",
};
export default lines;
