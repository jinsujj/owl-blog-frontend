import React from "react";
import Card from "./Card";
import styled, { keyframes } from "styled-components";
import { PostSummary } from "@/app/api/blogApi";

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

export const CardListContainer = styled.ul`
	animation: ${fadeIn} 0.3s ease-in-out;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 40px 24px;
  width: 100%;
  list-style: none;
  padding: 0;
  margin: 16px 0 0;
`;

interface CardListProps {
  posts: PostSummary[]; 
}

const CardList = ({posts}:CardListProps) => {
  return (
    <CardListContainer>
      {posts.map((post) => (
        <Card key={post.id} post={post} />
      ))}
    </CardListContainer>
  );
};

export default CardList;
