import { useEffect, useState } from 'react';

/*
 * 맥 다운로드 주소 (#7).
 * 데스크톱 배포는 Windows가 먼저 공개되고 맥 dmg는 맥 빌드가 끝나는 대로 같은 Release에 붙습니다(moanyang-desktop#66).
 * 그 사이 "최신 Release"에는 dmg가 없어 고정 주소(releases/latest/download)가 404가 나므로,
 * Release 목록에서 dmg가 붙은 가장 새 정식 버전을 찾아 그 주소로 바꿉니다.
 */

const RELEASES_API = 'https://api.github.com/repos/Joopjoop-desktop/moanyang-releases/releases?per_page=20';
export const MAC_ASSET_NAME = 'MoaNyang-arm64.dmg';

type Asset = { name?: unknown; browser_download_url?: unknown };
type Release = { tag_name?: unknown; draft?: unknown; prerelease?: unknown; assets?: unknown };

/** "v1.2.3" → [1, 2, 3]. 형식이 다르면 null */
function parseVersion(tag: string): number[] | null {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag);
  return match ? match.slice(1).map(Number) : null;
}

function isNewer(a: number[], b: number[]): boolean {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

/** Release 목록 응답에서 dmg가 붙은 가장 새 정식 버전의 dmg 주소. 없으면 null */
export function newestMacDownload(releases: unknown): string | null {
  if (!Array.isArray(releases)) return null;
  let best: { version: number[]; url: string } | null = null;
  for (const item of releases as Release[]) {
    if (!item || typeof item.tag_name !== 'string' || item.draft === true || item.prerelease === true) continue;
    const version = parseVersion(item.tag_name);
    if (!version || !Array.isArray(item.assets)) continue;
    const dmg = (item.assets as Asset[]).find((asset) => asset?.name === MAC_ASSET_NAME);
    if (typeof dmg?.browser_download_url !== 'string') continue;
    if (best && !isNewer(version, best.version)) continue;
    best = { version, url: dmg.browser_download_url };
  }
  return best?.url ?? null;
}

/**
 * 맥 다운로드 주소. 처음에는 fallback(고정 주소)을 쓰고, 목록을 읽으면 dmg가 붙은 가장 새 버전 주소로 바꿉니다.
 * 목록을 못 읽으면(오프라인, GitHub 요청 한도) fallback 그대로입니다.
 */
export function useMacDownloadUrl(fallback: string): string {
  const [url, setUrl] = useState(fallback);
  useEffect(() => {
    const controller = new AbortController();
    fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((releases) => {
        const found = newestMacDownload(releases);
        if (found) setUrl(found);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  return url;
}
