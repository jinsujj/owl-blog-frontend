"use client";

import { useSelector } from "@/app/store";
import { commonAction } from "@/app/store/common";
import { useEffect, useState } from "react";
import { HiSearch } from "react-icons/hi";
import { useDispatch } from "react-redux";
import styled from "styled-components";
import { tone } from "@/app/styles/palette";

interface StyledProps {
	$isDark: boolean;
}

const SearchWrapper = styled.div`
  padding-top: 60px;
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
`;

const SearchIcon = styled(HiSearch)`
  position: absolute;
  left: 12px;
  top: 81px;
  color: #a1a1aa;
  font-size: 16px;
  pointer-events: none;
`;

const SearchInput = styled.input<StyledProps>`
  width: 100%;
  height: 38px;
  margin-top: 10px;
  margin-bottom: 24px;
  padding: 0 12px 0 36px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 14px;
  color: ${(props) => tone(props.$isDark).text};
  background-color: ${(props) => tone(props.$isDark).surface};
  transition: background-color 0.15s, border-color 0.15s;

  &::placeholder {
    color: ${(props) => tone(props.$isDark).muted};
  }

  &:focus {
    outline: none;
    border-color: ${(props) => tone(props.$isDark).border};
    background-color: ${(props) => tone(props.$isDark).bg};
  }
`;

export const SearchBox = () => {
	const dispatch = useDispatch();
	const [searchQuery, setSearchQuery] = useState("");
  const isDarkMode = useSelector((state) => state.common.isDark);
  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
		setIsDark(isDarkMode);
	}, [isDarkMode]);

	useEffect(() => {
		const timeoutId = setTimeout(() => {
			dispatch(commonAction.setSearchFilter(searchQuery));
		}, 300); 
		return () => clearTimeout(timeoutId); 
		
	}, [searchQuery, dispatch]);

	return (
		<SearchWrapper>
			<SearchIcon/>
			<SearchInput
				$isDark={isDark}
				placeholder="검색"
				value={searchQuery}
				onChange={(e) => setSearchQuery(e.target.value)}
				/>
		</SearchWrapper>
	)
}