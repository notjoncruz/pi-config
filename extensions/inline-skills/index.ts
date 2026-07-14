import { readFile } from "node:fs/promises";
import { CustomEditor, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { type AutocompleteItem, type AutocompleteProvider, fuzzyFilter } from "@earendil-works/pi-tui";
import { type AvailableSkill, getInlineSkillQuery, resolveInlineSkills } from "./inline-skills.ts";

const MAX_SUGGESTIONS = 20;

class InlineSkillsEditor extends CustomEditor {
  override handleInput(data: string) {
    super.handleInput(data);

    if (this.isShowingAutocomplete() || !/^[a-zA-Z0-9:/_-]$/.test(data)) return;

    const cursor = this.getCursor();
    const currentLine = this.getLines()[cursor.line] ?? "";
    if (getInlineSkillQuery(currentLine.slice(0, cursor.col)) === undefined) return;

    // Pi excludes "/" from extension triggers, so this adapter must cross its private editor seam.
    const triggerAutocomplete = Reflect.get(this, "tryTriggerAutocomplete");
    if (typeof triggerAutocomplete === "function") triggerAutocomplete.call(this);
  }
}

function getSkillCommands(pi: ExtensionAPI) {
  return pi.getCommands().filter((command) => command.source === "skill");
}

function createAutocompleteProvider(pi: ExtensionAPI, current: AutocompleteProvider): AutocompleteProvider {
  return {
    triggerCharacters: ["/"],

    async getSuggestions(lines, cursorLine, cursorCol, options) {
      const currentLine = lines[cursorLine] ?? "";
      const query = getInlineSkillQuery(currentLine.slice(0, cursorCol));
      if (query === undefined) {
        return current.getSuggestions(lines, cursorLine, cursorCol, options);
      }

      const skills = getSkillCommands(pi);
      const matches = query
        ? fuzzyFilter(skills, query, (command) => `${command.name.slice(6)} ${command.description ?? ""}`)
        : skills;
      const items: AutocompleteItem[] = matches.slice(0, MAX_SUGGESTIONS).map((command) => ({
        value: `/${command.name}`,
        label: `/${command.name}`,
        description: command.description,
      }));

      if (options.signal.aborted || items.length === 0) {
        return current.getSuggestions(lines, cursorLine, cursorCol, options);
      }

      return {
        items,
        prefix: `/skill:${query}`,
      };
    },

    applyCompletion(lines, cursorLine, cursorCol, item, prefix) {
      return current.applyCompletion(lines, cursorLine, cursorCol, item, prefix);
    },

    shouldTriggerFileCompletion(lines, cursorLine, cursorCol) {
      const currentLine = lines[cursorLine] ?? "";
      if (getInlineSkillQuery(currentLine.slice(0, cursorCol)) !== undefined) return true;
      return current.shouldTriggerFileCompletion?.(lines, cursorLine, cursorCol) ?? true;
    },
  };
}

function getAvailableSkills(pi: ExtensionAPI): AvailableSkill[] {
  return getSkillCommands(pi).map((command) => ({
    name: command.name.slice(6),
    filePath: command.sourceInfo.path,
    readContent: () => readFile(command.sourceInfo.path, "utf8"),
  }));
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    if (ctx.mode !== "tui") return;

    ctx.ui.addAutocompleteProvider((current) => createAutocompleteProvider(pi, current));
    ctx.ui.setEditorComponent((tui, theme, keybindings) => new InlineSkillsEditor(tui, theme, keybindings));
  });

  pi.on("input", async (event, ctx) => {
    if (ctx.mode !== "tui" || event.source !== "interactive") return { action: "continue" };

    const resolution = await resolveInlineSkills(event.text, getAvailableSkills(pi));
    if (resolution.kind === "unchanged") return { action: "continue" };
    if (resolution.kind === "unknown") {
      ctx.ui.notify(`Unknown inline skill: ${resolution.names.join(", ")}`, "warning");
      return { action: "continue" };
    }

    return {
      action: "transform",
      text: resolution.text,
      images: event.images,
    };
  });
}
