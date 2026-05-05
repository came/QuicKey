import { TabGroupChromeColorHex } from "./tab-group-colors";

/**
 * When the list shows tabs from multiple groups at once (no chip filter),
 * return label + badge background for the tab row, or null.
 */
export default function resolveTabGroupListBadge(
	show,
	item,
	tabGroups)
{
	if (!show || !item || item.component || item.message || !item.url ||
			typeof item.sessionId !== "undefined") {
		return null;
	}

	const ungrouped =
		!Number.isInteger(item.groupId) || item.groupId < 0;

	if (ungrouped) {
		return null;
	}

	const group = tabGroups.find(({ id }) => id === item.groupId);

	if (!group) {
		return null;
	}

	return {
		label: group.title || "Unnamed group",
		backgroundColor:
			TabGroupChromeColorHex[group.color] || TabGroupChromeColorHex.grey
	};
}
