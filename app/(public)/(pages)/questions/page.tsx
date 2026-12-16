import Link from "next/link";
import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { ExampleQuestion, type Example } from "./_components/example-question";

const DESCRIPTION = "Try a few example questions and see the answer with its explanation. Start the exam to practise the full set.";

export const metadata = pageMetadata({ title: "Questions", description: DESCRIPTION, path: "/questions" });

// Static examples written for this page. Real exam questions never load here.
const EXAMPLES: Example[] = [
  {
    text: "Which layer of the OSI model is responsible for routing packets between networks?",
    options: ["Data Link", "Network", "Transport", "Session"],
    answer: 1,
    explanation: "The **Network layer (layer 3)** is responsible for **logical addressing and routing**. It uses IP addresses to decide the best path for a packet to travel from the source network to the destination network, and **routers** work at this layer.\n\nWhy not the others: the **Data Link** layer (layer 2) moves frames between devices on the same network using MAC addresses. The **Transport** layer (layer 4) gives end-to-end delivery, segmentation and reliability through TCP or UDP. The **Session** layer (layer 5) opens, manages and closes sessions between applications.",
  },
  {
    text: "Which SQL command removes all rows from a table without logging individual row deletions?",
    options: ["DELETE", "DROP", "TRUNCATE", "REMOVE"],
    answer: 2,
    explanation: "**TRUNCATE** removes every row by deallocating the data pages instead of deleting row by row, so it is **much faster** and writes far less to the log. The table structure, columns and indexes stay in place, and any identity counter is usually reset.\n\nWhy not the others: **DELETE** removes rows one at a time, logs each deletion and can take a WHERE clause. **DROP** removes the whole table, including its structure. **REMOVE** is not a SQL command.",
  },
  {
    text: "What is the time complexity of binary search on a sorted array of n elements?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    answer: 1,
    explanation: "Binary search compares the target with the middle element of a sorted array and then discards the half that cannot contain it. Because the range is halved at every step, an array of n elements needs at most **log2(n)** comparisons, so the time complexity is **O(log n)**. For 1,000,000 elements that is about 20 steps.\n\nWhy not the others: **O(n)** is linear search, which checks elements one by one. **O(n log n)** is typical of efficient sorting such as merge sort. **O(1)** means constant time, such as reading an array element by its index.",
  },
  {
    text: "Which protocol is used to securely transfer web pages over the internet?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
    answer: 2,
    explanation: "**HTTPS** is HTTP carried over **TLS** (formerly SSL). TLS **encrypts** the data so others on the network cannot read it, checks that it was not changed on the way, and uses a certificate to prove the server is who it claims to be. It uses **port 443** by default.\n\nWhy not the others: **HTTP** sends data as plain text on port 80. **FTP** transfers files and is not encrypted by default. **SMTP** is used to send email, not web pages.",
  },
  {
    text: "Which data structure works on the Last In First Out principle?",
    options: ["Queue", "Stack", "Array", "Linked list"],
    answer: 1,
    explanation: "A **stack** allows insertion (push) and removal (pop) only at one end, the top, so the item added last is the first one removed. This is **Last In First Out (LIFO)**. Common uses are function call stacks, undo features and expression evaluation.\n\nWhy not the others: a **queue** is **First In First Out**, where items leave in the order they arrived. An array and a linked list are general storage structures that allow access in any order unless they are used to build a stack or queue.",
  },
];

export default function QuestionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Questions" description={DESCRIPTION} />
      <ol className="space-y-4">
        {EXAMPLES.map((q, i) => (
          <li key={q.text}>
            <ExampleQuestion index={i + 1} q={q} />
          </li>
        ))}
      </ol>
      <div className="flex flex-col items-start gap-2">
        {/* Logged-out visitors are sent to /login by the proxy. */}
        <Button asChild size="lg">
          <Link href="/dashboard/exams">Start exam</Link>
        </Button>
        <p className="text-sm text-muted-foreground">
          No account yet? <Link href="/signup" className="font-medium text-primary underline">Sign up free</Link>
        </p>
      </div>
    </div>
  );
}
