import decode from "@/lib/decode";
import {IsFirefox} from "@/background/constants";


	// assume any extension URL that begins with suspended.html is from TGS
const SuspendedURLPattern = /^chrome-extension:\/\/[^/]+\/suspended\.html#(?:.*&)?uri=(.+)$/;
const ProtocolPattern = /^((chrome-extension:\/\/[^/]+\/suspended\.html#(?:.*&)?uri=)?(https?|file|chrome):\/\/(www\.)?)|(chrome-extension:\/\/[^/]+\/)/;
const FirefoxToolPattern = /\/mozapps\//;
const TGSIconPath = "chrome-extension://klbibkeccnjlkjkiokjodocebajanakg/img/";
const DefaultFaviconPath = "img/default-favicon.svg";


function extensionFaviconUrlForPage(
	pageUrl)
{
	const u = new URL(chrome.runtime.getURL("/_favicon/"));

	u.searchParams.set("pageUrl", pageUrl);
	u.searchParams.set("size", "32");

	return u.toString();
}


/** Same rules as addURLs() for popup-safe favicon URL, without mutating `tab`. */
export function faviconDisplayURLForTab(
	tab)
{
	if (!tab?.url) {
		return DefaultFaviconPath;
	}

	if (IsFirefox && !tab.favIconUrl) {
		return DefaultFaviconPath;
	}

	const { favIconUrl } = tab;

	if (favIconUrl &&
			favIconUrl.indexOf(TGSIconPath) !== 0 &&
			favIconUrl.startsWith("data:")) {
		return favIconUrl;
	}

	const pageUrl = tab.unsuspendURL || tab.url;
	const url = extensionFaviconUrlForPage(pageUrl);

	if (FirefoxToolPattern.test(url)) {
		return DefaultFaviconPath;
	}

	return url;
}


export default function addURLs(
	item,
	unsuspend)
{
	let {url, favIconUrl} = item;
	const unsuspendURL = url.replace(SuspendedURLPattern, "$1");

	if (unsuspend) {
			// force the item to use the unsuspended version of its URL
		item.url = unsuspendURL;
		item.originalURL = url;
		item.faviconURL = (IsFirefox && !favIconUrl)
			? DefaultFaviconPath
			: extensionFaviconUrlForPage(unsuspendURL);
	} else {
		if (url !== unsuspendURL) {
				// add a URL without the Great Suspender preamble that we
				// can use with /_favicon/?pageUrl=… to get the site's favicon
				// instead of the Great Suspender's, as there are times it
				// hasn't generated a faded icon for some sites.  we have to
				// add that before setting the faviconURL below.  we also
				// only add it if the tab is suspended, so ResultsListItem
				// can detect that and fade the icon.
			item.unsuspendURL = unsuspendURL;
		}

			// Use Tab.favIconUrl only for inline data: icons (e.g. faded icons
			// from The Great Suspender).  https? favIconUrl values often have
			// Cross-Origin-Resource-Policy: same-origin, which makes the
			// extension popup's CSS background fetch fail with
			// ERR_BLOCKED_BY_RESPONSE.NotSameOrigin.  The "favicon" permission
			// MV3 URL chrome-extension://…/_favicon/?pageUrl=… avoids that.
			// in FF, use a fallback icon, as bookmarks and history items
			// don't show favicons, annoyingly.
		item.faviconURL = (IsFirefox && !favIconUrl)
			? DefaultFaviconPath
			: (favIconUrl && favIconUrl.indexOf(TGSIconPath) !== 0 &&
					favIconUrl.startsWith("data:"))
				? favIconUrl
				: extensionFaviconUrlForPage(item.unsuspendURL || url);
	}

		// add a clean displayURL to each tab that we can score against and
		// show in the item.  replace the +s with %20 to try to make
		// decodeURIComponent happier and remove the protocol.
	item.displayURL = decode(url.replace(/\+/g, "%20"))
		.replace(ProtocolPattern, "");

		// closed tabs will have recentBoost already set.  this is mostly to
		// add a default value for bookmarks and history.
	item.recentBoost = isNaN(item.recentBoost) ? 1 : item.recentBoost;

	if (FirefoxToolPattern.test(item.faviconURL)) {
			// FF generates console errors when we try to render a favicon
			// from some of its internal pages
		item.faviconURL = DefaultFaviconPath;
	}

	return item;
}
