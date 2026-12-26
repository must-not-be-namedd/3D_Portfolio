export type StationSlug =
  | 'home'
  | 'about'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'gallery'
  | 'contact';

export interface StationStop {
  index: number;
  slug: StationSlug;
  platformLabel: string;
  name: string;
  boardName: string; // Uppercase <= 14 chars for split-flap departure board
  angleDeg: number; // Position along the 360° planetary railway track
  subLabels?: { text: string; offsetAngleDeg: number; heightOffset: number }[];
  cabHighlights: {
    tagline: string;
    points: string[];
  };
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  period: string;
  badge: string;
  summary: string;
  caseStudy: string[];
  stack: string[];
  relatedProjectId?: string;
  relatedProjectLabel?: string;
}

export interface ProjectEntry {
  id: string;
  title: string;
  period: string;
  metricBadge: string;
  summary: string;
  caseStudy: string[];
  stack: string[];
  liveUrl?: string;
  liveLabel?: string;
  repoUrl: string;
  imageUrl?: string;
  relatedExpLabel?: string;
}

export interface SkillCrystalGroup {
  id: string;
  clusterIndex: number;
  category: string;
  crystalColorHex: string;
  skills: {
    name: string;
    usedIn: string;
  }[];
}

export interface AchievementGroup {
  id: string;
  category: string;
  highlight: string;
  items: string[];
}

export interface GalleryFrame {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  imageUrl?: string;
  accentHex: string;
  linkUrl?: string;
}

export interface SkyLanternNote {
  id: string;
  author: string;
  message: string;
  tag: string;
}

export const WORLD_IDENTITY = {
  name: 'Khushi Nataraj',
  shortBio:
    "CS engineer who's built across cloud & DevOps, global Top-4 AI research, and low-latency full-stack systems.",
  extendedBio: [
    'I am a Computer Science and Engineering undergraduate at B.M.S. College of Engineering, Bengaluru (CGPA 9.65/10, graduating August 2027), passionate about turning complex distributed systems and deep-learning pipelines into resilient, joyful software.',
    'From engineering enterprise Angular & cloud CI/CD workflows at Fidelity Investments (selected from 1,200+ applicants) and co-building the six-stage LADDER speaker diarization pipeline at Samsung R&D Institute India (ranked 4th globally in the DISPLACE Challenge 2026) to shipping open-source code for Meshery & AOSSIE (PictoPy), I love building where rigor meets craft.',
    'On campus, I led technical planning across 117 events as Technical Head of Protocol Club BMSCE (supporting 500+ student users and 375 mentees) and cut real-time competition API latency from 800 ms to 100 ms (-87.5%) under 500 concurrent WebSocket users — coding digital magic, one quirky line at a time.',
  ],
  location: 'Bengaluru, India',
  coordinates: '12.9716° N, 77.5946° E',
  primaryEmail: 'khushinataraj@gmail.com',
  academicEmail: 'khushinataraj.cs23@bmsce.ac.in',
  phone: '+91-6363492192',
  linkedinUrl: 'https://www.linkedin.com/in/khushi-nataraj-28npk12',
  linkedinHandle: '/in/khushi-nataraj-28npk12',
  githubUrl: 'https://github.com/must-not-be-namedd/Khushi-Nataraj',
  githubHandle: '/must-not-be-namedd/Khushi-Nataraj',
  leetcodeLabel: 'LeetCode (DSA & Contest Time-Trials)',
  legacyPortfolioUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/',
  interests: [
    { name: 'LeetCode', note: 'Never-ending quest to master DSA & algorithmic recurrences' },
    { name: 'Cycling & hiking', note: 'Sunrise ridge climbs & outdoor endurance trails' },
    { name: 'Running marathons', note: 'Long-distance pacing, negative splits & grit' },
    { name: 'Cafe Hopping', note: 'Scouting specialty pour-overs & cozy indie cafes in Bengaluru' },
    { name: 'Photography & Meme-snapping', note: 'CODEIO visual storytelling & candid campus humor' },
    { name: 'Pinterest', note: 'Curating moodboards, architecture & UI aesthetics' },
  ],
};

export const STATION_STOPS: StationStop[] = [
  {
    index: 0,
    slug: 'home',
    platformLabel: 'PLATFORM 0',
    name: 'Home Station',
    boardName: 'HOME STATION',
    angleDeg: 0,
    cabHighlights: {
      tagline: ' Central Grand Departure Terminal — Bengaluru',
      points: [
        'Quick snapshot: 4th Global DISPLACE 2026, 800→100ms latency drop & 9.65 CGPA.',
        'Direct links to Résumé, GitHub, LinkedIn, Email & Express 30-second overview.',
        'Expect next: Personal story & 6 off-track interests at Platform 1 (About me).',
      ],
    },
  },
  {
    index: 1,
    slug: 'about',
    platformLabel: 'PLATFORM 1',
    name: 'About me',
    boardName: 'ABOUT ME',
    angleDeg: 40,
    cabHighlights: {
      tagline: 'Half-Timbered Hillside Cottage — Story & Off-Duty',
      points: [
        'Engineering philosophy across Cloud/DevOps, Agentic AI & Full-Stack systems.',
        '6 off-track passions: LeetCode, Cycling & hiking, Marathons, Cafes, Photography & Pinterest.',
        'Expect next: B.M.S. College of Engineering academic record at Platform 2.',
      ],
    },
  },
  {
    index: 2,
    slug: 'education',
    platformLabel: 'PLATFORM 2',
    name: 'Education',
    boardName: 'EDUCATION',
    angleDeg: 80,
    cabHighlights: {
      tagline: 'Classical Clock-Tower University Hall — B.M.S.C.E.',
      points: [
        'B.E. in Computer Science & Engineering (2023 – Aug 2027) · CGPA 9.65 / 10.',
        'Deep foundations in DSA, OOP, DBMS, OS, Computer Networks & Architecture.',
        'Expect next: Enterprise & AI R&D internships ahead at Platform 3 (Experience).',
      ],
    },
  },
  {
    index: 3,
    slug: 'experience',
    platformLabel: 'PLATFORM 3',
    name: 'Experience',
    boardName: 'EXPERIENCE',
    angleDeg: 120,
    subLabels: [
      { text: 'Fidelity', offsetAngleDeg: -6, heightOffset: 1.55 },
      { text: 'Samsung R&D', offsetAngleDeg: 0, heightOffset: 1.35 },
      { text: 'Meshery · AOSSIE', offsetAngleDeg: 6, heightOffset: 1.2 },
    ],
    cabHighlights: {
      tagline: 'Enterprise Tower, AI Dome & Cloud Pylon District',
      points: [
        'Fidelity Investments SWE Intern (Angular, TS, Jenkins, Docker, K8s, AWS — top 1,200+ pool).',
        'Samsung R&D India AI/ML Intern — Co-built LADDER (4th Globally, DISPLACE 2026).',
        'Open Source at Meshery & AOSSIE (PictoPy) + Protocol Club Technical Head (117 events).',
      ],
    },
  },
  {
    index: 4,
    slug: 'projects',
    platformLabel: 'PLATFORM 4',
    name: 'Projects',
    boardName: 'PROJECTS',
    angleDeg: 160,
    subLabels: [
      { text: 'Daily Challenge', offsetAngleDeg: -5, heightOffset: 1.5 },
      { text: 'GRID 7.0 AI', offsetAngleDeg: 4, heightOffset: 1.3 },
    ],
    cabHighlights: {
      tagline: 'Systems Foundry & Telemetry Silo — All 8 Builds',
      points: [
        'Protocol Daily Challenge (500 concurrent WebSocket users, 800ms → 100ms API).',
        'Flipkart GRID 7.0 Transformer Forecasting (93.8% R², Rank 98/1,000) & Cloud AQI (Docker/EC2).',
        'Plus CampusPlacify, Schrödinger’s Chat, PayScale AI, Protocol Web & Electronics System.',
      ],
    },
  },
  {
    index: 5,
    slug: 'skills',
    platformLabel: 'PLATFORM 5',
    name: 'Skills',
    boardName: 'SKILLS',
    angleDeg: 200,
    cabHighlights: {
      tagline: 'Geodesic Observatory & Interactive 3D Crystal Garden',
      points: [
        '7 crystal clusters spanning Cloud/DevOps, System Design, Agentic AI/ML & Full-Stack.',
        'Interactive in Side View: tap any 3D crystal spire in the garden to illuminate it!',
        'Covers Linux, K8s, AWS, LLMs/RAG, Transformers, Angular, React, FastAPI, Postgres & Redis.',
      ],
    },
  },
  {
    index: 6,
    slug: 'achievements',
    platformLabel: 'PLATFORM 6',
    name: 'Achievements and Leadership',
    boardName: 'ACHIEVEMENTS',
    angleDeg: 240,
    cabHighlights: {
      tagline: 'Coastal Classical Pavilion & Rotating Golden Trophy',
      points: [
        '4th Place Globally — DISPLACE Challenge 2026 & Rank 98/1,000 — Flipkart GRID 7.0.',
        'National Semi-Finalist SIH 2024 + Semi-Finalist at Visa AI & TechXcelerate BITS Pilani.',
        'Led 117 Protocol Club events (500+ users, 375 mentees) + CODEIO & NSS/Rotaract.',
      ],
    },
  },
  {
    index: 7,
    slug: 'gallery',
    platformLabel: 'PLATFORM 7',
    name: 'Gallery',
    boardName: 'GALLERY',
    angleDeg: 280,
    cabHighlights: {
      tagline: 'Sawtooth-Skylight Exhibition Museum',
      points: [
        'Exterior museum walls showcase framed visual plates from deployed systems.',
        'Interactive visual grid + full-screen lightbox of live UIs and ML architectures.',
        'Expect next: Post Office, soaring Mail Biplane & Lantern Hill at Platform 8.',
      ],
    },
  },
  {
    index: 8,
    slug: 'contact',
    platformLabel: 'PLATFORM 8',
    name: 'Contact',
    boardName: 'CONTACT',
    angleDeg: 320,
    cabHighlights: {
      tagline: 'Post Office, Mail Biplane Runway & Lantern Hill',
      points: [
        'Send a mail in Side View to watch the 3D vintage Mail Biplane soar across the sky!',
        'Release a custom glowing sky-lantern that rises live over Lantern Hill.',
        'Direct one-click copy for primary & BMSCE emails, phone, LinkedIn & GitHub.',
      ],
    },
  },
];

export const EDUCATION_RECORDS = [
  {
    id: 'bmsce',
    institution: 'B.M.S. College of Engineering',
    location: 'Bengaluru, India',
    degree: 'B.E. in Computer Science & Engineering',
    period: '2023 – August 2027 (Expected)',
    metrics: [
      { label: 'CGPA', value: '9.65 / 10' },
      { label: 'BATCH', value: 'AUG 2027' },
    ],
    highlights: [
      'Core CS Rigor: Data Structures & Algorithms (DSA), Object-Oriented Programming (OOP), Database Management Systems (DBMS), Operating Systems, Computer Networks, Network Programming, and Computer Architecture.',
      'Campus Leadership: Technical Head of Protocol Club BMSCE (2024–2026), CODEIO Content & Photography Team (2024), and NSS & Rotaract Club Student Volunteer (2023).',
    ],
  },
];

export const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    id: 'fidelity',
    company: 'Fidelity Investments',
    role: 'Software Engineering Intern – Full Stack (Angular, TypeScript)',
    period: 'May 2026 – Jul 2026',
    badge: 'TOP SELECTION / 1,200+ APPLICANTS',
    summary:
      'Enterprise full-stack engineering across Angular frontend workflows, REST API integrations, and cloud-native Jenkins/Docker/Kubernetes/AWS build-and-deploy pipelines.',
    caseStudy: [
      'Contributed to an enterprise full-stack application, building modular Angular and TypeScript frontend components and core user workflows.',
      'Supported frontend-to-backend integration via REST API workflows in an enterprise engineering environment; selected through competitive on-campus hiring from 1,200+ applicants.',
      'Operated across Linux, shell scripting, Git/GitHub, Jenkins end-to-end CI/CD pipelines, Docker, Kubernetes, and AWS (EC2, S3) supporting end-to-end deployment.',
    ],
    stack: ['Angular', 'TypeScript', 'REST APIs', 'Linux', 'Bash', 'Jenkins CI/CD', 'Docker', 'Kubernetes', 'AWS (EC2, S3)'],
    relatedProjectId: 'cloud-air-quality',
    relatedProjectLabel: 'Cloud Air Quality Intelligence (Docker + AWS EC2)',
  },
  {
    id: 'samsung-rnd',
    company: 'Samsung R&D Institute India',
    role: 'Research & Development Intern – AI/ML, Speaker Diarization',
    period: '2025',
    badge: 'RANKED 4TH GLOBALLY — DISPLACE 2026',
    summary:
      'Co-built LADDER, a six-stage speaker diarization pipeline for far-field multilingual healthcare audio (4th Globally in DISPLACE Challenge 2026 Track 1), alongside LLM, RAG, and Agentic AI research.',
    caseStudy: [
      'Co-built LADDER, a six-stage speaker diarization system for far-field Hindi, Kannada, and Hindi–English healthcare recordings (DISPLACE Challenge 2026, Track 1); the team ranked 4th globally.',
      'Benchmarked deep-learning diarization architectures and speaker-overlap conditions against the DiariZen baseline (DER 10.54%), building end-to-end Python audio preprocessing pipelines for systematic experimentation.',
      'Worked hands-on with LLMs, Retrieval-Augmented Generation (RAG), agentic AI, AI automation, and vector search concepts inside the AI/ML programme.',
    ],
    stack: ['Python', 'Deep Learning', 'Speaker Diarization (LADDER)', 'DiariZen (DER 10.54%)', 'LLMs', 'RAG', 'Agentic AI', 'Vector Search'],
    relatedProjectId: 'flipkart-grid',
    relatedProjectLabel: 'Flipkart GRID 7.0 Transformer Forecasting',
  },
  {
    id: 'opensource',
    company: 'Meshery & AOSSIE',
    role: 'Open Source Contributor',
    period: '2025 – Present',
    badge: 'CLOUD-NATIVE & AI/ML (PICTOPY)',
    summary:
      'Contributing to global open-source cloud-native tooling at Meshery and AI/ML intelligent media workflows at AOSSIE (PictoPy).',
    caseStudy: [
      'Collaborating with distributed open-source maintainers at Meshery across modern web architecture and cloud-native developer tooling.',
      'Contributing full-stack and AI/ML enhancements to AOSSIE projects including PictoPy via modular pull requests and issue resolution.',
    ],
    stack: ['Meshery', 'AOSSIE', 'PictoPy', 'Open Source', 'React / TypeScript', 'Python', 'AI/ML'],
    relatedProjectId: 'campusplacify',
    relatedProjectLabel: 'CampusPlacify Full-Stack Platform',
  },
  {
    id: 'protocol-club',
    company: 'Protocol Club, B.M.S. College of Engineering',
    role: 'Technical Head (2024–2026) & Junior Core Tech Team (2024)',
    period: '2024 – 2026',
    badge: '117 EVENTS · 500+ USERS · 375 MENTEES',
    summary:
      'Directed technical strategy across 117 club events and platforms serving 500+ students while mentoring 375 mentees in full-stack development, DSA, and competitive programming.',
    caseStudy: [
      'Led technical planning and platform execution across 117 club events and student software platforms used actively by 500+ students.',
      'Mentored 375 mentees in full-stack web engineering, Data Structures & Algorithms, and competitive programming through technical discussions and peer guidance.',
      'As Junior Core (2024), hosted flagship technical events during PHASESHIFT 2024 and gamified interactive competitions during UTSAV 2025.',
    ],
    stack: ['Technical Leadership', 'Mentorship (375 Mentees)', 'DSA & CP', 'PHASESHIFT 2024', 'UTSAV 2025'],
    relatedProjectId: 'protocol-daily-challenge',
    relatedProjectLabel: 'Protocol Daily Challenge (500 Concurrent Users)',
  },
];

export const PROJECT_ENTRIES: ProjectEntry[] = [
  {
    id: 'protocol-daily-challenge',
    title: 'Protocol Daily Challenge – Real-Time Quiz & Leaderboard',
    period: '2025',
    metricBadge: '800ms → 100ms (-87.5%) · 500 CONCURRENT USERS',
    summary:
      'Full-stack real-time quiz platform supporting 500 concurrent users across 35 competitions, with WebSockets streaming instant leaderboard updates and atomic MongoDB transactions.',
    caseStudy: [
      'Architected bidirectional WebSocket channels paired with Node.js/Express REST workflows to serve 500 simultaneous competitors across 35 live competitions.',
      'Optimised MongoDB compound indexes and query pipelines, slashing peak API response latency from 800 ms down to 100 ms (87.5% reduction).',
      'Enforced atomic database transactions so concurrent score updates remain strictly consistent under burst load.',
    ],
    stack: ['Node.js', 'Express.js', 'React', 'MongoDB', 'WebSockets', 'REST APIs', 'Query Optimisation'],
    repoUrl: 'https://github.com/must-not-be-namedd/Khushi-Nataraj',
    relatedExpLabel: 'Protocol Club BMSCE (Technical Head)',
  },
  {
    id: 'flipkart-grid',
    title: 'Flipkart GRID 7.0 – Traffic Demand Forecasting',
    period: '2025',
    metricBadge: '93.8% R² · 90.70 SCORE · RANK 98 / 1,000',
    summary:
      'Hybrid Transformer + CatBoost + XGBoost spatio-temporal, weather, and demand forecasting system validated with zero data leakage — ranked 98 of 1,000 teams nationwide.',
    caseStudy: [
      'Combined Transformer temporal attention layers with CatBoost and XGBoost gradient-boosted ensembles over engineered spatio-temporal, meteorological, and demand lag features.',
      'Applied strict leakage-free temporal validation in Python & TensorFlow, achieving 93.8% R² and a 90.70 official leaderboard score (Rank 98 out of 1,000 teams).',
    ],
    stack: ['Python', 'TensorFlow', 'Transformers', 'CatBoost', 'XGBoost', 'Feature Engineering'],
    repoUrl: 'https://github.com/must-not-be-namedd/Khushi-Nataraj',
    relatedExpLabel: 'Samsung R&D India (AI/ML Research)',
  },
  {
    id: 'cloud-air-quality',
    title: 'Cloud-Based Air Quality Intelligence Dashboard',
    period: '2025',
    metricBadge: 'DOCKER + AWS EC2 · MULTI-CITY AQI',
    summary:
      'Environmental intelligence dashboard for pollutant-trend monitoring and multi-city comparison, containerized with Docker and deployed on AWS EC2.',
    caseStudy: [
      'Built interactive multi-city pollutant analytics in Python & Streamlit backed by MongoDB time-series storage.',
      'Containerized the entire application runtime with Docker and deployed live cloud instances on AWS EC2.',
    ],
    stack: ['Python', 'Streamlit', 'MongoDB', 'Docker', 'AWS EC2'],
    repoUrl: 'https://github.com/must-not-be-namedd/Khushi-Nataraj',
    relatedExpLabel: 'Fidelity Investments (Cloud & DevOps)',
  },
  {
    id: 'campusplacify',
    title: 'CampusPlacify – Placement Analytics Platform',
    period: '2025',
    metricBadge: 'REACT + NODE + POSTGRESQL',
    summary:
      'Full-stack campus placement tracking and student analytics system separating responsive React views, Express REST business logic, and a PostgreSQL relational layer.',
    caseStudy: [
      'Designed a clean three-tier architecture organizing institutional placement records, recruiter visit statistics, and real-time student placement insights.',
      'Separates Vite/React analytical dashboards from Node.js/Express REST controllers and normalized PostgreSQL schemas.',
    ],
    stack: ['React', 'Vite', 'Node.js', 'Express.js', 'PostgreSQL', 'REST APIs'],
    liveUrl: 'https://must-not-be-namedd.github.io/MyBMSPlacementTracker/',
    liveLabel: 'Live Demo',
    repoUrl: 'https://github.com/must-not-be-namedd/MyBMSPlacementTracker',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753691853482.png',
  },
  {
    id: 'schrodingers-chat',
    title: "Schrödinger's Chat",
    period: '2025',
    metricBadge: 'NEXT.JS + WEBSOCKETS + 8 AI MODULES',
    summary:
      'Quantum-enhanced real-time messaging platform featuring Time-Travel Search, AI Image Generator, Smart Translator, Quantum Mode, Anti-Ghost Mode, OptiMeet Scheduler, AI Assistant, and Media Manager.',
    caseStudy: [
      'Engineered real-time WebSocket chat pipelines with Next.js/React views and MongoDB persistence.',
      'Integrated 8 inventive intelligent communication modules including Time-Travel Search, Smart Translator, OptiMeet Scheduler, and built-in AI Assistant.',
    ],
    stack: ['React', 'Next.js', 'Node.js', 'WebSockets', 'MongoDB', 'AI Integration'],
    liveUrl: 'https://schrodingerschat.netlify.app/',
    liveLabel: 'Live App',
    repoUrl: 'https://github.com/must-not-be-namedd/message-mingle-magic',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753629419605.png',
  },
  {
    id: 'payscale-ai',
    title: 'PayScale AI',
    period: '2025',
    metricBadge: 'TENSORFLOW · PREDICTIVE ML',
    summary:
      'AI-powered compensation prediction engine using TensorFlow and Python to analyze experience, technical skills, location, and market trends.',
    caseStudy: [
      'Trained TensorFlow neural regression models over multi-factor experience, skill-matrix, and geographic compensation signals.',
      'Delivered interactive scenario exploration via Python & Streamlit.',
    ],
    stack: ['Python', 'TensorFlow', 'Machine Learning', 'Streamlit', 'Predictive Analytics'],
    liveUrl:
      'https://www.linkedin.com/posts/khushi-nataraj-28npk12_streamlit-pythonfordatascience-interactiveapps-activity-7304370947954749440-wyjW?utm_source=share&utm_medium=member_desktop&rcm=ACoAAEarnC8BRSG7CqHFtPGH7Bs59d5AU_lnJ-M',
    liveLabel: 'Demo Post',
    repoUrl: 'https://github.com/must-not-be-namedd/ml_SalaryPrediction',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753629299293.png',
  },
  {
    id: 'protocol-website',
    title: 'Protocol "Unofficial" Website',
    period: '2024',
    metricBadge: 'INTERACTIVE CLUB PORTAL',
    summary:
      'Initial responsive prototype website for Protocol Club BMSCE with sleek modern design and interactive student engagement flows.',
    caseStudy: [
      'Built custom responsive HTML5, CSS3, and interactive JavaScript experiences for BMSCE’s computer science club.',
    ],
    stack: ['HTML5', 'CSS3', 'Interactive JavaScript', 'Responsive Design'],
    liveUrl: 'https://must-not-be-namedd.github.io/proto_website/',
    liveLabel: 'Live Site',
    repoUrl: 'https://github.com/must-not-be-namedd/proto_website',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753691926034.png',
  },
  {
    id: 'portable-electronics',
    title: 'Portable Electronics Management System',
    period: '2024',
    metricBadge: 'SQL + MONGODB INVENTORY',
    summary:
      'Full-stack electronics rental ecosystem with inventory tracking, mobile WiFi hotspot integration, real-time availability checks, and automated booking.',
    caseStudy: [
      'Combined SQL transactional booking tables with MongoDB device catalogs for seamless hardware & WiFi hotspot rentals.',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'SQL Database', 'MongoDB'],
    liveUrl: 'https://must-not-be-namedd.github.io/FULL_STACK/',
    liveLabel: 'Live System',
    repoUrl: 'https://github.com/must-not-be-namedd/FULL_STACK',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753629510941.png',
  },
];

export const SKILL_CRYSTAL_GROUPS: SkillCrystalGroup[] = [
  {
    id: 'cloud-devops',
    clusterIndex: 0,
    category: 'Cloud & DevOps',
    crystalColorHex: '#38e8ff',
    skills: [
      { name: 'Linux & Shell scripting', usedIn: 'Fidelity Investments, Cloud AQI' },
      { name: 'Jenkins (end-to-end CI/CD)', usedIn: 'Fidelity Investments' },
      { name: 'Docker & Kubernetes', usedIn: 'Fidelity Investments, Cloud AQI' },
      { name: 'AWS (EC2, S3) & End-to-End Deployment', usedIn: 'Fidelity Investments, Cloud AQI' },
      { name: 'Git & GitHub Workflows', usedIn: 'Meshery, AOSSIE, All Projects' },
    ],
  },
  {
    id: 'system-design',
    clusterIndex: 1,
    category: 'System Design & Architecture',
    crystalColorHex: '#c084fc',
    skills: [
      { name: 'System Design & Microservices', usedIn: 'Protocol Daily Challenge, CampusPlacify' },
      { name: 'API Architecture & Container Orchestration', usedIn: 'Fidelity Investments' },
      { name: 'Redis Caching & Query Optimisation', usedIn: 'Protocol Daily Challenge (800→100ms)' },
      { name: 'Authentication & App Security Fundamentals', usedIn: 'Enterprise Full-Stack Systems' },
    ],
  },
  {
    id: 'ai-genai',
    clusterIndex: 2,
    category: 'AI, Generative AI & Deep Learning',
    crystalColorHex: '#ffb347',
    skills: [
      { name: 'LLMs, RAG & Agentic AI / Automation', usedIn: 'Samsung R&D India, Visa AI Hackathon' },
      { name: 'Vector Search / Database Concepts', usedIn: 'Samsung R&D AI/ML Programme' },
      { name: 'Speaker Diarization (LADDER / DiariZen)', usedIn: 'Samsung R&D (4th Global DISPLACE 2026)' },
      { name: 'Transformers, TensorFlow & Scikit-learn', usedIn: 'Flipkart GRID 7.0, PayScale AI' },
      { name: 'Time-Series Forecasting, CatBoost & XGBoost', usedIn: 'Flipkart GRID 7.0 (93.8% R²)' },
    ],
  },
  {
    id: 'ai-assisted',
    clusterIndex: 3,
    category: 'AI-Assisted Development',
    crystalColorHex: '#f472b6',
    skills: [
      { name: 'Prompt Engineering', usedIn: 'Agentic Workflows & Rapid Prototyping' },
      { name: 'Codex, Gemini & Antigravity', usedIn: 'Modern AI-Native Engineering Stack' },
    ],
  },
  {
    id: 'fullstack',
    clusterIndex: 4,
    category: 'Full-Stack Development',
    crystalColorHex: '#34d399',
    skills: [
      { name: 'Angular & TypeScript', usedIn: 'Fidelity Investments' },
      { name: 'React.js, Next.js & HTML/CSS', usedIn: 'CampusPlacify, Schrödinger’s Chat, Meshery' },
      { name: 'FastAPI, Node.js & Express.js', usedIn: 'Daily Challenge, CampusPlacify, PictoPy' },
      { name: 'WebSockets & REST APIs', usedIn: '500-User Live Quiz Arena, Schrödinger’s Chat' },
    ],
  },
  {
    id: 'databases',
    clusterIndex: 5,
    category: 'Databases & Data Engineering',
    crystalColorHex: '#fbbf24',
    skills: [
      { name: 'PostgreSQL & MySQL (Schema Design)', usedIn: 'CampusPlacify, Portable Electronics' },
      { name: 'MongoDB & Redis (Atomic Tx & Caching)', usedIn: 'Daily Challenge, Cloud AQI, Chat' },
      { name: 'Pandas, NumPy, Feature Eng & Evaluation', usedIn: 'Flipkart GRID 7.0, Samsung R&D' },
    ],
  },
  {
    id: 'languages-core',
    clusterIndex: 6,
    category: 'Languages & CS Core',
    crystalColorHex: '#60a5fa',
    skills: [
      { name: 'Python, Java & C', usedIn: 'AI Research, DSA, Systems Programming' },
      { name: 'JavaScript, TypeScript, SQL & Bash', usedIn: 'Full-Stack & Cloud Automation' },
      { name: 'DSA, OOP, DBMS, OS, Networks & Arch', usedIn: 'BMSCE CSE (9.65 CGPA) & 375 Mentees' },
    ],
  },
];

export const ACHIEVEMENT_GROUPS: AchievementGroup[] = [
  {
    id: 'displace-global',
    category: 'Global AI Research Podium',
    highlight: '4th Place Globally — DISPLACE Challenge 2026',
    items: [
      'Ranked 4th globally in DISPLACE Challenge 2026 (Track 1) at Samsung R&D Institute India with LADDER, a six-stage speaker diarization system for far-field Hindi, Kannada & Hindi–English healthcare audio.',
      'Benchmarked deep-learning diarization architectures against DiariZen (DER 10.54%).',
    ],
  },
  {
    id: 'protocol-leadership',
    category: 'Campus Technical Leadership',
    highlight: 'Technical Head — Protocol Club BMSCE (2024 – 2026)',
    items: [
      'Led technical planning across 117 club events and platforms serving 500+ students, personally supporting 375 mentees in full-stack development, DSA, and competitive programming.',
      'Hosted flagship technical events during PHASESHIFT 2024 and gamified tech experiences during UTSAV 2025.',
    ],
  },
  {
    id: 'hackathons-grids',
    category: 'National Hackathons & Engineering Grids',
    highlight: 'SIH 2024 · Visa AI · TechXcelerate · Flipkart GRID 7.0',
    items: [
      'Rank 98 of 1,000 teams nationwide in Flipkart GRID 7.0 (93.8% R², 90.70 leaderboard score).',
      'National Semi-Finalist — Smart India Hackathon (SIH) 2024.',
      'Semi-Finalist — Visa AI Hackathon & Semi-Finalist — TechXcelerate (BITS Pilani).',
    ],
  },
  {
    id: 'enterprise-community',
    category: 'Academic, Creative & Community Distinctions',
    highlight: 'CGPA 9.65/10 · Top <1% Fidelity Selection · CODEIO · NSS',
    items: [
      'Maintained 9.65/10 CGPA in B.E. CSE at B.M.S. College of Engineering; selected from 1,200+ applicants for Fidelity Investments SWE Internship.',
      'Open Source Contributor at Meshery & AOSSIE (PictoPy); CODEIO Content & Photography Team (2024); NSS & Rotaract Club Student Volunteer (2023).',
    ],
  },
];

export const GALLERY_FRAMES: GalleryFrame[] = [
  {
    id: 'gal-campusplacify',
    title: 'CampusPlacify Analytics',
    subtitle: 'React · Express · PostgreSQL Placement Portal',
    tag: 'FULL-STACK',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753691853482.png',
    accentHex: '#38e8ff',
    linkUrl: 'https://must-not-be-namedd.github.io/MyBMSPlacementTracker/',
  },
  {
    id: 'gal-schrodinger',
    title: "Schrödinger's Chat",
    subtitle: 'Next.js · WebSockets · 8 Quantum & AI Tools',
    tag: 'REAL-TIME AI',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753629419605.png',
    accentHex: '#c084fc',
    linkUrl: 'https://schrodingerschat.netlify.app/',
  },
  {
    id: 'gal-payscale',
    title: 'PayScale AI Workbench',
    subtitle: 'TensorFlow · Streamlit Compensation Engine',
    tag: 'DEEP LEARNING',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753629299293.png',
    accentHex: '#ffb347',
    linkUrl: 'https://github.com/must-not-be-namedd/ml_SalaryPrediction',
  },
  {
    id: 'gal-protocol-web',
    title: 'Protocol Club BMSCE Portal',
    subtitle: 'Interactive Community & Event Showcase',
    tag: 'WEB CRAFT',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753691926034.png',
    accentHex: '#f472b6',
    linkUrl: 'https://must-not-be-namedd.github.io/proto_website/',
  },
  {
    id: 'gal-electronics',
    title: 'Portable Electronics & Hotspot System',
    subtitle: 'Hybrid SQL + MongoDB Rental Ecosystem',
    tag: 'SYSTEMS',
    imageUrl: 'https://must-not-be-namedd.github.io/My_Portfolio/attached_assets/image_1753629510941.png',
    accentHex: '#34d399',
    linkUrl: 'https://must-not-be-namedd.github.io/FULL_STACK/',
  },
  {
    id: 'gal-ladder-daily',
    title: 'LADDER (P4 Global) & 100ms Arena',
    subtitle: '6-Stage Diarization · 500-User WebSocket Engine',
    tag: 'FLAGSHIP ARCH',
    accentHex: '#fbbf24',
    linkUrl: 'https://github.com/must-not-be-namedd/Khushi-Nataraj',
  },
];

export const INITIAL_LANTERNS: SkyLanternNote[] = [
  {
    id: 'l-1',
    author: 'Samsung R&D Teammate',
    message: '4th globally in DISPLACE 2026! LADDER six-stage diarization was an unforgettable sprint.',
    tag: 'Bengaluru',
  },
  {
    id: 'l-2',
    author: 'Protocol Club Mentee',
    message: 'Thank you for guiding 375 of us through DSA, WebSockets, and our first hackathons!',
    tag: 'BMSCE',
  },
  {
    id: 'l-3',
    author: 'Open Source Maintainer',
    message: 'Clean PRs across cloud-native web UI and AI media workflows — keep shipping!',
    tag: 'Meshery · AOSSIE',
  },
  {
    id: 'l-4',
    author: 'Midnight Express Passenger',
    message: '800ms down to 100ms at 500 concurrent users — smooth tracks all the way around the planet.',
    tag: 'Platform 4',
  },
];
