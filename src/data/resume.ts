// ─────────────────────────────────────────────────────────────
//  ALL portfolio text lives here. Edit this file to change content.
//  Nothing else in the project needs to change for text edits.
// ─────────────────────────────────────────────────────────────

export type Link = { label: string; href: string }

export type Project = {
  id: string
  title: string
  category: string
  bullets: string[]
  repo: string
}

export type SkillGroup = { name: string; items: string[] }

export type EducationItem = {
  degree: string
  school: string
  dates: string
  details: string[]
}

export type Certification = { name: string; issuer: string; href: string }

export type MarvelPick = { rank: number; title: string; why: string }

export const resume = {
  name: 'Jahnavi Sree B',
  tagline: 'AI student building full-stack and deep learning projects',
  location: 'Chennai, Tamil Nadu',
  resumeHref: '/resume.pdf',

  contact: {
    email: 'jahnaviboppana95@gmail.com',
    github: 'https://github.com/Jahnavi7-dev',
    linkedin: 'https://linkedin.com/in/jahnavi-sree-b-129034297',
    leetcode: 'https://leetcode.com/u/Jahnavi711/',
  },

  projects: [
    {
      id: 'trackly',
      title: 'Trackly: Productivity Tracker',
      category: 'Full stack + Cloud',
      bullets: [
        'Full-stack productivity app with a Pomodoro timer, to-do list with Eisenhower matrix, habit tracker with streaks, journal, calendar, goals and achievement badges',
        'REST API built with Node.js and Express, with a MySQL database',
        'Frontend on Azure Static Web Apps, backend on Azure App Service, database on Azure Database for MySQL',
        'GitHub Actions CI/CD builds and deploys both on every push to main',
      ],
      repo: 'https://github.com/Jahnavi7-dev/Productivity-Tracker',
    },
    {
      id: 'summarization',
      title: 'Product Review Summarization using T5 + QLoRA',
      category: 'NLP',
      bullets: [
        'Fine-tuned T5-small on 10,000 Amazon Fine Food Reviews for abstractive summarization',
        'Used QLoRA (4-bit NF4 with double quantization) and LoRA adapters on attention query/value layers, training 294,912 of 60.8M parameters (0.49%)',
      ],
      repo: 'https://github.com/Jahnavi7-dev/Product-Review-Summaristaion',
    },
    {
      id: 'speech-emotion',
      title: 'Speech Emotion Recognition using LSTM',
      category: 'Deep learning',
      bullets: [
        'Classifier on the TESS dataset (2,800 clips) using MFCC features and a Dense + LSTM network in TensorFlow/Keras, covering 7 emotions across two speakers',
        '92.68% test accuracy and 0.928 weighted F1-score on a held-out 20% test split',
      ],
      repo: 'https://github.com/Jahnavi7-dev/Speech-Emotion-Recognition',
    },
  ] satisfies Project[],

  skills: [
    { name: 'Languages', items: ['Python', 'JavaScript', 'SQL', 'Java (basic)'] },
    {
      name: 'AI and deep learning',
      items: ['TensorFlow', 'Keras', 'LSTM networks', 'T5', 'LLM fine-tuning', 'LoRA / QLoRA', '4-bit quantization'],
    },
    {
      name: 'NLP and audio',
      items: ['Text summarization', 'MFCC feature extraction', 'Speech emotion classification'],
    },
    { name: 'Backend and databases', items: ['Node.js', 'Express', 'REST APIs', 'MySQL'] },
    {
      name: 'Cloud and DevOps',
      items: [
        'Azure Static Web Apps',
        'Azure App Service',
        'Azure Database for MySQL',
        'GitHub Actions',
        'CI/CD',
        'Git',
        'GitHub',
      ],
    },
  ] satisfies SkillGroup[],

  education: [
    {
      degree: 'BTech, Computer Science and Engineering (AI)',
      school: 'Amrita Vishwa Vidyapeetham',
      dates: 'July 2023 – July 2027',
      details: ['CGPA 8.12/10 (as of Sem 7)'],
    },
    {
      degree: 'CBSE, 12th and 10th grade',
      school: 'SSM School',
      dates: 'May 2023',
      details: ['12th grade: 89.4%', '10th grade: 92.2%'],
    },
  ] satisfies EducationItem[],

  certifications: [
    {
      name: 'IITM BS Data Science Foundation Certificate',
      issuer: 'IIT Madras BS Program (Foundation Level)',
      href: 'https://drive.google.com/file/d/1JHdruoxwDnhNIquNOKeMwROGe6i5AUxR/view?usp=sharing',
    },
    {
      name: 'SQL (Intermediate)',
      issuer: 'HackerRank',
      href: 'https://www.hackerrank.com/certificates/iframe/e9bbe2df8f25',
    },
  ] satisfies Certification[],

  // "When I'm not coding" section: your top 3, ranked.
  // Write one line in each `why`. The section stays hidden until every `why` is filled in.
  marvel: {
    heading: "When I'm not coding, I'm rewatching Marvel",
    picks: [
      { rank: 1, title: 'Iron Man', why: 'A builder in a cave makes something world-changing from scraps. It is why I love building things.' },
      { rank: 2, title: 'The Avengers', why: 'Very different heroes finally working as one team still gives me goosebumps.' },
      { rank: 3, title: 'Spider-Man: Brand New Day', why: 'A fresh start for the most relatable hero, full of heart and humour.' },
    ] as MarvelPick[],
  },

  contactHeading: "Let's build something together",
  contactNote: 'Open to AI Engineer and Applied AI internships.',
  footerNote: 'Jarvis is my robot sidekick.',

  // Words in the scroll scenes (decorative, not resume facts). Keep the bubbles under 10 words.
  scenes: {
    assembly: {
      bubble: 'All parts present. Mostly.',
      hint: 'Scroll to build Jarvis',
    },
    giant: {
      bubble: 'Giant mode: ACTIVATED.',
    },
    trackly: {
      bubble: 'One app. Every habit. Deployed!',
      windowTitle: 'Trackly',
      // the four app panels he pulls out (features from the Trackly bullets)
      apps: ['Pomodoro', 'Eisenhower matrix', 'Habit streaks', 'Calendar'],
      // the deploy path; names match skills (and their chip icons)
      pipeline: [['GitHub Actions'], ['Azure Static Web Apps', 'Azure App Service'], ['Azure Database for MySQL']],
    },
    reader: {
      bubble: 'Too many reviews. Watch this.',
      // Made-up reviews and summary, to show the idea. Not real data or real model output.
      exampleLabel: 'Illustrative example',
      snippets: [
        'Too salty for my taste, but the crunch is great.',
        'My dog goes wild for these treats.',
        'Arrived stale. So disappointed.',
        'Perfect with my morning coffee.',
        'Rich flavour, a little pricey.',
        'Way too sweet for me.',
        'Still crunchy after a week!',
        'Bought a second box right away.',
        'Bland. Needs more spice.',
        'Great snack, tiny bag.',
      ],
      summaryLabel: 'Summary',
      summary: 'Tasty and crunchy, though some find it too salty or too sweet.',
      // the real figures, from the project bullet
      caption: '294,912 of 60.8M parameters trained (0.49%)',
      dotNote: {
        many: '2,000 dots, each ≈ 30,400 parameters',
        few: '1,000 dots, each ≈ 60,800 parameters',
      },
    },
    trail: {
      kicker: 'The trail so far',
      heading: 'Education and certifications',
      certificationsHeading: 'Certifications',
      bubble: 'Every milestone, one light at a time.',
    },
    marvel: {
      kicker: 'Off the clock',
      bubble: 'Number one. Obviously.',
    },
    sunrise: {
      bubble: "Night shift done. Let's build together?",
    },
    listener: {
      bubble: 'I can hear how you feel.',
      // the same figure as the project bullet
      accuracy: 92.68,
      accuracyLabel: 'test accuracy',
    },
  },
}
