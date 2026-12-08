export type RanrekHeroItem = {
  title: string;
  subtitle: string;
  body: string;
  icon: string;
  preview: {
    caption: string;
    workspace: string;
    heading: string;
    search: string;
    navigation: string[];
    chartTitle: string;
    chartLabels: string[];
    chartValues: number[];
    metrics: { label: string; value: string; detail: string }[];
    activityTitle: string;
    activities: { title: string; detail: string; status: string }[];
    workflowTitle: string;
    workflow: string[];
    assistantTitle: string;
    assistantQuestion: string;
    assistantAnswer: string;
  };
};

const preview = (
  heading: string,
  workspace: string,
  metrics: RanrekHeroItem['preview']['metrics'],
  workflow: string[]
): RanrekHeroItem['preview'] => ({
  caption: 'Illustrative product preview · not client performance data',
  workspace,
  heading,
  search: 'Search your workspace…',
  navigation: ['Overview', 'Projects', 'Customers', 'Reports', 'Settings'],
  chartTitle: 'Your progress, at a glance',
  chartLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  chartValues: [20, 34, 30, 55, 50, 72, 88],
  metrics,
  activityTitle: 'Everything moving together',
  activities: [
    { title: 'Project workspace', detail: 'Your team, connected', status: 'In progress' },
    { title: 'Customer enquiry', detail: 'Ready for a follow-up', status: 'New' },
    { title: 'Weekly overview', detail: 'Clarity for the next step', status: 'Ready' },
  ],
  workflowTitle: 'From idea to impact',
  workflow,
  assistantTitle: 'RanRek assistant',
  assistantQuestion: 'How can I make my business work smarter?',
  assistantAnswer: 'Connect your tools, simplify daily work and give your team a clear next step.',
});

export const ranrekHero: {
  title: string;
  subtitle: string;
  body: string;
  highlights: string[];
  buttons: { label: string; href: string; variant: 'primary' | 'secondary' }[];
  items: RanrekHeroItem[];
} = {
  title: 'Your ambition. Our expertise.',
  subtitle: 'Let’s build your next big thing.',
  body: 'Smarter software. Stronger visibility. The right people. We bring technology, marketing and global hiring together to help your business move forward.',
  highlights: [
    'Built around your business',
    'One team. Four capabilities.',
    'Rooted in long-term partnerships',
  ],
  buttons: [
    { label: 'Let’s talk about your project', href: '#contact', variant: 'primary' },
    { label: 'Explore our services', href: '#services', variant: 'secondary' },
  ],
  items: [
    {
      title: 'IT Services & Software Development',
      subtitle: 'Less busywork. More possibility.',
      body: 'Custom apps, websites, CRM and CMS dashboards that work the way your business does.',
      icon: 'code',
      preview: preview(
        'Your business, beautifully connected.',
        'Business workspace',
        [
          { label: 'Active projects', value: '12', detail: 'One clear workspace' },
          { label: 'New enquiries', value: '28', detail: 'Ready to connect' },
          { label: 'Tasks completed', value: '84', detail: 'Moving work forward' },
        ],
        ['Discover your needs', 'Build around your workflow', 'Launch with confidence']
      ),
    },
    {
      title: 'Digital Marketing & Lead Generation',
      subtitle: 'Turn attention into opportunity.',
      body: 'Campaigns that connect your business with the people who need it. Clear strategy, compelling content and a stronger path to enquiry.',
      icon: 'marketing',
      preview: preview(
        'Make every connection count.',
        'Campaign workspace',
        [
          { label: 'Live campaigns', value: '04', detail: 'A connected strategy' },
          { label: 'Enquiries', value: '32', detail: 'Conversations to nurture' },
          { label: 'Content ready', value: '18', detail: 'Your next story' },
        ],
        ['Know your audience', 'Create the right message', 'Turn interest into enquiry']
      ),
    },
    {
      title: 'SEO & Local Business Optimization',
      subtitle: 'Be found. Be chosen.',
      body: 'Help nearby customers discover your business with search-friendly websites, local listings and content that answers their questions.',
      icon: 'search',
      preview: preview(
        'Put your business on the map.',
        'Search workspace',
        [
          { label: 'Pages optimized', value: '24', detail: 'Built for discovery' },
          { label: 'Local listings', value: '08', detail: 'Details kept consistent' },
          { label: 'Search topics', value: '36', detail: 'Questions worth answering' },
        ],
        ['Understand local searches', 'Strengthen your presence', 'Keep improving']
      ),
    },
    {
      title: 'Global & International Hiring Support',
      subtitle: 'The right people. A world of potential.',
      body: 'Recruitment and staffing support that connects growing teams with talent across locations, roles and borders.',
      icon: 'people',
      preview: preview(
        'Build the team behind your next chapter.',
        'Talent workspace',
        [
          { label: 'Open roles', value: '08', detail: 'Your next teammates' },
          { label: 'Candidates', value: '46', detail: 'A connected pipeline' },
          { label: 'Interviews', value: '12', detail: 'Conversations that matter' },
        ],
        ['Define the right role', 'Connect with talent', 'Support the next step']
      ),
    },
  ],
};

export const footerColumns = {
  about: {
    title: 'ABOUT US',
    body: 'A connected team for software, digital growth and global hiring. Practical solutions, clear conversations and a focus on the needs of your business.',
  },
  contact: {
    title: 'GET IN TOUCH',
    body: 'Tell us about your business and what you would like to build next.',
  },
};

export const footerLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About us', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Articles', href: '#work' },
  { label: 'FAQs', href: '#faq' },
  { label: 'Contact us', href: '#contact' },
];

export const footerServices = [
  'IT Services & Software Development',
  'Digital Marketing & Lead Generation',
  'SEO & Local Business Optimization',
  'Global & International Hiring Support',
];
