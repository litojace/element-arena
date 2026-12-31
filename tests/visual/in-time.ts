/** Whether `asked` answers within `ms` (its own error passes through). */
export async function answers(asked: Promise<unknown>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>((done) => {
    timer = setTimeout(() => done(false), ms);
  });
  try {
    return await Promise.race([asked.then(() => true as const), late]);
  } finally {
    clearTimeout(timer);
  }
}
