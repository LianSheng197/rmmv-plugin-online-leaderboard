export const fitTextWithEllipsis = (
  window: Window_Base,
  value: string,
  maxWidth: number
): string => {
  if (maxWidth <= 0) return "";
  if (window.textWidth(value) <= maxWidth) return value;

  const ellipsis = "…";
  const ellipsisWidth = window.textWidth(ellipsis);
  if (ellipsisWidth > maxWidth) return "";

  let low = 0;
  let high = value.length;

  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const candidate = `${value.slice(0, middle)}${ellipsis}`;

    if (window.textWidth(candidate) <= maxWidth) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }

  return `${value.slice(0, low)}${ellipsis}`;
};
