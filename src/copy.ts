// Every visible string, label and alternative text on the site.
// `npm run build` fails if a banned word appears in this file.

export const brand = {
  name: 'Cyvorel',
  meta: 'Cyvorel, agentic trust management platform and advisory services for quality, security, privacy, suppliers and AI governance',
};

export const ui = {
  skip: 'Skip to main content',
  home: 'Cyvorel home',
  mainNav: 'Main',
  menu: 'Menu',
  closeMenu: 'Close menu',
  language: 'Language',
  languageCurrent: 'EN',
  comingSoon: 'Coming soon',
  signIn: 'Sign in',
  asOf: 'as of',
  todo: 'TODO(owner):',
  nextStep: 'Your next step',
  breadcrumbHome: 'Home',
};

export const languages = [
  { code: 'en', name: 'English', ready: true },
  { code: 'de', name: 'Deutsch', ready: false },
  { code: 'fr', name: 'Français', ready: false },
];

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
  support:
    'Manage quality, security, privacy, supplier and AI governance work in one platform. AI agents gather evidence, draft reviews and follow up on actions, your people make the decisions, and vCISO and vDPO advisers can help.',
  terms:
    'A vCISO is a virtual chief information security officer. A vDPO is a virtual data protection officer.',
  artAlt: 'The Cyvorel mark, a C and a y, drawn with many small file icons.',
  /** The headline is split here, with the mark between the two halves on wide screens. */
  titleBreak: 'and who owns the next step.',
};

export const scene = {
  badge: 'Prototype artwork',
};

export const roles = {
  agent: 'Prepared by an agent',
  person: 'Decided by a person',
};

export const example = {
  title: 'Follow one record to its next check',
  intro:
    'This example follows a supplier document from collection to a decision, an assigned action and a follow-up date.',
  ribbon: 'Example data · built',
  org: 'Marlow and Fen Logistics (a fictional organisation)',
  recordTitle: 'Supplier review: Quillbrook Print (a fictional supplier)',
  panelLabel: 'Example supplier review record',
  ownerLabel: 'Owner',
  dueLabel: 'Due date',
  dateLabel: 'Date',
  /** The product window around the record. */
  areas: ['Quality', 'Security', 'Privacy', 'Suppliers', 'AI governance'],
  currentArea: 'Suppliers',
  nextTitle: 'Next action',
  nextCheckLabel: 'Next check',
  openTitle: 'Still to check',
  open: ['The backup retention period', 'Whether the exception can close'],
  steps: [
    {
      stage: 'Record',
      role: 'agent' as const,
      title: 'Data handling statement from the supplier',
      body: 'An agent collected the document and filed it under the supplier.',
      facts: [{ label: 'date', value: '2026-11-24' }],
    },
    {
      stage: 'Review draft',
      role: 'agent' as const,
      title: 'The statement does not say how long backups are kept',
      body: 'An agent drafted this finding and pointed to the section it read.',
      facts: [],
    },
    {
      stage: 'Review decision',
      role: 'person' as const,
      title: 'Accepted with one exception',
      body: 'Jordan Ellis, security lead, read the draft and recorded the exception.',
      facts: [{ label: 'date', value: '2026-11-27' }],
    },
    {
      stage: 'Assigned action',
      role: 'person' as const,
      title: 'Ask the supplier to state its backup retention period',
      body: 'Jordan Ellis assigned the action and named its owner.',
      facts: [
        { label: 'owner', value: 'Tamsin Roe, procurement' },
        { label: 'due', value: '2026-12-14' },
      ],
    },
    {
      stage: 'Next check',
      role: 'person' as const,
      title: 'Review the reply and decide whether the exception can close',
      body: 'Jordan Ellis set the date and will make this decision.',
      facts: [{ label: 'date', value: '2026-12-21' }],
    },
  ],
  caption:
    'This example shows one supplier review with its exception. Tamsin Roe owns the next action, which is due on 14 December 2026. The backup retention period and the closure of the exception remain to be checked.',
  details: 'Details',
  detailsAria: 'Details about what this product example does and does not show',
};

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
      provider: 'name of the vCISO provider.',
      includes:
        'An adviser helps you turn security requirements into a risk assessment and an improvement plan, and helps you report progress to management.',
      status: 'vciso' as const,
    },
    {
      title: 'vDPO',
      expanded: 'Virtual data protection officer',
      provider: 'name of the vDPO provider.',
      includes:
        'An adviser helps you review uses of personal data, assess privacy risks and record safeguards. Legal and privacy judgments stay with authorised people.',
      status: 'vdpo' as const,
    },
    {
      title: 'Managed Trust Assurance',
      expanded: 'A managed service run by advisers',
      provider: 'name of the Managed Trust Assurance provider.',
      includes:
        'Advisers help run agreed review work with your team. The exact scope of this service is still to be confirmed.',
      status: 'managedTrust' as const,
    },
  ],
  independent:
    'Certification comes from the certification body. SOC 2 reports come from independent CPA (certified public accountant) firms.',
};

export const closing = {
  title: 'Choose your next step',
  text: 'Start with the work that needs attention, and agree who owns it.',
};

export const footer = {
  companyTitle: 'Company',
  linksTitle: 'More information',
  legalName: 'registered company name.',
  address: 'registered address.',
  registration: 'company registration details.',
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
        todo: ['list each supported export and system connection once it is confirmed.'],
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
    heading: 'About Cyvorel',
    lead: 'Cyvorel is an agentic trust management platform with advisory services. Agents help gather and draft, and people approve the outcomes.',
    sections: [
      {
        heading: 'Cyvorel and AvaronX',
        paragraphs: [
          'Cyvorel is part of the AvaronX ecosystem. You do not need to know AvaronX to use this site or to ask about Cyvorel.',
        ],
        todo: ['describe the relationship between Cyvorel and AvaronX, including which organisation contracts with customers.'],
      },
      {
        heading: 'Services that use Cyvorel',
        todo: ['confirm which services use Cyvorel, for example vCISO, vDPO and Managed Trust Assurance.'],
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
        todo: ['add confirmed facts about hosting, access control, data protection and how to report a security problem.'],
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
        todo: ['confirm what the hosting provider logs and for how long.'],
      },
      {
        heading: 'Privacy notice',
        todo: ['add the approved privacy notice, the data controller and a contact for privacy requests.'],
      },
    ],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a privacy question.' },
  },
  '/terms/': {
    heading: 'Terms',
    lead: 'The terms for Cyvorel will appear on this page once they are approved.',
    sections: [{ heading: 'Terms of use', todo: ['add the approved terms.'] }],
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
        todo: ['name the team or role that answers enquiries and the expected reply time.'],
      },
      {
        heading: 'Where enquiries are handled',
        paragraphs: ['Cyvorel is part of the AvaronX ecosystem.'],
        todo: ['confirm where AvaronX handles enquiries and how enquiry data is used.'],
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
      { heading: 'Who can sign up', todo: ['state who can sign up.'] },
      { heading: 'Price and trial terms', todo: ['state the price and any trial terms.'] },
      { heading: 'What happens after setup', todo: ['describe the first steps after setup and add the sign-up form.'] },
    ],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask a question before you start.' },
  },
  '/sign-in/': {
    heading: 'Sign in',
    lead: 'Sign-in for existing users is not connected to this website yet.',
    sections: [{ heading: 'For the site owner', todo: ['set the product sign-in address in the site configuration.'] }],
    next: { label: 'Contact us', href: '/contact/', text: 'Ask for help with your account.' },
  },
};

export const contactEmail = {
  label: 'Send your enquiry by email to',
  todo: 'add the staffed enquiry email address.',
};

export const exampleDetails = {
  heading: 'About the product example',
  paragraphs: [
    'The organisation, supplier, people and dates in the example are invented.',
    'The example shows how a review can be recorded. It does not show that any supplier meets a standard or a legal duty.',
    'The list below shows the status of each agent task. A person approves each decision.',
  ],
  statuses: ['agentCollection', 'agentDrafting', 'agentFollowUp'],
};

export const notFound = {
  heading: 'Page not found',
  lead: 'There is no page at this address.',
  link: 'Home',
};
