/**
 * What an ultimate works out once and draws from on every frame, by name: the
 * last `most` of them, the oldest going first.
 */
export function keepFew<Value>(most: number) {
  const kept = new Map<string, Value>();
  return (name: string, make: () => Value): Value => {
    let value = kept.get(name);
    if (value === undefined) {
      value = make();
      if (kept.size >= most) kept.delete(kept.keys().next().value!);
      kept.set(name, value);
    }
    return value;
  };
}
