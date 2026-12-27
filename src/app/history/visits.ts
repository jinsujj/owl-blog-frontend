import { CoordinateVO } from '../api/historyApi';

export type Reader = {
  key: string;
  ip: string;
  place: string;
  isp: string;
  browser: string;
  from: string;
  visits: CoordinateVO[]; // 최근 순
};

// 브라우저가 직접 알린 방문만 독자로 본다. 예전 기록에는 봇이 섞여 있고 가려낼 정보가 없다
export const isConfirmed = (visit: CoordinateVO) => !!visit.userAgent;

// 없는 글 번호를 찾은 예전 기록은 사람이 읽은 것이 아니어서 함께 볼 때도 뺀다
export const isOldRead = (visit: CoordinateVO) => !isConfirmed(visit) && !!visit.blogTitle;

export const describeBrowser = (userAgent?: string | null): string => {
  if (!userAgent) return '예전 기록';
  const os =
    /iPhone|iPad/.test(userAgent) ? '아이폰·아이패드' :
    /Android/.test(userAgent) ? '안드로이드' :
    /Windows/.test(userAgent) ? '윈도우' :
    /Mac OS X/.test(userAgent) ? '맥' :
    /Linux/.test(userAgent) ? '리눅스' : '기타';
  const browser =
    /KAKAOTALK/i.test(userAgent) ? '카카오톡' :
    /NAVER\(inapp/i.test(userAgent) ? '네이버 앱' :
    /SamsungBrowser/.test(userAgent) ? '삼성 인터넷' :
    /Whale\//.test(userAgent) ? '웨일' :
    /Edg/.test(userAgent) ? '엣지' :
    /Firefox|FxiOS/.test(userAgent) ? '파이어폭스' :
    /Chrome|CriOS/.test(userAgent) ? '크롬' :
    /Safari/.test(userAgent) ? '사파리' : '기타 브라우저';
  return `${os} · ${browser}`;
};

const INTERNAL = '블로그 안에서 이동';

export const describeReferrer = (referrer?: string | null): string => {
  if (!referrer) return '직접 방문';
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return '알 수 없음';
  }
  if (/(^|\.)owl-dev\.me$/.test(host)) return INTERNAL;
  if (/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/.test(host)) return '구글';
  if (/(^|\.)naver\.com$/.test(host)) return '네이버';
  if (/(^|\.)daum\.net$/.test(host)) return '다음';
  if (/(^|\.)bing\.com$/.test(host)) return '빙';
  return host;
};

export const placeName = (city: string, country: string) =>
  [city, country === 'South Korea' ? '한국' : country].filter(Boolean).join(', ');

// 회사처럼 여러 사람이 IP 하나를 같이 쓰는 곳이 있어 브라우저까지 같아야 한 독자로 묶는다
export const groupReaders = (visits: CoordinateVO[]): Reader[] => {
  const groups = new Map<string, CoordinateVO[]>();
  [...visits]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .forEach((visit) => {
      const key = `${visit.ip}|${visit.userAgent ?? ''}`;
      groups.set(key, [...(groups.get(key) ?? []), visit]);
    });

  return [...groups].map(([key, list]) => {
    const { ip, city, country, isp, userAgent } = list[0];
    // 처음 들어온 경로가 궁금하므로 오래된 방문부터 보고, 블로그 안에서 옮겨 다닌 것은 건너뛴다
    const routes = [...list].reverse().map((visit) => describeReferrer(visit.referrer));
    return {
      key,
      ip,
      place: placeName(city, country),
      isp: isp ?? '',
      browser: describeBrowser(userAgent),
      from: userAgent ? routes.find((route) => route !== INTERNAL) ?? INTERNAL : '-',
      visits: list,
    };
  });
};

export const countBy = <T,>(items: T[], name: (item: T) => string): [string, number][] => {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(name(item), (counts.get(name(item)) ?? 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1]);
};

// 현재 페이지를 가운데 두고 최대 5개
export const pageNumbers = (page: number, total: number): number[] => {
  const first = Math.max(1, Math.min(page - 2, total - 4));
  return Array.from({ length: Math.min(5, total) }, (_, i) => first + i);
};

export const postTitle = (visit: CoordinateVO) => visit.blogTitle?.trim() || `없는 글 (${visit.blogId}번)`;

// 저장된 시각은 시간대 표기 없는 한국 시각이라 Date로 바꾸지 않고 그대로 자른다
export const formatTime = (createdAt: string) =>
  `${createdAt.slice(5, 7)}.${createdAt.slice(8, 10)} ${createdAt.slice(11, 16)}`;

export const koreanDate = (daysAgo = 0) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
