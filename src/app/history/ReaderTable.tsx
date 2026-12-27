'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { useSelector } from '../store';
import { tone } from '../styles/palette';
import { formatTime, postTitle, Reader } from './visits';

interface StyledProps {
  $isDark: boolean;
}

const Table = styled.table<StyledProps>`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  line-height: 1.6;

  th {
    padding: 8px 12px 8px 0;
    font-size: 13px;
    font-weight: 500;
    text-align: left;
    white-space: nowrap;
    color: ${(props) => tone(props.$isDark).sub};
  }

  td {
    padding: 14px 16px 14px 0;
    vertical-align: top;
    border-top: 1px solid ${(props) => tone(props.$isDark).border};
  }

  @media (max-width: 768px) {
    thead {
      display: none;
    }

    tr {
      display: block;
      padding: 14px 0;
      border-top: 1px solid ${(props) => tone(props.$isDark).border};
    }

    td {
      display: block;
      padding: 0 0 4px;
      border-top: none;
    }
  }
`;

const Sub = styled.div<StyledProps>`
  font-size: 13px;
  color: ${(props) => tone(props.$isDark).sub};
`;

const Posts = styled.ul<StyledProps>`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    gap: 10px;
  }

  time {
    flex-shrink: 0;
    font-size: 13px;
    line-height: 1.75;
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

const NoWrap = styled.td`
  white-space: nowrap;
`;

export default function ReaderTable({ readers }: { readers: Reader[] }) {
  const isDark = useSelector((state) => state.common.isDark);

  return (
    <Table $isDark={isDark}>
      <thead>
        <tr>
          <th>어디서</th>
          <th>읽은 글</th>
          <th>들어온 경로</th>
          <th>기기</th>
        </tr>
      </thead>
      <tbody>
        {readers.map((reader) => (
          <tr key={reader.key}>
            <td>
              {reader.place}
              <Sub $isDark={isDark}>{reader.isp}</Sub>
              <Sub $isDark={isDark}>{reader.ip}</Sub>
            </td>
            <td>
              <Posts $isDark={isDark}>
                {reader.visits.map((visit, i) => (
                  <li key={i}>
                    <time>{formatTime(visit.createdAt)}</time>
                    {visit.blogTitle ? <Link href={`/blog/${visit.blogId}`}>{postTitle(visit)}</Link> : <span>{postTitle(visit)}</span>}
                  </li>
                ))}
              </Posts>
            </td>
            <NoWrap>{reader.from}</NoWrap>
            <NoWrap>{reader.browser}</NoWrap>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
