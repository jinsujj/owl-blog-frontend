import { GroupBase, StylesConfig } from "react-select";
import styled from "styled-components";
import { TagOption } from "@/app/api/blogApi";
import { tone } from "@/app/styles/palette";

// 글쓰기 화면의 태그 입력칸 (글 수정·새 글 공용)
export const TagSelectWrapper = styled.div<{ $isDark: boolean }>`
	padding-bottom: 20px;
	border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
`;

export const tagSelectStyles = (isDark: boolean): StylesConfig<TagOption, true, GroupBase<TagOption>> => {
	const t = tone(isDark);
	return {
		control: (base) => ({
			...base,
			minHeight: 34,
			backgroundColor: "transparent",
			border: "none",
			boxShadow: "none",
			cursor: "text",
		}),
		valueContainer: (base) => ({ ...base, padding: 0, gap: 6 }),
		placeholder: (base) => ({ ...base, margin: 0, fontSize: 14, color: t.muted }),
		input: (base) => ({ ...base, margin: 0, fontSize: 14, color: t.text }),
		multiValue: (base) => ({ ...base, margin: 0, borderRadius: 999, backgroundColor: t.surface }),
		multiValueLabel: (base) => ({
			...base,
			padding: "3px 2px 3px 10px",
			paddingLeft: 10,
			fontSize: 13,
			fontWeight: 500,
			color: t.sub,
		}),
		multiValueRemove: (base) => ({
			...base,
			borderRadius: 999,
			color: t.muted,
			":hover": { backgroundColor: t.hover, color: t.text },
		}),
		indicatorSeparator: () => ({ display: "none" }),
		dropdownIndicator: () => ({ display: "none" }),
		clearIndicator: () => ({ display: "none" }),
		menuPortal: (base) => ({ ...base, zIndex: 100 }),
		menu: (base) => ({
			...base,
			marginTop: 6,
			overflow: "hidden",
			borderRadius: 10,
			border: `1px solid ${t.border}`,
			backgroundColor: isDark ? t.surface : "#ffffff",
			boxShadow: isDark ? "0 8px 24px rgba(0, 0, 0, 0.5)" : "0 8px 24px rgba(24, 24, 27, 0.08)",
		}),
		menuList: (base) => ({ ...base, padding: 4 }),
		option: (base, { isFocused }) => ({
			...base,
			borderRadius: 6,
			padding: "7px 10px",
			fontSize: 14,
			color: t.text,
			backgroundColor: isFocused ? t.hover : "transparent",
			cursor: "pointer",
			":active": { backgroundColor: t.hover },
		}),
		noOptionsMessage: (base) => ({ ...base, fontSize: 13, color: t.muted }),
	};
};
