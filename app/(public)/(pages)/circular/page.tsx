import { pageMetadata } from "@/shared/config/seo";
import { ComingSoon } from "../_components/coming-soon";

export const metadata = pageMetadata({ title: "Circular", description: "Latest job circulars and exam notices.", path: "/circular" });

export default function Page() {
  return <ComingSoon title="Circular" description="Latest job circulars and exam notices." note="Circulars will be listed here. See current notices on the notices page." />;
}
