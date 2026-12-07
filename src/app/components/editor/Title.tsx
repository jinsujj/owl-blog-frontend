import { useSelector } from "@/app/store";
import palette, { tone } from "@/app/styles/palette";
import { MdEdit, MdVisibility } from "react-icons/md";
import { PiBrainDuotone } from "react-icons/pi";
import styled from "styled-components";
import { useLayoutEffect, useRef } from "react";

const TitleInputWrapper = styled.div`
	display: flex;
	gap: 6px;
	width: 100%;
	padding-bottom: 16px;
	transition: border-color 0.3s, box-shadow 0.3s;
	align-items: center;

  &:focus {
    border-color: ${palette.blue};
    box-shadow: 0 0 5px ${palette.blue};
    outline: none; 
  }
`;

const TitleInput = styled.textarea<{ width: string, $isDark: boolean }>`
	flex: 1;
	display: block;
	width: 100%;
	max-width: ${(props) => props.width};
	margin: 0;
	padding: 0;
	border: none;
	outline: none;
	resize: none;
	overflow: hidden;
	background: transparent;
	font-family: inherit;
	font-size: 34px;
	font-weight: 700;
	line-height: 1.35;
	letter-spacing: -0.03em;
	color: ${(props) => tone(props.$isDark).text};

	&::placeholder {
		color: ${(props) => tone(props.$isDark).muted};
	}

	@media (max-width: 768px) {
		font-size: 26px;
	}
`;

const TitleText = styled.h1<{ $isDark: boolean }>`
	flex: 1;
	margin: 0;
	font-size: 34px;
	font-weight: 700;
	line-height: 1.35;
	letter-spacing: -0.03em;
	color: ${(props) => tone(props.$isDark).text};

	@media (max-width: 768px) {
		font-size: 26px;
	}
`;

const IconButton = styled.button<{ $isReadOnly: boolean, $isDark: boolean }>`
	flex-shrink: 0;
	background-color: transparent; 
	color: ${(props) => tone(props.$isDark).muted};
	display: flex;
	align-items: center;
	justify-content: center;
	width: 34px; 
	height: 34px; 
	border: none;
	border-radius: 50%;
	cursor: pointer;
	transition: background-color 0.3s, transform 0.2s;

	&:hover {
		background-color: ${(props) => tone(props.$isDark).hover};
		color: ${(props) => tone(props.$isDark).text};
	}

	svg {
		font-size: 20px;
	}
`;

interface TitleProps {
	editorMaxWidth: string;
	title: string;
	setTitle: (title: string) => void;
	isReadOnly: boolean;
	setIsReadOnly: (isReadOnly: boolean) => void;
	onAISummary?: () => void;
}

export const Title: React.FC<TitleProps> = ({ editorMaxWidth, title, isReadOnly, setTitle, setIsReadOnly ,onAISummary}) => {
	const isLogged = useSelector((state) => state.auth.isLogged);
	const isDarkMode = useSelector((state) => state.common.isDark);

	const titleRef = useRef<HTMLTextAreaElement>(null);

	// 긴 제목도 잘리지 않게 내용 높이에 맞춘다
	useLayoutEffect(() => {
		const el = titleRef.current;
		if (!el) return;
		el.style.height = "auto";
		el.style.height = `${el.scrollHeight}px`;
	}, [title, isReadOnly, editorMaxWidth]);

	const toggleMode = () => {
		setIsReadOnly(!isReadOnly);
	}

	return (
		<TitleInputWrapper>
			{isReadOnly ? (
				<TitleText $isDark={isDarkMode}>{title}</TitleText>
			) : (
				<TitleInput $isDark={isDarkMode}
					ref={titleRef}
					rows={1}
					placeholder="제목을 입력하세요"
					value={title}
					onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
					onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.preventDefault(); }}
					width={editorMaxWidth}
				/>
			)}
			{isLogged && (
				<>
					<IconButton $isReadOnly={isReadOnly} $isDark={isDarkMode} onClick={toggleMode}>
						{isReadOnly ? <MdVisibility /> : <MdEdit />}
					</IconButton>
					{onAISummary && (
						<IconButton $isReadOnly={false} $isDark={isDarkMode} onClick={onAISummary}>
							<PiBrainDuotone />
						</IconButton>
					)}
				</>
			)}
		</TitleInputWrapper>
	);
}

export default Title;