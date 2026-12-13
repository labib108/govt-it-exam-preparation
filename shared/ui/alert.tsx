const tones = {
  danger: "border-danger bg-danger-bg text-danger",
  success: "border-success bg-success-bg text-success",
  warning: "border-warning bg-warning-bg text-warning",
} as const;

export function Alert({
  tone = "danger",
  children,
}: {
  tone?: keyof typeof tones;
  children: React.ReactNode;
}) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`rounded-control border px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}
