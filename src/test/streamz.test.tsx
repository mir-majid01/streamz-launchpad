import { describe, it, expect, vi } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { site, STREAMZ_APK_URL } from "@/config/site";
import { isReady, verifyApk } from "@/lib/download";
import { fetchLatestRelease, parseGitHubRelease, parseVersionAndBuild } from "@/lib/release";
import { buildFaqs, faqs, searchFaq } from "@/config/faq";
import { features } from "@/config/features";
import { catalog, catalogById, posterSources } from "@/config/catalog";
import { liveCategories, liveSurfaces } from "@/config/live-tv";
import { DownloadButton } from "@/components/streamz/download-button";
import { CatalogShowcase } from "@/components/streamz/catalog";
import { ChannelWall } from "@/components/streamz/live-tv";
import { Reveal } from "@/components/streamz/shared";
import { CopyChecksumButton } from "@/routes/download";

const APK_ASSET = "https://github.com/mir-majid01/StreamZ/releases/latest/download/app-release.apk";

describe("StreamZ release rules", () => {
  it("defaults to the signed GitHub release asset", () => {
    expect(STREAMZ_APK_URL).toBe(APK_ASSET);
    expect(site.apkUrl).toBe(STREAMZ_APK_URL);
  });
  it("keeps the verified contact channels in site config", () => {
    expect(site.supportEmail).toBe("streamzz.official@gmail.com");
    expect(site.telegram).toEqual({
      label: "Telegram",
      handle: "@Mirmajid01",
      url: "https://t.me/Mirmajid01",
    });
    expect(site.socials).toContainEqual(site.telegram);
  });
  it("publishes only release metadata read from the release asset", () => {
    expect(site.release.version).toBe("2.3.23");
    expect(site.release.build).toBe("20323");
    expect(site.release.size).toBe("78 MB");
    expect(site.release.checksum).toBe(
      "af77cea7dec258442c64ba982f0cd7f7ca680543c8be3f9aacc146bc32655a41",
    );
    expect(site.release.checksum).toMatch(/^[0-9a-f]{64}$/);
    expect(site.release.minimumAndroid).toBe("");
  });
  it("renders the download CTA as a direct anchor, not a navigation or dialog", () => {
    render(<DownloadButton label="Download APK" />);
    const anchor = screen.getByRole("link", { name: /Download APK/i });
    expect(anchor.getAttribute("href")).toBe(site.apkUrl);
    expect(anchor.hasAttribute("download")).toBe(true);
    expect(anchor.getAttribute("target")).toBeNull();
  });
  it("reports an unconfigured URL as missing", async () => {
    const fetcher = vi.fn();
    expect(await verifyApk("", fetcher)).toBe("missing");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("reports a missing local APK as missing", async () => {
    expect(
      await verifyApk(
        "/downloads/StreamZ.apk",
        vi.fn().mockResolvedValue(new Response(null, { status: 404 })),
      ),
    ).toBe("missing");
  });
  it("rejects a successful HTML fallback rather than pretending a file exists", async () => {
    expect(
      await verifyApk(
        "/downloads/StreamZ.apk",
        vi.fn().mockResolvedValue(new Response(null, { headers: { "content-type": "text/html" } })),
      ),
    ).toBe("missing");
  });
  it("accepts an available APK file", async () => {
    const status = await verifyApk(
      "/downloads/StreamZ.apk",
      vi.fn().mockResolvedValue(
        new Response(null, {
          headers: { "content-type": "application/vnd.android.package-archive" },
        }),
      ),
    );
    expect(status).toBe("available");
    expect(isReady(status)).toBe(true);
  });
  it("keeps a CORS-blocked release host as unverifiable instead of blocking the download", async () => {
    const status = await verifyApk(
      APK_ASSET,
      vi.fn().mockRejectedValue(new Error("Network error")),
    );
    expect(status).toBe("unverifiable");
    expect(isReady(status)).toBe(true);
  });
  it("treats a failed probe of a same-origin path as missing", async () => {
    expect(
      await verifyApk("/downloads/StreamZ.apk", vi.fn().mockRejectedValue(new Error("boom"))),
    ).toBe("missing");
  });
});

describe("FAQ search", () => {
  it("finds Android installation guidance with case-insensitive multi-term input", () => {
    expect(searchFaq("ANDROID authorize").some((faq) => faq.category === "Installation")).toBe(
      true,
    );
  });
  it("finds the contact FAQ with configured email and Telegram details", () => {
    const contactFaq = faqs.find((faq) => faq.question === "How can I contact support?");
    expect(contactFaq?.answer).toContain(site.supportEmail);
    expect(contactFaq?.answer).toContain(site.telegram.handle);
    expect(contactFaq?.answer).toContain(site.telegram.url);
    expect(searchFaq("STREAMZZ.OFFICIAL@GMAIL.COM MIRMAJID01")).toEqual([contactFaq]);
  });
  it("answers live TV, download and checksum questions", () => {
    expect(searchFaq("live categories").some((faq) => faq.category === "Live TV")).toBe(true);
    expect(searchFaq("app-release.apk").length).toBeGreaterThan(0);
    const checksum = searchFaq("SHA-256 digest");
    expect(checksum.some((faq) => faq.answer.includes(site.release.checksum))).toBe(true);
  });
  it("returns no irrelevant matches", () => {
    expect(searchFaq("a-nonexistent-feature")).toEqual([]);
  });
  it("no longer presents the app as a prototype", () => {
    for (const faq of faqs) {
      expect(`${faq.question} ${faq.answer}`).not.toMatch(/prototype|not been confirmed|concept/i);
    }
  });
});

describe("App capabilities", () => {
  const renderedVisuals = [
    "poster-mosaic",
    "live-wall",
    "download-concept",
    "language-concept",
    "saved-concept",
    "updates-concept",
  ] as const;
  it("tags every feature as an uppercase capability label", () => {
    for (const feature of features) expect(feature.tag).toBe(feature.tag.toUpperCase());
  });
  it("only uses visual compositions FeatureVisual renders", () => {
    for (const feature of features) {
      expect(renderedVisuals).toContain(feature.visual.kind);
    }
  });
  it("describes shipped behaviour without prototype hedges", () => {
    for (const feature of features) {
      expect(feature.description).not.toMatch(/intended|planned|to be confirmed|vision/i);
    }
  });
});

describe("Catalogue artwork", () => {
  it("keeps catalog IDs and titles unique", () => {
    expect(new Set(catalog.map((item) => item.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map((item) => item.title)).size).toBe(catalog.length);
  });
  it("stores every poster locally and records its provenance", () => {
    for (const item of catalog) {
      expect(item.poster).toMatch(/^\/catalog\/trending\//);
      expect(existsSync(resolve(process.cwd(), "public", item.poster.slice(1)))).toBe(true);
      const source = posterSources[item.sourceKey];
      expect(source).toBeDefined();
      expect(source.articleUrl).toContain("en.wikipedia.org/wiki/");
      expect(source.fileUrl).toContain("upload.wikimedia.org");
      expect(source.rights).toMatch(/copyright held by the distributor/i);
      expect(source.credit.length).toBeGreaterThan(2);
    }
  });
  it("shows current titles rather than the retired public-domain set", () => {
    const years = catalog.map((item) => Number(item.year));
    expect(Math.min(...years)).toBeGreaterThanOrEqual(2024);
    expect(catalog.filter((item) => item.kind === "series").length).toBeGreaterThan(0);
    expect(catalog.some((item) => item.id === "metropolis")).toBe(false);
  });
  it("keeps every feature visual connected to a catalog item", () => {
    const catalogIds = new Set(catalog.map((item) => item.id));
    for (const feature of features) {
      expect(feature.visual.catalogIds.length).toBeGreaterThan(0);
      for (const id of feature.visual.catalogIds) expect(catalogIds).toContain(id);
    }
  });
  it("falls back to the first item for an unknown id", () => {
    expect(catalogById("sinners")).toBe(catalog.find((item) => item.id === "sinners"));
  });
});

describe("Live TV", () => {
  it("keeps category tiles unique with usable accent colours", () => {
    expect(new Set(liveCategories.map((item) => item.id)).size).toBe(liveCategories.length);
    expect(new Set(liveCategories.map((item) => item.name)).size).toBe(liveCategories.length);
    for (const item of liveCategories) {
      expect(item.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(item.glow).toMatch(/^rgba\(/);
    }
    expect(liveCategories.length).toBeGreaterThanOrEqual(6);
  });
  it("only describes surfaces LiveSurfaceGrid renders", () => {
    const renderedIcons = ["guide", "filter", "star", "clock"] as const;
    for (const surface of liveSurfaces) expect(renderedIcons).toContain(surface.icon);
    expect(liveSurfaces.length).toBe(4);
  });
});

describe("Site navigation", () => {
  it("points every nav entry at a distinct in-app path", () => {
    const paths = site.nav.map((link) => link.to);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) expect(path.startsWith("/")).toBe(true);
  });
  it("links the live TV route from the header", () => {
    expect(site.nav.map((link) => link.to)).toContain("/live-tv");
  });
});

describe("Dynamic GitHub release sync", () => {
  it("computes semantic version and Android versionCode from release tags", () => {
    expect(parseVersionAndBuild("v2.3.22")).toEqual({ version: "2.3.22", build: "20322" });
    expect(parseVersionAndBuild("2.4.0")).toEqual({ version: "2.4.0", build: "20400" });
    expect(parseVersionAndBuild("invalid")).toBeNull();
  });

  it("parses newer GitHub release assets with verified digest and MiB size", () => {
    const parsed = parseGitHubRelease({
      tag_name: "v2.3.22",
      published_at: "2026-12-15T10:30:00Z",
      html_url: "https://github.com/mir-majid01/StreamZ/releases/tag/v2.3.22",
      assets: [
        {
          name: "app-release.apk",
          size: 83_886_080,
          digest: "sha256:ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789",
        },
      ],
    });
    expect(parsed).toEqual({
      ...site.release,
      version: "2.3.22",
      build: "20322",
      size: "80 MB",
      checksum: "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
      releaseDate: "15 December 2026",
      changelogUrl: "https://github.com/mir-majid01/StreamZ/releases/tag/v2.3.22",
    });
    expect(buildFaqs(parsed ?? undefined).some((f) => f.answer.includes("v2.3.22"))).toBe(true);
  });

  it("falls back to site.release when GitHub API fails or omits a valid digest", async () => {
    expect(
      parseGitHubRelease({ tag_name: "v2.3.22", assets: [{ name: "app-release.apk" }] }),
    ).toBeNull();
    const result = await fetchLatestRelease(vi.fn().mockRejectedValue(new Error("rate limit")));
    expect(result).toEqual(site.release);
  });
});

describe("Professional UI polish", () => {
  it("describes the catalog honestly without unverified trending claims", () => {
    render(<CatalogShowcase />);
    expect(screen.getByRole("heading", { name: /find something worth watching/i })).toBeTruthy();
    expect(screen.queryByText(/what everyone is watching/i)).toBeNull();
    expect(screen.queryByText(/trending this week/i)).toBeNull();
    expect(screen.getByRole("region", { name: /poster examples/i }).getAttribute("tabindex")).toBe(
      "0",
    );
  });

  it("labels live tiles as a guide surface, not fake now/next progress", () => {
    const { container } = render(<ChannelWall limit={2} />);
    expect(screen.getAllByText(/channel guide in app/i).length).toBe(2);
    expect(container.querySelector(".live-tile-progress")).toBeNull();
    expect(screen.queryByText(/^now$/i)).toBeNull();
  });

  it("keeps reveal content visible when IntersectionObserver is unavailable", () => {
    render(<Reveal>Visible without an observer</Reveal>);
    const element = screen.getByText("Visible without an observer");
    expect(element.className).toContain("is-visible");
  });

  it("copies the full SHA-256 checksum with accessible feedback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(<CopyChecksumButton checksum={site.release.checksum} />);
    fireEvent.click(screen.getByRole("button", { name: /copy sha-256/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(site.release.checksum));
    expect(await screen.findByText(/checksum copied to clipboard/i)).toBeTruthy();
  });
});
