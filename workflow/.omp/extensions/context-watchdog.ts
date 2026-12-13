// Context watchdog for the coordinator session.
//
// After every turn it reads omp's own context usage (`ctx.getContextUsage()`) and, once the
// session crosses `thresholdPercent`, injects the rollover procedure from
// `.omp/context-watchdog.md` as an aside message. While usage stays above the threshold it repeats
// every `repeatEveryPercent`; it re-arms once usage drops below the threshold (after a rollover).
//
// Control: `.omp/context-watchdog.json` is re-read on every check, so editing it takes effect at
// the next turn. `/watchdog status|on|off|threshold <n>|test` edits it from the composer.
// `terminal` limits the watchdog to one Herdr terminal (`HC_TERMINAL_ID`); null means any session
// started in this directory.

import * as fs from "node:fs";
import * as path from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

interface Config {
	enabled: boolean;
	terminal: string | null;
	thresholdPercent: number;
	repeatEveryPercent: number;
}

const CONFIG_FILE = ".omp/context-watchdog.json";
const PROCEDURE_FILE = ".omp/context-watchdog.md";

function readConfig(cwd: string): Config | undefined {
	try {
		return JSON.parse(fs.readFileSync(path.join(cwd, CONFIG_FILE), "utf8")) as Config;
	} catch {
		return undefined;
	}
}

export default function contextWatchdog(pi: ExtensionAPI) {
	// The percent at which the next warning fires; reset to the threshold below it.
	let nextAt: number | undefined;

	function warn(ctx: ExtensionContext, percent: number, tokens: number): void {
		let procedure: string;
		try {
			procedure = fs.readFileSync(path.join(ctx.cwd, PROCEDURE_FILE), "utf8");
		} catch {
			procedure = `The procedure file ${PROCEDURE_FILE} is missing: roll over by session-management, "Coordinator Context".`;
		}
		pi.sendMessage(
			{
				customType: "context-watchdog",
				content: `<context-watchdog usage="${percent.toFixed(1)}%" tokens="${tokens}">\n${procedure}</context-watchdog>`,
				display: true,
			},
			{ deliverAs: "aside", triggerTurn: true },
		);
	}

	pi.on("turn_end", (_event, ctx) => {
		const config = readConfig(ctx.cwd);
		if (!config?.enabled || (config.terminal != null && config.terminal !== process.env.HC_TERMINAL_ID)) return;
		const usage = ctx.getContextUsage();
		if (!usage) return;
		if (usage.percent < config.thresholdPercent) {
			nextAt = config.thresholdPercent;
			return;
		}
		if (usage.percent < (nextAt ?? config.thresholdPercent)) return;
		nextAt = usage.percent + config.repeatEveryPercent;
		warn(ctx, usage.percent, usage.tokens);
	});

	pi.registerCommand("watchdog", {
		description: "Context watchdog: status | on | off | threshold <percent> | test",
		handler: async (args, ctx) => {
			const config = readConfig(ctx.cwd);
			if (!config) {
				ctx.ui.notify(`watchdog: cannot read ${CONFIG_FILE}`, "error");
				return;
			}
			const [verb, value] = args.trim().split(/\s+/);
			const usage = ctx.getContextUsage();
			switch (verb || "status") {
				case "on":
					config.enabled = true;
					nextAt = undefined;
					break;
				case "off":
					config.enabled = false;
					break;
				case "threshold": {
					const percent = Number(value);
					if (!Number.isFinite(percent) || percent <= 0 || percent >= 100) {
						ctx.ui.notify("watchdog: threshold takes a percent between 0 and 100", "error");
						return;
					}
					config.thresholdPercent = percent;
					nextAt = undefined;
					break;
				}
				case "test":
					warn(ctx, usage?.percent ?? 0, usage?.tokens ?? 0);
					return;
				case "status":
					break;
				default:
					ctx.ui.notify("watchdog: status | on | off | threshold <percent> | test", "error");
					return;
			}
			if (verb && verb !== "status") {
				fs.writeFileSync(path.join(ctx.cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`);
			}
			const here =
				config.terminal == null || config.terminal === process.env.HC_TERMINAL_ID
					? "this session"
					: `terminal ${config.terminal} only`;
			const now = usage ? `${usage.percent.toFixed(1)}% (${usage.tokens}/${usage.contextWindow})` : "unknown";
			ctx.ui.notify(
				`watchdog ${config.enabled ? "on" : "off"} for ${here}; threshold ${config.thresholdPercent}%, repeat +${config.repeatEveryPercent}%; context ${now}`,
				"info",
			);
		},
	});
}
