import { dirname } from "node:path";

const INLINE_SKILL = /(^|[^a-zA-Z0-9_~/-])\/skill:([a-z0-9-]+)(?=$|[^a-z0-9-])/gm;
const SKILL_TOKEN = /(?:^|[^a-zA-Z0-9_~/-])\/skill:([a-z0-9-]*)$/;

export type AvailableSkill = {
  name: string;
  filePath: string;
  readContent: () => Promise<string>;
};

export type InlineSkillResolution =
  { kind: "unchanged" } | { kind: "unknown"; names: string[] } | { kind: "transform"; text: string };

function stripFrontmatter(content: string) {
  return content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}

function escapeSkillDelimiter(content: string) {
  return content.replaceAll("</skill>", "&lt;/skill&gt;");
}

export function getInlineSkillQuery(textBeforeCursor: string): string | undefined {
  return textBeforeCursor.match(SKILL_TOKEN)?.[1];
}

export async function resolveInlineSkills(
  text: string,
  availableSkills: AvailableSkill[],
): Promise<InlineSkillResolution> {
  const referencedNames = Array.from(text.matchAll(INLINE_SKILL), (match) => match[2]);
  if (referencedNames.length === 0) return { kind: "unchanged" };

  const names = Array.from(new Set(referencedNames));
  const skillsByName = new Map(availableSkills.map((skill) => [skill.name, skill]));
  const missingNames = names.filter((name) => !skillsByName.has(name));
  if (missingNames.length > 0) return { kind: "unknown", names: missingNames };

  if (names.length === 1) {
    const skillCommand = `/skill:${names[0]}`;
    if (referencedNames.length === 1 && text.startsWith(skillCommand)) return { kind: "unchanged" };
    return { kind: "transform", text: `${skillCommand} ${text}` };
  }

  const sections = await Promise.all(
    names.map(async (name) => {
      const skill = skillsByName.get(name);
      if (!skill) throw new Error(`Missing resolved skill: ${name}`);

      const content = escapeSkillDelimiter(stripFrontmatter(await skill.readContent()));
      return `## ${name}\n\nLocation: ${skill.filePath}\nReferences are relative to ${dirname(skill.filePath)}.\n\n${content}`;
    }),
  );

  const skillBlock = [
    `<skill name="${names.join(", ")}" location="multiple">`,
    "The following skills were explicitly invoked. Follow every applicable instruction.",
    "",
    sections.join("\n\n---\n\n"),
    "</skill>",
  ].join("\n");

  return { kind: "transform", text: `${skillBlock}\n\n${text}` };
}
