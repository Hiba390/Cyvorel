// Every visible string, label and alternative text on the site, in English.
// Translations in src/locales are keyed by these exact strings.
import { statuses } from './data/status.ts';
// `npm run build` fails if a banned word appears in this file.

export const brand = {
  name: 'Cyvorel',
  meta: 'Cyvorel, agentic trust management platform and advisory services for quality, security, privacy, suppliers and AI governance',
};

export const ui = {
  skip: 'Skip to main content',
  home: 'Cyvorel home',
  mainNav: 'Main',
  areas: 'Solution areas',
  areasMenu: 'Show solution areas',
  menu: 'Menu',
  closeMenu: 'Close menu',
  language: 'Language',
  languageCurrent: 'EN',
  darkTheme: 'Dark theme',
  signIn: 'Sign in',
  asOf: 'as of',
  sample: 'Sample',
  pending: 'To be added',
  nextStep: 'Get started',
  breadcrumbHome: 'Home',
  backToTop: 'Back to top',
  backToSolutions: 'Back to Solutions',
};

export const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'ur', name: 'اردو' },
] as const;

/** Month names used to write dates the same way on the server and in every browser. */
export const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec',
];

/** The words on status chips. Names and labels come from data/status.ts. */
export const statusText = {
  names: Object.fromEntries(Object.entries(statuses).map(([key, status]) => [key, status.name])),
  labels: {
    Available: 'Available',
    Limited: 'Limited',
    'In qualification': 'In qualification',
    Planned: 'Planned',
  },
};

export const nav = [
  { label: 'About', href: '/about/' },
  { label: 'Solutions', href: '/solutions/' },
  { label: 'How it works', href: '/how-it-works/' },
  { label: 'Integrations', href: '/integrations/' },
  { label: 'Resources', href: '/resources/' },
];

export const actions = {
  'request-access': {
    label: 'Request access',
    href: '/request-access/',
    note: 'The enquiry page says who will respond to you.',
  },
  'sign-up': {
    label: 'Set up your workspace',
    href: '/sign-up/',
    note: 'The sign-up page says who can sign up, what it costs and what happens after setup.',
  },
  explore: {
    label: 'Explore an example',
    href: '/#example',
    note: 'The example uses a fictional organisation and invented data.',
  },
};

export const secondaryAction = { label: 'Explore an example', href: '/#example' };

export const hero = {
  category: 'Agentic trust management: platform and advisory services',
  title: 'Know what needs attention and who owns the next step.',
  /** The end of the title, shown in the brand colour. */
  titleAccent: 'and who owns the next step.',
  support:
    'Manage quality, security, privacy, supplier and AI governance work in one platform. AI agents gather evidence, draft reviews and follow up on actions, your people make the decisions, and vCISO and vDPO advisers can help.',
  terms:
    'A vCISO is a virtual chief information security officer. A vDPO is a virtual data protection officer.',
  artAlt: 'The Cyvorel mark, a C and a y, drawn with many small file icons.',
};

export const scene = {};

/** The story that opens the home page. */
export const story = {
  workspace: 'Cyvorel workspace',
  invented: 'Invented example data',
  statusLabel: 'Status',
  open: 'Open',
  label: 'Introduction',
  skip: 'Skip',
  pause: 'Pause',
  resume: 'Resume',
  /** Short notes on the pictures, each joined to its place by a thin curved line. */
  notes: {
    separate: 'Separate records',
    owners: 'Different owners',
    together: 'One place for records',
    collected: 'Collected',
    drafted: 'Drafted by an agent',
    decided: 'Decided by a person',
    agentDrafts: 'Agent drafts',
    personReviews: 'Person reviews',
    recorded: 'Decision recorded',
    owner: 'Named owner',
    due: 'Due date set',
    recheck: 'Checked again later',
    samePath: 'Same steps in every area',
  },
  /** Who speaks in the story. */
  cast: { team: 'Your team', agent: 'AI agent', adviser: 'Adviser' },
  chapters: [
    {
      title: 'Trust work is scattered',
      body: 'Organisations manage quality, security, privacy, suppliers and AI governance across different records, teams and processes.',
      speaker: 'team',
      line: 'Where is the latest supplier review? And who owns it?',
    },
    {
      title: 'Cyvorel brings the work together',
      body: 'The scattered records connect into one organised workspace where teams can manage their work.',
      speaker: 'team',
      line: 'Now our records meet in one place.',
    },
    {
      title: 'Evidence becomes a meaningful review',
      body: 'A record is collected, reviewed and connected to a finding or decision.',
      speaker: 'agent',
      line: 'I drafted the review. One gap: no record shows the last access check.',
    },
    {
      title: 'AI helps. People decide.',
      body: 'AI agents gather evidence, draft reviews and follow up on actions. People review and make decisions.',
      speaker: 'team',
      line: 'I have read the draft. I decide: add the gap to the plan.',
    },
    {
      title: 'Everyone knows the next step',
      body: 'The finding has an owner, an action and a next check, so the work is clearer and more accountable.',
      speaker: 'team',
      line: 'It has an owner and a due date, and we know what to check next.',
    },
    {
      title: 'One approach across different work areas',
      body: 'The same approach supports quality, security, privacy, suppliers and AI governance.',
      speaker: 'agent',
      line: 'The same steps help with quality, privacy, suppliers and AI governance too.',
    },
    {
      title: 'Get expert help when needed',
      body: 'vCISO, vDPO and Managed Trust Assurance are advisory services alongside the platform.',
      speaker: 'adviser',
      line: 'If you want a hand, we can work through it with you.',
    },
    {
      title: 'Start managing trust with clarity',
      body: 'Start with the work that needs attention, and agree who owns it.',
      speaker: 'team',
      line: 'Now we know what needs attention, and who takes it forward.',
    },
  ],
};

export const roles = {
  agent: 'Prepared by an agent',
  person: 'Decided by a person',
};

export const example = {
  title: 'Follow one record to its next check',
  intro:
    'Each area follows one record from collection to a decision, an assigned action and a follow-up date.',
  ownerLabel: 'Owner',
  dueLabel: 'Due date',
  dateLabel: 'Date',
  openTitle: 'Still to check',
  /** The five stages of every record, with who acts at each one. */
  stages: [
    { name: 'Record', role: 'agent' as const },
    { name: 'Review draft', role: 'agent' as const },
    { name: 'Review decision', role: 'person' as const },
    { name: 'Assigned action', role: 'person' as const },
    { name: 'Next check', role: 'person' as const },
  ],
  details: 'Details',
  detailsAria: 'Details about what these product examples do and do not show',
};

export interface ExampleRecord {
  key: AreaKey;
  tab: string;
  heading: string;
  /** One entry for each stage, in order. */
  steps: { title: string; date?: string; owner?: string; due?: string }[];
  open: string[];
}

export const exampleRecords: ExampleRecord[] = [
  {
    key: 'quality',
    tab: 'Quality',
    heading: 'Complaint review: repeated late delivery notices',
    steps: [
      {
        title: 'Customer complaints about late delivery notices',
        date: '2026-11-18',
      },
      {
        title: 'The complaints mention the same evening dispatch step',
      },
      {
        title: 'Cause accepted for investigation',
        date: '2026-11-23',
      },
      {
        title: 'Change the point at which delivery notices are sent',
        owner: 'Ruben Achterberg, warehouse operations',
        due: '2026-12-11',
      },
      {
        title: 'Check whether the complaint has returned',
        date: '2027-01-08',
      },
    ],
    open: ['Whether the change was made', 'Whether the complaint has returned'],
  },
  {
    key: 'security',
    tab: 'Security',
    heading: 'Requirements review: Harrow Retail',
    steps: [
      {
        title: 'Security requirements sent by the customer',
        date: '2026-11-19',
      },
      {
        title: 'No record shows when access rights were last reviewed',
      },
      {
        title: 'Gap added to the improvement plan',
        date: '2026-11-25',
      },
      {
        title: 'Review access rights and record the result',
        owner: 'Imre Solt, IT operations',
        due: '2026-12-16',
      },
      {
        title: 'Report progress to management',
        date: '2027-01-12',
      },
    ],
    open: ['The result of the access review', 'The answer to send to the customer'],
  },
  {
    key: 'privacy',
    tab: 'Privacy',
    heading: 'Privacy review: new appointment booking application',
    steps: [
      {
        title: 'Description of the application and the data it stores',
        date: '2026-11-20',
      },
      {
        title: 'The description does not say when booking data is deleted',
      },
      {
        title: 'Use paused until deletion rules are recorded',
        date: '2026-11-26',
      },
      {
        title: 'Record how long booking data is kept and how it is deleted',
        owner: 'Callum Baird, customer service',
        due: '2026-12-09',
      },
      {
        title: 'Decide whether the application may be used',
        date: '2026-12-15',
      },
    ],
    open: ['The deletion rule for booking data', 'The decision on using the application'],
  },
  {
    key: 'suppliers',
    tab: 'Suppliers',
    heading: 'Supplier review: Quillbrook Print',
    steps: [
      {
        title: 'Data handling statement from the supplier',
        date: '2026-11-24',
      },
      {
        title: 'The statement does not say how long backups are kept',
      },
      {
        title: 'Accepted with one exception',
        date: '2026-11-27',
      },
      {
        title: 'Ask the supplier to state its backup retention period',
        owner: 'Tamsin Roe, procurement',
        due: '2026-12-14',
      },
      {
        title: 'Review the reply and decide whether the exception can close',
        date: '2026-12-21',
      },
    ],
    open: ['The backup retention period', 'Whether the exception can close'],
  },
  {
    key: 'ai',
    tab: 'AI governance',
    heading: 'AI system review: a tool that drafts customer replies',
    steps: [
      {
        title: 'Register entry for the reply drafting tool',
        date: '2026-11-17',
      },
      {
        title: 'The entry does not say who checks a reply before it is sent',
      },
      {
        title: 'Use allowed only with a person checking each reply',
        date: '2026-11-24',
      },
      {
        title: 'Write down the checking step and who performs it',
        owner: 'Owen Marsh, support team lead',
        due: '2026-12-08',
      },
      {
        title: 'Review the oversight record',
        date: '2027-01-05',
      },
    ],
    open: ['The written checking step', 'Whether replies are being checked'],
  },
];

export type AreaKey = 'quality' | 'security' | 'privacy' | 'suppliers' | 'ai';

export const solutions = {
  title: 'Five kinds of work in one platform',
  intro: 'Each area has a named owner, a review and a next step.',
  items: [
    {
      key: 'quality' as AreaKey,
      title: 'Quality',
      href: '/solutions/quality/',
      example:
        'When the same customer complaint keeps returning, investigate the cause, assign corrective action and check whether it worked.',
      link: 'Read about quality management',
    },
    {
      key: 'security' as AreaKey,
      title: 'Security, with your vCISO',
      href: '/solutions/security/',
      example:
        'Turn a customer’s security requirements into a risk assessment and improvement plan, then assign actions and report progress to management.',
      link: 'Read about security and compliance',
    },
    {
      key: 'privacy' as AreaKey,
      title: 'Privacy, with your vDPO',
      href: '/solutions/privacy/',
      example:
        'Before a new application or supplier handles personal data, review its use, assess privacy risks and record safeguards.',
      link: 'Read about privacy work',
    },
    {
      key: 'suppliers' as AreaKey,
      title: 'Suppliers',
      href: '/solutions/suppliers/',
      example:
        'Review a supplier’s documents, record the decision and any exceptions, and schedule the next review.',
      link: 'Read about supplier reviews',
    },
    {
      key: 'ai' as AreaKey,
      title: 'AI governance',
      href: '/solutions/ai-governance/',
      example:
        'Keep a register of the AI systems you use, assess their risks, assign owners and record oversight decisions.',
      link: 'Read about AI governance',
    },
  ],
};

export const how = {
  title: 'A review cycle in six steps',
  intro: 'The cycle ends by checking the result, which shows what to do next.',
  legendLabel: 'Key to the loop artwork',
  legendAgent: 'An outlined node stands for work an agent prepared.',
  legendPerson: 'A solid node with a check mark stands for work a person approved.',
  steps: [
    {
      title: 'Set the scope',
      body: 'Your team chooses what the review covers and who is responsible for it.',
      roles: ['person'] as const,
      statuses: [] as const,
    },
    {
      title: 'Gather records',
      body: 'Bring in documents, supported exports or available system connections. Each source carries a status label, and agents help collect and organise what arrives.',
      roles: ['agent'] as const,
      statuses: ['documentUpload', 'supportedExports', 'systemConnections'] as const,
    },
    {
      title: 'Review evidence',
      body: 'Agents suggest matches and draft the review. A person reads the draft and decides.',
      roles: ['agent', 'person'] as const,
      statuses: ['agentDrafting'] as const,
    },
    {
      title: 'Assign actions',
      body: 'A person gives each action an owner and a due date. Agents follow up on actions that are overdue.',
      roles: ['person', 'agent'] as const,
      statuses: ['agentFollowUp'] as const,
    },
    {
      title: 'Prepare the review',
      body: 'Put together the review for management or your auditor. A person approves it before it is shared.',
      roles: ['agent', 'person'] as const,
      statuses: [] as const,
    },
    {
      title: 'Check the result',
      body: 'Look at whether the actions worked and decide what further work is needed.',
      roles: ['person'] as const,
      statuses: [] as const,
    },
  ],
  whoTitle: 'Who does what',
  who: [
    {
      name: 'Software and agents',
      text: 'They organise records and draft work. They never hold the accountable role.',
    },
    {
      name: 'Your team',
      text: 'Your team confirms the scope, authorises access and approves outcomes.',
    },
    { name: 'Advisers', text: 'Advisers help run the work you have agreed with them.' },
    {
      name: 'Technical providers',
      text: 'Providers such as Whalvi perform authorised testing. The handoff to them is not yet qualified.',
      status: 'technicalTesting' as const,
    },
    {
      name: 'Independent organisations',
      text: 'Auditors, certification bodies and CPA firms run their own engagements.',
    },
  ],
};

export const advice = {
  title: 'Help from people, separate from the software',
  intro:
    'People provide these services, and you agree them separately from the software.',
  providerLabel: 'Who provides it',
  includesLabel: 'What it includes',
  availabilityLabel: 'Availability',
  services: [
    {
      title: 'vCISO',
      expanded: 'Virtual chief information security officer',
      provider: 'Example Advisory Ltd',
      includes:
        'An adviser helps you turn security requirements into a risk assessment and an improvement plan, and helps you report progress to management.',
      status: 'vciso' as const,
    },
    {
      title: 'vDPO',
      expanded: 'Virtual data protection officer',
      provider: 'Example Privacy Partners',
      includes:
        'An adviser helps you review uses of personal data, assess privacy risks and record safeguards. Legal and privacy judgments stay with authorised people.',
      status: 'vdpo' as const,
    },
    {
      title: 'Managed Trust Assurance',
      expanded: 'A managed service run by advisers',
      provider: 'Example Assurance Co',
      includes:
        'Advisers help run agreed review work with your team. The exact scope of this service is still to be confirmed.',
      status: 'managedTrust' as const,
    },
  ],
  independent:
    'Certification comes from the certification body. SOC 2 reports come from independent CPA (certified public accountant) firms.',
};

export const closing = {
  title: 'Start with Cyvorel',
  text: 'Start with the work that needs attention, and agree who owns it.',
};

export const footer = {
  companyTitle: 'Company',
  linksTitle: 'More information',
  legalName: 'Example Company Ltd',
  address: '1 Example Street, Example Town',
  registration: 'Registration no. 00000000',
  links: [
    { label: 'About', href: '/about/' },
    { label: 'Contact', href: '/contact/' },
    { label: 'Security', href: '/security/' },
    { label: 'Privacy', href: '/privacy/' },
    { label: 'Terms', href: '/terms/' },
  ],
};

export const accountability = {
  title: 'Who is accountable',
  performs: 'Who performs the work',
  reviews: 'Who reviews it',
  approves: 'Who approves it',
};

export interface Section {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  todo?: string[];
  statuses?: string[];
}

export interface PageCopy {
  heading: string;
  lead: string;
  sections: Section[];
  accountability?: { performs: string; reviews: string; approves: string };
  next: 'primary' | { label: string; href: string; text: string };
}

export const pages: Record<string, PageCopy> = {
  '/solutions/': {
    heading: 'Solutions',
    lead: 'Choose the area where work needs attention.',
    sections: [],
    next: 'primary',
  },
  '/solutions/quality/': {
    heading: 'Quality management',
    lead: solutions.items[0].example,
    sections: [
      {
        heading: 'An example',
        paragraphs: [
          'A team notices that customers keep reporting the same delivery problem. The team records the complaints together, investigates the cause and assigns a corrective action with an owner and a due date. A later check shows whether the complaint has returned.',
        ],
      },
      {
        heading: 'Preparing for a standard',
        paragraphs: [
          'Prepare for certification to an ISO standard by keeping your records, reviews and actions together. Certification comes from the certification body.',
        ],
      },
    ],
    accountability: {
      performs: 'Your quality team does the work, and agents help organise records and draft text.',
      reviews: 'A named person on your team reviews the findings.',
      approves: 'The accountable owner on your team approves the outcome.',
    },
    next: 'primary',
  },
  '/solutions/security/': {
    heading: 'Security and compliance',
    lead: solutions.items[1].example,
    sections: [
      {
        heading: 'An example',
        paragraphs: [
          'A customer sends a list of security requirements. Your team and your vCISO (virtual chief information security officer) turn it into a risk assessment and an improvement plan, assign each action and report progress to management.',
        ],
      },
      {
        heading: 'Preparing for outside review',
        list: [
          'Prepare for certification to an ISO standard. Certification comes from the certification body.',
          'Prepare for an independent SOC 2 examination. SOC 2 reports come from independent CPA (certified public accountant) firms.',
        ],
      },
    ],
    accountability: {
      performs: 'Your team does the work with help from your vCISO, and agents help gather records and draft.',
      reviews: 'Your security lead or vCISO reviews the assessment.',
      approves: 'The accountable owner in your organisation approves risks and plans.',
    },
    next: 'primary',
  },
  '/solutions/privacy/': {
    heading: 'Privacy',
    lead: solutions.items[2].example,
    sections: [
      {
        heading: 'An example',
        paragraphs: [
          'A team wants to use a new application that stores contact details. Before it starts, the team and the vDPO (virtual data protection officer) review the intended use, assess the privacy risks and record the safeguards.',
        ],
      },
      {
        heading: 'Legal judgments',
        paragraphs: ['Legal and privacy judgments stay with authorised people.'],
      },
    ],
    accountability: {
      performs: 'Your team does the work with help from your vDPO, and agents help organise records and draft.',
      reviews: 'Your vDPO or privacy lead reviews the assessment.',
      approves: 'An authorised person in your organisation makes the privacy decision.',
    },
    next: 'primary',
  },
  '/solutions/suppliers/': {
    heading: 'Suppliers',
    lead: solutions.items[3].example,
    sections: [
      {
        heading: 'An example',
        paragraphs: [
          'A supplier sends a data handling statement. An agent drafts a finding about a missing detail, a person records the decision and the exception, and a date is set for the next review.',
        ],
      },
    ],
    accountability: {
      performs: 'Your team requests the documents, and agents help collect them and draft the review.',
      reviews: 'A named person on your team reviews each draft.',
      approves: 'The supplier owner approves the decision and any exceptions.',
    },
    next: 'primary',
  },
  '/solutions/ai-governance/': {
    heading: 'AI governance',
    lead: solutions.items[4].example,
    sections: [
      {
        heading: 'An example',
        paragraphs: [
          'A department starts using a tool that drafts replies to customers. The tool is added to the register, its risks are assessed, an owner is named and the oversight decision is recorded.',
        ],
      },
    ],
    accountability: {
      performs: 'System owners describe each AI system, and agents help organise the register.',
      reviews: 'A named person on your team reviews each risk assessment.',
      approves: 'The accountable owner approves the oversight decision.',
    },
    next: 'primary',
  },
  '/integrations/': {
    heading: 'Integrations',
    lead: 'Records can reach a review in three ways. Each way carries its own status.',
    sections: [
      {
        heading: 'Ways to gather records',
        paragraphs: [
          'A person on your team authorises any access before records are collected.',
        ],
        statuses: ['documentUpload', 'supportedExports', 'systemConnections'],
      },
      {
        heading: 'Named systems',
        todo: ['Supported exports and system connections will be listed here.'],
      },
    ],
    accountability: {
      performs: 'Your team provides records or sets up the agreed source.',
      reviews: 'A named person on your team checks what arrived.',
      approves: 'Your team authorises access.',
    },
    next: 'primary',
  },
  '/how-it-works/': {
    heading: 'How it works',
    lead: 'Cyvorel organises a review from its scope to a check of the result.',
    sections: [],
    accountability: {
      performs: 'Your team and any agreed advisers do the work, and agents organise and draft.',
      reviews: 'A named person on your team reviews what agents prepare.',
      approves: 'Your team approves outcomes.',
    },
    next: 'primary',
  },
  '/advice/': {
    heading: 'Advice and assurance',
    lead: advice.intro,
    sections: [],
    accountability: {
      performs: 'The named service provider performs the agreed advisory work.',
      reviews: 'A named person on your team reviews the advice.',
      approves: 'Your team approves outcomes, and independent organisations run their own engagements.',
    },
    next: 'primary',
  },
  '/resources/': {
    heading: 'Resources',
    lead: 'Start with these pages to understand how the work is organised.',
    sections: [
      {
        heading: 'Read next',
        paragraphs: [
          'The product example on the home page follows one record to its next check. The How it works page describes the six steps and who does what.',
        ],
      },
    ],
    next: { label: 'Explore an example', href: '/#example', text: 'See one review from record to next check.' },
  },
  '/about/': {
    heading: 'About',
    lead: 'Cyvorel is an agentic trust management platform with advisory services. Agents help gather and draft, and people approve the outcomes.',
    sections: [
      {
        heading: 'Cyvorel and AvaronX',
        paragraphs: [
          'Cyvorel is part of the AvaronX ecosystem. You do not need to know AvaronX to use this site or to ask about Cyvorel.',
        ],
        todo: ['The relationship between Cyvorel and AvaronX, including which organisation contracts with customers, will be described here.'],
      },
      {
        heading: 'Services that use Cyvorel',
        todo: ['The services that use Cyvorel, for example vCISO, vDPO and Managed Trust Assurance, will be listed here.'],
      },
    ],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a question about Cyvorel.' },
  },
  '/security/': {
    heading: 'Security',
    lead: 'This page lists only confirmed facts about the security of Cyvorel itself.',
    sections: [
      {
        heading: 'This website',
        paragraphs: [
          'The pages of this website load their fonts, scripts and styles from the same address as the page.',
        ],
      },
      {
        heading: 'The Cyvorel platform',
        todo: ['Facts about hosting, access control, data protection and how to report a security problem will appear here.'],
      },
    ],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a security question.' },
  },
  '/privacy/': {
    heading: 'Privacy',
    lead: 'This page lists only confirmed facts about how Cyvorel itself handles personal data.',
    sections: [
      {
        heading: 'This website',
        paragraphs: [
          'The code of this website sets no cookies and includes no analytics scripts. Fonts are served from this website, so reading it sends no request to a font service run by another company.',
        ],
        todo: ['What the hosting provider logs, and for how long, will be stated here.'],
      },
      {
        heading: 'Privacy notice',
        todo: ['The privacy notice, the data controller and a contact for privacy requests will appear here.'],
      },
    ],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a privacy question.' },
  },
  '/terms/': {
    heading: 'Terms',
    lead: 'The terms for Cyvorel will appear on this page once they are approved.',
    sections: [{ heading: 'Terms of use', todo: ['The approved terms will appear here.'] }],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a question about terms.' },
  },
  '/contact/': {
    heading: 'Contact',
    lead: 'Send questions about Cyvorel to the enquiry team.',
    sections: [],
    next: { label: 'Go to the enquiry page', href: '/request-access/', text: 'It says who will respond to you.' },
  },
  '/request-access/': {
    heading: 'Request access',
    lead: 'Tell us which work needs attention, and a person will reply to you.',
    sections: [
      {
        heading: 'Who will respond',
        todo: ['The team that answers enquiries and the expected reply time will be named here.'],
      },
      {
        heading: 'Where enquiries are handled',
        paragraphs: ['Cyvorel is part of the AvaronX ecosystem.'],
        todo: ['Where AvaronX handles enquiries, and how enquiry data is used, will be stated here.'],
      },
      {
        heading: 'What to include',
        list: [
          'Give your name and your organisation.',
          'Say which area of work you want help with.',
          'Leave out passwords and sensitive personal data.',
        ],
      },
    ],
    next: { label: 'Explore an example', href: '/#example', text: 'While you wait, see one review from record to next check.' },
  },
  '/sign-up/': {
    heading: 'Set up your workspace',
    lead: 'Read who can sign up and what happens next.',
    sections: [
      { heading: 'Who can sign up', todo: ['Who can sign up will be stated here.'] },
      { heading: 'Price and trial terms', todo: ['The price and any trial terms will be stated here.'] },
      { heading: 'What happens after setup', todo: ['The first steps after setup and the sign-up form will appear here.'] },
    ],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a question before you start.' },
  },
  '/sign-in/': {
    heading: 'Sign in',
    lead: 'Sign-in for existing users is not connected to this website yet.',
    sections: [{ heading: 'For the site owner', todo: ['Sign-in will be available here once the product address is set.'] }],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask for help with your account.' },
  },
};

/** Section headings and introductions of the About page. */
export const about = {
  areasTitle: 'What Cyvorel helps you manage',
  areasIntro: 'Each area has a named owner, a review and a next step.',
  peopleTitle: 'People stay accountable',
  peopleIntro: 'Software and agents prepare the work. People decide what happens to it.',
  servicesNote: 'The advice services described on this site are listed here with their availability.',
};

export const contactEmail = {
  label: 'Send your enquiry by email to',
  todo: 'hello@example.com',
};

export const exampleDetails = {
  heading: 'About the product examples',
  paragraphs: [
    'The organisations, people, records and dates in the examples are invented.',
    'The examples show how a review can be recorded. They do not show that any organisation meets a standard or a legal duty.',
    'The list below shows the status of each agent task. A person approves each decision.',
  ],
  statuses: ['agentCollection', 'agentDrafting', 'agentFollowUp'],
};

export const notFound = {
  heading: 'Page not found',
  lead: 'There is no page at this address.',
  link: 'Home',
};
