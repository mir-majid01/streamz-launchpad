export const STREAMZ_APK_URL =
  import.meta.env.VITE_STREAMZ_APK_URL ||
  "https://github.com/mir-majid01/StreamZ/releases/latest/download/app-release.apk";

const verifiedTelegram = {
  label: "Telegram",
  handle: "@Mirmajid01",
  url: "https://t.me/Mirmajid01",
} as const;

export const site = {
  name: "StreamZ",
  supportEmail: "streamzz.official@gmail.com",
  telegram: verifiedTelegram,
  telegramUrl: verifiedTelegram.url,
  apkUrl: STREAMZ_APK_URL,
  // Mirrors the v2.3.13 release asset on the StreamZ repo (GitHub API, 2026-12-13).
  // Size is MiB, the same unit Android's installer reports: 81,979,374 bytes.
  release: {
    version: "2.3.13",
    build: "20313",
    size: "78 MB",
    checksum: "dd26f3bc34ac84e27c59d3a4bad44eb9fa73e23763f805bbdcb716935ffd882a",
    releaseDate: "13 December 2026",
    packageName: "stream.z",
    repositoryUrl: "https://github.com/mir-majid01/StreamZ",
    changelogUrl: "https://github.com/mir-majid01/StreamZ/releases/latest",
    minimumAndroid: "",
  },
  nav: [
    { label: "Home", to: "/" },
    { label: "Features", to: "/features" },
    { label: "Live TV", to: "/live-tv" },
    { label: "Download", to: "/download" },
    { label: "About", to: "/about" },
    { label: "Support", to: "/support" },
  ] as const,
  socials: [verifiedTelegram],
};
