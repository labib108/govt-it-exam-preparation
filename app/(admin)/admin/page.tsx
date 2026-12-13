import { getCatalogCounts, listImports } from "@/modules/catalog";
import { countAttempts } from "@/modules/exam";
import { countStudents } from "@/modules/identity";
import { PageHeader } from "@/shared/ui/page-header";
import { Section } from "@/shared/ui/section";
import { StatCard } from "@/shared/ui/stat-card";
import { RecentImports } from "./_components/recent-imports";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const [counts, students, attempts, imports] = await Promise.all([getCatalogCounts(), countStudents(), countAttempts(), listImports()]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Overview" description="What is in the bank and how students are using it." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Questions" value={counts.questions} />
        <StatCard label="Topics" value={counts.topics} hint={`${counts.subjects} subjects`} />
        <StatCard label="Students" value={students} />
        <StatCard label="Attempts" value={attempts} />
      </div>
      <Section title="Recent imports">
        <RecentImports rows={imports.slice(0, 5)} />
      </Section>
    </div>
  );
}
