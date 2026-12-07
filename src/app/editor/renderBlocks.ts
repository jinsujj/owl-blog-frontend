import type { OutputData } from '@editorjs/editorjs';
import hljs from 'highlight.js';

/*
 * 읽기 화면 본문을 Editor.js 없이 HTML 문자열로 그린다.
 * 서버에서도 돌아가므로 검색엔진이 받는 HTML에 본문이 들어간다.
 * 클래스 구조는 Editor.js 읽기 모드가 만드는 DOM과 같게 맞춰,
 * Editor.tsx 스타일과 editorjs-readonly.css가 그대로 적용된다.
 * 본문 텍스트(문단·제목·목록·표 칸 등)는 Editor.js처럼 저장된 HTML을 그대로 넣는다.
 */

type ListItem = { content?: string; items?: ListItem[]; meta?: { checked?: boolean } } | string;

// 블록 종류마다 쓰는 필드만 다르고, 모두 저장된 data 그대로다.
type BlockData = {
	text?: string;
	level?: number;
	style?: string;
	items?: ListItem[];
	code?: string;
	caption?: string;
	file?: { url?: string };
	withBorder?: boolean;
	withBackground?: boolean;
	stretched?: boolean;
	content?: string[][];
	withHeadings?: boolean;
	title?: string;
	message?: string;
	url?: string;
	image?: string;
	description?: string;
};

const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const stripTags = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

const CHECK_ICON =
	'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M7 12L10.4884 15.8372C10.5677 15.9245 10.705 15.9245 10.7844 15.8372L17 9"></path></svg>';

const renderListItems = (items: ListItem[], style: string, root: boolean): string => {
	const tag = style === 'ordered' ? 'ol' : 'ul';
	const styleClass = `cdx-list-${style}`;
	const cls = root ? `cdx-list ${styleClass}` : `${styleClass} cdx-list__item-children`;
	const lis = items
		.map((item) => {
			const it = typeof item === 'string' ? { content: item } : item;
			const checkbox =
				style === 'checklist'
					? `<div class="cdx-list__checkbox${it.meta?.checked ? ' cdx-list__checkbox--checked' : ''} cdx-list__checkbox-check--disabled"><span class="cdx-list__checkbox-check">${CHECK_ICON}</span></div>`
					: '';
			const children = it.items?.length ? renderListItems(it.items, style, false) : '';
			return `<li class="cdx-list__item">${checkbox}<div class="cdx-list__item-content">${it.content ?? ''}</div>${children}</li>`;
		})
		.join('');
	return `<${tag} class="${cls}">${lis}</${tag}>`;
};

const renderTool = (type: string, d: BlockData): string => {
	switch (type) {
		case 'paragraph':
			return `<div class="ce-paragraph cdx-block">${d.text ?? ''}</div>`;
		case 'header': {
			const level = Math.min(Math.max(Number(d.level) || 2, 1), 6);
			return `<h${level} class="ce-header">${d.text ?? ''}</h${level}>`;
		}
		case 'customHeader':
			return `<div class="custom-header"><h2 class="custom-header-input">${escapeHtml(d.text ?? '')}</h2></div>`;
		case 'list':
			return renderListItems(d.items ?? [], d.style ?? 'unordered', true);
		case 'code': {
			const { value, language } = hljs.highlightAuto(d.code ?? '');
			const lang = language ? ` language-${language}` : '';
			return `<div class="cdx-block ce-code"><pre class="highlighted-code"><code class="hljs${lang}">${value}</code></pre></div>`;
		}
		case 'image': {
			const mods = [
				d.withBorder && 'image-tool--withBorder',
				d.withBackground && 'image-tool--withBackground',
				d.stretched && 'image-tool--stretched',
				'image-tool--caption',
				'image-tool--filled',
			].filter(Boolean).join(' ');
			const caption = d.caption ?? '';
			const src = escapeHtml(d.file?.url ?? '');
			return `<div class="cdx-block image-tool ${mods}"><div class="image-tool__image"><img class="image-tool__image-picture" src="${src}" alt="${escapeHtml(stripTags(caption))}" loading="lazy"></div><div class="cdx-input image-tool__caption">${caption}</div></div>`;
		}
		case 'table': {
			const rows = d.content ?? [];
			const body = rows
				.map((row, r) => {
					const heading = d.withHeadings && r === 0 ? ' heading="Heading"' : '';
					return `<div class="tc-row">${row.map((cell) => `<div class="tc-cell"${heading}>${cell}</div>`).join('')}</div>`;
				})
				.join('');
			return `<div class="cdx-block"><div class="tc-wrap tc-wrap--readonly"><div class="tc-table${d.withHeadings ? ' tc-table--heading' : ''}">${body}</div></div></div>`;
		}
		case 'delimiter':
			return '<div class="ce-delimiter cdx-block"></div>';
		case 'warning':
			return `<div class="cdx-block cdx-warning"><div class="cdx-input cdx-warning__title">${d.title ?? ''}</div><div class="cdx-input cdx-warning__message">${d.message ?? ''}</div></div>`;
		case 'customLink': {
			if (!d.url) return '<div class="custom-link-tool"></div>';
			const image = d.image ? `<img src="${escapeHtml(d.image)}" class="custom-link-image" alt="" loading="lazy">` : '';
			return `<div class="custom-link-tool"><div class="custom-link-preview"><a href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer" class="custom-link-wrapper">${image}<div class="custom-link-text"><h3 class="custom-link-title">${escapeHtml(d.title ?? '')}</h3><p class="custom-link-description">${escapeHtml(d.description ?? '')}</p></div></a></div></div>`;
		}
		case 'customEmbed': {
			const id = (d.url ?? '').match(/(?:\?v=|\/embed\/|\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
			if (!id) return '<div class="custom-embed-wrapper"></div>';
			return `<div class="custom-embed-wrapper"><iframe width="100%" height="400" src="https://www.youtube.com/embed/${id}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy" title="YouTube"></iframe></div>`;
		}
		default:
			return '';
	}
};

export const renderBlocks = (data: OutputData | null | undefined): string => {
	const blocks = (data?.blocks ?? [])
		.map((b) => {
			const stretched = b.type === 'image' && b.data?.stretched ? ' ce-block--stretched' : '';
			return `<div class="ce-block${stretched}"><div class="ce-block__content">${renderTool(b.type, (b.data ?? {}) as BlockData)}</div></div>`;
		})
		.join('');
	return `<div class="codex-editor codex-editor--narrow"><div class="codex-editor__redactor" style="padding-bottom: 300px;">${blocks}</div></div>`;
};
