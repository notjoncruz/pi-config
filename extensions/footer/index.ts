import { homedir } from "node:os";
import { basename, relative, resolve, sep } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { truncateToWidth } from "@earendil-works/pi-tui";
import { alignColumns } from "./footer-layout.ts";

function formatCount(count: number) {
  if (count < 1_000) return count.toString();
  if (count < 10_000) return `${(count / 1_000).toFixed(1)}k`;
  if (count < 1_000_000) return `${Math.round(count / 1_000)}k`;
  return `${(count / 1_000_000).toFixed(1)}M`;
}

function formatCwd(cwd: string) {
  const home = resolve(homedir());
  const resolvedCwd = resolve(cwd);
  const relativeToHome = relative(home, resolvedCwd);
  const insideHome = relativeToHome === "" || (!relativeToHome.startsWith(`..${sep}`) && relativeToHome !== "..");

  if (!insideHome) return cwd;
  return relativeToHome === "" ? "~" : `~${sep}${relativeToHome}`;
}

function sanitize(text: string) {
  return text
    .replace(/[\r\n\t]/g, " ")
    .replace(/ +/g, " ")
    .trim();
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    if (ctx.mode !== "tui") return;

    ctx.ui.setTitle(`pi · ${basename(ctx.cwd) || ctx.cwd}`);
    ctx.ui.setFooter((tui, theme, footerData) => {
      const unsubscribe = footerData.onBranchChange(() => tui.requestRender());

      return {
        dispose: unsubscribe,
        invalidate() {},
        render(width: number) {
          let cost = 0;
          for (const entry of ctx.sessionManager.getBranch()) {
            if (entry.type !== "message" || entry.message.role !== "assistant") continue;
            cost += entry.message.usage.cost.total;
          }

          const separator = theme.fg("dim", " • ");
          const locationParts = [theme.fg("text", formatCwd(ctx.cwd))];
          const branch = footerData.getGitBranch();
          if (branch) locationParts.push(theme.fg("accent", theme.bold(branch)));

          const modelParts = [];
          if (footerData.getAvailableProviderCount() > 1 && ctx.model) {
            modelParts.push(theme.fg("dim", ctx.model.provider));
          }
          modelParts.push(theme.fg("text", theme.bold(ctx.model?.id ?? "no-model")));
          if (ctx.model?.reasoning) modelParts.push(theme.fg("accent", pi.getThinkingLevel()));

          const context = ctx.getContextUsage();
          const contextWindow = context?.contextWindow ?? ctx.model?.contextWindow ?? 0;
          const contextDisplay =
            context?.percent == null
              ? `ctx ?${contextWindow ? `/${formatCount(contextWindow)}` : ""}`
              : `ctx ${context.percent.toFixed(1)}%`;
          let contextColor: "muted" | "warning" | "error" = "muted";
          if (context?.percent != null && context.percent > 90) contextColor = "error";
          else if (context?.percent != null && context.percent > 70) contextColor = "warning";

          const summaryParts = [theme.fg(contextColor, contextDisplay)];
          const usingSubscription = ctx.model ? ctx.modelRegistry.isUsingOAuth(ctx.model) : false;
          if (usingSubscription) summaryParts.push(theme.fg("dim", "sub"));
          else if (cost) summaryParts.push(theme.fg("muted", `$${cost.toFixed(3)}`));

          const sessionName = ctx.sessionManager.getSessionName();
          const lines = [
            alignColumns(locationParts.join(separator), modelParts.join(separator), width),
            alignColumns(
              summaryParts.join(separator),
              sessionName ? theme.fg("muted", sanitize(sessionName)) : "",
              width,
            ),
          ];

          const extensionStatuses = Array.from(footerData.getExtensionStatuses().entries())
            .sort(([left], [right]) => left.localeCompare(right))
            .map(([, text]) => sanitize(text));
          if (extensionStatuses.length > 0) {
            lines.push(truncateToWidth(extensionStatuses.join(" "), width, theme.fg("dim", "...")));
          }

          return lines;
        },
      };
    });
  });

  pi.on("session_shutdown", (_event, ctx) => {
    if (ctx.mode === "tui") ctx.ui.setTitle("");
  });
}
