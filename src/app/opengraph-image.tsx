import { ogCard, ogSize } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: remote AI training jobs that pay`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Remote AI training jobs", title: "Get paid to train the world's best AI", footer: "Coding · Medicine · Law · Finance · Languages · Worldwide" });
}
