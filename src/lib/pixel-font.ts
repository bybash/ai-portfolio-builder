// A tiny 5-pixel-high font, and a round pixel badge with a word stamped in it.
// The rows use the same format as person.logoPixel in site.config.ts ("#" is a
// filled pixel, "." an empty one), plus "o" for the letters, which PixelLogo
// (components/logo.tsx) paints in its ink colour.

const GLYPHS: Record<string, string[]> = {
  A: [".##.", "#..#", "####", "#..#", "#..#"],
  B: ["###.", "#..#", "###.", "#..#", "###."],
  C: [".###", "#...", "#...", "#...", ".###"],
  D: ["###.", "#..#", "#..#", "#..#", "###."],
  E: ["####", "#...", "###.", "#...", "####"],
  F: ["####", "#...", "###.", "#...", "#..."],
  G: [".###", "#...", "#.##", "#..#", ".###"],
  H: ["#..#", "#..#", "####", "#..#", "#..#"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  J: ["..##", "...#", "...#", "#..#", ".##."],
  K: ["#..#", "#.#.", "##..", "#.#.", "#..#"],
  L: ["#...", "#...", "#...", "#...", "####"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  O: [".##.", "#..#", "#..#", "#..#", ".##."],
  P: ["###.", "#..#", "###.", "#...", "#..."],
  Q: [".##.", "#..#", "#..#", "#.#.", ".#.#"],
  R: ["###.", "#..#", "###.", "#.#.", "#..#"],
  S: [".###", "#...", ".##.", "...#", "###."],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#..#", "#..#", "#..#", "#..#", ".##."],
  V: ["#...#", "#...#", ".#.#.", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
  X: ["#..#", "#..#", ".##.", "#..#", "#..#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."],
  Z: ["####", "...#", ".##.", "#...", "####"],
  "0": [".##.", "#.##", "##.#", "#..#", ".##."],
  "1": [".#", "##", ".#", ".#", ".#"],
  "2": ["###.", "...#", ".##.", "#...", "####"],
  "3": ["###.", "...#", ".##.", "...#", "###."],
  "4": ["#..#", "#..#", "####", "...#", "...#"],
  "5": ["####", "#...", "###.", "...#", "###."],
  "6": [".##.", "#...", "###.", "#..#", ".##."],
  "7": ["####", "...#", "..#.", ".#..", ".#.."],
  "8": [".##.", "#..#", ".##.", "#..#", ".##."],
  "9": [".##.", "#..#", ".###", "...#", ".##."],
  "!": ["#", "#", "#", ".", "#"],
  "+": ["...", ".#.", "###", ".#.", "..."],
  " ": ["..", "..", "..", "..", ".."],
};

const GLYPH_HEIGHT = 5;

// The word as five rows of "#" and ".", one empty column between letters.
// Characters the font does not have are left out.
export function pixelText(text: string) {
  const glyphs = [...text.toUpperCase()].map((c) => GLYPHS[c]).filter(Boolean);
  return Array.from({ length: GLYPH_HEIGHT }, (_, y) => glyphs.map((g) => g[y]).join("."));
}

// A filled pixel circle just big enough to hold the word with a pixel of
// margin around it, the word's pixels marked "o". The circle is as wide as the
// word plus an even number of pixels, so the word sits exactly in the middle.
export function pixelBadgeRows(text: string) {
  const word = pixelText(text);
  const wordWidth = word[0]?.length ?? 0;
  const inside = (d: number, x: number, y: number) => (x + 0.5 - d / 2) ** 2 + (y + 0.5 - d / 2) ** 2 <= (d / 2) ** 2;

  for (let d = Math.max(wordWidth + 2, 9); ; d++) {
    if ((d - wordWidth) % 2) continue;
    const left = Math.floor((d - wordWidth) / 2);
    const top = Math.floor((d - GLYPH_HEIGHT) / 2);
    // Every pixel of the word, and the one-pixel margin around it, in the circle.
    let fits = true;
    for (let y = top - 1; y <= top + GLYPH_HEIGHT && fits; y++) {
      for (let x = left - 1; x <= left + wordWidth && fits; x++) fits = inside(d, x, y);
    }
    if (!fits) continue;

    return Array.from({ length: d }, (_, y) =>
      Array.from({ length: d }, (_, x) => {
        if (!inside(d, x, y)) return ".";
        return word[y - top]?.[x - left] === "#" ? "o" : "#";
      }).join(""),
    );
  }
}
