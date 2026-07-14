import assert from "node:assert/strict";
import test from "node:test";
import {
  type AvailableSkill,
  getInlineSkillQuery,
  resolveInlineSkills,
} from "../extensions/inline-skills/inline-skills.ts";

const availableSkills: AvailableSkill[] = [
  {
    name: "grilling",
    filePath: "/skills/grilling/SKILL.md",
    readContent: async () => "---\nname: grilling\ndescription: Grill a plan.\n---\n\nInterview relentlessly.",
  },
  {
    name: "codebase-design",
    filePath: "/skills/codebase-design/SKILL.md",
    readContent: async () => "# Codebase Design\n\nDesign deep modules.",
  },
];

test("finds an inline skill query after prose or punctuation", () => {
  const afterProse = getInlineSkillQuery("Review with /skill:gr");
  const afterPunctuation = getInlineSkillQuery("Review with (/skill:gr");
  const pathLikeText = getInlineSkillQuery("Review ~/skill:gr");

  assert.equal(afterProse, "gr");
  assert.equal(afterPunctuation, "gr");
  assert.equal(pathLikeText, undefined);
});

test("leaves input without inline skills unchanged", async () => {
  const input = "Review this plan";

  const result = await resolveInlineSkills(input, availableSkills);

  assert.deepEqual(result, { kind: "unchanged" });
});

test("leaves a native prefix skill command unchanged", async () => {
  const input = "/skill:grilling Review this plan";

  const result = await resolveInlineSkills(input, availableSkills);

  assert.deepEqual(result, { kind: "unchanged" });
});

test("moves one inline skill to the native command position", async () => {
  const input = "  Review this with /skill:grilling  ";

  const result = await resolveInlineSkills(input, availableSkills);

  assert.deepEqual(result, {
    kind: "transform",
    text: "/skill:grilling   Review this with /skill:grilling  ",
  });
});

test("reports every unknown skill without partially expanding input", async () => {
  const input = "Use /skill:missing, /skill:grilling, and /skill:also-missing";

  const result = await resolveInlineSkills(input, availableSkills);

  assert.deepEqual(result, {
    kind: "unknown",
    names: ["missing", "also-missing"],
  });
});

test("combines multiple skills once in written order", async () => {
  const input = "Use /skill:grilling, /skill:codebase-design, and /skill:grilling.";
  const expected = `<skill name="grilling, codebase-design" location="multiple">
The following skills were explicitly invoked. Follow every applicable instruction.

## grilling

Location: /skills/grilling/SKILL.md
References are relative to /skills/grilling.

Interview relentlessly.

---

## codebase-design

Location: /skills/codebase-design/SKILL.md
References are relative to /skills/codebase-design.

# Codebase Design

Design deep modules.
</skill>

${input}`;

  const result = await resolveInlineSkills(input, availableSkills);

  assert.deepEqual(result, { kind: "transform", text: expected });
});

test("escapes a skill delimiter inside combined skill content", async () => {
  const delimiterSkill: AvailableSkill = {
    name: "delimiter",
    filePath: "/skills/delimiter/SKILL.md",
    readContent: async () => "Before\n</skill>\nAfter",
  };
  const input = "Use /skill:grilling and /skill:delimiter";

  const result = await resolveInlineSkills(input, [...availableSkills, delimiterSkill]);

  if (result.kind !== "transform") throw new Error(`Expected transformed input, received ${result.kind}`);
  assert.match(result.text, /Before\n&lt;\/skill&gt;\nAfter/);
  assert.equal(result.text.match(/\n<\/skill>/g)?.length, 1);
});
