import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { BulletList } from "@/shared/ui/bullet-list";
import { Button } from "@/shared/ui/button";
import { IconTile } from "@/shared/ui/icon-tile";
import { LinkList } from "@/shared/ui/link-list";
import { Prose } from "@/shared/ui/prose";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Container } from "@/shared/ui/container";
import { EmptyState } from "@/shared/ui/empty-state";
import { FormSection } from "@/shared/ui/form-section";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Progress } from "@/shared/ui/progress";
import { PageHeader } from "@/shared/ui/page-header";
import { Section } from "@/shared/ui/section";
import { Skeleton } from "@/shared/ui/skeleton";
import { StatCard } from "@/shared/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { Textarea } from "@/shared/ui/textarea";
import { ConfirmDemo, TableDemo, ToastDemo } from "./_components/demos";

export const metadata = { title: "Components", robots: { index: false, follow: false } };

const buttonVariants = ["default", "primary", "secondary", "outline", "ghost", "destructive", "link"] as const;
const badgeVariants = ["default", "secondary", "outline", "success", "danger", "warning", "info"] as const;

/** Design check page. Not linked anywhere, and a 404 in production. */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Container width="wide" className="flex flex-col gap-10 py-8 text-sm">
      <PageHeader title="Components" description="Every global component and its variants (docs/components.md)." />

      <Section title="Button">
        <div className="flex flex-wrap gap-2">
          {buttonVariants.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
          <Button disabled>disabled</Button>
          <Button size="sm">small</Button>
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap gap-2">
          {badgeVariants.map((v) => (
            <Badge key={v} variant={v}>
              {v}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Fields">
        <div className="grid max-w-xl gap-4">
          <div className="grid gap-2">
            <Label htmlFor="demo-input">Input</Label>
            <Input id="demo-input" placeholder="Placeholder" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="demo-invalid">Input with error</Label>
            <Input id="demo-invalid" aria-invalid defaultValue="Wrong value" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="demo-disabled">Disabled input</Label>
            <Input id="demo-disabled" disabled defaultValue="Disabled" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="demo-text">Textarea</Label>
            <Textarea id="demo-text" rows={3} />
          </div>
        </div>
      </Section>

      <Section title="Alert">
        <div className="grid max-w-xl gap-2">
          <Alert tone="danger">Something went wrong.</Alert>
          <Alert tone="success">Saved.</Alert>
          <Alert tone="warning">Check this first.</Alert>
        </div>
      </Section>

      <Section title="Card, StatCard, FormSection">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Questions" value={1280} hint="12 subjects" />
          <StatCard label="Correct" value={72} tone="success" />
          <StatCard label="Wrong" value={18} tone="danger" hint="minus 0.25 each" />
          <Card>
            <CardHeader>
              <CardTitle as="h3">Card</CardTitle>
            </CardHeader>
            <CardContent>Card content.</CardContent>
          </Card>
          <FormSection title="Form section" description="Groups related fields.">
            <p>Fields go here.</p>
          </FormSection>
        </div>
      </Section>

      <Section title="Progress">
        <div className="grid max-w-xl gap-3">
          {[0, 50, 100].map((v) => (
            <div key={v} className="flex items-center gap-3">
              <Progress value={v} label={`Demo ${v} percent`} />
              <span className="w-10 text-right tabular-nums">{v}%</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Layouts">
        <Button asChild variant="secondary" className="self-start">
          <Link href="/dev/components/exam-layout">Open ExamLayout demo</Link>
        </Button>
        <Button asChild variant="secondary" className="self-start">
          <Link href="/dev/components/public-layout">Open PublicLayout, AuthLayout and AuthForm demo</Link>
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <IconTile>1</IconTile>
          <span className="text-sm text-muted-foreground">IconTile (icon or step number)</span>
        </div>
        <div className="max-w-md">
          <LinkList items={[{ href: "/dev/components", title: "LinkList row", hint: "Hint line" }]} />
        </div>
      </Section>

      <Section title="Prose and BulletList">
        <Prose>
          <h2>Heading inside prose</h2>
          <p>Running text with the standard width, size and spacing.</p>
          <BulletList size="md">
            <li>First point</li>
            <li>Second point</li>
          </BulletList>
        </Prose>
        <Prose plain>{"Plain text keeps\nline breaks and shows <b>tags</b> as written."}</Prose>
      </Section>

      <Section title="EmptyState and Skeleton">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border">
            <EmptyState title="Nothing here yet" description="Add the first item." action={<Button>Add item</Button>} />
          </div>
          <div className="flex flex-col gap-2 rounded-md border border-border p-4">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">First</TabsTrigger>
            <TabsTrigger value="b">Second</TabsTrigger>
          </TabsList>
          <TabsContent value="a">First tab.</TabsContent>
          <TabsContent value="b">Second tab.</TabsContent>
        </Tabs>
      </Section>

      <Section title="ConfirmDialog and toasts">
        <div className="flex flex-wrap gap-2">
          <ConfirmDemo />
          <ConfirmDemo tone="default" />
          <ToastDemo />
        </div>
      </Section>

      <Section title="DataTable">
        <TableDemo />
        <TableDemo empty />
      </Section>
    </Container>
  );
}
