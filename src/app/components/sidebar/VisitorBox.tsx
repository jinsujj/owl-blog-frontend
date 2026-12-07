"use client";

import { getTodayVisitorCount, getTotalVisitorCount } from "@/app/api/historyApi";
import { useSelector } from "@/app/store";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { tone } from "@/app/styles/palette";

interface StyledProps {
	$isDark: boolean;
}

const VisitorWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;

const VisitorInfo = styled.div<StyledProps>`
  display: flex;
  gap: 14px;
  padding: 14px 10px 0;
  border-top: 1px solid ${(props) => tone(props.$isDark).border};
  color: ${(props) => tone(props.$isDark).muted};
  font-size: 12px;
`;


const VisitNumber = styled.span<StyledProps>`
  margin-left: 4px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color : ${(props) => tone(props.$isDark).sub};
`;


export const VisitorBox = () => {
	const [todayCnt, setTodayCnt] = useState<number>(0);
	const [totalCnt, setTotalCnt] = useState<number>(0);
  const isDarkMode = useSelector((state) => state.common.isDark);
	const [isDark, setIsDark] = useState<boolean>(false);
  
	useEffect(() => {
		  setIsDark(isDarkMode);
	}, [isDarkMode]);

	useEffect(() => {
    const fetchVisitorCounts = async () => {
			const today = await getTodayVisitorCount();
			const total = await getTotalVisitorCount();

			setTodayCnt(today ?? 0);  
			setTotalCnt(total ?? 0);
    };

    fetchVisitorCounts();
  }, []);

	return (
		<VisitorWrapper>
			<VisitorInfo $isDark={isDark}>
				<span>Today<VisitNumber $isDark={isDark}>{todayCnt.toLocaleString()}</VisitNumber></span>
				<span>Total<VisitNumber $isDark={isDark}>{totalCnt.toLocaleString()}</VisitNumber></span>
			</VisitorInfo>
		</VisitorWrapper>
	)
}

export default VisitorBox;