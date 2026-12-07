"use client";

import { setDarkMode, useSelector } from "@/app/store";
import palette, { tone } from "@/app/styles/palette";
import styled from "styled-components";
import Link from "next/link";
import HeaderProfile from "./HeaderProfile";
import { useDispatch } from "react-redux";
import { RiKakaoTalkFill } from "react-icons/ri";
import { HiOutlineMoon, HiOutlineSun, HiBars2, HiBars3 } from "react-icons/hi2";
import { commonAction } from "@/app/store/common";
import { requestKakaoLogin } from "@/app/api/loginApi";

interface StyledProps {
    $isDark: boolean;
}

const Container = styled.div<StyledProps>`
  background-color: ${(props) => tone(props.$isDark).bg};
  border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
  position: relative;
  z-index: 10;

  a {
    text-decoration: none;
  }
`;

const Inner = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between; /* 영역을 3개로 나누기 위해 사용 */
	max-width: 1400px;
	height: 60px;
	margin: 0 auto;
	padding: 0 20px;
	box-sizing: border-box;

	@media only screen and (max-width: 768px) {
		flex-wrap: wrap;
	}
`;

const Left = styled.div`
	align-items: center;
	gap: 10px;
`;

const SidebarToggleIcon = styled.button<StyledProps>`
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.25rem;
  color: ${(props) => tone(props.$isDark).sub};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: ${(props) => tone(props.$isDark).hover};
  }
`;

const Center = styled.div<StyledProps>`
	display: flex;
	justify-content: center;
	align-items: center;

	.logo {
		display: flex;
		align-items: center;
		gap: 10px;

		.logo-icon {
			background: url("../img/owl.svg") no-repeat center/contain;
			width: 28px;
			height: 28px;
		}

		.logo-text {
			font-size: 18px;
			font-weight: 700;
			letter-spacing: -0.02em;
			color: ${(props) => tone(props.$isDark).text};
		}
	}
`;

const Right = styled.div<StyledProps>`
	display: flex;
	align-items: center;
	gap: 4px; /* 버튼 간 간격 */

	.home-button {
		display: flex;
		align-items: center;
		background-color: ${(props) => (props.$isDark ? palette.gray : "#fff")};
		color: ${(props) => (props.$isDark ? "#fff" : "#333")};
		border: none;
		padding: 8px 15px;
		border-radius: 5px;
		cursor: pointer;

		&:hover {
			background-color: ${(props) => (props.$isDark ? "#555" : "#e0e0e0")};
		}

		a {
			text-decoration: none;
			color: inherit;
			font-size: 16px;
			font-weight: bold;
		}
	}
`;

const IconButton = styled.button<StyledProps>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background-color: transparent;
  color: ${(props) => tone(props.$isDark).sub};
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: ${(props) => tone(props.$isDark).hover};
    color: ${(props) => tone(props.$isDark).text};
  }
`;


const Header = () => {
	const dispatch = useDispatch();
	const isLogged = useSelector((state) => state.auth.isLogged);
	const isDarkMode = useSelector((state) => state.common.isDark);
  const toggle = useSelector((state) => state.common.toggle);

	const changeDarkMode = () => {
			dispatch(setDarkMode(!isDarkMode));
	};

  const setToggle = (toggle: boolean) => {
    dispatch(commonAction.setToggle(!toggle));
  }

  const handleKakaoLogin = async () => {
    await requestKakaoLogin();
  }

  return (
    <Container $isDark={isDarkMode}>
      <Inner>
        <Left>
          <SidebarToggleIcon $isDark={isDarkMode} onClick={() => setToggle(toggle)} aria-label="사이드바 열고 닫기">
            {toggle ? <HiBars2 /> : <HiBars3 />}
          </SidebarToggleIcon>
        </Left>
        <Center $isDark={isDarkMode}>
              <Link href="/">
          <div className="logo">
          <div className="logo-icon"></div>
          <span className="logo-text">Owl Dev.</span>
          </div>
        </Link>
        </Center>
        <Right $isDark={isDarkMode}>
				<IconButton $isDark={isDarkMode} onClick={changeDarkMode} aria-label="다크 모드 바꾸기">
          {isDarkMode ? <HiOutlineSun size={19} /> : <HiOutlineMoon size={19} />}
        </IconButton>
				{!isLogged && 
					<IconButton $isDark={isDarkMode} onClick={handleKakaoLogin} >
						<RiKakaoTalkFill size={23}/>
					</IconButton>
				}
        {isLogged && <HeaderProfile/>}
        </Right>
      </Inner>
    </Container>
  );
};

export default Header;
