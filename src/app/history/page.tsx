'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';
import { checkTokenValidity, getKakaoUserInfo } from '../api/loginApi';
import Script from 'next/script';
import Header from '../components/header/Header';
import { authAction } from '../store/auth';
import { useDispatch } from 'react-redux';
import { useSelector } from '../store';
import { useRouter } from 'next/navigation';
import { card, theme, tone } from '../styles/palette';
import { CoordinateVO, getVisitorCoordinatesHistory } from '../api/historyApi';
import ReaderTable from './ReaderTable';
import { countBy, groupReaders, isConfirmed, isOldRead, koreanDate, postTitle } from './visits';


interface StyledProps {
  $isDark: boolean;
}

const Container = styled.div<StyledProps>`
  min-height: 100vh;
	margin: 0 auto;
	padding-bottom: 80px;
	background-color: ${(props) => (props.$isDark ? theme.dark.bg : theme.light.surface)};
	color: ${(props) => tone(props.$isDark).text};
`;

const LayoutWrapper = styled.main`
  max-width: 1240px;
  margin: 0 auto;
  padding: 20px;
`;

const Title = styled.h1`
  margin: 20px 0;
  font-size: 1.75rem;
  font-weight: 700;
`;

const Form = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 20px;
  margin-bottom: 20px;
`;

const Group = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const Periods = styled.div<StyledProps>`
  display: flex;
  padding: 3px;
  border-radius: 10px;
  background-color: ${(props) => tone(props.$isDark).hover};
`;

const Period = styled.button<StyledProps & { $active: boolean }>`
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: 8px;
  background-color: ${(props) => (props.$active ? tone(props.$isDark).bg : 'transparent')};
  color: ${(props) => (props.$active ? tone(props.$isDark).text : tone(props.$isDark).sub)};
  font: inherit;
  font-size: 14px;
  font-weight: ${(props) => (props.$active ? 600 : 400)};
  cursor: pointer;
`;

const StyledInput = styled.input<StyledProps>`
  height: 38px;
  padding: 0 10px;
  box-sizing: border-box;
  border: 1px solid ${(props) => tone(props.$isDark).border};
  border-radius: 8px;
  background-color: ${(props) => tone(props.$isDark).bg};
  color: inherit;
  color-scheme: ${(props) => (props.$isDark ? "dark" : "light")};
  font: inherit;
  font-size: 14px;
`;

const Button = styled.button<StyledProps>`
  height: 38px;
  padding: 0 16px;
  border: none;
  border-radius: 8px;
  background-color: ${(props) => tone(props.$isDark).text};
  color: ${(props) => tone(props.$isDark).bg};
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
`;

const OldToggle = styled.label<StyledProps>`
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  color: ${(props) => tone(props.$isDark).sub};
  cursor: pointer;
`;

const Empty = styled.p<StyledProps>`
  margin: 0;
  padding: 72px 20px;
  ${(props) => card(props.$isDark)}
  font-size: 15px;
  text-align: center;
  color: ${(props) => tone(props.$isDark).sub};
`;

const Overview = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 20px;

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Summary = styled.div<StyledProps>`
  padding: 20px 24px;
  ${(props) => card(props.$isDark)}

  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const MapContainer = styled.div`
  position: relative;
  z-index: 0; /* 지도 버튼이 헤더와 사이드바 위로 올라오지 않게 */
  min-height: 440px;
  border-radius: 12px;
  overflow: hidden;

  > div {
    position: absolute !important;
    inset: 0;
  }

  @media (max-width: 960px) {
    min-height: 300px;
  }
`;

const Totals = styled.dl<StyledProps>`
  display: flex;
  gap: 40px;
  margin: 0;

  dt {
    font-size: 14px;
    font-weight: 500;
    color: ${(props) => tone(props.$isDark).sub};
  }

  dd {
    margin: 0;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }
`;

const SectionTitle = styled.h2<StyledProps>`
  margin: 20px 0 8px;
  padding-top: 20px;
  border-top: 1px solid ${(props) => tone(props.$isDark).border};
  font-size: 15px;
  font-weight: 700;
`;

const CountList = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  line-height: 1.5;

  li {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    padding: 7px 0;
  }

  span:first-child {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  span:last-child {
    flex-shrink: 0;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
`;

const ListTitle = styled.h2`
  margin: 48px 0 16px;
  font-size: 1.25rem;
  font-weight: 700;
`;

const NaverMapWithMarkers = dynamic(() => import('./NaverMapWithMarkers'), {
  ssr: false
});

const PERIODS = [
  { label: '오늘', daysAgo: 0 },
  { label: '최근 7일', daysAgo: 6 },
  { label: '최근 30일', daysAgo: 29 },
];

export default function MapPage() {
  const [from, setFrom] = useState(koreanDate());
  const [to, setTo] = useState(koreanDate());
  const [ip, setIp] = useState<string>('');
  const [searchRange, setSearchRange] = useState({ from: koreanDate(), to: koreanDate(), ip: '' });
  // undefined: 불러오는 중, null: 실패
  const [visits, setVisits] = useState<CoordinateVO[] | null | undefined>(undefined);
  const [showOld, setShowOld] = useState(false);
  const [isValidToken, setIsValidToken] = useState<boolean | null>(null);
  const isDarkMode = useSelector((state) => state.common.isDark);
  const isLogged = useSelector((state) => state.auth.isLogged);
  const dispatch = useDispatch();
  const router = useRouter();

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

  // token check 
  useEffect(() => {
    const validate = async () => {
      const isValid = await checkTokenValidity();
      setIsValidToken(isValid);
    };

    validate();
  }, []);

  useEffect(() => {
    if (!isValidToken) return;
    let ignore = false;
    setVisits(undefined);
    getVisitorCoordinatesHistory(searchRange.from, searchRange.to, searchRange.ip).then((data) => {
      if (!ignore) setVisits(data ?? null);
    });
    return () => {
      ignore = true;
    };
  }, [isValidToken, searchRange]);

  const oldCount = visits?.filter(isOldRead).length ?? 0;
  const shown = useMemo(
    () => visits?.filter((visit) => isConfirmed(visit) || (showOld && isOldRead(visit))) ?? [],
    [visits, showOld],
  );
  const readers = useMemo(() => groupReaders(shown), [shown]);
  const routes = countBy(readers.filter((reader) => reader.from !== '-'), (reader) => reader.from).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchRange({ from, to, ip: ip.trim() });
  };

  const handlePeriod = (daysAgo: number) => {
    setFrom(koreanDate(daysAgo));
    setTo(koreanDate());
    setSearchRange({ from: koreanDate(daysAgo), to: koreanDate(), ip: ip.trim() });
  };

  if (isValidToken === null || !isValidToken) {
    return (
      <p>Not Authorized</p>
    )
  }
  else {
    return (
      <>
        <Script
          src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_CLIENT_ID}`}
          strategy="beforeInteractive"
        />
        <Container $isDark={isDarkMode}>
          <Header />
          <LayoutWrapper>
            <Title>방문 기록</Title>
            <Form onSubmit={handleSubmit}>
              <Periods $isDark={isDarkMode}>
                {PERIODS.map(({ label, daysAgo }) => {
                  const active = searchRange.from === koreanDate(daysAgo) && searchRange.to === koreanDate();
                  return (
                    <Period
                      key={label}
                      type="button"
                      $isDark={isDarkMode}
                      $active={active}
                      aria-pressed={active}
                      onClick={() => handlePeriod(daysAgo)}
                    >
                      {label}
                    </Period>
                  );
                })}
              </Periods>
              <Group>
                <StyledInput
                  type="date"
                  aria-label="시작일"
                  $isDark={isDarkMode}
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  required
                />
                ~
                <StyledInput
                  type="date"
                  aria-label="종료일"
                  $isDark={isDarkMode}
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  required
                />
                <StyledInput
                  type="text"
                  placeholder="IP 주소 (선택)"
                  $isDark={isDarkMode}
                  value={ip}
                  onChange={(e) => setIp(e.target.value)}
                />
                <Button type="submit" $isDark={isDarkMode}>조회</Button>
              </Group>
              {oldCount > 0 && (
                <OldToggle $isDark={isDarkMode}>
                  <input type="checkbox" checked={showOld} onChange={() => setShowOld(!showOld)} />
                  봇이 섞인 예전 기록 {oldCount.toLocaleString()}건 포함
                </OldToggle>
              )}
            </Form>

            {visits === undefined && <Empty $isDark={isDarkMode}>불러오는 중입니다.</Empty>}
            {visits === null && (
              <Empty $isDark={isDarkMode}>기록을 불러오지 못했습니다. 블로그 주인 계정으로 로그인했는지 확인해 주세요.</Empty>
            )}
            {visits && readers.length === 0 && (
              <Empty $isDark={isDarkMode}>
                이 기간에 확인된 독자가 없습니다.
                {oldCount > 0 && <><br />위의 ‘예전 기록 포함’을 켜면 예전 방식으로 남은 기록을 볼 수 있습니다.</>}
              </Empty>
            )}

            {readers.length > 0 && (
              <>
                <Overview>
                  <MapContainer>
                    <NaverMapWithMarkers visits={shown} />
                  </MapContainer>
                  <Summary $isDark={isDarkMode}>
                    <Totals $isDark={isDarkMode}>
                      <div>
                        <dt>독자</dt>
                        <dd>{readers.length.toLocaleString()}명</dd>
                      </div>
                      <div>
                        <dt>읽은 글</dt>
                        <dd>{shown.length.toLocaleString()}회</dd>
                      </div>
                    </Totals>
                    <SectionTitle $isDark={isDarkMode}>많이 읽은 글</SectionTitle>
                    <CountList>
                      {countBy(shown, postTitle).slice(0, 4).map(([title, count]) => (
                        <li key={title}><span title={title}>{title}</span><span>{count}회</span></li>
                      ))}
                    </CountList>
                    {routes.length > 0 && <SectionTitle $isDark={isDarkMode}>들어온 경로</SectionTitle>}
                    <CountList>
                      {routes.map(([route, count]) => (
                        <li key={route}><span>{route}</span><span>{count}명</span></li>
                      ))}
                    </CountList>
                  </Summary>
                </Overview>
                <ListTitle>독자 목록</ListTitle>
                <ReaderTable readers={readers} />
              </>
            )}
          </LayoutWrapper>
        </Container>
      </>
    );
  }
}