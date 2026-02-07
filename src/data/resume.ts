export const personalInfo = {
  name: "Bhasker Goel",
  roles: [
    "Software Engineer @ Google",
    "Competitive Programmer",
    "CS from IIT Guwahati",
  ],
  email: "bhasker2000goel@gmail.com",
  github: "https://github.com/bg2404",
  linkedin: "https://linkedin.com/in/bhasker-goel/",
  resumeUrl: "https://drive.google.com/file/d/1TcRnvgYUcsyn4Ih2gtfiryJtJ1Virz3V/view?usp=drive_link",
  about:
    "I'm a Software Engineer at Google with a passion for building scalable systems and solving complex algorithmic challenges. With a strong foundation in Computer Science from IIT Guwahati and experience across top-tier tech companies, I bring a blend of theoretical depth and practical engineering expertise to every project I take on.",
};

export interface Experience {
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
  technologies: string[];
}

export const experiences: Experience[] = [
  {
    company: "Google",
    role: "Software Engineer",
    period: "May 2024 – Present",
    location: "Bangalore, India",
    highlights: [
      "Developed a cron job monitoring platform serving 100+ engineering teams",
      "Built an LLM-assisted test migration tool reducing manual effort by 60%",
      "Working on large-scale distributed systems and infrastructure",
    ],
    technologies: ["C++", "Python", "Golang", "Distributed Systems"],
  },
  {
    company: "D. E. Shaw",
    role: "Member Technical",
    period: "June 2022 – April 2024",
    location: "Hyderabad, India",
    highlights: [
      "Developed high-performance trading systems and analytics platforms",
      "Optimized data pipelines processing millions of financial records daily",
      "Collaborated with quantitative researchers on algorithmic trading strategies",
    ],
    technologies: ["Java", "Python", "SQL", "Financial Systems"],
  },
  {
    company: "Nutanix",
    role: "Software Engineering Intern",
    period: "May 2021 – July 2021",
    location: "Remote",
    highlights: [
      "Worked on cloud infrastructure and virtualization technologies",
      "Implemented features for the Nutanix Prism management platform",
      "Gained experience with enterprise-scale distributed systems",
    ],
    technologies: ["Python", "REST APIs", "Cloud Infrastructure"],
  },
];

export interface Skill {
  name: string;
  category: "Languages" | "Libraries" | "Tools";
}

export const skills: Skill[] = [
  { name: "C++", category: "Languages" },
  { name: "Python", category: "Languages" },
  { name: "Golang", category: "Languages" },
  { name: "Java", category: "Languages" },
  { name: "JavaScript", category: "Languages" },
  { name: "NumPy", category: "Libraries" },
  { name: "Pandas", category: "Libraries" },
  { name: "Git", category: "Tools" },
  { name: "Bash", category: "Tools" },
];

export interface Project {
  title: string;
  description: string;
  technologies: string[];
  github?: string;
  type: string;
}

export const projects: Project[] = [
  {
    title: "Incremental Density-Connected Subspace Clustering",
    description:
      "Research project implementing a novel approach to subspace clustering with incremental density-based methods for high-dimensional data analysis.",
    technologies: ["Python", "NumPy", "Machine Learning"],
    github: "#",
    type: "Research",
  },
  {
    title: "Zero-shot Action Recognition",
    description:
      "Bachelor's thesis project on recognizing human actions in videos without prior training examples, using transfer learning and zero-shot classification.",
    technologies: ["Python", "Deep Learning", "Computer Vision"],
    github: "#",
    type: "BTP",
  },
  {
    title: "Cron Job Monitoring Platform",
    description:
      "Internal platform at Google for monitoring and managing cron jobs across engineering teams, providing real-time alerts and analytics.",
    technologies: ["Golang", "C++", "Distributed Systems"],
    type: "Google",
  },
  {
    title: "LLM-Assisted Test Migration Tool",
    description:
      "Tool leveraging large language models to automate test migration across frameworks, significantly reducing manual engineering effort.",
    technologies: ["Python", "LLM", "Testing"],
    type: "Google",
  },
];

export interface Achievement {
  title: string;
  metric: string;
  description: string;
  startValue?: number;
}

export const achievements: Achievement[] = [
  {
    title: "ICPC Amritapuri Regional",
    metric: "AIR 50",
    description: "All India Rank 50 in ICPC Amritapuri Regional",
    startValue: 1000,
  },
  {
    title: "Google Hash Code",
    metric: "Top 5%",
    description: "Ranked in the top 5% globally",
    startValue: 100,
  },
  {
    title: "Google Kickstart",
    metric: "Top 3%",
    description: "Consistently ranked in top percentiles",
    startValue: 100,
  },
  {
    title: "Google Code Jam",
    metric: "Round 3",
    description: "Advanced to Round 3",
    startValue: 3,
  },
  {
    title: "JEE Advanced",
    metric: "AIR 469",
    description: "All India Rank 469 among 200,000+ candidates",
    startValue: 10000,
  },
  {
    title: "KVPY",
    metric: "AIR 218",
    description: "Kishore Vaigyanik Protsahan Yojana scholar",
    startValue: 1000,
  },
  {
    title: "NTSE",
    metric: "Scholar",
    description: "National Talent Search Examination scholar",
  },
  {
    title: "FRM Level 1",
    metric: "Certified",
    description: "Financial Risk Manager Level 1 certification",
  },
];
