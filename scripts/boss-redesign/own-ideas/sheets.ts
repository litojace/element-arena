// What each boss's sheet says, and where its shots are cut.
export interface Column {
  /** The large picture (<dir>/large/<large>.png) and the raid shot's look. */
  large: string;
  look: string;
  name: string;
  words: string;
}
export interface OwnSheet {
  boss: string;
  /** What the large pictures stand on: the court's own color. */
  ground: string;
  title: string;
  columns: Column[];
  /** The court round the boss, in the shot's own pixels (2 to a phone's one). */
  crop: { x: number; y: number; w: number; h: number };
  /** Our own pick, and why. */
  pick: string;
}
const now = (boss: string): Column => ({
  large: `${boss}-now`,
  look: "a",
  name: "Bây giờ (2.0)",
  words: "Vẽ theo tranh bìa",
});
export const SHEETS: Record<string, OwnSheet> = {
  prismell: {
    boss: "prismatail",
    ground: "#cbbb9b",
    title: "Prismell: ý tưởng riêng, không theo tranh vẽ",
    columns: [
      now("prismell"),
      {
        large: "prismell-a",
        look: "prismell-a",
        name: "A. Ốc cõng lâu đài kính",
        words: "Chê vỏ cũ chưa đủ sang, nó xây hẳn một lâu đài trên lưng",
      },
      {
        large: "prismell-b",
        look: "prismell-b",
        name: "B. Ốc đeo kính râm",
        words: "Vỏ lấp lánh như cầu disco, chói tới mức chính nó phải đeo kính",
      },
    ],
    crop: { x: 592, y: 96, w: 600, h: 460 },
    pick: "Nên chọn B: nhìn cái bóng đã buồn cười, và hợp nhất với chiêu Glare (ai nhìn vào cũng chói mắt). A đẹp lộng lẫy hơn, hợp với đại sảnh kính của nó.",
  },
  lumiwick: {
    boss: "emberwing",
    ground: "#4a403a",
    title: "Lumiwick: ý tưởng riêng, không theo tranh vẽ",
    columns: [
      now("lumiwick"),
      {
        large: "lumiwick-a",
        look: "lumiwick-a",
        name: "A. Đèn lồng tóc lửa",
        words: "Cháy thủng nóc mà tưởng tóc mới, nên cứ đứng chải hoài",
      },
      {
        large: "lumiwick-b",
        look: "lumiwick-b",
        name: "B. Khinh khí cầu nướng kẹo",
        words:
          "Treo luôn lò than dưới bụng để khỏi đáp, tiện tay nướng kẹo dẻo",
      },
    ],
    crop: { x: 592, y: 66, w: 600, h: 460 },
    pick: "Nên chọn A: vẫn là chiếc đèn giấy tự mãn đó, mái tóc lửa nhìn xa cũng nhận ra, và Flame Ring, Ember Rain bay ra ngay từ tóc. B dễ thương, hợp với ba lò than của sân, nhưng thân nhỏ hơn.",
  },
  twins: {
    boss: "storm-twins",
    ground: "#4a5468",
    title: "Storm Twins: ý tưởng riêng, không theo tranh vẽ",
    columns: [
      now("twins"),
      {
        large: "twins-a",
        look: "twins-a",
        name: "A. Đầy pin và hết pin",
        words: "Fizz sạc quá tay, dựng cả tóc; Crackle còn đúng một vạch",
      },
      {
        large: "twins-b",
        look: "twins-b",
        name: "B. Phích cắm và ổ điện",
        words: "Fizz đòi cắm vào hoài, Crackle thì chán lắm rồi",
      },
    ],
    crop: { x: 592, y: 66, w: 600, h: 460 },
    pick: "Nên chọn B: nhìn là biết một cặp, cắm vào nhau mới đủ điện, đúng với chiêu dây nối giữa hai đứa. A diễn tính cách rõ hơn và dễ phân biệt nhất khi chỉ nhìn bóng.",
  },
};
