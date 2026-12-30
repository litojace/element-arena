/** The value after `name`, taken out of the arguments; none if it isn't there. */
export function optionIn(args: string[], name: string) {
  const i = args.indexOf(name);
  if (i < 0) return;
  const [, value] = args.splice(i, 2);
  if (!value) throw new Error(`${name} needs a value after it`);
  return value;
}
