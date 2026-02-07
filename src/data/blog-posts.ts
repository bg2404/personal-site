export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  readTime: string;
  tags: string[];
  content: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "getting-started-competitive-programming",
    title: "Getting Started with Competitive Programming",
    date: "2024-12-15",
    excerpt:
      "A practical guide for beginners looking to dive into competitive programming, covering essential data structures, algorithms, and practice strategies.",
    readTime: "8 min read",
    tags: ["Competitive Programming", "Algorithms", "Guide"],
    content: [
      "Competitive programming has been one of the most rewarding pursuits of my academic and professional career. It sharpened my problem-solving skills, gave me confidence in interviews, and connected me with an incredible global community. If you're considering getting started, here's what I wish someone had told me.",
      "## Start with the Fundamentals",
      "Before diving into complex algorithms, make sure you have a solid grasp of basic data structures: arrays, linked lists, stacks, queues, trees, and hash maps. Understanding these thoroughly will give you the foundation to tackle 70% of competitive programming problems.",
      "## Choose Your Language",
      "C++ is the most popular language in competitive programming for good reason — it's fast, has an excellent standard library (STL), and most editorial solutions are written in it. That said, Python works well for problems that don't have tight time limits, and Java is a solid middle ground.",
      "## Practice Strategy",
      "Start with platforms like Codeforces and LeetCode. On Codeforces, begin with Div 2 A and B problems. Set a goal of solving 3-5 problems per day initially. The key is consistency over intensity — solving 3 problems daily for a year is far more effective than a weekend marathon.",
      "## Key Topics to Master",
      "Once you're comfortable with basics, focus on these topics in order: sorting and searching, greedy algorithms, dynamic programming, graph algorithms (BFS, DFS, shortest paths), and number theory. Each of these unlocks a new class of problems you can solve.",
      "## Contest Participation",
      "Participating in live contests is crucial. The time pressure forces you to think efficiently and prioritize. Start with Codeforces rounds, then gradually move to ICPC-style team contests. Don't be discouraged by poor performances early on — everyone starts somewhere.",
      "## My Journey",
      "I started competitive programming in my second year at IIT Guwahati. Within a year, I went from struggling with basic problems to reaching ICPC Amritapuri Regionals (AIR 50). The journey wasn't linear — there were weeks where nothing seemed to click — but persistence always paid off.",
    ],
  },
  {
    slug: "journey-iit-to-google",
    title: "My Journey from IIT Guwahati to Google",
    date: "2024-10-20",
    excerpt:
      "Reflecting on the path from an undergraduate at IIT Guwahati through D. E. Shaw to my current role as a Software Engineer at Google.",
    readTime: "6 min read",
    tags: ["Career", "Google", "Personal"],
    content: [
      "The path from IIT Guwahati to Google wasn't a straight line. It involved unexpected turns, moments of doubt, and experiences that shaped me in ways I couldn't have predicted. Here's my story.",
      "## The Foundation at IIT Guwahati",
      "IIT Guwahati gave me more than technical knowledge. The problem-solving mindset, the exposure to diverse perspectives, and the competitive environment all contributed to who I am as an engineer. My Bachelor's thesis on Zero-shot Action Recognition introduced me to the intersection of deep learning and computer vision.",
      "## D. E. Shaw: A Different World",
      "After graduation, I joined D. E. Shaw as a Member Technical. Working in the financial technology space was a stark contrast to academia. The problems were different — optimizing trading systems, building data pipelines for real-time financial data, and ensuring system reliability at scale. The rigor required in financial systems taught me to think about edge cases and system design at a level I hadn't before.",
      "## The Google Interview",
      "Preparing for the Google interview while working full-time was challenging. I dedicated evenings and weekends to algorithm practice, system design study, and mock interviews. The interview itself was intense but fair — it tested genuine problem-solving ability rather than memorized solutions.",
      "## Life at Google",
      "At Google, I've had the opportunity to work on impactful projects — from building a cron job monitoring platform used by 100+ teams to developing an LLM-assisted test migration tool. The engineering culture here emphasizes code quality, thorough design reviews, and thinking about scale from day one.",
      "## Key Takeaways",
      "Looking back, a few things stand out: competitive programming gave me the algorithmic foundation, IIT Guwahati gave me the breadth, and D. E. Shaw gave me the industry depth. Each step built on the previous one. If there's one piece of advice I'd give, it's this — optimize for learning, not for titles.",
    ],
  },
  {
    slug: "building-scalable-monitoring-systems",
    title: "Lessons from Building a Scalable Monitoring System",
    date: "2024-08-05",
    excerpt:
      "Key architectural decisions and lessons learned while building a cron job monitoring platform that serves over 100 engineering teams.",
    readTime: "10 min read",
    tags: ["System Design", "Distributed Systems", "Engineering"],
    content: [
      "Building a monitoring platform that serves 100+ engineering teams taught me invaluable lessons about designing systems at scale. Here are the key takeaways.",
      "## Define Your SLOs Early",
      "Before writing a single line of code, we defined our Service Level Objectives. For a monitoring system, reliability is paramount — if the system that watches other systems goes down, you have a blind spot. We targeted 99.99% availability and sub-second alert latency.",
      "## Schema Design Matters More Than You Think",
      "Our initial schema seemed fine for the first 10 teams but became a bottleneck at 50. We learned to design for 10x our current load from the start. Denormalization, proper indexing, and partitioning strategies were essential.",
      "## Alerting is Harder Than Monitoring",
      "Collecting metrics is relatively straightforward. Deciding when and how to alert is where the real complexity lies. We iterated extensively on alert thresholds, deduplication logic, and escalation policies. Getting this wrong means either alert fatigue or missed incidents.",
      "## Observability of the Observability System",
      "This sounds meta, but it's critical. We built dedicated health checks and canary deployments for our own system. We also ensured our monitoring system could detect its own failures using an independent, minimal health check service.",
      "## User Experience for Engineers",
      "A monitoring system is only useful if engineers actually use it. We invested heavily in the dashboard UX, making it easy to create monitors, set up alerts, and investigate incidents. The best technical architecture means nothing if the user interface is confusing.",
      "## Key Architectural Decisions",
      "We chose a pull-based model for metric collection (similar to Prometheus) with push-based alerts. This hybrid approach gave us the reliability of pull-based monitoring with the real-time responsiveness of push-based alerting. The system uses a distributed queue for alert processing and a time-series database optimized for write-heavy workloads.",
    ],
  },
];
