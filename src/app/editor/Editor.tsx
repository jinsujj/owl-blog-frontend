'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import type EditorJS from '@editorjs/editorjs';
import type { OutputData, BlockToolConstructable } from '@editorjs/editorjs';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import './editorjs-readonly.css';
import { renderBlocks } from './renderBlocks';
import styled from 'styled-components';
import { useSelector } from '@/app/store';
import useModal from '@/app/hooks/useModal';
import { publishBlog, unPublishBlog } from '@/app/api/blogApi';
import { uploadThumbnail } from '@/app/api/thumbnailApi';
import Button from '@/app/components/common/Button';
import { Thumbnail } from '@/app/components/editor/Thumbnail';
import ConfirmModal from '@/app/components/modal/ConfirmModal';
import palette, { tone } from '@/app/styles/palette';

interface EditorContainerProps {
	$isReadOnly: boolean;
	$maxwidth: string;
	$isDark: boolean;
}


const EditorContainer = styled.div<EditorContainerProps>`
	max-width: ${(props) => props.$maxwidth};
	margin: 0 auto;
	width: 100%;
	padding-left: 16px;
	padding-right: 16px;

	.image-tool__image{
		z-index: 99999;
	}

	.image-tool__image {
		display: block; 
		margin: 0 auto; 
		max-width: 100%;
		height: auto;
	}

	.image-tool__image-picture {
		border-radius: 8px;
	}

	.ce-code__textarea {
		padding: 16px 18px;
		border: 1px solid ${(props) => tone(props.$isDark).border};
		border-radius: 10px;
		background: ${(props) => tone(props.$isDark).surface};
		color: ${(props) => tone(props.$isDark).text};
		box-shadow: none;
		font-family: "SFMono-Regular", Menlo, Consolas, "D2Coding", monospace;
		font-size: 13.5px !important;
		line-height: 1.7;
		display: ${(props) => (props.$isReadOnly ? "none" : "block")};
	}

	.highlighted-code {
		font-size: 13.5px !important;
		display: ${(props) => (props.$isReadOnly ? "block" : "none")};
	}

	pre.highlighted-code {
		margin: 6px 0;
		padding: 0;
		border-radius: 10px;
		background: #282c34;
		overflow: hidden;
		${(props) => props.$isDark && "box-shadow: inset 0 0 0 1px #2a2a2e;"}
	}

	.highlighted-code code {
		display: block;
		padding: 18px 20px !important;
		font-family: "SFMono-Regular", Menlo, Consolas, "D2Coding", monospace;
		line-height: 1.7;
		scrollbar-width: thin;
		scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
	}

	.highlighted-code,
	.highlighted-code code {
		white-space: pre !important;
		word-break: normal !important;
		overflow-wrap: normal !important;
	}

	.highlighted-code code {
		overflow-x: auto;
	}


	#editorjs pre {
		border: ${(props) => (props.$isReadOnly ? "none" : "1px solid #ccc")};
	}

	.ce-toolbar__content {
		max-width: ${(props) => props.$maxwidth};
	}

	.ce-block__content {
    max-width: ${(props) => props.$maxwidth};
    margin: 0 auto;
    position: relative;
  }
	
	.ce-toolbar__actions {
		right: 100% !important;
	}

	.cdx-warning__message{
		display: none;
	}

	.cdx-warning {
		margin: 8px 0;
		padding: 14px 18px 14px 48px;
		border-left: 3px solid #f59e0b;
		border-radius: 10px;
		background: ${(props) => (props.$isDark ? "#2f2a1d" : "#fff8e6")};
	}

	.cdx-warning::before {
		content: "!";
		display: flex;
		align-items: center;
		justify-content: center;
		top: 15px;
		left: 16px;
		margin-top: 0;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #f59e0b;
		color: #fff;
		font-size: 14px;
		font-weight: 700;
	}

	.cdx-warning__title {
		margin: 0;
		padding: 0;
		border: none;
		box-shadow: none;
		background: transparent;
		font-weight: 600;
		line-height: 1.6;
	}

	.tc-wrap {
		--color-border: ${(props) => tone(props.$isDark).border};
	}

	.tc-table {
		font-size: 15px;
		line-height: 1.6;
	}

	.tc-cell {
		padding: 10px 14px;
	}

	.tc-table--heading .tc-row:first-child {
		background: ${(props) => tone(props.$isDark).surface};
		font-weight: 600;
	}

	${(props) => props.$isReadOnly && `
		.tc-cell {
			border-right: none;
		}
	`}

	${(props) => props.$isReadOnly && `
		.tc-table--heading .tc-row:first-child [contenteditable]:empty:before {
			content: none;
		}
	`}

	mark.cdx-marker {
		padding: 0 2px;
		color: inherit;
		background: linear-gradient(transparent 58%, ${(props) => (props.$isDark ? "rgba(245, 158, 11, 0.45)" : "rgba(255, 212, 0, 0.5)")} 58%);
	}

	.codex-editor--narrow .codex-editor__redactor {
		margin-right: 0;
	}

	.ce-block__content a:not(.custom-link-wrapper) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: ${(props) => (props.$isDark ? "rgba(236, 236, 238, 0.35)" : "rgba(24, 24, 27, 0.3)")};
		text-underline-offset: 3px;
		transition: text-decoration-color 0.15s ease;
	}

	.ce-block__content a:not(.custom-link-wrapper):hover {
		text-decoration-color: currentColor;
	}

	.cdx-list__item {
		padding: 2px 0;
	}

	.cdx-list__item::before {
		color: ${(props) => tone(props.$isDark).muted};
	}

	.ce-delimiter {
		padding: 1.6em 0;
		line-height: 1;
	}

	.ce-delimiter::before {
		content: "• • •";
		height: auto;
		font-size: 11px;
		line-height: 1;
		letter-spacing: 0.7em;
		color: ${(props) => tone(props.$isDark).muted};
	}

	.ce-paragraph,
	.cdx-list {
		font-size: 17px;
		line-height: 1.85;
		color: ${(props) => (props.$isDark ? "#d4d4d8" : "#27272a")};
	}

	.ce-paragraph[data-placeholder]:empty::before,
	.ce-header[data-placeholder]:empty::before {
		color: ${(props) => tone(props.$isDark).muted};
	}

	h2.ce-header {
		margin-top: 1.8em;
		padding-bottom: 0.35em;
		font-size: 26px;
		font-weight: 700;
		line-height: 1.4;
		letter-spacing: -0.02em;
		border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
	}

	h3.ce-header {
		margin-top: 1.2em;
		font-size: 21px;
		font-weight: 600;
		line-height: 1.45;
		letter-spacing: -0.02em;
	}

	/* Editor.js 도구 막대·메뉴 */
	.ce-toolbar__plus,
	.ce-toolbar__settings-btn {
		border-radius: 6px;
	}

	.ce-toolbar__plus:hover,
	.ce-toolbar__settings-btn:hover {
		background-color: ${(props) => tone(props.$isDark).hover};
	}

	.ce-popover {
		--border-radius: 10px;
		--color-border: ${(props) => tone(props.$isDark).border};
		--color-shadow: ${(props) => (props.$isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(24, 24, 27, 0.14)")};
		--color-background: ${(props) => (props.$isDark ? tone(props.$isDark).surface : "#ffffff")};
		--color-text-primary: ${(props) => tone(props.$isDark).text};
		--color-text-secondary: ${(props) => tone(props.$isDark).muted};
		--color-border-icon: ${(props) => tone(props.$isDark).border};
		--color-background-item-hover: ${(props) => tone(props.$isDark).hover};
		--color-background-item-focus: ${(props) => tone(props.$isDark).hover};
		--color-shadow-item-focus: transparent;
	}

	.ce-popover__container {
		border: 1px solid var(--color-border);
	}

	.ce-popover-item__icon {
		background: ${(props) => (props.$isDark ? tone(props.$isDark).hover : "#ffffff")};
	}

	.ce-block--selected .ce-block__content {
		background: ${(props) => (props.$isDark ? "rgba(56, 138, 229, 0.18)" : "#eaf3ff")};
		border-radius: 4px;
	}

	.cdx-input {
		border-color: ${(props) => tone(props.$isDark).border};
		border-radius: 8px;
		box-shadow: none;
	}

	.embed-tool__caption {
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		border: none;
		color: ${palette.gray}
	}

	.ce-toolbar__plus {
		color: ${(props) => (props.$isDark ? "#ddd" : "#333")};
	}

	.ce-toolbar__settings-btn {
		color: ${(props) => (props.$isDark ? "#ddd" : "#333")};
	}

	.image-tool__image {
		background-color: transparent !important;
	}

	${(props) => props.$isReadOnly && `
		.image-tool__caption {
			padding: 8px 0 0;
			border: none;
			box-shadow: none;
			text-align: center;
			font-size: 14px;
			color: ${props.$isDark ? "#9ca3af" : "#6b7280"};
		}

		.image-tool__caption:empty {
			display: none;
		}
	`}

	.custom-header {
		border-left: 4px solid red;
		padding-left: 8px;
		margin-top: .6em;
		font-size: 30px;
		font-weight: bold;
	}

	h2.custom-header-input {
		margin: 0;
		padding: 1px 2px;
		line-height: inherit;
	}
	.custom-header-input {
		border: none;
		outline: none;
		font-size: 30px;
		font-weight: bold;
		width: 100%;
		background: transparent;
	}

	.custom-link-tool {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px;
		border: 1px solid ${(props) => tone(props.$isDark).border};
		border-radius: 10px;
		background: ${(props) => tone(props.$isDark).surface};
		color: ${(props) => tone(props.$isDark).text};
	}

	.custom-link-input {
		width: 100%;
		padding: 8px;
		font-size: 14px;
		border: 1px solid ${(props) => (props.$isDark ? "#555" : "#ccc")};
		border-radius: 4px;
		outline: none;
		background: ${(props) => (props.$isDark ? "#333" : "#fff")};
		color: ${(props) => (props.$isDark ? "#fff" : "#000")};
		transition: border-color 0.3s ease, background 0.3s ease;
		${(props) =>
		props.$isReadOnly &&
		`
			cursor: not-allowed;
			background: ${props.$isDark ? "#222" : "#eee"};
			border: 1px solid ${props.$isDark ? "#444" : "#ccc"};
		`}
	}

	.custom-link-input:focus {
		border-color: ${(props) => (props.$isDark ? "#66b2ff" : "#007bff")};
		background: ${(props) => (props.$isDark ? "#444" : "#fff")};
	}

	.custom-link-preview {
		display: flex;
		align-items: center;
		gap: 12px;
		border-radius: 10px;
		overflow: hidden;
		background: ${(props) => tone(props.$isDark).bg};
		transition: all 0.3s ease;
		border: 1px solid ${(props) => tone(props.$isDark).border};
	}

	.custom-link-wrapper {
		display: flex;
		text-decoration: none;
		width: 100%;
		color: inherit;
		transition: all 0.3s ease;
	}

	.custom-link-wrapper:hover {
		background: ${(props) => tone(props.$isDark).hover};
	}

	.custom-link-image {
		width: 100px;
		height: 100px;
		object-fit: cover;
		border-right: 1px solid ${(props) => tone(props.$isDark).border};
	}

	.custom-link-text {
		flex: 1;
		padding: 8px;
		display: flex;
		flex-direction: column;
	}

	.custom-link-title {
		font-size: 15px;
		font-weight: 600;
		color: ${(props) => tone(props.$isDark).text};
		margin: 0;
		line-height: 1.4;
	}

	.custom-link-description {
		font-size: 13px;
		color: ${(props) => tone(props.$isDark).sub};
		margin: 4px 0 0;
		line-height: 1.4;
	}

	.custom-embed-wrapper {
		margin: 16px 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.custom-embed-wrapper input {
    width: 100%;
    max-width: 600px;
    font-size: 14px;
    padding: 10px;
    border: 1px solid ${(props) => (props.$isDark ? '#555' : '#ccc')};
    border-radius: 6px;
    margin-bottom: 12px;
    background-color: ${(props) => (props.$isDark ? '#222' : '#fff')};
    color: ${(props) => (props.$isDark ? '#fff' : '#000')};
    transition: all 0.3s ease;
  }

	.custom-embed-wrapper input:focus {
    border-color: ${(props) => (props.$isDark ? '#888' : '#007bff')};
    outline: none;
  }

  .custom-embed-wrapper iframe {
    width: 100%;
    max-width: 900px;
    aspect-ratio: 16 / 9; 
		height: auto; 
    border: none;
    border-radius: 10px;
    box-shadow: ${(props) =>
      props.$isDark
        ? '0 2px 10px rgba(255, 255, 255, 0.1)'
        : '0 2px 10px rgba(0, 0, 0, 0.1)'};
    background-color: ${(props) => (props.$isDark ? '#111' : '#fff')};
  }

`;

const StyledEditor = styled.div`
  width: 100%;
`;

const BlogActionWrapper = styled.div<{ $isDark: boolean, $isReadOnly: boolean }>`
  display: ${(props) => (props.$isReadOnly ? "none" : "flex")};
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid ${(props) => tone(props.$isDark).border};

`;

const ButtonWrapper = styled.div`
  display: flex;
  gap: 8px;

  button {
    margin: 0;
  }
`;

interface EditorProps {
  initialData?: OutputData;
  editorMaxWidth: string;
  onSave?: (data: OutputData) => void;
  isReadOnly: boolean;
  imageUrl: string;
  setImageUrl?: (imageUrl: string) => void;
  onEditorReady?: (ready: boolean) => void;
  onEditorRef?: (editor: EditorJS | null) => void;
  onTypingStateChange?: (isTyping: boolean) => void;
}

const Editor: React.FC<EditorProps> = ({ 
  initialData, 
  editorMaxWidth, 
  onSave, 
  isReadOnly, 
  imageUrl, 
  setImageUrl,
  onEditorReady,
  onEditorRef,
  onTypingStateChange
}) => {
  // modal
  const { openModal, closeModal, ModalPortal } = useModal();
  const [modalMessage, setModalMessage] = useState('');
  // blog
  const blogId = useSelector((state) => state.common.postId);
  const postState = useSelector((state) => state.common.postState);
  // state
  const isDarkMode = useSelector((state) => state.common.isDark);
  const isPublished = postState === 'published';
  const editorRef = useRef<EditorJS | null>(null);
  // 썸네일 업로드가 끝나기 전에 저장하면 빈 thumbnailUrl 이 전송되어 썸네일이 누락된다.
  const [isThumbnailUploading, setIsThumbnailUploading] = useState(false);

  const parsedInitialData = useMemo(() => {
    if (typeof initialData === 'string') {
      try {
        return JSON.parse(initialData);
      } catch (error) {
        console.error('Error parsing initialData:', error);
        return null;
      }
    }
    return initialData;
  }, [initialData]);

  // 읽기 화면은 서버에서 그린 HTML을 그대로 쓰고, 편집 모드로 바뀌는 순간부터 Editor.js를 띄운다.
  const [editorActivated, setEditorActivated] = useState(!isReadOnly);
  useEffect(() => {
    if (!isReadOnly) setEditorActivated(true);
  }, [isReadOnly]);
  const staticHtml = useMemo(
    () => (editorActivated ? '' : renderBlocks(parsedInitialData)),
    [editorActivated, parsedInitialData]
  );

  const renderHighlightedCode = () => {
    const editorElement = document.querySelector('#editorjs');
    if (!editorElement) return;

    const codeBlocks = editorElement.querySelectorAll('.ce-code__textarea');
    codeBlocks.forEach((textarea) => {
      const parent = textarea.parentNode;
      if (!parent) return;
      const codeContent = (textarea as HTMLTextAreaElement).value;
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = codeContent;
      hljs.highlightElement(code);
      pre.classList.add('highlighted-code');
      pre.appendChild(code);
      textarea.parentNode?.insertBefore(pre, textarea.nextSibling);
    });
  };

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleTyping = useCallback(() => {
    if (onTypingStateChange) {
      onTypingStateChange(true);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        onTypingStateChange(false);
      }, 1000);
    }
  }, [onTypingStateChange]);

  useEffect(() => {
    const initEditor = async () => {
      if (editorRef.current || !parsedInitialData || !editorActivated) return;

      const [
        { default: EditorJS },
        { default: CodeTool },
        { default: Header },
        { default: List },
        { default: Warning },
        { default: Marker },
        { default: Table },
        { default: Delimiter },
        { default: RawTool },
        { default: ImageTool },
        { default: AttachesTool },
      ] = await Promise.all([
        import('@editorjs/editorjs'),
        import('@editorjs/code'),
        import('@editorjs/header'),
        import('@editorjs/list'),
        import('@editorjs/warning'),
        import('@editorjs/marker'),
        import('@editorjs/table'),
        import('@editorjs/delimiter'),
        import('@editorjs/raw'),
        import('@editorjs/image'),
        import('@editorjs/attaches'),
      ]);

      const CustomHeader = (await import('./CustomHeader')).default;
      const DeleteImageTune = (await import('./DeleteImageTune')).default;
      const CustomLinkTool = (await import('./CustomLinkTool')).default;
      const CustomEmbedTool = (await import('./CustomEmbedTool')).default;
      const CustomAttachesUploader = (await import('./CustomAttachesUploader')).default;

      editorRef.current = new EditorJS({
        holder: 'editorjs',
        readOnly: isReadOnly,
        placeholder: 'Hello world!',
        data: parsedInitialData,
        autofocus: false,
        tools: {
			raw: { class: RawTool, shortcut: 'OPTION+R' },
			code: { class: CodeTool, shortcut: 'OPTION+C' },
			list: { class: List as unknown as BlockToolConstructable, inlineToolbar: true, shortcut: 'OPTION+L' },
			delimiter: { class: Delimiter as unknown as BlockToolConstructable, shortcut: 'OPTION+D' },
			customEmbed: {
				class: CustomEmbedTool,
				shortcut: 'OPTION+Y',
				toolbox: CustomEmbedTool.toolbox,
			},
			Marker: { class: Marker, shortcut: 'OPTION+M' },
			customHeader: { class: CustomHeader, shortcut: 'OPTION+N' },
			warning: { class: Warning, inlineToolbar: true, shortcut: 'OPTION+W', config: { titlePlaceholder: 'Title', messagePlaceholder: 'Message', }, },
			image: {
				class: ImageTool,
				config: {
				uploader: {
					async uploadByFile(file: File) {
					const res = await uploadThumbnail(file);
					return { success: 1, file: { url: res.fileUrl } };
					},
				},
				},
			},
			deleteImage: {
				class: DeleteImageTune,
			},
			customLink: {
				class: CustomLinkTool, shortcut: 'OPTION+Q',
				config: {
					readOnly: false,
				},
			},
			table: {
				class: Table as unknown as BlockToolConstructable, shortcut: 'OPTION+T',
				inlineToolbar: true,
				config: { rows: 2, cols: 3, maxRows: 5, maxCols: 5, },
			},
			attaches: {
				class: AttachesTool, shortcut: 'OPTION+A',
				config: { uploader: CustomAttachesUploader }
			},
			header: {
				class: Header as unknown as BlockToolConstructable, shortcut: 'OPTION+H',
				config: { levels: [1, 2, 3, 4, 5], defaultLevel: 2, placeholder: 'Write a header', },
				sanitize: {
					level: true,
				},
			},
        },
        tunes: ['deleteImage'],
        onReady: () => {
          if (isReadOnly) renderHighlightedCode();
          
          console.log('Editor: EditorJS is ready');
          if (onEditorReady) onEditorReady(true);
          if (onEditorRef) onEditorRef(editorRef.current);
        },
        onChange: () => {
          handleTyping();
        }
      });
    };

    initEditor();
    return () => {
      if (editorRef.current && typeof editorRef.current.destroy === 'function') {
        if (onEditorReady) onEditorReady(false);
        editorRef.current.destroy();
        editorRef.current = null; 
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [parsedInitialData, isReadOnly, editorActivated, onEditorReady, onEditorRef, handleTyping]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.readOnly?.toggle(isReadOnly);
      if (isReadOnly) renderHighlightedCode();
    }
  }, [isReadOnly]);

  const handlePublish = async () => {
    setModalMessage('해당글을 게시하시겠습니까?');
    openModal();
  };

  const handleUnPublish = async () => {
    setModalMessage('게시를 취소하겠습니까?');
    openModal();
  };

  const onConfirmPublish = async () => {
    if (isPublished) await unPublishBlog(blogId);
    else await publishBlog(blogId);
    window.location.href = '/';
  };

  return (
    <EditorContainer $isReadOnly={isReadOnly} $maxwidth={editorMaxWidth} $isDark={isDarkMode}>
      {editorActivated ? (
        <StyledEditor id="editorjs" key="live" />
      ) : (
        <StyledEditor id="editorjs" key="static" dangerouslySetInnerHTML={{ __html: staticHtml }} />
      )}
      <ModalPortal>
        <ConfirmModal message={modalMessage} onClose={closeModal} onCancel={() => {}} onConfirm={onConfirmPublish} />
      </ModalPortal>
      <BlogActionWrapper $isDark={isDarkMode} $isReadOnly={isReadOnly}>
        {!isReadOnly && <Thumbnail editorMaxWidth={editorMaxWidth} imageUrl={imageUrl} setImageUrl={setImageUrl} onUploadingChange={setIsThumbnailUploading} />}
        <ButtonWrapper>
          {!isReadOnly && (
            <Button onClick={() => { if (isThumbnailUploading) return; setTimeout(() => {editorRef.current?.save().then(onSave); }, 50); }} color={isThumbnailUploading ? palette.gray : (isDarkMode ? "#3f3f46" : "#18181b")} width="88px">
				{isThumbnailUploading ? '업로드 중…' : '저장'}
			</Button>
          )}
          {!isReadOnly && !isPublished && <Button onClick={handlePublish} color={palette.green} width="88px">게시</Button>}
          {!isReadOnly && isPublished && <Button onClick={handleUnPublish} color={palette.red} variant="outlined" width="100px">게시 취소</Button>}
        </ButtonWrapper>
      </BlogActionWrapper>
    </EditorContainer>
  );
};

export default Editor;
