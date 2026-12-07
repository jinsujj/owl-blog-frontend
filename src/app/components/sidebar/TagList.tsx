"use client";

import { PostSummary } from "@/app/api/blogApi";
import { useSelector } from "@/app/store";
import { commonAction } from "@/app/store/common";
import { tone } from "@/app/styles/palette";
import { useDispatch } from "react-redux";
import styled from "styled-components";
import { useRouter } from "next/navigation";

interface StyledProps {
	$isDark: boolean;
}

const TagWrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: 24px;
`;

const TagListContainer = styled.ul`
	list-style: none;
	margin: 0;
	padding: 0;
`;

const H3 = styled.h3<StyledProps>`
	margin: 0 0 8px;
	padding: 0 10px;
	font-size: 12px;
	font-weight: 600;
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: ${(props) => tone(props.$isDark).muted};
`;

const TagItem = styled.li<StyledProps>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => tone(props.$isDark).sub};
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: ${(props) => tone(props.$isDark).hover};
    color: ${(props) => tone(props.$isDark).text};
  }

  span {
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: ${(props) => tone(props.$isDark).muted};
  }
`;


interface TagListProps {
	posts: PostSummary[];
}

export const TagList = ({ posts }: TagListProps) => {
	const dispatch = useDispatch();
	const isDarkMode = useSelector((state) => state.common.isDark);
	const router= useRouter();

	const tagCounts = posts
		.flatMap((post) => post.tags)
		.reduce((acc, tag) => {
			const tagKey = tag.name;
			acc[tagKey] = (acc[tagKey] || 0) + 1;
			return acc;
		}, {} as Record<string, number>);

	const allTags = Object.keys(tagCounts);

	const handleClick = (tag: string) => {
		dispatch(commonAction.setRenderTab("글"));
		dispatch(commonAction.setSearchFilter(tag));
		router.push('/');
	}

	return (
		<TagWrapper>
			<H3 $isDark={isDarkMode}>Tags</H3>
			<TagListContainer>
				{allTags.map((tag, index) => (
					<TagItem key={index} $isDark={isDarkMode} onClick={() => handleClick(tag)}>
						{tag} <span>{tagCounts[tag]}</span>
					</TagItem>
				))}
			</TagListContainer>
		</TagWrapper>
	)
}