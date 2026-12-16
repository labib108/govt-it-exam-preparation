import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/page-header";

const PHONE_DISPLAY = "01411-843651";
const PHONE_LINK = "+8801411843651";

export const metadata = pageMetadata({
  title: "Contact",
  description: "কোনো প্রশ্ন, ভুল বা পরামর্শ থাকলে আমাদের ফোন করুন।",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Contact" description="কোনো প্রশ্ন, প্রশ্নে ভুল বা পরামর্শ থাকলে সরাসরি আমাদের জানান।" />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle as="h2">ফোন</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-2xl font-semibold tracking-wide text-foreground">{PHONE_DISPLAY}</p>
          <p className="text-sm text-muted-foreground">সরাসরি কল করুন। কল ধরতে না পারলে একটু পরে আবার চেষ্টা করুন।</p>
          <Button asChild>
            <a href={`tel:${PHONE_LINK}`}>এখনই কল করুন</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
