const bag: Array<() => void> = [];

export function onLeave(fn: () => void): void {
  bag.push(fn);
}

export function leavePage(): void {
  while (bag.length) {
    const fn = bag.pop();
    try {
      fn?.();
    } catch {
      /* A demo timer should not block the next screen. */
    }
  }
}
