// biome-ignore lint/correctness/noUnusedImports: JSX transform requires React in scope in popup bundle
import React from "react";
import {IsMac} from "@/background/constants";


export default function FavBar({
	favs,
	selectedIndex,
	onSelect
})
{
	if (!favs.length) {
		return null;
	}

	const modLabel = IsMac ? "⌘" : "Ctrl";

	return <ul
		className="favbar"
		aria-label="Favorite tabs"
	>
		{favs.map((fav, index) => {
			const shortcutNumber = index + 1;
			const shortcutHint = shortcutNumber <= 9
				? ` (${modLabel}+${shortcutNumber})`
				: "";

			return <li
				key={`${fav.baseUrl}-${index}`}
				className="favbar-item"
			>
				<button
					type="button"
					className={
						"favbar-chip" + (selectedIndex === index ? " selected" : "")
					}
					title={fav.title + shortcutHint}
					aria-label={fav.title + shortcutHint}
					onClick={() => onSelect(fav, index)}
				>
					<span
						className="favbar-favicon"
						style={{ backgroundImage: `url(${fav.faviconURL})` }}
						role="img"
						aria-hidden="true"
					/>
				</button>
			</li>;
		})}
	</ul>;
}
