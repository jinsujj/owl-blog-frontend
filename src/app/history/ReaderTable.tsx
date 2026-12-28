'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { useSelector } from '../store';
import { card, tone } from '../styles/palette';
import { formatTime, pageNumbers, postTitle, Reader } from './visits';

interface StyledProps {
  $isDark: boolean;
}

const PAGE_SIZE = 10;
const POSTS_SHOWN = 2;

const Card = styled.div<StyledProps>`
  overflow: hidden;
  ${(props) => card(props.$isDark)}
`;

const Table = styled.table<StyledProps>`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 15px;
  line-height: 1.6;

  th {
    padding: 12px 20px;
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    color: ${(props) => tone(props.$isDark).sub};
    background-color: ${(props) => tone(props.$isDark).hover};
  }

  td {
    padding: 18px 20px;
    vertical-align: top;
  }

  tbody tr + tr {
    border-top: 1px solid ${(props) => tone(props.$isDark).border};
  }

  tbody tr:hover {
    background-color: ${(props) => (props.$isDark ? tone(true).hover : tone(false).surface)};
  }

  @media (max-width: 768px) {
    &,
    tbody {
      display: block;
    }

    colgroup,
    thead {
      display: none;
    }

    tr {
      display: block;
      padding: 16px;
    }

    td {
      display: block;
      padding: 0;
    }

    td + td {
      margin-top: 8px;
    }

    td[data-label] {
      font-size: 14px;
      margin-top: 4px;
    }

    td[data-label]::before {
      content: attr(data-label) ' ';
      color: ${(props) => tone(props.$isDark).sub};
    }
  }
`;

const Place = styled.div`
  font-weight: 600;
`;

const Sub = styled.div<StyledProps>`
  font-size: 13px;
  color: ${(props) => tone(props.$isDark).sub};
  overflow-wrap: anywhere;
`;

const Posts = styled.ul<StyledProps>`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    gap: 14px;
  }

  li + li {
    margin-top: 6px;
  }

  time {
    flex-shrink: 0;
    font-size: 13px;
    line-height: 24px;
    font-variant-numeric: tabular-nums;
    color: ${(props) => tone(props.$isDark).sub};
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const More = styled.button<StyledProps>`
  margin-top: 6px;
  padding: 0;
  border: none;
  background: none;
  color: ${(props) => tone(props.$isDark).sub};
  font: inherit;
  font-size: 13px;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
`;

const Pager = styled.nav<StyledProps>`
  display: flex;
  justify-content: center;
  gap: 4px;
  margin-top: 24px;

  button {
    min-width: 36px;
    height: 36px;
    padding: 0 10px;
    border: none;
    border-radius: 8px;
    background: none;
    color: ${(props) => tone(props.$isDark).sub};
    font: inherit;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background-color: ${(props) => tone(props.$isDark).hover};
  }

  button[aria-current] {
    background-color: ${(props) => tone(props.$isDark).text};
    color: ${(props) => tone(props.$isDark).bg};
    font-weight: 600;
  }

  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

const ReaderRow = ({ reader }: { reader: Reader }) => {
  const isDark = useSelector((state) => state.common.isDark);
  const [open, setOpen] = useState(false);
  const hidden = reader.visits.length - POSTS_SHOWN;

  return (
    <tr>
      <td>
        <Place>{reader.place}</Place>
        <Sub $isDark={isDark}>{[reader.isp, reader.ip].filter(Boolean).join(' · ')}</Sub>
      </td>
      <td>
        <Posts $isDark={isDark}>
          {(open ? reader.visits : reader.visits.slice(0, POSTS_SHOWN)).map((visit, i) => (
            <li key={i}>
              <time>{formatTime(visit.createdAt)}</time>
              {visit.blogTitle ? <Link href={`/blog/${visit.blogId}`}>{postTitle(visit)}</Link> : <span>{postTitle(visit)}</span>}
            </li>
          ))}
        </Posts>
        {hidden > 0 && (
          <More type="button" $isDark={isDark} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '접기' : `${hidden}개 더 보기`}
          </More>
        )}
      </td>
      <td data-label="들어온 경로">{reader.from}</td>
      <td data-label="기기">{reader.browser}</td>
    </tr>
  );
};

export default function ReaderTable({ readers }: { readers: Reader[] }) {
  const isDark = useSelector((state) => state.common.isDark);
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.ceil(readers.length / PAGE_SIZE);

  useEffect(() => setPage(1), [readers]);

  const movePage = (next: number) => {
    setPage(next);
    topRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div ref={topRef}>
      <Card $isDark={isDark}>
        <Table $isDark={isDark}>
          <colgroup>
            <col style={{ width: '24%' }} />
            <col />
            <col style={{ width: '14%' }} />
            <col style={{ width: '16%' }} />
          </colgroup>
          <thead>
            <tr>
              <th>어디서</th>
              <th>읽은 글</th>
              <th>들어온 경로</th>
              <th>기기</th>
            </tr>
          </thead>
          <tbody>
            {readers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((reader) => (
              <ReaderRow key={reader.key} reader={reader} />
            ))}
          </tbody>
        </Table>
      </Card>
      {totalPages > 1 && (
        <Pager $isDark={isDark} aria-label="독자 목록 페이지">
          <button type="button" disabled={page === 1} onClick={() => movePage(page - 1)}>이전</button>
          {pageNumbers(page, totalPages).map((number) => (
            <button
              key={number}
              type="button"
              aria-current={number === page ? 'page' : undefined}
              onClick={() => movePage(number)}
            >
              {number}
            </button>
          ))}
          <button type="button" disabled={page === totalPages} onClick={() => movePage(page + 1)}>다음</button>
        </Pager>
      )}
    </div>
  );
}
