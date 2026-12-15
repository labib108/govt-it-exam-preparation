import { redirect } from "next/navigation";

export default function ExamsIndex() {
  redirect("/dashboard/exams/topics");
}
