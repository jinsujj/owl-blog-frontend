'use client';

import { useEffect, useRef, useState } from 'react';
import { CoordinateVO } from '../api/historyApi';
import { formatTime, placeName, postTitle } from './visits';

export default function NaverMapWithMarkers({ visits }: { visits: CoordinateVO[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [naverLoaded, setNaverLoaded] = useState<boolean>(false);

  // 1. naver maps sdk loading
  useEffect(() => {
    const interval = setInterval(() => {
      if (window.naver && window.naver.maps) {
        setNaverLoaded(true);
        clearInterval(interval);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // 2. 지도 렌더링
  useEffect(() => {
    if (!naverLoaded || !mapRef.current || visits.length === 0) return;
    const onlyKorea = visits.every((visit) => visit.country === 'South Korea');

    const map = new window.naver.maps.Map(mapRef.current, {
      center: onlyKorea
        ? new window.naver.maps.LatLng(36.3, 127.8)
        : new window.naver.maps.LatLng(37.5665, 126.978), // 서울 기준
      zoom: onlyKorea ? 7 : 3,
      zoomControl: true,
      scrollWheel: true,
      disableDoubleClickZoom: false,
      draggable: true,
      pinchZoom: true,
    });

    let activeInfoWindow: naver.maps.InfoWindow | null = null;

    // 3. 같은 도시는 좌표가 같아 마커가 겹치므로 좌표로 묶는다
    const places = new Map<string, CoordinateVO[]>();
    visits.forEach((visit) => {
      const key = `${visit.lat},${visit.lon}`;
      places.set(key, [...(places.get(key) ?? []), visit]);
    });

    // 4. 마커 및 InfoWindow 생성
    places.forEach((placeVisits) => {
      const { lat, lon, city, country } = placeVisits[0];
      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(parseFloat(lat), parseFloat(lon)),
        map,
        title: `${city} (${placeVisits.length}회)`,
      });

      const rows = placeVisits
        .map((visit) => `<div>${formatTime(visit.createdAt)} · ${postTitle(visit)} <span style="color:#888">${visit.ip}</span></div>`)
        .join('');

      const content = `
        <div style="
          padding: 12px 16px;
          font-size: 13px;
          line-height: 1.7;
          color: #333;
          background-color: #fff;
          max-width: 420px;
          max-height: 240px;
          overflow-y: auto;
          word-break: break-word;
        ">
          <strong>${placeName(city, country)}</strong>
          ${rows}
        </div>
      `;

      const infoWindow = new window.naver.maps.InfoWindow({ content });

      window.naver.maps.Event.addListener(marker, 'click', () => {
        if (activeInfoWindow === infoWindow) {
          infoWindow.close();
          activeInfoWindow = null;
        } else {
          if (activeInfoWindow) activeInfoWindow.close();
          infoWindow.open(map, marker);
          activeInfoWindow = infoWindow;
        }
      });
    });

    return () => map.destroy();
  }, [naverLoaded, visits]);

  return <div id="map" ref={mapRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />;
}
