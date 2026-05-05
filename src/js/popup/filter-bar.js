// biome-ignore lint/correctness/noUnusedImports: JSX transform requires React in scope in popup bundle
import React from "react";
import {TabGroupChromeColorHex} from "./tab-group-colors";


function getInitials(
	title)
{
	const chars = Array
		.from((title || "").trim().toUpperCase())
		.filter(char => !/\s/.test(char));

	if (!chars.length) {
		return "?";
	}

	return chars.slice(0, 2).join("");
}


export default function FilterBar({
	groups,
	isActive,
	selectedIndex,
	onSelect
})
{
	return <ul
		className={"filterbar" + (isActive ? " active" : "")}
		aria-label="Tab groups filter"
	>
		{groups.map((group, index) => {
			const style = {
				backgroundColor:
					TabGroupChromeColorHex[group.color] || TabGroupChromeColorHex.grey
			};

			return <li
				key={group.isNoTabGroup ? "no-tab-group" : group.id}
				className="tab-group-chip-item"
			>
				<button
					type="button"
					className={"tab-group-chip" + (selectedIndex === index ? " selected" : "")}
					style={style}
					title={group.title || "Unnamed group"}
					aria-label={group.title || "Unnamed group"}
					onClick={() => onSelect(index)}
				>
					{getInitials(group.title)}
				</button>
			</li>;
		})}
	</ul>;
}
