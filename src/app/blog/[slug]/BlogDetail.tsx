"use client";

import dynamic from "next/dynamic";
import { getTagsAll, getTagsByBlogId, Post, TagOption, updateBlog } from "@/app/api/blogApi";
import WidthSlider from "@/app/components/common/WidthSlder";
import Title from "@/app/components/editor/Title";
import Header from "@/app/components/header/Header";
import SideBar from "@/app/components/sidebar/Sidebar";
import Editor from "@/app/editor/Editor";
import useModal from "@/app/hooks/useModal";
import { useSelector } from "@/app/store";
import { commonAction } from "@/app/store/common";
import { OutputData } from "@editorjs/editorjs";
import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { ActionMeta, MultiValue } from "react-select";
import styled from "styled-components";
import { useRouter } from "next/navigation";
import palette, { tone } from "@/app/styles/palette";
import { isAxiosError } from "axios";
import { formatDate } from "@/app/components/card/Card";
import { TagSelectWrapper, tagSelectStyles } from "@/app/components/editor/tagSelectStyles";
import MessageModal from "@/app/components/modal/MessageModal";
import useUtterances from "@/app/hooks/useUtterances";
import { authAction } from "@/app/store/auth";
import { checkTokenValidity, getKakaoUserInfo } from "@/app/api/loginApi";
import { summaryBlog } from "@/app/api/aiApi";
import { recordVisit } from "@/app/api/historyApi";
import { useAutoSave, isDraftNewerThanServer } from '@/app/hooks/useAutoSave';

interface StyledProps {
	$isDark: boolean;
}

const Container = styled.div<StyledProps>`
	min-height: 100vh;
	margin: 0 auto;
	padding-bottom: 80px;
	background-color: ${(props) => tone(props.$isDark).bg};
	color: ${(props) => tone(props.$isDark).text};

	.css-1nmdiq5-menu { 
  		z-index: 100 !important; // tags priorities
	}

	.css-1cfo1cf {
		color:  ${(props) => (props.$isDark ? "#ddd" : "#333")};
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

const TagsWrapper = styled.div<{ width: string }>`
	margin: 0 auto;
	max-width: ${(props) => props.width};
	padding: 48px 16px 28px;
`;

const PostMeta = styled.div<StyledProps>`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8px;
	padding-bottom: 28px;
	border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
	font-size: 14px;
	color: ${(props) => tone(props.$isDark).muted};

	time {
		margin-right: 6px;
		font-variant-numeric: tabular-nums;
	}
`;

const TagChip = styled.span<StyledProps>`
	padding: 3px 10px;
	border-radius: 999px;
	font-size: 13px;
	font-weight: 500;
	color: ${(props) => tone(props.$isDark).sub};
	background-color: ${(props) => tone(props.$isDark).surface};
`;

const Utterances = styled.div<{ width: string }>`
	max-width: ${(props) => props.width};
	margin: 56px auto 0;
	padding: 0 16px;
`;

const CreatableSelect = dynamic(() => import('react-select/creatable'), { ssr: false }) as typeof import('react-select/creatable').default;


interface BlogDetailProps {
	post: Post;
}

const BlogDetail: React.FC<BlogDetailProps> = ({ post }) => {
	// modal 
	const { openModal, closeModal, ModalPortal } = useModal();
	const [modalMessage, setModalMessage] = useState('');
	const [alertColor, setAlertColor] = useState('');


	// state 
	const [editorMaxWidth, setEditorMaxWidth] = useState<string>('650px');
	// 서버가 처음 그리는 화면은 읽기 모드. 글쓴이로 확인되면 아래 효과에서 편집 모드로 바뀐다.
	const [isReadOnly, setIsReadOnly] = useState(true);
	const isLogged = useSelector((state) => state.auth.isLogged);
	const isDarkMode = useSelector((state) => state.common.isDark);
	const userId = useSelector((state) => state.auth.id);
	const dispatch = useDispatch();
	const router = useRouter();

	// blog 
	const [title, setTitle] = useState(post.title);
	const [editorData, setEditordata] = useState<OutputData>(post.content);
	const [availableTags, setAvailableTags] = useState<TagOption[]>();
	const [selectedTags, setSelectedTags] = useState<TagOption[]>();
	const [imageUrl, setImageUrl] = useState<string>('');
	useUtterances(post.id.toString());

	// 초기 로드 여부를 추적
	const [isInitialized, setIsInitialized] = useState(false);

	// 자동 저장 훅 사용
	const {
		setEditorReady,
		setEditorRef,
		setTypingState,
		suspendAutoSave,
		clearLocalStorage,
		loadFromLocalStorage
	  } = useAutoSave({
		blogId: post.id,
		imageUrl,
		onRestore: undefined
	  });

	const handleWidthChage = (width: number) => {
		setEditorMaxWidth(`${width}px`);
	}

	const handleSave = async (data: OutputData) => {
		suspendAutoSave();
		setEditordata(data);
		const content = JSON.stringify(data);

		if (title.length == 0) {
			setAlertColor(palette.red);
			setModalMessage("제목이 비어있습니다.");
			openModal();
			return;
		}
		if (data.blocks.length == 0) {
			setAlertColor(palette.red);
			setModalMessage("내용이 비어있습니다.");
			openModal();
			return;
		}
		try {
			const result = await updateBlog(post.id, userId, title, content, imageUrl, selectedTags);
			setAlertColor(palette.green);
			setModalMessage("Blog update successfully! " + result.id);
			openModal();
			handlepost();
		}
		catch (error) {
			setAlertColor(palette.red);
			setModalMessage("Failed to update blog. Please try again. " + error);
			openModal();
		}
		finally{
			clearLocalStorage(); 
			setTimeout(() => handlepost(), 0);
		}
	}

	const handlepost = () => {
		setTimeout(() => {
			router.push('/');
		}, 1000);
	}

	// 방문 기록
	useEffect(() => {
		recordVisit(post.id);
	}, [post.id]);

	// login token 
	useEffect(() => {
		checkTokenValidity().then((validToken) => {
			if (!validToken) return;
			dispatch(authAction.setLogged(true));
		});
		return;
	}, [router]);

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

	// dynamic size effect — only close on mobile; never force-open on desktop
	// so the detail page doesn't override the user's choice (and direct loads
	// like /blog/1102 don't default to "open"). Width-crossing guard also
	// prevents mobile URL-bar resize events from toggling the sidebar.
	useEffect(() => {
		const MOBILE_BREAKPOINT = 768;
		let prevIsMobile = window.innerWidth <= MOBILE_BREAKPOINT;

		if (prevIsMobile) {
			dispatch(commonAction.setToggle(false));
		}

		const handleResize = () => {
			const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
			if (isMobile === prevIsMobile) return;
			prevIsMobile = isMobile;
			if (isMobile) {
				dispatch(commonAction.setToggle(false));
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
	}, [dispatch])

	// 초기화 로직
	useEffect(() => {
		if (isInitialized) return; 

		dispatch(commonAction.setPostId(post?.id || 0));
		if (post?.publishedAt) {
			dispatch(commonAction.setPostState("published"));
		} else if (post?.updatedAt) {
			dispatch(commonAction.setPostState("modify"));
		} else {
			dispatch(commonAction.setPostState("created"));
		}

		// 1. 먼저 서버 데이터로 초기화
		setTitle(post.title);
		setEditordata(post.content);
		setImageUrl(post.thumbnailUrl);

		// 2. 로컬 스토리지에서 draft 데이터 확인
		//    draft 가 서버 본문보다 최신일 때만 복원한다. 오래된 draft 로 덮어쓰면 작성분이 사라진다.
		const savedData = loadFromLocalStorage();
		if (savedData && isDraftNewerThanServer(savedData.timestamp, post.updatedAt, post.createdAt)) {
			console.log('Found newer draft data, restoring...');
			if (savedData.data) setEditordata(savedData.data);
			if (savedData.imageUrl) setImageUrl(savedData.imageUrl);
		} else if (savedData) {
			// 서버가 더 최신 → stale draft 는 폐기하여 이후 덮어쓰기를 막는다.
			console.log('Stale draft discarded (server is newer)');
			clearLocalStorage();
		}

		const tagsAll = async () => {
			try {
				const availableTags = await getTagsAll();
				setAvailableTags(availableTags);
			}
			catch (error) {
				console.error("Failed to fetch tags: " + error);
			}
		}

		const fetchBlogTags = async () => {
			try {
				const selectedTags = await getTagsByBlogId(post.id.toString());
				setSelectedTags(selectedTags);
			}
			catch (error) {
				console.error("Failed to fetch post tags:", error);
			}
		};
		
		tagsAll();
		fetchBlogTags();
		
		setIsInitialized(true);
	}, [post.id, dispatch, loadFromLocalStorage, isInitialized]);

	useEffect(() => {
		if (!isLogged || (userId !== post.author))
			setIsReadOnly(true);
		if (userId === post.author)
			setIsReadOnly(false);
	}, [isLogged]);

	const handleAISummaryClick = async () => {
		try {
			await summaryBlog(post.id);
			setModalMessage("AI 요약을 요청했습니다. 잠시 뒤 새로고침하면 반영됩니다.");
			setAlertColor(palette.blue);
		} catch (error) {
			const status = isAxiosError(error) ? error.response?.status : undefined;
			setModalMessage(status === 401
				? "로그인이 만료되었습니다. 다시 로그인해 주세요."
				: "AI 요약 요청에 실패했습니다. 잠시 뒤 다시 시도해 주세요.");
			setAlertColor(palette.red);
		}
		openModal();
	};
	


	const handleTagChange = (newValue: MultiValue<TagOption>, actionMeta: ActionMeta<TagOption>) => {
		switch (actionMeta.action) {
			case "select-option": {
				setSelectedTags(newValue as TagOption[]);
				setAvailableTags((prev) =>
					prev?.filter((tag) => !(newValue as TagOption[]).some((selectedTag) => selectedTag.name === tag.name))
				);
				break;
			}
			case "remove-value": {
				setSelectedTags((prev) => prev?.filter((tag) => tag.name !== actionMeta.removedValue?.name));
				setAvailableTags((prev) => {
					const removedTag = actionMeta.removedValue;
					if (removedTag) {
						return [...(prev || []), removedTag];
					}
					return prev;
				});
				break;
			}
			case "clear": {
				setSelectedTags([]);
				setAvailableTags((prev) => [...(prev || []), ...(selectedTags || [])]);
				break;
			}
		}
	};

	const handleCreateTag = (inputValue: string) => {
		const newTag: TagOption = { name: inputValue, label: inputValue };

		setAvailableTags((prev) => [...(prev || []), newTag]);
		setSelectedTags((prev) => [...(prev || []), newTag]);
	};

	return (
		<Container $isDark={isDarkMode}>
			<Header />
			<ModalPortal>
				<MessageModal message={modalMessage} onClose={closeModal} color={alertColor} />
			</ModalPortal>
			<SideBar />
			<TagsWrapper width={editorMaxWidth}>
				<Title editorMaxWidth={editorMaxWidth} title={title} setTitle={setTitle} isReadOnly={isReadOnly} setIsReadOnly={setIsReadOnly} onAISummary={handleAISummaryClick} />
				{isReadOnly ? (
					<PostMeta $isDark={isDarkMode}>
						<time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
						{selectedTags?.map((tag) => (
							<TagChip key={tag.name} $isDark={isDarkMode}>{tag.label || tag.name}</TagChip>
						))}
					</PostMeta>
				) : (
				<TagSelectWrapper $isDark={isDarkMode}>
				<CreatableSelect
					isMulti
					isDisabled={isReadOnly}
					value={selectedTags}
					onChange={(newValue, actionMeta) => handleTagChange(newValue as MultiValue<TagOption>, actionMeta as ActionMeta<TagOption>)}
					onCreateOption={handleCreateTag}
					options={availableTags}
					getOptionValue={(option) => option.name}
					getOptionLabel={(option) => option.label}
					placeholder="태그 추가"
					isClearable
					menuPortalTarget={typeof window !== 'undefined' ? document.body : null}
					styles={tagSelectStyles(isDarkMode)}
				/>
				</TagSelectWrapper>
				)}
			</TagsWrapper>
			<Editor 
				initialData={editorData} 
				editorMaxWidth={editorMaxWidth} 
				onSave={handleSave} 
				isReadOnly={isReadOnly} 
				imageUrl={imageUrl} 
				setImageUrl={setImageUrl}
				onEditorReady={setEditorReady}
				onEditorRef={setEditorRef}
				onTypingStateChange={setTypingState}
			/>
			<Utterances id={post.id.toString()} width={editorMaxWidth} />
			{isLogged && (
				<SliderWrapper>
					<WidthSlider defaultWidth={650} onWidthChange={handleWidthChage} />
				</SliderWrapper>
			)}
		</Container>
	);
};

export default BlogDetail;
