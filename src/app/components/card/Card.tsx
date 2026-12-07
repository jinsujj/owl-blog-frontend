import React from "react";
import styled from "styled-components";
import { PostSummary } from "@/app/api/blogApi";
import { useSelector } from "@/app/store";
import Link from "next/link";
import Image from "next/image";
import { tone } from "@/app/styles/palette";

interface StyledProps {
	$isDark: boolean;
	$isPublished?: boolean;
}

const Container = styled.li<StyledProps>`
	min-width: 0;
	opacity: ${(props) => (props.$isPublished ? "0.5" : "1")};
	transition: opacity 0.2s ease;

	a {
		text-decoration: none;
		color: inherit;
		display: block;
	}

	img {
		transition: transform 0.4s ease;
	}

	&:hover img {
		transform: scale(1.03);
	}
`;


export const Thumbnail = styled.div<StyledProps>`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 12px;
  background: ${(props) => tone(props.$isDark).surface};
  box-shadow: inset 0 0 0 1px ${(props) => tone(props.$isDark).border};
`;

export const CardContent = styled.div`
  padding: 14px 2px 0;
`;


export const CardTitle = styled.h3<StyledProps>`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.02em;
  color: ${(props) => tone(props.$isDark).text};
`;

export const CardSummary = styled.p<StyledProps>`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.65;
  color: ${(props) => tone(props.$isDark).sub};
`;

export const CardDate = styled.time<StyledProps>`
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: ${(props) => tone(props.$isDark).muted};
`;

export const formatDate = (value: string) => {
	const date = new Date(value);
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
};


interface CardProps {
	post: PostSummary;
}

const Card = ({ post }: CardProps) => {
	const isDarkMode = useSelector(state => state.common.isDark);
	return (
		<Container $isDark={isDarkMode} $isPublished={!!!post.publishedAt}>
			<Link href={`/blog/${post.id}`}>
				<Thumbnail $isDark={isDarkMode}>
					<Image
						src={post.thumbnailUrl || "/img/owl.svg"}
						alt={`Thumbnail of ${post.title}`}
						style={{objectFit: "cover"}}
						sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
						priority={true}
						fill 
					/>
				</Thumbnail>
				<CardContent>
					<CardTitle $isDark={isDarkMode}>{post.title}</CardTitle>
					<CardSummary $isDark={isDarkMode}>
						{post.summary}
					</CardSummary>
					<CardDate $isDark={isDarkMode} dateTime={post.updatedAt}>
						{formatDate(post.updatedAt)}
					</CardDate>
				</CardContent>
			</Link>
		</Container>
	);
};

export default Card;
