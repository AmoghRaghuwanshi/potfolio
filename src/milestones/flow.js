// Only turn a leaf while crossing the gap between stories. Long stories
// can scroll for several screens with the corresponding spread fully open.
export function readingPosition(rects, top, bottom, motion) {
  const focus = (top + bottom) / 2;
  const margin = (bottom - top) * .29;
  for (let i = 1; i < rects.length; i++) {
    const start = rects[i-1].bottom - margin;
    const end = rects[i].top + margin;
    if (focus <= start) return i - 1;
    if (focus >= end) continue;
    const x = (focus - start) / (end - start);
    if (!motion) return i - 1 + Number(x >= .5);
    return i - 1 + x*x*(3 - 2*x);
  }
  return rects.length - 1;
}
