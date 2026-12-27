import { afterEach, describe, expect, it, vi } from 'vitest';
import { CoordinateVO } from '../api/historyApi';
import { countBy, describeBrowser, describeReferrer, formatTime, groupReaders, isConfirmed, isOldRead, koreanDate, pageNumbers, postTitle } from './visits';

const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';

const visit = (over: Partial<CoordinateVO>): CoordinateVO => ({
  blogTitle: 'Object Chapter5', blogId: '452', country: 'South Korea', city: 'Seongnam-si', ip: '203.0.113.7',
  createdAt: '2026-12-26T11:41:33', lat: '37.4', lon: '127.1', isp: 'Korea Telecom',
  userAgent: MAC_CHROME, referrer: 'https://www.google.com/', ...over,
});

afterEach(() => vi.useRealTimers());

describe('groupReaders', () => {
  it('keeps one reader who moved between posts together, with the route they first came from', () => {
    const [reader, ...rest] = groupReaders([
      visit({}),
      visit({ blogId: '702', createdAt: '2026-12-26T11:42:12', referrer: 'https://owl-dev.me/blog/452' }),
    ]);
    expect(rest).toHaveLength(0);
    expect(reader.visits.map((v) => v.blogId)).toEqual(['702', '452']);
    expect(reader).toMatchObject({ from: '구글', browser: '맥 · 크롬', place: 'Seongnam-si, 한국', isp: 'Korea Telecom' });
  });

  it('separates people who share one company IP', () => {
    expect(groupReaders([visit({}), visit({ userAgent: MAC_CHROME.replace('Macintosh', 'Windows NT 10.0') })])).toHaveLength(2);
  });

  it('does not claim a route for old records', () => {
    const old = visit({ userAgent: null, referrer: null });
    expect(isConfirmed(old)).toBe(false);
    expect(groupReaders([old])[0]).toMatchObject({ from: '-', browser: '예전 기록' });
  });
});

describe('isOldRead', () => {
  it('leaves out old records that looked for a post that does not exist', () => {
    expect(isOldRead(visit({ userAgent: null }))).toBe(true);
    expect(isOldRead(visit({ userAgent: null, blogTitle: null as unknown as string }))).toBe(false);
    expect(isOldRead(visit({}))).toBe(false);
  });
});

describe('pageNumbers', () => {
  it.each([
    [1, 3, [1, 2, 3]],
    [1, 9, [1, 2, 3, 4, 5]],
    [5, 9, [3, 4, 5, 6, 7]],
    [9, 9, [5, 6, 7, 8, 9]],
  ])('page %i of %i', (page, total, expected) => expect(pageNumbers(page, total)).toEqual(expected));
});

describe('describeBrowser', () => {
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/18.7 Mobile/15E148 Safari/604.1', '아이폰·아이패드 · 사파리'],
    ['Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', '안드로이드 · 삼성 인터넷'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0', '윈도우 · 엣지'],
  ])('%s', (userAgent, expected) => expect(describeBrowser(userAgent)).toBe(expected));
});

describe('describeReferrer', () => {
  it.each([
    ['', '직접 방문'],
    ['https://www.google.co.kr/', '구글'],
    ['https://m.search.naver.com/search.naver?query=x', '네이버'],
    ['https://www.owl-dev.me/', '블로그 안에서 이동'],
    ['https://google.com.evil.example/', 'google.com.evil.example'],
    ['not a url', '알 수 없음'],
  ])('%s', (referrer, expected) => expect(describeReferrer(referrer)).toBe(expected));
});

it('counts most frequent first and names missing posts', () => {
  const visits = [visit({ blogId: '44', blogTitle: '' }), visit({}), visit({})];
  expect(countBy(visits, postTitle)).toEqual([['Object Chapter5', 2], ['없는 글 (44번)', 1]]);
});

it('uses Korean dates before 9 AM and shows stored times as they are', () => {
  vi.useFakeTimers({ now: new Date('2026-12-25T23:30:00Z') }); // 한국 12/26 08:30
  expect(koreanDate()).toBe('2026-12-26');
  expect(koreanDate(6)).toBe('2026-12-20');
  expect(formatTime('2026-12-26T03:31:24')).toBe('12.26 03:31');
});
