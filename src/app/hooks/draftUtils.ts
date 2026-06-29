/**
 * 로컬 draft 가 서버 본문보다 더 최신일 때만 복원해야 한다.
 * 그렇지 않으면 예전 캐시(draft)가 최신 서버 내용을 덮어써 작성분이 사라진다.
 * 서버 기준 시각(updatedAt 우선, 없으면 createdAt)이 없으면 비교 기준이 없으므로 복원한다.
 */
export const isDraftNewerThanServer = (
  draftTimestamp: number,
  serverUpdatedAt?: string | null,
  serverCreatedAt?: string | null
): boolean => {
  const serverIso = serverUpdatedAt || serverCreatedAt;
  if (!serverIso) return true;
  const serverTime = Date.parse(serverIso);
  if (Number.isNaN(serverTime)) return true;
  return draftTimestamp > serverTime;
};
