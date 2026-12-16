import Link from "next/link";
import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { ExampleQuestion, type Example } from "./_components/example-question";

const DESCRIPTION = "Try a few example ICT questions and see the answer with its explanation. Start the exam to practise the full set.";

export const metadata = pageMetadata({ title: "Questions", description: DESCRIPTION, path: "/questions" });

// Static examples written for this page. Real exam questions never load here.
const EXAMPLES: Example[] = [
  {
    topic: "Computer Networks",
    text: "Which layer of the OSI model is responsible for routing packets between networks?",
    options: ["Data Link", "Network", "Transport", "Session"],
    answer: 1,
    explanation: "The **Network layer (layer 3)** is responsible for **logical addressing and routing**. It uses IP addresses to decide the best path for a packet to travel from the source network to the destination network, and **routers** work at this layer.\n\nWhy not the others: the **Data Link** layer (layer 2) moves frames between devices on the same network using MAC addresses. The **Transport** layer (layer 4) gives end-to-end delivery, segmentation and reliability through TCP or UDP. The **Session** layer (layer 5) opens, manages and closes sessions between applications.",
  },
  {
    topic: "DBMS",
    text: "Which SQL command removes all rows from a table without logging individual row deletions?",
    options: ["DELETE", "DROP", "TRUNCATE", "REMOVE"],
    answer: 2,
    explanation: "**TRUNCATE** removes every row by deallocating the data pages instead of deleting row by row, so it is **much faster** and writes far less to the log. The table structure, columns and indexes stay in place, and any identity counter is usually reset.\n\nWhy not the others: **DELETE** removes rows one at a time, logs each deletion and can take a WHERE clause. **DROP** removes the whole table, including its structure. **REMOVE** is not a SQL command.",
  },
  {
    topic: "Algorithms",
    text: "What is the time complexity of binary search on a sorted array of n elements?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    answer: 1,
    explanation: "Binary search compares the target with the middle element of a sorted array and then discards the half that cannot contain it. Because the range is halved at every step, an array of n elements needs at most **log2(n)** comparisons, so the time complexity is **O(log n)**. For 1,000,000 elements that is about 20 steps.\n\nWhy not the others: **O(n)** is linear search, which checks elements one by one. **O(n log n)** is typical of efficient sorting such as merge sort. **O(1)** means constant time, such as reading an array element by its index.",
  },
  {
    topic: "Web & Security",
    text: "Which protocol is used to securely transfer web pages over the internet?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
    answer: 2,
    explanation: "**HTTPS** is HTTP carried over **TLS** (formerly SSL). TLS **encrypts** the data so others on the network cannot read it, checks that it was not changed on the way, and uses a certificate to prove the server is who it claims to be. It uses **port 443** by default.\n\nWhy not the others: **HTTP** sends data as plain text on port 80. **FTP** transfers files and is not encrypted by default. **SMTP** is used to send email, not web pages.",
  },
  {
    topic: "Data Structures",
    text: "Which data structure works on the Last In First Out principle?",
    options: ["Queue", "Stack", "Array", "Linked list"],
    answer: 1,
    explanation: "A **stack** allows insertion (push) and removal (pop) only at one end, the top, so the item added last is the first one removed. This is **Last In First Out (LIFO)**. Common uses are function call stacks, undo features and expression evaluation.\n\nWhy not the others: a **queue** is **First In First Out**, where items leave in the order they arrived. An array and a linked list are general storage structures that allow access in any order unless they are used to build a stack or queue.",
  },
  {
    topic: "Digital Logic",
    text: "Which of the following logic gates is called a universal gate?",
    options: ["AND", "OR", "NAND", "XOR"],
    answer: 2,
    explanation:
      "**NAND** is a **universal gate** because NOT, AND, OR and every other gate can be built using only NAND gates. **NOR** is also universal.\n\nWhy not the others: **AND** and **OR** cannot make a NOT gate on their own, so they cannot build every function. **XOR** is also not universal alone.",
  },
  {
    topic: "Number Systems",
    text: "What is the decimal value of the binary number 101101?",
    options: ["43", "44", "45", "46"],
    answer: 2,
    explanation:
      "Add the place values of the 1 bits: 32 + 8 + 4 + 1 = **45**. The positions from the right are 1, 2, 4, 8, 16 and 32, and 101101 has 1s at 32, 8, 4 and 1.\n\nWhy not the others: **43** would be 101011. **44** would be 101100. **46** would be 101110.",
  },
  {
    topic: "Operating System",
    text: "Which of the following is NOT a necessary condition for a deadlock?",
    options: ["Mutual exclusion", "Hold and wait", "Preemption", "Circular wait"],
    answer: 2,
    explanation:
      "A deadlock needs four **Coffman conditions**: **mutual exclusion**, **hold and wait**, **no preemption** and **circular wait**. Allowing preemption (taking a resource away from a process) breaks the deadlock, so **preemption** is not a condition for it.\n\nWhy not the others: **mutual exclusion**, **hold and wait** and **circular wait** are all required. Remove any one of the four and a deadlock cannot occur.",
  },
  {
    topic: "Computer Networks",
    text: "Which protocol translates a domain name such as example.com into an IP address?",
    options: ["DHCP", "DNS", "ARP", "ICMP"],
    answer: 1,
    explanation:
      "**DNS (Domain Name System)** works like the phone book of the internet. It maps human-friendly names to IP addresses and usually runs on **port 53**.\n\nWhy not the others: **DHCP** hands out IP addresses to devices automatically. **ARP** maps an IP address to a MAC address on a local network. **ICMP** carries error and diagnostic messages, such as those used by ping.",
  },
  {
    topic: "DBMS",
    text: "Which normal form removes partial dependency from a relation?",
    options: ["1NF", "2NF", "3NF", "BCNF"],
    answer: 1,
    explanation:
      "**Second Normal Form (2NF)** removes **partial dependency**, where a non-key column depends on only part of a composite primary key. A table must already be in 1NF to be in 2NF.\n\nWhy not the others: **1NF** needs atomic values and no repeating groups. **3NF** removes **transitive dependency**. **BCNF** needs every determinant to be a candidate key.",
  },
  {
    topic: "Cyber Security",
    text: "Which of the following is a symmetric-key encryption algorithm?",
    options: ["RSA", "AES", "ECC", "Diffie-Hellman"],
    answer: 1,
    explanation:
      "**AES (Advanced Encryption Standard)** uses the **same secret key** to encrypt and decrypt, so it is symmetric. It is fast and widely used for protecting stored and transmitted data.\n\nWhy not the others: **RSA** and **ECC** are asymmetric, using a public and private key pair. **Diffie-Hellman** is a key exchange method that lets two parties agree on a shared key over an open channel.",
  },
  {
    topic: "Programming (OOP)",
    text: "Which OOP concept lets the same method name behave differently in different classes?",
    options: ["Encapsulation", "Inheritance", "Polymorphism", "Abstraction"],
    answer: 2,
    explanation:
      "**Polymorphism** means \"many forms\". A method such as draw() can behave differently in a Circle class and a Square class, through **method overriding** or **method overloading**.\n\nWhy not the others: **encapsulation** bundles data with its methods and hides the details. **inheritance** lets a class reuse another class. **abstraction** shows only the essential features and hides the rest.",
  },
  {
    topic: "Computer Architecture",
    text: "Which of the following is the fastest memory in a computer?",
    options: ["Cache", "Register", "RAM", "Hard disk"],
    answer: 1,
    explanation:
      "**Registers** sit inside the CPU and are the **fastest** memory, but there are very few of them. The speed order is **register > cache > RAM > hard disk**.\n\nWhy not the others: **cache** is fast but slower than registers. **RAM** is the main working memory and slower than cache. **Hard disk** is the slowest here, though it stores the most.",
  },
  {
    topic: "Data Structures",
    text: "Which traversal of a binary search tree visits the nodes in ascending order?",
    options: ["Preorder", "Inorder", "Postorder", "Level order"],
    answer: 1,
    explanation:
      "**Inorder** traversal visits **left subtree, then node, then right subtree**. In a binary search tree the left side holds smaller values and the right side holds larger ones, so the output is in **ascending order**.\n\nWhy not the others: **preorder** visits the node first, which is used to copy a tree. **postorder** visits the node last, which is used to delete a tree. **level order** goes level by level using a queue.",
  },
  {
    topic: "Computer Networks",
    text: "How many usable host addresses are there in a /24 IPv4 network?",
    options: ["256", "255", "254", "253"],
    answer: 2,
    explanation:
      "A /24 network leaves **8 host bits**, giving 2^8 = 256 addresses. Two are reserved: the **network address** (all host bits 0) and the **broadcast address** (all host bits 1). So 256 - 2 = **254** usable hosts.\n\nWhy not the others: **256** counts the two reserved addresses. **255** subtracts only one. **253** subtracts too many.",
  },
  {
    topic: "General Knowledge",
    text: "Where is the headquarters of the United Nations located?",
    options: ["Geneva", "New York City", "Paris", "Vienna"],
    answer: 1,
    explanation:
      "The UN headquarters is in **New York City**, USA, beside the East River. The organisation was founded in **1945**, and Bangladesh became a member in **1974**.\n\nWhy not the others: **Geneva** hosts the UN Office and agencies such as WHO. **Vienna** hosts bodies like the IAEA. **Paris** is the seat of UNESCO.",
  },
  {
    topic: "Mental Ability",
    text: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
    options: ["36", "40", "42", "44"],
    answer: 2,
    explanation:
      "Look at the gaps: 4, 6, 8, 10, so the next gap is **12**. Then 30 + 12 = **42**. Each term is also n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, so the sixth is 6×7 = 42.\n\nWhy not the others: **36** and **40** break the rising gap pattern. **44** would need a gap of 14, skipping 12.",
  },
  {
    topic: "Mathematics",
    text: "If 20% of a number is 50, what is the number?",
    options: ["100", "200", "250", "300"],
    answer: 2,
    explanation:
      "Let the number be x. Then 20% of x = 50, so x = 50 × 100 ÷ 20 = **250**. Check: 20% of 250 = 50.\n\nWhy not the others: **100**, **200** and **300** give 20, 40 and 60 as 20% of the number, none of which is 50.",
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
