import { truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

export function alignColumns(left: string, right: string, width: number) {
  if (width <= 0) return "";
  if (!left) return truncateToWidth(right, width, "");
  if (!right) return truncateToWidth(left, width, "");
  if (width < 5) return truncateToWidth(right, width, "");

  const gap = 2;
  const leftWidth = visibleWidth(left);
  const rightWidth = visibleWidth(right);
  if (leftWidth + gap + rightWidth <= width) {
    return left + " ".repeat(width - leftWidth - rightWidth) + right;
  }

  const available = width - gap;
  let leftBudget = Math.min(leftWidth, Math.max(1, Math.floor(available * 0.55)));
  let rightBudget = Math.min(rightWidth, available - leftBudget);

  if (rightWidth < rightBudget) {
    rightBudget = rightWidth;
    leftBudget = Math.min(leftWidth, available - rightBudget);
  }

  const truncatedLeft = truncateToWidth(left, leftBudget, "");
  const truncatedRight = truncateToWidth(right, rightBudget, "");
  const padding = " ".repeat(Math.max(gap, width - visibleWidth(truncatedLeft) - visibleWidth(truncatedRight)));
  return truncatedLeft + padding + truncatedRight;
}
