/** "Question Bank" is a special subject: its exams live on their own page, not under topic or subject wise. */
export const isQuestionBankName = (name: string | undefined): boolean => (name ?? "").trim().toLowerCase() === "question bank";

type Choices = {
  subjects: { id: string; name: string }[];
  topics: { subject_id: string }[];
  subjectNames: Record<string, string>;
};

/** The same options with the Question Bank subject and its topics taken out. */
export function withoutQuestionBank<T extends Choices>(options: T): T {
  const bank = new Set(options.subjects.filter((s) => isQuestionBankName(s.name)).map((s) => s.id));
  return {
    ...options,
    subjects: options.subjects.filter((s) => !bank.has(s.id)),
    topics: options.topics.filter((t) => !bank.has(t.subject_id)),
  };
}
