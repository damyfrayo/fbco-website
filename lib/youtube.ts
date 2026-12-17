import "server-only";

import { siteConfig } from "@/lib/site";

export type Video = { id: string; title: string; published: string; thumbnail: string };

export const channelUrl = `https://www.youtube.com/channel/${siteConfig.youtubeChannelId}`;
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${siteConfig.youtubeChannelId}`;

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

/** Parse YouTube's public channel feed (Atom XML). Exported for testing. */
export function parseFeed(xml: string): Video[] {
  const out: Video[] = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(e)?.[1]?.trim();
    if (!id || !/^[\w-]{6,20}$/.test(id)) continue;
    const title = decode(/<title>([\s\S]*?)<\/title>/.exec(e)?.[1]?.trim() ?? "");
    const published = /<published>([^<]+)<\/published>/.exec(e)?.[1]?.trim() ?? "";
    out.push({ id, title, published, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` });
  }
  return out;
}

/** Latest uploads (up to 15, newest first). Cached for an hour; empty if YouTube can't be reached. */
export async function latestVideos(): Promise<Video[]> {
  try {
    const res = await fetch(FEED, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return parseFeed(await res.text());
  } catch (err) {
    console.error("latestVideos failed", err);
    return [];
  }
}
