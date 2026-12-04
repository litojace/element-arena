import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petSvg } from "../../apps/client/src/pets/pet-art";
import { demoSvg } from "./demo-art";
import { writeFileSync } from "fs";
const sets = [
  ["shellkin", "Shellkin (rùa)", "pet-shellkin-sandy", "pet-shellkin-lagoon", "Chân trước giờ mọc ra từ dưới mép mai, phần trên chìm trong bóng mai, có vảy và 4 móng. Mai có từng tấm vảy với vân tuổi, mép mai lượn sóng. Đầu có vảy trên đỉnh, mỏ nhỏ, lỗ mũi; nhìn nghiêng thấy cổ nhăn vươn ra từ trong mai."],
  ["sproutling", "Sproutling (mầm)", "pet-sproutling-mint", "pet-sproutling-sakura", "Thân hạt bóng có ánh sáng ba tầng, viền sáng mép phải, vân hạt và đốm nhỏ. Lá có gân chính, gân phụ, mặt dưới tối hơn, thêm búp non và giọt sương. Tay hình lá nhỏ có gân."],
  ["quillpup", "Quillpup (nhím)", "pet-quillpup-cocoa", "pet-quillpup-snowball", "Gai thành một khối dày quanh lưng, đầu gai màu kem như nhím thật, mảng gai phủ trán xuống tới đường chân gai. Mặt có mảng lông sáng, mũi ướt bóng, ria, tai tròn có lông trong, móng nhỏ ở chân."],
] as const;
let n = 0;
const views = ["front", "side"] as const;
const rows = sets.map(([sp, name, a, b, note]) => {
  const A = PET_SKIN_BY_ID[a], B = PET_SKIN_BY_ID[b];
  const fig = (svgs: string[], cap: string, cls = "") => `<figure class="${cls}"><div class=pair>${svgs.join("")}</div><figcaption>${cap}</figcaption></figure>`;
  return `<section class=pet><h2>${name}</h2><p>${note}</p><div class=cmp>` +
    fig(views.map(v => petSvg(A, { scope: "o" + n++, view: v, shadow: true })), "Hiện tại", "old") +
    fig(views.map(v => demoSvg(sp, A.colors, v, "n" + n++)), "Vẽ lại", "new") +
    fig(views.map(v => demoSvg(sp, B.colors, v, "a" + n++)), "Vẽ lại, skin khác (màu theo skin như cũ)", "new") +
    `</div></section>`;
}).join("");
const strip = (size: number) => sets.map(([sp, , a]) => {
  const A = PET_SKIN_BY_ID[a];
  return `<div class=duo style="--s:${size}px">${petSvg(A, { scope: "g" + n++, shadow: true })}${demoSvg(sp, A.colors, "front", "h" + n++)}</div>`;
}).join("");
const html = `<!DOCTYPE html><html lang=vi><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Pet vẽ lại: demo</title>
<link rel=preconnect href=https://fonts.googleapis.com><link href="https://fonts.googleapis.com/css2?family=Oswald:wght@600&family=Be+Vietnam+Pro:wght@400;600&display=swap" rel=stylesheet>
<style>
/* VOICE: a studio art review, warm and plain
   IDEA: a sketchbook spread, old drawing beside the new
   PICTURE: the pets themselves, large, side by side
   COLOUR and TYPE: Plaza grass green, cream paper, ink; Oswald + Be Vietnam Pro
   LAYOUT: one band per pet, three panels that wrap; a strip at game size on real grass */
:root{color-scheme:light dark;--bg:light-dark(#f3eedf,#1d2219);--ink:light-dark(#1f241c,#eef0e6);--soft:light-dark(#5b6152,#b8bfae);--paper:#fff8ea;--green:light-dark(#3f8f3a,#86c96f)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Be Vietnam Pro",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(20px,3.4vw,48px) max(4vw,14px);max-width:1240px;margin:0 auto}
h1{font:600 clamp(30px,4.4vw,46px)/1.08 Oswald,sans-serif;margin:0 0 10px;text-wrap:balance}
h2{font:600 26px/1.1 Oswald,sans-serif;margin:0 0 4px}
.lead{max-width:68ch;margin:0;color:var(--soft)}
.pet{margin-top:28px}.pet>p{margin:0 0 12px;max-width:80ch;color:var(--soft)}
.cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px}
figure{margin:0;background:var(--paper);border-radius:14px;padding:6px 6px 10px;color:#3b3f33}
figure.new{box-shadow:inset 0 0 0 2px var(--green)}
figcaption{font-size:13px;font-weight:600;text-align:center}
.pair{display:grid;grid-template-columns:1fr 1fr}.pair svg{width:100%;height:auto;display:block}
.strip{display:flex;flex-wrap:wrap;gap:18px 34px;align-items:flex-end;padding:16px 18px 10px;border-radius:14px;background:url(grass.webp) center/cover}
.duo{display:flex;gap:6px;align-items:flex-end}.duo svg{width:var(--s);height:var(--s)}
.note{font-size:13px;color:var(--soft);margin:8px 0 0}
ul{margin:8px 0 0;padding-left:20px;max-width:80ch}
</style></head><body>
<header class=band><h1>3 pet vẽ lại: chi tiết hơn, sống động hơn, và chân rùa đã liền người</h1>
<p class=lead>Lỗi chân rùa: chân trước cũ là hai hình bầu dục nằm hẳn dưới mép mai, giữa chân và mai có một khe hở nên trông như lìa ra. Bản vẽ lại cho chân mọc lên từ trong mai, mép mai phủ lên đầu chân, phần đó tối trong bóng mai. Cả 3 con được vẽ theo kiểu tranh nền Plaza: nét viền đậm, ba tầng sáng tối, viền sáng, vân chất liệu.</p></header>
<main class=band style="padding-top:0">${rows}
<section class=pet><h2>Ở cỡ trong game, trên cỏ Plaza</h2><p>Mỗi cặp: trái là bản cũ, phải là bản mới. Cỡ 44 px như trong trận, rồi 88 px.</p>
<div class=strip>${strip(44)}${strip(88)}</div></section>
<section class=pet><h2>Đây mới là demo</h2><ul>
<li>Vẽ mặt trước và mặt nghiêng. Nếu bạn duyệt, mình vẽ nốt 3 góc còn lại (3/4 trước, 3/4 sau, sau lưng) để xoay tròn mượt như bây giờ.</li>
<li>Các bộ phận vẫn tách lớp như cũ (chân, tay, đầu, mắt…) nên vẫn cử động từng phần. Rùa có thêm một lớp cổ để cổ duỗi ra khi rùa vươn đầu.</li>
<li>Màu vẫn lấy từ skin, nên cả 60 skin dùng được ngay. Phụ kiện (mũ, khăn…) sẽ được chỉnh lại cho khớp hình mới.</li>
<li>Hình chi tiết hơn thì vẽ nặng hơn một chút. Game vẽ pet thành ảnh một lần cho mỗi skin, nên lúc chạy không chậm thêm; mình sẽ đo lại trên điện thoại yếu trước khi đưa vào.</li></ul></section>
</main></body></html>`;
writeFileSync(process.argv[2] ?? "pet-demo.html", html);
console.log(html.length);
