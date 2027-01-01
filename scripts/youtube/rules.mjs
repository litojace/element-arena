// What a video in scripts/youtube/plan.json must have before anything is
// sent to YouTube (docs/youtube.md, "The rules"). Pure: no network, no files.

const PRIVACY = ["private", "unlisted", "public"];
const FIELDS = new Set([
  "id",
  "file",
  "title",
  "description",
  "tags",
  "categoryId",
  "privacyStatus",
  "publishAt",
  "madeForKids",
  "approved",
  "publicApproved",
  "test",
  "shows2_0",
  "videoId",
  "notThese",
  "replaces",
  "md5",
]);

/** An API time: a day, a time and an offset, so no machine's zone is guessed. */
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/;
const timeOf = (text) =>
  typeof text === "string" && TIME.test(text) ? Date.parse(text) : NaN;

const filled = (text) => typeof text === "string" && text.trim() !== "";

/** The owner's yes: their own words, and when they said them. */
const isApproval = (a, now) => filled(a?.words) && timeOf(a?.at) <= now;

/** Marks an upload as this entry's, so it is known again if its title is edited. */
export const idTag = (entry) => `tt-id-${entry.id}`;

/** What YouTube counts for the 500 characters: commas, and quotes round a tag with a space. */
const tagsLength = (tags) =>
  tags.reduce((n, t) => n + t.length + (/\s/.test(t) ? 2 : 0), 0) +
  Math.max(0, tags.length - 1);

function badWords(entry) {
  const why = [];
  const { title, description, tags } = entry;
  if (!filled(title) || [...title].length > 100 || /[<>\n]/.test(title))
    why.push("title: 1 to 100 characters, one line, no < or >");
  if (
    !filled(description) ||
    Buffer.byteLength(description) > 5000 ||
    /[<>]/.test(description)
  )
    why.push("description: 1 to 5000 bytes, no < or >");
  if (!Array.isArray(tags) || !tags.every((t) => filled(t) && !/[<>,]/.test(t)))
    why.push("tags: a list of words, none with < > or a comma");
  else if (tagsLength([...tags, idTag(entry)]) > 500)
    why.push("tags: more than YouTube's 500 characters");
  if (!/^\d+$/.test(entry.categoryId ?? ""))
    why.push('categoryId: a number in quotes ("20" is Gaming)');
  return why;
}

function badPrivacy(entry, now) {
  const why = [];
  const { privacyStatus, publishAt } = entry;
  if (!PRIVACY.includes(privacyStatus))
    why.push(
      "privacyStatus is missing or unknown: say private, unlisted or public (YouTube's default is public)",
    );
  if (entry.test !== undefined && typeof entry.test !== "boolean")
    why.push("test: true or false");
  if (entry.test && privacyStatus !== "private")
    why.push('a test video may only be "private"');
  if (publishAt === undefined) return why;
  if (entry.test) why.push("a test video may not have a publishAt");
  if (privacyStatus !== "private")
    why.push("publishAt works only with privacyStatus private");
  if (Number.isNaN(timeOf(publishAt)))
    why.push(
      "publishAt: a full time with its offset (2027-01-02T17:40:00-08:00)",
    );
  else if (timeOf(publishAt) <= now)
    why.push(
      "publishAt has passed: YouTube would make the video public at once",
    );
  return why;
}

/** 2.0's pictures wait for 2.0 (the owner, 26 Dec). */
function badRelease(entry, plan, now) {
  if (typeof entry.shows2_0 !== "boolean")
    return ["shows2_0 is missing: say true or false"];
  const saysSo = /\b2\.0\b/.test(
    [entry.title, entry.description, ...(entry.tags ?? [])].join("\n"),
  );
  if (!entry.shows2_0 && saysSo)
    return ["its words name 2.0, but shows2_0 is false"];
  if (entry.shows2_0 && !(timeOf(plan.release2_0) <= now))
    return ["it shows 2.0, which is not out yet (release2_0 in plan.json)"];
  return [];
}

/** Who will see the entry once it is up; `approved.for` must say the same. */
const audience = (entry) =>
  entry.publishAt === undefined ? entry.privacyStatus : "scheduled";

function badConsent(entry, now, action) {
  const why = [];
  if (!isApproval(entry.approved, now))
    why.push(
      "approved is missing: the owner's own words, the time and what they are for (words, at, for)",
    );
  else if (entry.approved.for !== audience(entry))
    why.push(
      `approved is for "${entry.approved.for}", but the video would be ${audience(entry)}: the owner's yes must name it`,
    );
  if (typeof entry.madeForKids !== "boolean")
    why.push(
      "madeForKids is missing: ask the owner whether this video is made for kids",
    );
  if (action === "publish" && !isApproval(entry.publicApproved, now))
    why.push(
      "publicApproved is missing: making a private video public needs the owner's own, separate yes",
    );
  return why;
}

/**
 * Every reason not to send this entry, or an empty list.
 * `action` is "upload", "schedule" (an uploaded one gets the plan's time) or
 * "publish" (a private video made public).
 */
export function refusals(entry, plan, { now, action }) {
  const why = Object.keys(entry)
    .filter((key) => !FIELDS.has(key))
    .map((key) => `unknown field "${key}" (a typing slip?)`);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(entry.id ?? ""))
    why.push("id: small letters, digits and dashes");
  if (!/^[\w-][\w.-]*\.mp4$/.test(entry.file ?? ""))
    why.push("file: the name of an .mp4 in mediaDir, with no folder");
  if (
    entry.notThese !== undefined &&
    !(Array.isArray(entry.notThese) && entry.notThese.every(filled))
  )
    why.push("notThese: a list of video ids");
  if (
    entry.replaces !== undefined &&
    (!filled(entry.replaces) || entry.replaces === entry.id)
  )
    why.push("replaces: the id of another entry in the plan");
  if (entry.md5 !== undefined && !/^[0-9a-f]{32}$/.test(entry.md5))
    why.push("md5: the approved film's checksum, 32 small hex digits");
  if (action === "schedule" && entry.publishAt === undefined)
    why.push("publishAt is missing: the time to give it");
  if (
    action === "schedule" &&
    plan.videos.some((v) => v.replaces !== undefined && v.replaces === entry.id)
  )
    why.push("a new cut replaces it: it stays private");
  if (action === "publish" && entry.test)
    why.push("a test video is never made public");
  // Once uploaded, a scheduled time that has passed is no reason to refuse.
  const { publishAt: _, ...unscheduled } = entry;
  why.push(
    ...badWords(entry),
    ...badPrivacy(action === "publish" ? unscheduled : entry, now),
    ...badRelease(entry, plan, now),
    ...badConsent(entry, now, action),
  );
  return why;
}

/** The entry with this id, which must be in the plan exactly once. */
export function entryById(plan, id) {
  const found = plan.videos.filter((v) => v.id === id);
  if (found.length === 1) return found[0];
  return null;
}
