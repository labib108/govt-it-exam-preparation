/** Label and meaning color for a finished attempt. Pure, shared by the badge and the attempts list. */
const STATUS = {
  submitted: { label: "Submitted", tone: "success" },
  auto_submitted: { label: "Time up, submitted", tone: "warning" },
} as const;

export type FinishedStatus = keyof typeof STATUS;

export const attemptStatus = (status: FinishedStatus) => STATUS[status];
