import { pageMetadata } from "@/shared/config/seo";
import { ComingSoon } from "../_components/coming-soon";

export const metadata = pageMetadata({ title: "CSE Job Preparation", description: "Preparation material for CSE graduates applying to government and bank jobs.", path: "/cse-job-preparation" });

export default function Page() {
  return <ComingSoon title="CSE Job Preparation" description="Preparation material for CSE graduates applying to government and bank jobs." note="This section is being prepared. Meanwhile, try the free sample mock exam." />;
}
