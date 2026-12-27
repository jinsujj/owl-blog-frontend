'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';
import { checkTokenValidity, getKakaoUserInfo } from '../api/loginApi';
import Script from 'next/script';
import WidthSlider from "@/app/components/common/WidthSlder";
import Header from '../components/header/Header';
import { authAction } from '../store/auth';
import { useDispatch } from 'react-redux';
import { useSelector } from '../store';
import { useRouter } from 'next/navigation';
import { tone } from '../styles/palette';
import { CoordinateVO, getVisitorCoordinatesHistory } from '../api/historyApi';
import ReaderTable from './ReaderTable';
import { countBy, groupReaders, isConfirmed, koreanDate, postTitle } from './visits';


interface StyledProps {
  $isDark: boolean;
}

const Container = styled.div<StyledProps>`
  min-height: 100vh;
	margin: 0 auto;
	padding-bottom: 80px;
	background-color: ${(props) => tone(props.$isDark).bg};
	color: ${(props) => tone(props.$isDark).text};
`;

const LayoutWrapper = styled.main<{ width: string }>`
  align-items: center;
  justify-content: center; 
  max-width: ${(props) => props.width};
  width: 100%;
  margin: 0 auto;
  padding: 20px;
`;

const Title = styled.h1`
  margin: 20px 0;
  font-size: 1.5rem;
  font-weight: bold;
`;

const Form = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const StyledInput = styled.input<StyledProps>`
  height: 36px;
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

const Button = styled.button<StyledProps & { $active?: boolean }>`
  height: 36px;
  padding: 0 14px;
  border: 1px solid ${(props) => (props.$active ? tone(props.$isDark).text : tone(props.$isDark).border)};
  border-radius: 8px;
  background-color: ${(props) => tone(props.$isDark).bg};
  color: inherit;
  font: inherit;
  font-size: 14px;
  font-weight: ${(props) => (props.$active ? 600 : 400)};
  cursor: pointer;

  &:hover {
    background-color: ${(props) => tone(props.$isDark).hover};
  }
`;

const Notice = styled.p<StyledProps>`
  margin: 16px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: ${(props) => tone(props.$isDark).sub};

  button {
    padding: 0;
    border: none;
    background: none;
    color: ${(props) => tone(props.$isDark).text};
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
`;

const Overview = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px 56px;
  margin: 32px 0 40px;

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Total = styled.p`
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
`;

const SectionTitle = styled.h2<StyledProps>`
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: ${(props) => tone(props.$isDark).sub};
`;

const CountList = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  line-height: 1.9;

  li {
    display: flex;
    justify-content: space-between;
    gap: 16px;
  }

  span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span:last-child {
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
`;

const MapContainer = styled.div`
  margin-top: 40px;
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
  // state 
  const [editorMaxWidth, setEditorMaxWidth] = useState<string>('1200px');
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

  const oldCount = visits?.filter((visit) => !isConfirmed(visit)).length ?? 0;
  const shown = useMemo(() => visits?.filter((visit) => showOld || isConfirmed(visit)) ?? [], [visits, showOld]);
  const readers = useMemo(() => groupReaders(shown), [shown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchRange({ from, to, ip: ip.trim() });
  };

  const handlePeriod = (daysAgo: number) => {
    setFrom(koreanDate(daysAgo));
    setTo(koreanDate());
    setSearchRange({ from: koreanDate(daysAgo), to: koreanDate(), ip: ip.trim() });
  };

  const handleWidthChage = (width: number) => {
    setEditorMaxWidth(`${width}px`);
  }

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
          <LayoutWrapper width={editorMaxWidth}>
            <Title>방문 기록</Title>
            <Form onSubmit={handleSubmit}>
              {PERIODS.map(({ label, daysAgo }) => (
                <Button
                  key={label}
                  type="button"
                  $isDark={isDarkMode}
                  $active={searchRange.from === koreanDate(daysAgo) && searchRange.to === koreanDate()}
                  onClick={() => handlePeriod(daysAgo)}
                >
                  {label}
                </Button>
              ))}
              <StyledInput
                type="date"
                aria-label="시작일"
                $isDark={isDarkMode}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                required
              />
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
            </Form>

            {visits === undefined && <Notice $isDark={isDarkMode}>불러오는 중입니다.</Notice>}
            {visits === null && (
              <Notice $isDark={isDarkMode}>기록을 불러오지 못했습니다. 블로그 주인 계정으로 로그인했는지 확인해 주세요.</Notice>
            )}
            {oldCount > 0 && (
              <Notice $isDark={isDarkMode}>
                {showOld ? `봇이 섞인 예전 방식의 기록 ${oldCount}건을 함께 보고 있습니다. ` : `봇이 섞인 예전 방식의 기록 ${oldCount}건은 숨겼습니다. `}
                <button type="button" onClick={() => setShowOld(!showOld)}>{showOld ? '숨기기' : '같이 보기'}</button>
              </Notice>
            )}
            {visits && readers.length === 0 && <Notice $isDark={isDarkMode}>이 기간에 확인된 독자가 없습니다.</Notice>}

            {readers.length > 0 && (
              <>
                <Overview>
                  <Total>
                    독자 {readers.length.toLocaleString()}명<br />
                    글 {shown.length.toLocaleString()}회
                  </Total>
                  <div>
                    <SectionTitle $isDark={isDarkMode}>많이 읽은 글</SectionTitle>
                    <CountList>
                      {countBy(shown, postTitle).slice(0, 5).map(([title, count]) => (
                        <li key={title}><span>{title}</span><span>{count}회</span></li>
                      ))}
                    </CountList>
                  </div>
                  <div>
                    <SectionTitle $isDark={isDarkMode}>들어온 경로</SectionTitle>
                    <CountList>
                      {countBy(readers, (reader) => reader.from).slice(0, 5).map(([route, count]) => (
                        <li key={route}><span>{route}</span><span>{count}명</span></li>
                      ))}
                    </CountList>
                  </div>
                </Overview>
                <ReaderTable readers={readers} />
                <MapContainer>
                  <NaverMapWithMarkers visits={shown} />
                </MapContainer>
              </>
            )}
          </LayoutWrapper>
          <SliderWrapper>
            <WidthSlider defaultWidth={1200} onWidthChange={handleWidthChage} />
          </SliderWrapper>
        </Container>
      </>
    );
  }
}