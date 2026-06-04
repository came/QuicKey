import { IsFirefox } from "@/background/constants";

const DefaultFaviconPath = "img/default-favicon.svg";


function extensionFaviconUrlForPage(
	pageUrl)
{
	const u = new URL(chrome.runtime.getURL("/_favicon/"));

	u.searchParams.set("pageUrl", pageUrl);
	u.searchParams.set("size", "32");

	return u.toString();
}


function parseFavTabs(
	raw)
{
	if (!Array.isArray(raw)) {
		return [];
	}

	const out = [];

	for (const entry of raw) {
		if (!entry || typeof entry !== "object") {
			continue;
		}

		const {title, baseUrl, urlRegex, favicon} = entry;

		if (typeof title !== "string" || !title.trim() ||
				typeof baseUrl !== "string" || !baseUrl.trim() ||
				typeof urlRegex !== "string" || !urlRegex.trim()) {
			continue;
		}

		let pattern;

		try {
			pattern = new RegExp(urlRegex);
		} catch {
			continue;
		}

		const explicitFavicon = typeof favicon === "string" && !!favicon.trim();

		let faviconURL;

		if (explicitFavicon) {
			faviconURL = favicon.trim();
		} else if (IsFirefox) {
			faviconURL = DefaultFaviconPath;
		} else {
			try {
				faviconURL = extensionFaviconUrlForPage(new URL(baseUrl.trim()).href);
			} catch {
				continue;
			}
		}

		let normalizedBase;

		try {
			normalizedBase = new URL(baseUrl.trim()).href;
		} catch {
			continue;
		}

		out.push({
			title: title.trim(),
			baseUrl: normalizedBase,
			urlRegex: pattern,
			explicitFavicon,
			fallbackFaviconURL: faviconURL,
			faviconURL
		});
	}

	return out;
}


export async function loadFavTabsConfig()
{
	try {
		const configUrl = chrome.runtime.getURL("favtabs.json");
		const response = await fetch(configUrl);

		if (!response.ok) {
			return [];
		}

		const raw = await response.json();

		return parseFavTabs(raw);
	} catch {
		return [];
	}
}
