const svg = (body: string) =>
  `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${body}</svg>`;

export const marks: Record<string, string> = {
  fitts: svg(
    '<circle cx="10" cy="10" r="3" fill="currentColor"/><circle cx="32" cy="34" r="9" fill="none" stroke="currentColor" stroke-width="3"/>',
  ),
  hick: svg(
    '<path d="M8 12h32M8 20h32M8 28h32M8 36h20" fill="none" stroke="currentColor" stroke-width="3"/>',
  ),
  miller: svg(
    '<rect x="3" y="18" width="8" height="12" fill="currentColor"/><rect x="14" y="18" width="8" height="12" fill="currentColor"/><rect x="25" y="18" width="8" height="12" fill="currentColor"/><rect x="36" y="18" width="8" height="12" fill="currentColor"/>',
  ),
  jakob: svg(
    '<path d="M6 14h36v8H6z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="34" cy="18" r="2.5" fill="currentColor"/>',
  ),
  doherty: svg(
    '<circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 14v10l7 4" fill="none" stroke="currentColor" stroke-width="3"/>',
  ),
  tesler: svg(
    '<path d="M10 12h28M10 20h28M10 28h28M10 36h16" fill="none" stroke="currentColor" stroke-width="3"/>',
  ),
  'peak-end': svg(
    '<path d="M24 8l4 10h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z" fill="currentColor"/>',
  ),
  aesthetic: svg(
    '<rect x="8" y="10" width="32" height="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 20h20M14 28h12" stroke="currentColor" stroke-width="3"/>',
  ),
  'von-restorff': svg(
    '<circle cx="10" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="38" cy="24" r="6" fill="currentColor"/>',
  ),
  'goal-gradient': svg(
    '<rect x="6" y="20" width="36" height="8" fill="none" stroke="currentColor" stroke-width="3"/><rect x="6" y="20" width="12" height="8" fill="currentColor"/>',
  ),
};
