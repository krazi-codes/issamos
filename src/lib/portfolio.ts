// Portfolio content shared by the landing page and the IssamOS desktop.
// Source: Issam's resume (phone number intentionally omitted from the public site).

export type ModelType = "globe" | "nodes" | "core";
export type ProjectCategory = "Award Winners" | "Hackathons" | "Systems" | "Web Apps" | "Game Dev";

export type Project = {
  id: string;
  name: string;
  tagline: string;
  category: ProjectCategory;
  event?: string;
  date?: string;
  award?: string;
  role: string;
  teamSize: number;
  description: string;
  highlights: string[];
  techStack: string[];
  github: string;
  githubStats?: { stars: number; forks: number };
  live: string;
  modelType: ModelType;
  featured?: boolean;
};

export const profile = {
  name: "Issam Ahmad",
  handle: "krazi-codes",
  title: "Computer Science Student & Full Stack Builder",
  location: "Waterloo, ON",
  email: "issam.ahmad9k@gmail.com",
  github: "https://github.com/krazi-codes",
  linkedin: "https://www.linkedin.com/in/issam-ahmad/",
  /** Resume PDF path (e.g. "/downloads/Issam-Ahmad-Resume.pdf") — the Contact download button appears when set. */
  resume: "",
  summary:
    "I build real-time systems, AI tools and cloud apps — from a 911 translation platform that speaks in under 500ms to a VS Code extension that trims LLM prompts on the fly.",
};

/** Real, attributed quotes shown in the hero (rotating), each with a source visitors can check. */
export const heroQuotes = [
  {
    text: "Try and leave this world a little better than you found it.",
    author: "Robert Baden-Powell",
    role: "Founder of the Scout movement",
    sourceLabel: "His last message to Scouts — Scouts Australia",
    sourceUrl: "https://scouts.com.au/about/what-is-scouting/history/bps-last-message/",
  },
  {
    text: "Alone we can do so little; together we can do so much.",
    author: "Helen Keller",
    role: "Author & activist",
    sourceLabel: "American Foundation for the Blind",
    sourceUrl: "https://afb.org/about-afb/history/helen-keller/quotes/helen-keller-quotes-progress",
  },
  {
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
    role: "Computer scientist",
    sourceLabel: "Quote Investigator",
    sourceUrl: "https://quoteinvestigator.com/2012/09/27/invent-the-future/",
  },
  {
    text: "Talk is cheap. Show me the code.",
    author: "Linus Torvalds",
    role: "Creator of Linux",
    sourceLabel: "Linux Kernel Mailing List, Aug 2000",
    sourceUrl: "https://lkml.iu.edu/0008.3/0272.html",
  },
];

export const education = {
  school: "Wilfrid Laurier University",
  location: "Waterloo, Ontario",
  degree: "B.Sc. in Computer Science",
  graduation: "Expected Aug 2029",
  coursework: [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Computer Networks",
    "Database Systems",
    "Software Engineering",
    "Cloud Architecture",
    "Operating Systems",
  ],
  focus:
    "Scalable cloud system engineering, real-time audio/video streaming protocols, and fine-tuning open-source LLMs.",
};

export const projectsData: Project[] = [
  {
    id: "Dubbify",
    name: "Dubbify",
    tagline: "Real-time AI 911 emergency translation",
    category: "Award Winners",
    event: "Hack Canada 2026",
    date: "Mar 2026",
    award: "Best Project Built with ElevenLabs",
    role: "Full Stack Lead",
    teamSize: 3,
    description:
      "An automated real-time 911 emergency translation platform built to remove language barriers during life-safety calls. Callers speak their language; dispatchers hear English — and back again.",
    highlights: [
      "Full-duplex pipeline over WebSockets, FastAPI and Twilio that streams, translates and synthesizes speech in under 500ms",
      "ElevenLabs voice synthesis with Supabase session state for concurrent, fault-tolerant calls",
      "Won Best Project Built with ElevenLabs out of 50+ competing teams",
    ],
    techStack: ["Python", "FastAPI", "Next.js", "TypeScript", "ElevenLabs", "Twilio", "Supabase", "WebSockets"],
    github: "https://github.com/malihashar/Dubbify",
    githubStats: { stars: 2, forks: 0 },
    live: "https://github.com/malihashar/Dubbify",
    modelType: "nodes",
    featured: true,
  },
  {
    id: "Autonomy",
    name: "Autonomy",
    tagline: "See and edit your LLM context window live",
    category: "Hackathons",
    event: "BearHacks 2026",
    date: "Apr 2026",
    role: "Backend & Extension Lead",
    teamSize: 4,
    description:
      "A VS Code extension that intercepts Claude Code API calls in real time and visualizes the active LLM context window, so developers can inspect, edit or gate prompts before they're sent.",
    highlights: [
      "React dashboard paired with a local FastAPI WebSocket proxy",
      "Local Gemma model via Ollama flags redundant context tokens",
      "Cuts total API prompt token usage by up to 30%",
    ],
    techStack: ["TypeScript", "React", "Python", "FastAPI", "WebSockets", "Ollama", "VS Code API"],
    github: "https://github.com/AP3008/Autonomy",
    githubStats: { stars: 3, forks: 0 },
    live: "https://github.com/AP3008/Autonomy",
    modelType: "core",
    featured: true,
  },
  {
    id: "SENIC",
    name: "SENIC",
    tagline: "Fast, component-driven React web app",
    category: "Hackathons",
    event: "CASE HACKS 2026",
    date: "Apr 2026",
    role: "Frontend Developer",
    teamSize: 3,
    description:
      "A responsive, component-driven frontend built with modular React patterns and centralized state management, tuned for speed from the first paint.",
    highlights: [
      "Modular React architecture with centralized state",
      "Optimized Vite build pipeline and modern CSS tooling",
      "Top Lighthouse performance and sub-second first render",
    ],
    techStack: ["JavaScript", "React", "Vite", "HTML5/CSS3"],
    github: "https://github.com/krazi-codes/SENIC",
    githubStats: { stars: 0, forks: 0 },
    live: "https://github.com/krazi-codes/SENIC",
    modelType: "globe",
    featured: true,
  },
  {
    id: "911-bot",
    name: "911 Bot",
    tagline: "Emergency routing & community coordination",
    category: "Systems",
    event: "ConHacks 2026",
    role: "Lead Developer",
    teamSize: 4,
    description:
      "A TypeScript bot for emergency response routing and real-time community coordination, with automatic dispatch alert webhooks and geocoding.",
    highlights: ["Dispatch alert webhooks", "Geocoded incident routing"],
    techStack: ["TypeScript", "Node.js", "Webhooks", "REST API"],
    github: "https://github.com/krazi-codes/911-bot",
    live: "https://github.com/krazi-codes/911-bot",
    modelType: "nodes",
  },
  {
    id: "inventory-system",
    name: "Inventory System",
    tagline: "Fast stock tracking with alerts",
    category: "Web Apps",
    event: "Crania Unhackathon",
    role: "Full Stack Engineer",
    teamSize: 2,
    description:
      "A responsive database interface for fast tracking, counting and categorizing supply levels, with CSV reports and low-stock alerts.",
    highlights: ["CSV report generation", "Stock-level alerts"],
    techStack: ["Python", "SQLite", "HTML/CSS"],
    github: "https://github.com/krazi-codes/inventory-system",
    live: "https://github.com/krazi-codes/inventory-system",
    modelType: "core",
  },
  {
    id: "email-bot",
    name: "Email Bot",
    tagline: "Automatic inbox triage",
    category: "Web Apps",
    role: "Backend Architect",
    teamSize: 1,
    description:
      "An automated email bot that sorts newsletters and notifications and surfaces high-priority mail using user-configured semantic patterns.",
    highlights: ["IMAP/SMTP automation", "Pattern-based priority filters"],
    techStack: ["Python", "IMAP/SMTP", "Automation"],
    github: "https://github.com/krazi-codes/email-bot",
    live: "https://github.com/krazi-codes/email-bot",
    modelType: "nodes",
  },
  {
    id: "space-debries-app",
    name: "Space Debris App",
    tagline: "Orbital debris tracker in WebGL",
    category: "Game Dev",
    role: "Simulation Developer",
    teamSize: 3,
    description:
      "An interactive tracker mapping orbital space debris in low Earth orbit, using WebGL coordinate plotting and orbital physics to estimate collision courses.",
    highlights: ["WebGL orbit plotting", "Collision-course physics"],
    techStack: ["JavaScript", "WebGL", "Three.js"],
    github: "https://github.com/krazi-codes/space-debries-app",
    live: "https://github.com/krazi-codes/space-debries-app",
    modelType: "globe",
  },
];

export const experience = [
  {
    role: "Vice President of Community",
    org: "AWS Student Builders Group (WLU)",
    location: "Waterloo, ON",
    points: [
      "Grew active developer membership by over 150% across digital platforms",
      "Ran hands-on cloud workshops (incl. Kiro AWS Workshop at Spur Innovation Centre) training 100+ students",
      "Boosted workshop attendance 40% term-over-term with the Corporate and Events teams",
      "Built outreach with AWS experts and campus incubators for career and sponsorship pathways",
    ],
  },
  {
    role: "Radio Host, Producer & Audio Operations Lead",
    org: "Radio Laurier",
    location: "Waterloo, ON",
    period: "Sep 2026 – Present",
    points: [
      "Engineer live broadcasts on studio mixing consoles with real-time multi-channel audio",
      "Produce weekly shows with show clocks and rundowns that meet CRTC compliance",
      "Edit multi-track recordings into polished podcast episodes for syndication",
      "Lead the “Campus Connections” segment, booking and interviewing campus leaders",
    ],
  },
];

export const events: {
  title: string;
  role: string;
  url: string;
  upcoming?: { date: string; cta: string };
  stats?: { value: string; label: string }[];
  points: string[];
}[] = [
  {
    title: "Kdub Hacks",
    role: "Host",
    url: "https://luma.com/z74d7lgs",
    points: ["Hosted Kdub Hacks, a hackathon for student builders"],
  },
  {
    title: "Roadstar Hackathon",
    role: "Host · AWS Student Builders Group (WLU)",
    url: "https://www.roadstarhackathon.com/",
    stats: [
      { value: "$3K", label: "in prizes" },
      { value: "7", label: "countries" },
      { value: "50+", label: "registrations" },
    ],
    points: [
      "Hosted Roadstar Hackathon on behalf of the AWS Student Builders Group at Wilfrid Laurier University",
      "Brought together builders from 7 countries competing for $3K in prizes",
    ],
  },
];

export const skillGroups = [
  { title: "Languages", items: ["Python", "Java", "C++", "TypeScript", "JavaScript", "SQL", "HTML5/CSS3", "Bash"] },
  { title: "Frameworks & AI", items: ["FastAPI", "Next.js", "React", "Node.js", "ElevenLabs", "Twilio", "Ollama", "LLM Fine-Tuning", "Prompt Engineering"] },
  { title: "Cloud & Infra", items: ["AWS EC2", "S3", "Lambda", "CloudWatch", "Supabase", "WebSockets", "REST APIs", "Microservices"] },
  { title: "Tools & DevOps", items: ["Git/GitHub", "Docker", "CI/CD", "Vite", "VS Code", "Jupyter", "Claude Code"] },
];

export const stats = [
  { value: "1st", label: "Best Project w/ ElevenLabs — Hack Canada 2026" },
  { value: "<500ms", label: "Speech-to-speech translation latency" },
  { value: "150%", label: "AWS student community growth" },
  { value: "100+", label: "Students trained in cloud workshops" },
];

export const beyondCode = [
  { title: "Community Lead", text: "Server admin for an online tech community — automated moderation bots, 99.9% uptime." },
  { title: "Study Group Mentor", text: "Leads cohorts of 15+ CS students through algorithms and programming concepts." },
  { title: "Chess", text: "Competitive and casual — opening variations, positional endgames." },
  { title: "Football", text: "European football fan and Saturday-league regular." },
];
