import { pageMetadata } from "@/shared/config/seo";
import { ComingSoon } from "../_components/coming-soon";

export const metadata = pageMetadata({ title: "Courses", description: "Structured exam courses for Bangladesh Bank and other government jobs.", path: "/courses" });

export default function Page() {
  return <ComingSoon title="Courses" description="Structured exam courses for Bangladesh Bank and other government jobs." note="Courses are being prepared. Meanwhile, try the free sample mock exam." />;
}
