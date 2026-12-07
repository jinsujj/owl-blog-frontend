import styled from "styled-components";
import palette, { tone } from "../../styles/palette";
import { FaTimes } from "react-icons/fa";
import { useEffect, useState } from "react";
import Image from 'next/image';
import { useSelector } from "../../store";
import useModal from "@/app/hooks/useModal";
import ConfirmModal from "../modal/ConfirmModal";
import { removeThumbnail, uploadThumbnail } from "@/app/api/thumbnailApi";

interface StyledProps {
	$isDark: boolean;
}

const ThumbnailWrapper = styled.div<StyledProps>`
  width: 40%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  background-color: ${(props) => tone(props.$isDark).surface}; 
  border: 1px dashed ${(props) => tone(props.$isDark).border};
  border-radius: 12px;
`;

const ThumbnailPreview = styled.div<{ $maxwidth: string }>`
	width: 100%;
	max-width: ${(props) => props.$maxwidth || '200px'};
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		border-radius: 8px;
		object-fit: cover;
	}
`;

const ThumbnailInputWrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
`;

const RemoveThumbnailIcon = styled(FaTimes) <StyledProps>`
  color: ${(props) => tone(props.$isDark).muted};
  font-size: 14px; 
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: ${(props) => props.$isDark ? palette.darkRed : palette.darkRed} }
`;

const ThumbnailInput = styled.input`
	display: none !important;
`;

const ThumbnailLabel = styled.label<StyledProps>`
	margin: 0;
	cursor: pointer;
	display: inline-block;
	background-color: ${(props) => tone(props.$isDark).bg}; 
	color: ${(props) => tone(props.$isDark).text}; 
	border: 1px solid ${(props) => tone(props.$isDark).border};
	padding: 6px 12px;
	border-radius: 8px;
	text-align: center;
	font-size: 13px;
	font-weight: 500;
	transition: background-color 0.15s;

	&:hover {
		background-color: ${(props) => tone(props.$isDark).hover}; 
	}
`;

const FileName = styled.span<StyledProps>`
  font-size: 12px;
	color: ${(props) => tone(props.$isDark).muted};
  text-align: center;
`;

interface ThumbnailProps {
	editorMaxWidth: string;
	imageUrl: string;
	setImageUrl?: (imageUrl: string) => void;
	onUploadingChange?: (uploading: boolean) => void;
}

export const Thumbnail: React.FC<ThumbnailProps> = ({ editorMaxWidth, imageUrl, setImageUrl, onUploadingChange }) => {
	const { openModal, closeModal, ModalPortal } = useModal();
	const isDarkMode = useSelector((state) => state.common.isDark);
	const [thumbnail, setThumbnail] = useState<string | null>(null);
	const [fileName, setFileName] = useState<string>('선택된 파일 없음');
	const modalMessage = '해당 이미지를 삭제하시겠습니까?';

	useEffect(() => {
		if(!imageUrl) return ;
		const fileName = imageUrl.split('/images/') ? imageUrl.split('/images/')[1] :'';
		setThumbnail(imageUrl);
		setFileName(fileName);
	}, [imageUrl]);

	const handleConfirm = async () => {
		try {
			const newLocal = removeThumbnail(fileName);
			console.log(newLocal);
		}
		catch (error) {
			console.log(error);
		}
		setThumbnail(null);
		setFileName('선택된 파일 없음');
	}

	const handleCancel = () => {
		console.log(fileName);
	}

	const handleThumbnailChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			// preview
			setFileName(file.name);
			const reader = new FileReader();
			reader.onload = () => {
				if (typeof reader.result === 'string')
					setThumbnail(reader.result);
			};
			reader.readAsDataURL(file);

			try {
				onUploadingChange?.(true);
				const response = await uploadThumbnail(file);
				setImageUrl?.(response.fileUrl);
				console.log('Upload successful:', response);
			} catch (error) {
				console.error('Upload failed:', error);
				throw error;
			} finally {
				onUploadingChange?.(false);
			}
		}
	};

	const truncateFileName = (fileName: string, maxLength: number): string => {
		if (fileName == null) return '';
		if (fileName.length <= maxLength) return fileName;

		const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
		const baseName = fileName.substring(0, fileName.lastIndexOf('.'));

		const truncatedBaseName = baseName.slice(0, maxLength - fileExtension.length - 3);
		return `${truncatedBaseName}...${fileExtension}`;
	};



	return (
		<ThumbnailWrapper $isDark={isDarkMode}>
			<ModalPortal>
				<ConfirmModal message={modalMessage} onClose={closeModal} onConfirm={handleConfirm} onCancel={handleCancel} />
			</ModalPortal>
			{thumbnail && (
				<ThumbnailPreview $maxwidth={editorMaxWidth}>
					<Image
						src={thumbnail}
						alt="Thumbnail preview"
						width={400}
						height={200}
						priority
					/>
				</ThumbnailPreview>
			)}
			<ThumbnailInputWrapper>
				<ThumbnailInput
					id="thumbnail-input"
					type="file"
					accept="image/*"
					onChange={handleThumbnailChange}
				/>
				<ThumbnailLabel $isDark={isDarkMode} htmlFor="thumbnail-input">
					{thumbnail ? '썸네일 바꾸기' : '썸네일 올리기'}
				</ThumbnailLabel>
				{thumbnail && (
					<RemoveThumbnailIcon $isDark={isDarkMode} onClick={openModal} />
				)}
			</ThumbnailInputWrapper>
			<FileName $isDark={isDarkMode}>{truncateFileName(fileName, 30)}</FileName>
		</ThumbnailWrapper>
	);
};