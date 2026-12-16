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
    topic: "ICT",
    text: "Which layer of the OSI model is responsible for routing packets between networks?",
    options: ["Data Link", "Network", "Transport", "Session"],
    answer: 1,
    explanation: "The **Network layer (layer 3)** is responsible for **logical addressing and routing**. It uses IP addresses to decide the best path for a packet to travel from the source network to the destination network, and **routers** work at this layer.\n\nWhy not the others: the **Data Link** layer (layer 2) moves frames between devices on the same network using MAC addresses. The **Transport** layer (layer 4) gives end-to-end delivery, segmentation and reliability through TCP or UDP. The **Session** layer (layer 5) opens, manages and closes sessions between applications.",
  },
  {
    topic: "ICT",
    text: "Which SQL command removes all rows from a table without logging individual row deletions?",
    options: ["DELETE", "DROP", "TRUNCATE", "REMOVE"],
    answer: 2,
    explanation: "**TRUNCATE** removes every row by deallocating the data pages instead of deleting row by row, so it is **much faster** and writes far less to the log. The table structure, columns and indexes stay in place, and any identity counter is usually reset.\n\nWhy not the others: **DELETE** removes rows one at a time, logs each deletion and can take a WHERE clause. **DROP** removes the whole table, including its structure. **REMOVE** is not a SQL command.",
  },
  {
    topic: "ICT",
    text: "What is the time complexity of binary search on a sorted array of n elements?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    answer: 1,
    explanation: "Binary search compares the target with the middle element of a sorted array and then discards the half that cannot contain it. Because the range is halved at every step, an array of n elements needs at most **log2(n)** comparisons, so the time complexity is **O(log n)**. For 1,000,000 elements that is about 20 steps.\n\nWhy not the others: **O(n)** is linear search, which checks elements one by one. **O(n log n)** is typical of efficient sorting such as merge sort. **O(1)** means constant time, such as reading an array element by its index.",
  },
  {
    topic: "ICT",
    text: "Which protocol is used to securely transfer web pages over the internet?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
    answer: 2,
    explanation: "**HTTPS** is HTTP carried over **TLS** (formerly SSL). TLS **encrypts** the data so others on the network cannot read it, checks that it was not changed on the way, and uses a certificate to prove the server is who it claims to be. It uses **port 443** by default.\n\nWhy not the others: **HTTP** sends data as plain text on port 80. **FTP** transfers files and is not encrypted by default. **SMTP** is used to send email, not web pages.",
  },
  {
    topic: "ICT",
    text: "Which data structure works on the Last In First Out principle?",
    options: ["Queue", "Stack", "Array", "Linked list"],
    answer: 1,
    explanation: "A **stack** allows insertion (push) and removal (pop) only at one end, the top, so the item added last is the first one removed. This is **Last In First Out (LIFO)**. Common uses are function call stacks, undo features and expression evaluation.\n\nWhy not the others: a **queue** is **First In First Out**, where items leave in the order they arrived. An array and a linked list are general storage structures that allow access in any order unless they are used to build a stack or queue.",
  },
  {
    topic: "Bangladesh Affairs",
    text: "On which date was the Constitution of Bangladesh adopted by the Constituent Assembly?",
    options: ["26 March 1971", "16 December 1971", "4 November 1972", "16 December 1972"],
    answer: 2,
    explanation:
      "The Constituent Assembly adopted the Constitution on **4 November 1972**. It came into effect on **16 December 1972**, the first anniversary of Victory Day.\n\nWhy not the others: **26 March 1971** is Independence Day. **16 December 1971** is Victory Day. **16 December 1972** is the date the Constitution took effect, not the date it was adopted.",
  },
  {
    topic: "Geography",
    text: "Which is the longest natural sea beach in Bangladesh?",
    options: ["Kuakata", "Cox's Bazar", "Patenga", "Inani"],
    answer: 1,
    explanation:
      "**Cox's Bazar** has an unbroken sandy sea beach about **120 km** long, one of the longest natural sea beaches in the world.\n\nWhy not the others: **Kuakata** in Patuakhali is famous because you can see both sunrise and sunset over the sea, but it is much shorter. **Patenga** is a short beach near Chattogram port. **Inani** is a part of the same coastline near Cox's Bazar, not a separate longer beach.",
  },
  {
    topic: "History",
    text: "In which year was the Battle of Plassey fought?",
    options: ["1707", "1757", "1764", "1857"],
    answer: 1,
    explanation:
      "The Battle of Plassey was fought on **23 June 1757** between **Nawab Siraj ud-Daulah** and the **British East India Company** led by Robert Clive. Mir Jafar's betrayal decided the result, and it opened the way for British rule in Bengal.\n\nWhy not the others: **1707** is the year Aurangzeb died. **1764** is the Battle of Buxar. **1857** is the Sepoy Mutiny, also called the First War of Independence.",
  },
  {
    topic: "English Grammar",
    text: "Choose the correct preposition: He is senior ___ me.",
    options: ["than", "to", "from", "with"],
    answer: 1,
    explanation:
      "Adjectives such as **senior, junior, superior, inferior and prefer** are followed by **to**, not than. So the correct sentence is \"He is senior **to** me.\"\n\nWhy not the others: **than** is used with comparatives like older or taller. **from** and **with** do not follow senior in standard English.",
  },
  {
    topic: "English Vocabulary",
    text: "Choose the word closest in meaning to \"Benevolent\".",
    options: ["Cruel", "Kind", "Selfish", "Careless"],
    answer: 1,
    explanation:
      "**Benevolent** means well-meaning and generous, so the closest word is **kind**. It comes from Latin *bene* (well) and *volens* (wishing).\n\nWhy not the others: **cruel** is the opposite. **selfish** means caring only about yourself. **careless** means not paying attention, which has no link with kindness.",
  },
  {
    topic: "Mathematics",
    text: "If 20% of a number is 50, what is the number?",
    options: ["100", "200", "250", "300"],
    answer: 2,
    explanation:
      "Let the number be x. Then 20% of x = 50, so x = 50 × 100 ÷ 20 = **250**. Check: 20% of 250 = 50.\n\nWhy not the others: **100** gives 20, **200** gives 40 and **300** gives 60 as 20% of the number, none of which is 50.",
  },
  {
    topic: "Mathematics",
    text: "A train 120 m long runs at 60 km/h. How long does it take to pass a pole?",
    options: ["6 seconds", "7.2 seconds", "8 seconds", "12 seconds"],
    answer: 1,
    explanation:
      "Convert the speed: 60 km/h = 60 × 5/18 = **50/3 m/s**. To pass a pole the train covers its own length, so time = distance ÷ speed = 120 ÷ (50/3) = **7.2 seconds**.\n\nWhy not the others: **6 s** would need 20 m/s. **8 s** and **12 s** come from wrong unit conversion, such as using 15 m/s or 10 m/s.",
  },
  {
    topic: "Mental Ability",
    text: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
    options: ["36", "40", "42", "44"],
    answer: 2,
    explanation:
      "Look at the gaps: 4, 6, 8, 10, so the next gap is **12**. Then 30 + 12 = **42**. Each term is also n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, so the sixth is 6×7 = 42.\n\nWhy not the others: **36** and **40** break the rising gap pattern (6 and 10). **44** would need a gap of 14, skipping 12.",
  },
  {
    topic: "General Science",
    text: "Which gas is the most abundant in the Earth's atmosphere?",
    options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Argon"],
    answer: 2,
    explanation:
      "**Nitrogen** makes up about **78%** of dry air. Oxygen is about 21%, argon about 0.9% and carbon dioxide only about 0.04%.\n\nWhy not the others: **oxygen** is second, not first. **argon** is the third most common gas. **carbon dioxide** is a trace gas, although it matters a lot for the greenhouse effect.",
  },
  {
    topic: "International Affairs",
    text: "Where is the headquarters of the United Nations located?",
    options: ["Geneva", "New York City", "Paris", "Vienna"],
    answer: 1,
    explanation:
      "The UN headquarters is in **New York City**, USA, on land by the East River. The organisation was founded in **1945**, and Bangladesh became a member in **1974**.\n\nWhy not the others: **Geneva** hosts the UN Office and agencies such as WHO. **Vienna** hosts bodies like the IAEA. **Paris** is the seat of UNESCO.",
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
