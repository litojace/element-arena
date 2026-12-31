// The crab king in any pose from any side, laid out by the battle's own
// placements and painted from its own pieces, alone or under its construction:
//   npx tsx scripts/boss-redesign/crab-poses.ts <outDir> <pose:facing[:bones],…> [zoom]
// Poses: POSES in page/crab-poses.ts; "calm+gilded", "calm+ascendant" for its other forms.
import { mkdirSync, writeFileSync } from "node:fs";
import { openBlank, withPage } from "./browser";

const [, , out, jobs, zoom = "2"] = process.argv;
mkdirSync(out, { recursive: true });
await Promise.all(
  jobs.split(",").map((job) =>
    withPage({ width: 200, height: 200 }, async (page) => {
      page.setDefaultTimeout(300_000);
      await openBlank(page);
      const [pose, facing, bones] = job.split(":");
      const url = await page.evaluate(
        async ({ root, pose, facing, bones, zoom }) => {
          const { drawCrab } = await import(
            `/@fs${root}/scripts/boss-redesign/page/crab-poses.ts`
          );
          return drawCrab(pose, facing, bones, zoom) as string;
        },
        {
          root: process.cwd(),
          pose,
          facing: Number(facing),
          bones: bones === "bones",
          zoom: Number(zoom),
        },
      );
      writeFileSync(
        `${out}/${job.replaceAll(":", "-")}.png`,
        Buffer.from(url.split(",")[1], "base64"),
      );
    }),
  ),
);
