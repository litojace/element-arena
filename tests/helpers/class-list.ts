/**
 * A classList for a unit test's hand-made element: the real one's
 * contains, add, remove and toggle over a Set. `writes` counts the changes
 * asked of it, whether or not the class was already as asked (the browser
 * writes the attribute either way).
 */
export function fakeClassList(...initial: string[]) {
  const names = new Set(initial);
  const list = {
    writes: 0,
    names,
    contains: (name: string) => names.has(name),
    add(...added: string[]) {
      list.writes++;
      for (const name of added) names.add(name);
    },
    remove(...removed: string[]) {
      list.writes++;
      for (const name of removed) names.delete(name);
    },
    toggle(name: string, on = !names.has(name)) {
      list.writes++;
      if (on) names.add(name);
      else names.delete(name);
      return on;
    },
  };
  return list;
}
