import { useEffect, useState } from "react";
import { site } from "@/config/site";

export type ReleaseInfo = {
  version: string;
  build: string;
  size: string;
  checksum: string;
  releaseDate: string;
  packageName: string;
  repositoryUrl: string;
  changelogUrl: string;
  minimumAndroid: string;
};

export const GITHUB_LATEST_RELEASE_API =
  "https://api.github.com/repos/mir-majid01/StreamZ/releases/latest";

const CACHE_TTL_MS = 5 * 60 * 1000;

type GitHubAsset = {
  name?: unknown;
  size?: unknown;
  digest?: unknown;
};

type GitHubReleasePayload = {
  tag_name?: unknown;
  published_at?: unknown;
  html_url?: unknown;
  assets?: unknown;
};

let cachedRelease: ReleaseInfo | null = null;
let cachedAt = 0;
let inFlightRequest: Promise<ReleaseInfo> | null = null;

export function parseVersionAndBuild(tagName: string): { version: string; build: string } | null {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tagName.trim());
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (
    !Number.isSafeInteger(major) ||
    !Number.isSafeInteger(minor) ||
    !Number.isSafeInteger(patch)
  ) {
    return null;
  }
  return {
    version: `${major}.${minor}.${patch}`,
    build: String(major * 10000 + minor * 100 + patch),
  };
}

export function formatReleaseDate(isoDate: unknown, fallback: string): string {
  if (typeof isoDate !== "string" || !isoDate.trim()) return fallback;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function extractSha256(digest: unknown): string | null {
  if (typeof digest !== "string") return null;
  const match = /^(?:sha256:)?([0-9a-f]{64})$/i.exec(digest.trim());
  if (!match || !match[1]) return null;
  return match[1].toLowerCase();
}

export function parseGitHubRelease(
  payload: unknown,
  fallback: ReleaseInfo = site.release,
): ReleaseInfo | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as GitHubReleasePayload;
  if (typeof record.tag_name !== "string") return null;

  const parsedVersion = parseVersionAndBuild(record.tag_name);
  if (!parsedVersion) return null;

  const assets = Array.isArray(record.assets) ? (record.assets as GitHubAsset[]) : [];
  const apkAsset =
    assets.find((asset) => asset?.name === "app-release.apk") ??
    assets.find((asset) => typeof asset?.name === "string" && asset.name.endsWith(".apk"));
  if (!apkAsset) return null;

  const checksum = extractSha256(apkAsset.digest);
  if (!checksum) return null;

  const size =
    typeof apkAsset.size === "number" && Number.isFinite(apkAsset.size) && apkAsset.size > 0
      ? `${Math.round(apkAsset.size / (1024 * 1024))} MB`
      : fallback.size;

  const changelogUrl =
    typeof record.html_url === "string" &&
    record.html_url.startsWith(`${fallback.repositoryUrl}/releases/`)
      ? record.html_url
      : fallback.changelogUrl;

  return {
    ...fallback,
    version: parsedVersion.version,
    build: parsedVersion.build,
    size,
    checksum,
    releaseDate: formatReleaseDate(record.published_at, fallback.releaseDate),
    changelogUrl,
  };
}

export async function fetchLatestRelease(
  fetcher: typeof fetch = fetch,
  fallback: ReleaseInfo = site.release,
): Promise<ReleaseInfo> {
  try {
    const response = await fetcher(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return fallback;
    const json: unknown = await response.json();
    return parseGitHubRelease(json, fallback) ?? fallback;
  } catch {
    return fallback;
  }
}

async function getLatestReleaseCached(): Promise<ReleaseInfo> {
  if (cachedRelease && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedRelease;
  }
  if (!inFlightRequest) {
    inFlightRequest = fetchLatestRelease()
      .then((next) => {
        cachedRelease = next;
        cachedAt = Date.now();
        return next;
      })
      .finally(() => {
        inFlightRequest = null;
      });
  }
  return inFlightRequest;
}

export function resetReleaseCacheForTests() {
  cachedRelease = null;
  cachedAt = 0;
  inFlightRequest = null;
}

export function useLatestRelease(): ReleaseInfo {
  const [release, setRelease] = useState<ReleaseInfo>(() =>
    typeof window === "undefined" ? site.release : (cachedRelease ?? site.release),
  );

  useEffect(() => {
    let active = true;
    void getLatestReleaseCached().then((next) => {
      if (!active) return;
      setRelease((prev) =>
        prev.version === next.version &&
        prev.checksum === next.checksum &&
        prev.size === next.size &&
        prev.releaseDate === next.releaseDate &&
        prev.changelogUrl === next.changelogUrl
          ? prev
          : next,
      );
    });
    return () => {
      active = false;
    };
  }, []);

  return release;
}
