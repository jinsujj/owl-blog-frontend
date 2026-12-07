import { useSelector } from "@/app/store";
import { commonAction } from "@/app/store/common";
import { CommonState } from "@/app/types/reduxState";
import { useDispatch } from "react-redux";
import styled from "styled-components";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { useEffect, useState } from "react";
import { tone } from "@/app/styles/palette";


interface StyledProps {
	$isDark: boolean;
}

const ProfileWrapper = styled.div<StyledProps>`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
`;

const ProfileImageWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  width: 100%;
`;

const ProfileImage = styled.img<StyledProps>`
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 1px ${(props) => tone(props.$isDark).border};
`;

const ProfileDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const ProfileName = styled.h2<StyledProps>`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${(props) => tone(props.$isDark).text};
`;

const ProfileBio = styled.p<StyledProps>`
  margin: 0;
  font-size: 14px;
  color: ${(props) => tone(props.$isDark).sub};
`;

const TabContainer = styled.div<StyledProps>`
  display: flex;
  gap: 28px;
  margin-top: 40px;
  width: 100%;
  border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
`;

const TabButton = styled.button<{ $isActive: boolean, $isDark: boolean }>`
  position: relative;
  padding: 0 0 12px;
  font-size: 15px;
  font-weight: ${(props) => (props.$isActive ? 600 : 500)};
  color: ${(props) => props.$isActive ? tone(props.$isDark).text : tone(props.$isDark).muted};
  border: none;
  background: none;
  cursor: pointer;
  transition: color 0.15s ease;

  &::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    background: ${(props) => props.$isActive ? tone(props.$isDark).text : "transparent"};
  }

  &:hover {
    color: ${(props) => tone(props.$isDark).text};
  }
`;


const ProfileLinks = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 4px;
`;

const ProfileLink = styled.a<StyledProps>`
  display: flex;
  color: ${(props) => tone(props.$isDark).muted};
  transition: color 0.15s ease;

  &:hover {
    color: ${(props) => tone(props.$isDark).text};
  }
`;

export const UserProfile = () => {
	const dispatch = useDispatch();
	const renderTab = useSelector((state) => state.common.renderTab);
  const isDarkMode = useSelector((state) => state.common.isDark);
  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    setIsDark(isDarkMode);
  }, [isDarkMode]);

	return (
    <ProfileWrapper $isDark={isDark}>
      <ProfileImageWrapper>
        <ProfileImage $isDark={isDark} src="https://avatars.githubusercontent.com/u/19955904?v=4" alt="Profile" />
        <ProfileDetails>
          <ProfileName $isDark={isDark}>jinsujj</ProfileName>
          <ProfileBio $isDark={isDark}>CTO가 되고픈 부엉이 블로그 입니다</ProfileBio>
          {/* 링크 아이콘 추가 */}
          <ProfileLinks>
					<ProfileLink $isDark={isDark} href="https://github.com/jinsujj" target="_blank" rel="noopener noreferrer">
						<FaGithub size={20} />
					</ProfileLink>
					<ProfileLink $isDark={isDark} href="https://www.linkedin.com/in/jinsu-jang-0b2269107/" target="_blank" rel="noopener noreferrer">
						<FaLinkedin size={20} />
					</ProfileLink>
				</ProfileLinks>
        </ProfileDetails>
      </ProfileImageWrapper>
      <TabContainer $isDark={isDark}>
        {["글", "시리즈", "소개"].map((tab) => (
          <TabButton
            key={tab}
            $isDark={isDark}
            $isActive={renderTab === tab}
            onClick={() => dispatch(commonAction.setRenderTab(tab as CommonState["renderTab"]))}
          >
            {tab}
          </TabButton>
        ))}
      </TabContainer>
    </ProfileWrapper>
  );
};
