import { PostSummary } from "@/app/api/blogApi";
import { useSelector } from "@/app/store";
import Link from "next/link";
import styled, { keyframes } from "styled-components";
import { tone } from "@/app/styles/palette";
import { formatDate } from "../card/Card";

interface StyledProps {
	$isDark: boolean;
	$isPublished?: boolean;
}

const fadeIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const ListViewContainer = styled.div<StyledProps>`
    width: 100%;
    padding-top: 8px;
    display: flex;
    flex-direction: column;
    animation: ${fadeIn} 0.3s ease-in-out;

    a {
        text-decoration: none;
        color: inherit;
    }
`;

const ListItem = styled.div<StyledProps>`
	display: flex;
	align-items: center; 
	gap: 24px;
	padding: 24px 0;
	border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
	opacity: ${(props) => (props.$isPublished ? "0.5" : "1")};

	&:hover h4 {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	@media (max-width: 768px) {
		flex-direction: column-reverse;
		align-items: stretch;
		gap: 14px;
	}
`;

const Thumbnail = styled.img<StyledProps>`
  flex-shrink: 0;
  width: 200px;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 10px;
  background: ${(props) => tone(props.$isDark).surface};
  box-shadow: inset 0 0 0 1px ${(props) => tone(props.$isDark).border};

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const Content = styled.div<StyledProps>`
	display: flex;
	flex-direction: column; 
	gap: 8px;
	flex-grow: 1; 
	min-width: 0;
	color: ${(props: StyledProps) => tone(props.$isDark).text};
`;

const Title = styled.h4<StyledProps>`
	margin: 0;
	font-weight: 600;
	font-size: 18px; 
	line-height: 1.45;
	letter-spacing: -0.02em;
	color: ${(props: StyledProps) => tone(props.$isDark).text};
`;

const Summary = styled.div<StyledProps>`
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	font-size: 14px;
	line-height: 1.65;
	color: ${(props: StyledProps) => tone(props.$isDark).sub};
`;

const Meta = styled.div<StyledProps>`
	font-size: 13px;
	font-variant-numeric: tabular-nums;
	color: ${(props: StyledProps) => tone(props.$isDark).muted};
`;


interface ListViewProps {
	posts: PostSummary[];
}

const ListView = ({ posts }: ListViewProps) => {
	const isDarkMode = useSelector((state) => state.common.isDark);

	return (
		<ListViewContainer $isDark={isDarkMode}>
			{posts.map((post) => (
				<Link href={`/blog/${post.id}`} key={post.id}>
					<ListItem $isDark={isDarkMode} $isPublished={!!!post.publishedAt} key={post.id}>
						<Thumbnail $isDark={isDarkMode} src={post.thumbnailUrl || "/img/owl.svg"} alt={`Thumbnail of ${post.title}`} loading="lazy" />
						<Content $isDark={isDarkMode}>
							<Title $isDark={isDarkMode}>{post.title}</Title>
							<Summary $isDark={isDarkMode}>{post.summary}</Summary>
							<Meta $isDark={isDarkMode}>{formatDate(post.updatedAt)}</Meta>
						</Content>
					</ListItem>
				</Link>
			))}
		</ListViewContainer>
	)
}

export default ListView;