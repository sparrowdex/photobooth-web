// "New version available" banner for the Android app.
// On launch it asks GitHub for the latest release and compares its tag (v1.2.0) with the
// installed versionName (from android/app/build.gradle). If GitHub is newer, it offers the APK.
// Web visitors always get the latest site, so this only runs in the native app.
import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";

const REPO = "sparrowdex/photobooth-web";
const RELEASES_PAGE = `https://github.com/${REPO}/releases/latest`;

// "1.10.0" > "1.9.2"
function isNewer(latest, current) {
  const a = latest.replace(/^v/, "").split(".").map(Number);
  const b = current.replace(/^v/, "").split(".").map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] || 0) - (b[i] || 0);
    if (d) return d > 0;
  }
  return false;
}

export default function UpdateBanner() {
  const [update, setUpdate] = useState(null); // { version, url }

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let alive = true;
    (async () => {
      try {
        const { App } = await import("@capacitor/app");
        const { version: current } = await App.getInfo();
        const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
        if (!res.ok) return;
        const rel = await res.json();
        const latest = rel.tag_name || "";
        if (!latest || !isNewer(latest, current)) return;
        if (localStorage.getItem("pb-update-dismissed") === latest) return;
        const apk = (rel.assets || []).find((a) => a.name.endsWith(".apk"));
        if (alive) setUpdate({ version: latest.replace(/^v/, ""), tag: latest, url: apk?.browser_download_url || RELEASES_PAGE });
      } catch { /* offline or rate-limited: just skip */ }
    })();
    return () => { alive = false; };
  }, []);

  if (!update) return null;
  const dismiss = () => { localStorage.setItem("pb-update-dismissed", update.tag); setUpdate(null); };

  return (
    <div className="fixed left-1/2 -translate-x-1/2 top-3 z-[100] w-[92vw] max-w-md flex items-center gap-3 bg-white/95 backdrop-blur border border-pink-200 shadow-2xl rounded-3xl pl-4 pr-2 py-2.5">
      <span className="text-2xl" aria-hidden="true">💗</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-pink-700">New version {update.version} is here!</p>
        <p className="text-[11px] text-pink-500">Download it and tap install. Your app updates in place.</p>
      </div>
      {/* a plain link: Capacitor opens external links in the phone's browser, which downloads the APK */}
      <a
        href={update.url}
        onClick={() => setTimeout(() => setUpdate(null), 300)}
        className="shrink-0 px-4 py-1.5 rounded-full bg-gradient-to-r from-pink-400 to-pink-600 text-white text-sm font-semibold shadow"
      >
        Update
      </a>
      <button onClick={dismiss} className="text-gray-400 hover:text-pink-500 text-xl px-1" aria-label="Not now">&times;</button>
    </div>
  );
}
