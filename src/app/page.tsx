"use client";

import Header from "./components/header/Header";
import { useSelector } from "./store";
import styled from "styled-components";
import CardList from "./components/card/CardList";
import { UserProfile } from "./components/common/UserProfile";
import { Suspense, useCallback, useEffect, useState } from "react";
import { HiMiniSquares2X2, HiBars3 } from "react-icons/hi2";
import ListView from "./components/View/ListView";
import { commonAction } from "./store/common";
import { useDispatch } from "react-redux";
import SideBar, { SIDEBAR_WIDTH } from "./components/sidebar/Sidebar";
import WidthSlider from "./components/common/WidthSlder";
import { createBlog, getBlogByType, getBlogSummary, Post } from "./api/blogApi";
import { useRouter } from "next/navigation";
import { checkTokenValidity, getKakaoToken, getKakaoUserInfo } from "./api/loginApi";
import SearchParamsHandler from "./components/SearchParamhandler";
import { authAction } from "./store/auth";
import { OutputData } from "@editorjs/editorjs/types/data-formats/output-data";
import dynamic from "next/dynamic";
import SeriesView from "./components/View/SeriesView";
import { tone } from "./styles/palette";

interface StyledProps {
	$isDark: boolean;
}

const PageContainer = styled.div<StyledProps>`
  padding: 0;
  margin: 0;
  min-height: 100vh;
  background-color: ${(props) => tone(props.$isDark).bg};
  color: ${(props) => tone(props.$isDark).text};
  transition: background-color 0.2s ease;
`;

const HeaderWrapper = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  width: 100%;
`;

const LayoutWrapper = styled.main<{ width: string; $sidebarOpen: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center; 
  max-width: ${(props) => props.width};
  width: 100%;
  margin: 0 auto;
  padding: 40px 24px 80px;

  @media (min-width: 769px) {
    --sidebar-width: ${({ $sidebarOpen }) => $sidebarOpen ? SIDEBAR_WIDTH : "0px"};
    width: calc(100% - var(--sidebar-width));
    margin-left: max(var(--sidebar-width), (100% - ${({ width }) => width}) / 2);
  }
`;

const ToggleWrapper = styled.div`
 	display: flex;
	align-items: center;
	justify-content: flex-end;
	width: 100%;
	padding: 4px 0 0;
`;

const ToggleButton = styled.button<StyledProps>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background-color: transparent;
  color: ${(props) => tone(props.$isDark).sub};
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: ${(props) => tone(props.$isDark).hover};
  }
`;

const SliderWrapper = styled.div`
  position: fixed;
  bottom: 20px;
  right: 100px;
	z-index: 1000;

	@media (max-width: 768px) {
    display: none;
  }
`;

const Editor = dynamic(() => import("./editor/Editor"), { ssr: false });

const HomePage = () => {
	// router
	const router = useRouter();
	// status
	const dispatch = useDispatch();
	const isLogged = useSelector((state) => state.auth.isLogged);
	const userId = useSelector((state) => state.auth.id);
	const searchQuery = useSelector((state) => state.common.search);
	const isDarkMode = useSelector((state) => state.common.isDark);
	const sidebarOpen = useSelector((state) => state.common.toggle);
	const [isListView, setIsListView] = useState(false);
	const [editorMaxWidth, setEditorMaxWidth] = useState<string>('980px');
	const [code, setCode] = useState<string | null>(null);
	const renderTab = useSelector((state) => state.common.renderTab);
	const [editorData, setEditorData] = useState<OutputData>({ version: undefined, time: undefined, blocks: [] });
	// posts
	const [posts, setPosts] = useState<Post[]>([]);

	// dynamic size effect — only react to width crossing the mobile breakpoint
	// so mobile URL-bar show/hide (which fires resize with only height change)
	// doesn't keep re-toggling the sidebar.
	useEffect(() => {
		const MOBILE_BREAKPOINT = 768;
		let prevIsMobile = window.innerWidth <= MOBILE_BREAKPOINT;

		if (prevIsMobile) {
			dispatch(commonAction.setToggle(false));
		} else {
			setIsListView(false);
			dispatch(commonAction.setToggle(true));
		}

		const handleResize = () => {
			const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
			if (isMobile === prevIsMobile) return;
			prevIsMobile = isMobile;
			if (isMobile) {
				dispatch(commonAction.setToggle(false));
			} else {
				setIsListView(false);
				dispatch(commonAction.setToggle(true));
			}
		};

		window.addEventListener("resize", handleResize);
		return () => {
			window.removeEventListener("resize", handleResize);
		};
	}, [dispatch]);

	// dark mode 
	useEffect(() => {
		const now = new Date();
		const utcNow = now.getTime() + now.getTimezoneOffset() * 60 * 1000; 
		const koreanTimeDiff = 9 * 60 * 60 * 1000;
		const koreaNow = new Date(utcNow + koreanTimeDiff);
		if (18 <= koreaNow.getHours() || koreaNow.getHours() <= 6) 
			dispatch(commonAction.setDarkMode(true));
		else 
			dispatch(commonAction.setDarkMode(false));
	},[dispatch])

	// login token 
	useEffect(() => {
		if (!code) {
			checkTokenValidity().then((validToken) => {
				if (!validToken) return;
				dispatch(authAction.setLogged(true));
			});
			return;
		}
		const handleKakaoLogin = async () => {
			try {
				const kakaoToken = await getKakaoToken(code);
				if (kakaoToken !== null) {
					dispatch(authAction.setLogged(true));
				}
			} catch (error) {
				console.error("Error in kakao login process:", error);
			} finally {
				const newParams = new URLSearchParams();
				newParams.delete("code");
				if (typeof window !== "undefined") {
					window.history.replaceState({}, "", `/?${newParams.toString()}`);
				}
			}
		};

		handleKakaoLogin();
	}, [code, router]);

	// blog info 
	useEffect(() => {
		const fetchPosts = async () => {
			try {
				const posts = await getBlogSummary();
				setPosts(posts);
			} catch (error) {
				console.error("Failed to fetch posts:", error);
			}
		};

		fetchPosts();
	}, [isLogged]);

	// userinfo
	useEffect(() => {
		if (isLogged)
			setUserInfo();
	}, [isLogged]);

	const setUserInfo = useCallback(async () => {
		try {
			const userInfo = await getKakaoUserInfo();
			dispatch(authAction.setUserId(userInfo?.id || ''));
			dispatch(authAction.setUserName(userInfo?.userName || ''));
			dispatch(authAction.setImageUrl(userInfo?.imageUrl || ''));
			dispatch(authAction.setEmail(userInfo?.email || ''));
		} catch (error) {
			console.error("Error setting userInfo:", error);
		}
	}, [dispatch]);

	// Introduce Blog
	useEffect(() => {
		const fetchIntroduceBlog = async () => {
			const data = await getBlogByType("Introduce");
			setEditorData(data?.content ?? { version: "2.27.0", time: Date.now(), blocks: [] });
		};
		fetchIntroduceBlog();
	}, []);


	const handleWidthChage = (width: number) => {
		setEditorMaxWidth(`${width}px`);
	}

	const handleSave = async (data: OutputData) => {
		setEditorData(data);
		const content = JSON.stringify(data);
		await createBlog(userId, "Introduce", content,'', [], "Introduce");
	}

	const filteredPosts = searchQuery
		? posts.filter((post) =>
			post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			post.tags.some((tag) => tag.name.toLowerCase().includes(searchQuery.toLowerCase())))
		: posts;

	return (
		<PageContainer $isDark={isDarkMode}>
			<HeaderWrapper>
				<Header />
			</HeaderWrapper>
			<SideBar />
			<Suspense fallback={<div>인증 처리 중...</div>}>
				<SearchParamsHandler onCodeReceived={setCode} />
				<LayoutWrapper width={editorMaxWidth} $sidebarOpen={sidebarOpen}>
					<UserProfile />
					{renderTab === '글' && (
						<>
							<ToggleWrapper>
								<ToggleButton $isDark={isDarkMode} onClick={() => setIsListView(!isListView)} aria-label="보기 방식 바꾸기">
									{isListView ? <HiMiniSquares2X2 size={18} /> : <HiBars3 size={18} />}
								</ToggleButton>
							</ToggleWrapper>
							{isListView ? <ListView posts={filteredPosts} /> : <CardList posts={filteredPosts} />}
						</>
					)}
					{renderTab === '시리즈' && <SeriesView />}
					{renderTab === '소개' && (
						<>
							<Editor initialData={editorData} editorMaxWidth={editorMaxWidth} onSave={handleSave} isReadOnly={!isLogged} imageUrl={''} setImageUrl={() => { }} />
						</>
					)}
				</LayoutWrapper>
				{isLogged && (
					<SliderWrapper>
						<WidthSlider defaultWidth={980} onWidthChange={handleWidthChage} />
					</SliderWrapper>
				)}
			</Suspense>
		</PageContainer>
	);
};

export default HomePage;
