import assert from "node:assert/strict";
import test from "node:test";
import { visibleWidth } from "@earendil-works/pi-tui";
import { alignColumns } from "../extensions/footer/footer-layout.ts";

function stripAnsi(text: string) {
  const reset = `${String.fromCharCode(27)}[0m`;
  return text.replaceAll(reset, "");
}

test("aligns complete columns when they fit", () => {
  assert.equal(stripAnsi(alignColumns("left", "right", 12)), "left   right");
});

test("keeps both columns when width is constrained", () => {
  const result = alignColumns("abcdefghijklmnop", "1234567890", 12);

  assert.equal(stripAnsi(result), "abcde  12345");
  assert.equal(visibleWidth(result), 12);
});

test("prioritizes the right column at extremely narrow widths", () => {
  assert.equal(stripAnsi(alignColumns("left", "right", 4)), "righ");
});

test("uses the full width for a single column", () => {
  assert.equal(stripAnsi(alignColumns("left", "", 4)), "left");
  assert.equal(stripAnsi(alignColumns("", "right", 4)), "righ");
});
