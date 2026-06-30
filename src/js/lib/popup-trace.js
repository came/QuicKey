	// Correlated timing logs from chrome.commands → visible popup.
	// Filter the console with: QuicKey popup trace
	// Enabled when DEBUG, POPUP_TRACE, or an unpacked (development) install.
	// Disable with: globalThis.POPUP_TRACE = false
	//
	// Each line shows:
	//   - wall clock (HH:mm:ss.SSS) — matches Chrome DevTools timestamps
	//   - total Nms — since the command was received (same trace id)
	//   - step Nms — since the previous line on this trace (large step = gap)

import { IsDev } from "@/background/constants";

let activeTrace = null;

function tracingEnabled()
{
	if (globalThis.POPUP_TRACE === false) {
		return false;
	}

	return globalThis.DEBUG || globalThis.POPUP_TRACE || IsDev;
}

function formatWallClock(
	date = new Date())
{
	const pad = (n, len = 2) => String(n).padStart(len, "0");

	return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

function formatTiming(
	trace,
	now)
{
	if (!trace?.t0) {
		return "";
	}

	const total = now - trace.t0;
	const step = trace.lastLogAt != null ? now - trace.lastLogAt : 0;

	trace.lastLogAt = now;

	return `total ${total}ms  step ${step}ms`;
}

function formatTraceLine(
	trace,
	phase,
	detail)
{
	const now = Date.now();
	const wall = formatWallClock(new Date(now));
	const ctx = traceContextTag();
	const timing = formatTiming(trace, now);
	const id = trace?.id ? `#${trace.id}` : "#?";
	const timingSuffix = timing ? `  ${timing}` : "";
	const detailSuffix = detail === undefined
		? ""
		: typeof detail === "string"
			? ` — ${detail}`
			: ` — ${JSON.stringify(detail)}`;

	return `[QuicKey popup trace ${id}] ${ctx} ${wall}${timingSuffix}  ${phase}${detailSuffix}`;
}

export function startPopupTrace(
	commandId,
	detail = {})
{
	if (!tracingEnabled()) {
		return null;
	}

	const t0 = Date.now();

	activeTrace = {
		id: Math.random().toString(36).slice(2, 8),
		commandId,
		t0,
		lastLogAt: t0
	};

	logPopupTrace(activeTrace, "command.received", detail);

	return activeTrace;
}

export function getActivePopupTrace()
{
	return activeTrace;
}

function traceContextTag()
{
		// popup pages have document; the service worker does not
	return typeof document !== "undefined" ? "[p]" : "[bg]";
}

export function logPopupTrace(
	trace,
	phase,
	detail)
{
	if (!tracingEnabled()) {
		return;
	}

	console.log(formatTraceLine(trace, phase, detail));
}

	// Log elapsed time for a synchronous or awaited block (sub-step timing).
export function logPopupTraceSpan(
	trace,
	phase,
	startMs,
	detail)
{
	const spanMs = Math.round(performance.now() - startMs);

	logPopupTrace(trace, phase, {
		spanMs,
		...detail && typeof detail === "object" ? detail : undefined,
		...(typeof detail === "string" ? { note: detail } : {})
	});
}

export function tracePropsForPopup(
	trace)
{
	if (!trace) {
		return {};
	}

	return {
		traceId: trace.id,
		traceT0: trace.t0,
		traceCommand: trace.commandId
	};
}

export function traceFromProps(
	props = {})
{
	if (!tracingEnabled() || !props.traceId) {
		return null;
	}

	return {
		id: props.traceId,
		commandId: props.traceCommand,
		t0: props.traceT0,
			// don't inherit lastLogAt — popup may resume long after [bg] ended
		lastLogAt: undefined
	};
}

export function logPopupPainted(
	trace,
	label = "popup.painted")
{
	if (!trace || !tracingEnabled()) {
		return;
	}

	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			logPopupTrace(trace, label);
		});
	});
}
