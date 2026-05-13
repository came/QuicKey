// biome-ignore lint/correctness/noUnusedImports: JSX transform requires React in scope in popup bundle
import React from "react";
import {IsMac} from "@/background/constants";


export default function FavBar({
	favs,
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
			const n = index + 1;
			const shortcutTitle = `${modLabel}+${n}`;

			return <li
				key={`${fav.baseUrl}-${index}`}
				className="favbar-item"
			>
				<button
					type="button"
					className="favbar-chip"
					title={`${fav.title} (${shortcutTitle})`}
					aria-label={`${fav.title}, ${shortcutTitle}`}
					onClick={() => onSelect(fav)}
				>
					<span className="favbar-favicon-wrap">
						<span
							className="favbar-favicon"
							style={{ backgroundImage: `url(${fav.faviconURL})` }}
							role="img"
							aria-hidden="true"
						/>
						<span className="favbar-shortcut" aria-hidden="true">{n}</span>
					</span>
				</button>
			</li>;
		})}
	</ul>;
}
