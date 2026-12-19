import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowDown,
  ShieldCheck,
  Smartphone,
  Compass,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/streamz/download-button";
import { Phone } from "@/components/streamz/phone";
import {
  Reveal,
  Eyebrow,
  FeatureGrid,
  DownloadBand,
  FaqList,
  TextLink,
} from "@/components/streamz/shared";
import { CatalogShowcase } from "@/components/streamz/catalog";
import { LiveTvShowcase } from "@/components/streamz/live-tv";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/page-meta";
import { useLatestRelease } from "@/lib/release";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta(
      "StreamZ · Films, series and live TV on Android",
      `StreamZ is an Android entertainment app: browse films and series, watch live TV with a full guide, and download titles for offline viewing. Current release v${site.release.version}.`,
      "/",
    ),
  component: Home,
});

function Home() {
  const release = useLatestRelease();
  return (
    <div className="page-content">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-beam" aria-hidden="true" />
        <div className="hero-beam hero-beam-thin" aria-hidden="true" />
        <div className="hero-vignette" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-horizon" aria-hidden="true" />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <Eyebrow>FILMS · SERIES · LIVE TV · ANDROID</Eyebrow>
            <h1 className="hero-wordmark" id="hero-title">
              <span className="mask-line">
                <span>
                  Stream<span className="accent">Z</span>
                </span>
              </span>
            </h1>
            <p className="hero-headline">
              <span className="mask-line i-1">
                <span>Films, series and live TV.</span>
              </span>
              <span className="mask-line i-2">
                <span>One Android app.</span>
              </span>
            </p>
            <p className="hero-lede">
              Browse by genre, language and region, follow the live guide, and download titles to
              watch offline — with subtitles, resume and watchlists built in.
            </p>
            <div className="hero-ctas">
              <DownloadButton />
              <Button variant="outline" size="lg" asChild>
                <Link to="/features">
                  Explore features <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <ul className="hero-trust" aria-label="Current Android release">
              <li>
                <ShieldCheck size={15} aria-hidden="true" /> Signed Android APK
              </li>
              <li>
                v{release.version} · {release.size}
              </li>
              <li>Direct from GitHub releases</li>
            </ul>
          </div>
          <div className="hero-phone">
            <Phone />
            <div className="phone-note">
              <Smartphone size={20} aria-hidden="true" />
              <div>
                <strong>Built for Android phones and TV</strong>
                <span>Films, series and live TV in one app</span>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-bottom wrap">
          <span>
            <span className="tiny-signal" aria-hidden="true" /> OFFLINE DOWNLOADS · SUBTITLES · LIVE
            GUIDE
          </span>
          <span>v{release.version} AVAILABLE NOW</span>
          <a href="#possibilities">
            SCROLL TO EXPLORE <ArrowDown size={14} aria-hidden="true" />
          </a>
        </div>
      </section>

      <CatalogShowcase />
      <LiveTvShowcase />

      <div className="wrap benefit-strip">
        <Reveal className="benefit">
          <Compass size={20} aria-hidden="true" />
          <div>
            <h3>Find your next favourite</h3>
            <p>Browse rows sorted by genre, language and region, with search that stays simple.</p>
          </div>
        </Reveal>
        <Reveal className="benefit">
          <Smartphone size={20} aria-hidden="true" />
          <div>
            <h3>Watch at home or offline</h3>
            <p>Download for travel, then pick up on your phone, tablet or Android TV.</p>
          </div>
        </Reveal>
        <Reveal className="benefit">
          <SlidersHorizontal size={20} aria-hidden="true" />
          <div>
            <h3>Set it up your way</h3>
            <p>Subtitles, audio, resume and updates that explain what changed.</p>
          </div>
        </Reveal>
      </div>

      <section className="section wrap" id="possibilities">
        <Reveal className="section-top" reveal="mask">
          <div>
            <Eyebrow>FEATURES</Eyebrow>
            <h2>
              Everything you need
              <br />
              to press play.
            </h2>
          </div>
          <TextLink to="/features">Explore all features</TextLink>
        </Reveal>
        <FeatureGrid />
      </section>

      <section className="section how-section">
        <div className="wrap">
          <Reveal className="section-top">
            <div>
              <Eyebrow>GETTING STARTED</Eyebrow>
              <h2>
                Install in
                <br />
                three steps.
              </h2>
            </div>
            <p>StreamZ is distributed as a signed APK from GitHub, not through Google Play.</p>
          </Reveal>
          <div className="steps">
            <Reveal className="step">
              <div className="step-number">01</div>
              <h3>Download the APK</h3>
              <p>Use the download button here or on the download page to get the signed release.</p>
            </Reveal>
            <Reveal className="step">
              <div className="step-number">02</div>
              <h3>Allow the install once</h3>
              <p>
                Open the file and let Android install from that source. Switch the permission back
                off afterwards.
              </p>
            </Reveal>
            <Reveal className="step">
              <div className="step-number">03</div>
              <h3>Sign in and start watching</h3>
              <p>Sign in with Google, then browse films, series and live channels in one place.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <DownloadBand />

      <section className="section wrap home-faq">
        <Reveal>
          <Eyebrow>COMMON QUESTIONS</Eyebrow>
          <h2>
            Before you
            <br />
            download.
          </h2>
          <p>
            Installation, live TV, offline downloads and release verification, explained plainly.
          </p>
          <TextLink to="/support">Visit help &amp; support</TextLink>
        </Reveal>
        <Reveal>
          <FaqList limit={3} />
        </Reveal>
      </section>
    </div>
  );
}
