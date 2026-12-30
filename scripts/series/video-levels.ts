/** From the frames' own colors, full range, to a video's: ffmpeg's filter. */
export const TO_VIDEO = [
  [
    ...["scale=in_range=full", "out_range=tv", "out_color_matrix=bt709"],
    // Rounded its quick way, all is 4 of 255 darker: white words are gray.
    "flags=bicubic+accurate_rnd+full_chroma_int",
  ].join(":"),
  "format=yuv420p",
].join(",");
