let timer = 0;

export function toast(message: string): void {
  const node = document.getElementById('toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('is-on');
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    node.classList.remove('is-on');
  }, 2200);
}
