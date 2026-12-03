export interface ProgrammeWeekData {
  weekNumber: number
  theme: string
  title: string
  description: string
  speakerProfile: string
  learningObjectives: string[]
  topics: string[]
  practicalActivity: string
  status: "upcoming" | "available" | "in_progress" | "completed" | "locked"
  durationMinutes: number
}

export interface SessionBreakdownSegment {
  segment: string
  duration: string
  description: string
}

export interface FaqItem {
  question: string
  answer: string
}

export const OFFICIAL_PROGRAMME_INFO = {
  title: "Boot2Root: Four-Week Hands-On Cybersecurity Programme",
  shortTitle: "Boot2Root",
  organiser: "Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College (NSEC)",
  shortOrganiser: "GDGoC NSEC",
  eligibility: "Open to undergraduate students from all colleges and disciplines",
  format: "Online interactive sessions with guided hands-on sandbox labs",
  duration: "4 weeks, one session per week (approximately 2 to 2.5 hours per session)",
  registrationFee: "Free of cost",
  prerequisites: "Basic computer literacy. No prior cybersecurity experience is required.",
  timezone: "Asia/Kolkata",
  miniCtfDurationHours: 24,
} as const

export const OFFICIAL_WEEKS: ProgrammeWeekData[] = [
  {
    weekNumber: 1,
    theme: "Understand",
    title: "Introduction to Cybersecurity",
    description:
      "Understanding the cybersecurity landscape, security domains, threat vectors, and ethical research foundations.",
    speakerProfile: "Security Consultant, Security Engineer, or SOC Analyst",
    learningObjectives: [
      "Explain what cybersecurity is and why it matters in modern computing.",
      "Identify key domains: Application, Network, Endpoint, and Cloud Security.",
      "Distinguish between Red Team, Blue Team, and Purple Team functions.",
      "Recognise common threat vectors: phishing, credential compromise, and malware.",
    ],
    topics: [
      "Core principles: Confidentiality, Integrity, and Availability (CIA Triad).",
      "Cybersecurity career paths and professional certifications overview.",
      "Introduction to the Linux command line and security utilities.",
      "Ethics, responsible testing, and legal considerations in security research.",
    ],
    practicalActivity:
      "Scoped target reconnaissance against a pre-staged sandbox environment. Participants review public-facing details, verify service availability, and complete a knowledge-check quiz with sample artifact analysis.",
    status: "upcoming",
    durationMinutes: 120,
  },
  {
    weekNumber: 2,
    theme: "Investigate",
    title: "Information Gathering and OSINT",
    description:
      "Attack surface reconnaissance: passive intelligence gathering, OSINT frameworks, and active enumeration.",
    speakerProfile: "OSINT Researcher, Penetration Tester, or Red Team Engineer",
    learningObjectives: [
      "Position Information Gathering in penetration testing methodologies and the Cyber Kill Chain.",
      "Distinguish between passive reconnaissance (non-intrusive / OSINT) and active reconnaissance.",
      "Use search operators (Google Dorking) and code searches (GitHub) to find exposed assets.",
      "Extract and inspect document metadata using utilities such as ExifTool.",
      "Map domain infrastructure using DNS records, WHOIS, and Certificate Transparency logs.",
      "Understand active enumeration principles (host discovery, port scanning, and service versioning).",
    ],
    topics: [
      "Passive reconnaissance and OSINT: search syntax, public code auditing, historical archives, and digital footprints.",
      "Infrastructure intelligence: WHOIS lookups, DNS record analysis, and Certificate Transparency logs via crt.sh.",
      "Metadata investigation: extracting document author information and software versions.",
      "Active reconnaissance: TCP/UDP port states, Nmap scan types, service banner grabbing, and web technology profiling.",
      "Operational security: legal boundaries, rules of engagement, and ethical constraints.",
    ],
    practicalActivity:
      'Guided attack surface mapping on a fictional organization ("Nexus Global Tech"). Participants locate flags in DNS TXT records, analyse document metadata, perform a scoped scan against a sandbox host, and submit a one-page intelligence summary.',
    status: "upcoming",
    durationMinutes: 120,
  },
  {
    weekNumber: 3,
    theme: "Test",
    title: "Web Hacking and Application Security",
    description:
      "Understanding and testing web application security through HTTP mechanics, OWASP Top 10, and guided exploit labs.",
    speakerProfile: "Application Security Engineer or VAPT Specialist",
    learningObjectives: [
      "Explain the basic request-response architecture of web applications.",
      "Understand common vulnerabilities through the OWASP Top 10 framework.",
      "Recognise input validation flaws: SQL Injection (SQLi) and Cross-Site Scripting (XSS).",
      "Intercept and inspect HTTP traffic using tools such as Burp Suite.",
    ],
    topics: [
      "HTTP methods, request and response headers, cookies, and sessions.",
      "SQL Injection mechanics: authentication bypass and parameterized defenses.",
      "Cross-Site Scripting (XSS): reflected, stored, and contextual output encoding.",
      "Broken access control and Insecure Direct Object References (IDOR).",
    ],
    practicalActivity:
      "Hands-on walkthrough in a containerized vulnerable application. Participants intercept HTTP requests, identify validation flaws, and complete three targeted challenge tasks.",
    status: "upcoming",
    durationMinutes: 120,
  },
  {
    weekNumber: 4,
    theme: "Compete",
    title: "Bug Bounty Fundamentals and Mini CTF",
    description:
      "From security learning to practical problem-solving: bug bounty workflows, responsible disclosure, and the individual Mini CTF.",
    speakerProfile: "Bug Bounty Hunter or CTF Player",
    learningObjectives: [
      "Understand how bug bounty platforms operate and review program policies.",
      "Differentiate between in-scope and out-of-scope assets and respect safe harbor rules.",
      "Write clear, reproducible vulnerability reports with steps to reproduce and impact analysis.",
      "Apply problem-solving strategies in a competitive Capture The Flag environment.",
    ],
    topics: [
      "Introduction to bug bounty ecosystems and researcher workflows.",
      "Responsible disclosure etiquette and communication with security teams.",
      "Jeopardy-style CTF formats, scoring systems, and common challenge categories.",
      "Recommended resources and roadmaps for continuing self-study.",
    ],
    practicalActivity:
      "Capstone Mini CTF (24 Hours, Online): Individual Jeopardy-style CTF hosted on a dedicated CTFd platform across reconnaissance, web security, and digital forensics with a live scoreboard and winner recognition.",
    status: "upcoming",
    durationMinutes: 150,
  },
]

export const SESSION_BREAKDOWN: SessionBreakdownSegment[] = [
  {
    segment: "Welcome and introduction",
    duration: "10 minutes",
    description: "Speaker background, session goals, and prerequisite checks.",
  },
  {
    segment: "Core presentation, part 1",
    duration: "25 minutes",
    description: "Core concepts, theoretical models, and technical foundations.",
  },
  {
    segment: "Core presentation, part 2",
    duration: "20 minutes",
    description: "Methodologies, case studies, and practical workflows.",
  },
  {
    segment: "Break and participant questions",
    duration: "10 minutes",
    description: "Interactive questions, discussion, and concept clarification.",
  },
  {
    segment: "Live practical demonstration",
    duration: "25 minutes",
    description: "Guided tool demonstration by the speaker in a demo environment.",
  },
  {
    segment: "Interactive guided activity",
    duration: "20 minutes",
    description: "Supervised practical exercise for participants.",
  },
  {
    segment: "Weekly challenge and wrap-up",
    duration: "10 minutes",
    description: "Challenge instructions, pre-reading resources, and closing.",
  },
]

export const OFFICIAL_FAQS: FaqItem[] = [
  {
    question: "Who can participate in Boot2Root?",
    answer:
      "Boot2Root is open to undergraduate students from all colleges and academic disciplines. You do not need to be a computer science student or from NSEC to join.",
  },
  {
    question: "Do I need any previous cybersecurity experience?",
    answer:
      "No prior cybersecurity experience is required. Basic computer literacy is enough. Every week starts from the fundamentals and guides you step by step.",
  },
  {
    question: "Is there any registration fee?",
    answer:
      "No. Registration and participation in all four weeks of Boot2Root, including the guided labs and the final Mini CTF, are completely free of cost.",
  },
  {
    question: "How are the sessions conducted?",
    answer:
      "Sessions are held online once a week for four weeks. Regular sessions run for approximately 2 hours, and the final Week 4 session runs for approximately 2.5 hours.",
  },
  {
    question: "What is a Mini CTF and how does it work?",
    answer:
      "CTF stands for Capture The Flag. In a Jeopardy-style Mini CTF, you solve practical puzzles across categories like reconnaissance, web security, and digital forensics to find hidden text strings called flags. Boot2Root hosts its individual Mini CTF on a dedicated CTFd platform.",
  },
  {
    question: "How do I join a live session or access learning materials?",
    answer:
      "Register with your Google account and complete your participant profile. Once signed in, your participant dashboard gives you access to weekly modules, learning resources, challenge submissions, and authorized webinar links.",
  },
]
