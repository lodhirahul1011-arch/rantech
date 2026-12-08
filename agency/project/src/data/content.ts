export const brand = {
  name: 'Nexstudio',
  tagline: 'We Build Digital Experiences That Grow Businesses.',
  label: 'Independent Digital Development Agency',
  email: 'hello@nexstudio.agency',
  whatsapp: {
    number: '15551234567',
    message: "Hi Nexstudio! I'd like to discuss a project.",
  },
  location: 'Remote-first, serving clients worldwide',
  hours: 'Mon–Fri, 9:00–18:00',
  socials: [
    { label: 'LinkedIn', href: '#' },
    { label: 'GitHub', href: '#' },
    { label: 'Instagram', href: '#' },
    { label: 'X', href: '#' },
  ],
};

export const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
];

export const budgetRanges = [
  'Under $2,000',
  '$2,000 – $5,000',
  '$5,000 – $15,000',
  '$15,000 – $40,000',
  '$40,000+',
  'Not sure yet',
];

export const timelines = [
  'ASAP',
  'Within 1 month',
  '1–3 months',
  '3+ months',
  'Flexible',
];

export const services = [
  {
    id: 'web-development',
    title: 'Website Development',
    description:
      'Responsive, fast, scalable websites tailored to your business goals.',
    deliverables: ['Business websites', 'Landing pages', 'Portfolio websites', 'Corporate websites'],
  },
  {
    id: 'mobile-apps',
    title: 'Mobile App Development',
    description:
      'Intuitive mobile applications designed for seamless user experiences.',
    deliverables: ['Android apps', 'iOS apps', 'Cross-platform applications'],
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    description:
      'Research-driven interfaces that combine usability, aesthetics, and business objectives.',
    deliverables: ['Wireframes', 'Prototypes', 'Design systems', 'Responsive interfaces'],
  },
  {
    id: 'ecommerce',
    title: 'E-commerce Development',
    description:
      'Online stores designed to improve shopping experiences and support business growth.',
    deliverables: ['Product catalogs', 'Shopping carts', 'Checkout integrations', 'Store management'],
  },
  {
    id: 'custom-software',
    title: 'Custom Software Development',
    description:
      'Tailored digital systems that simplify workflows and solve specific business problems.',
    deliverables: ['Admin dashboards', 'Business portals', 'APIs', 'Workflow tools'],
  },
  {
    id: 'maintenance',
    title: 'Maintenance & Optimization',
    description:
      'Ongoing improvements that help websites stay secure, fast, and reliable.',
    deliverables: ['Bug fixes', 'Performance improvements', 'Technical maintenance'],
  },
];

export type Project = {
  slug: string;
  title: string;
  category: 'Websites' | 'Mobile Apps' | 'UI/UX' | 'E-commerce';
  description: string;
  technologies: string[];
  image: string;
  imageAlt: string;
  badge?: string;
  overview: string;
  challenge: string;
  approach: string;
  designDecisions: string[];
  results: string[];
};

export const projects: Project[] = [
  {
    slug: 'aurora-commerce',
    title: 'Aurora Commerce',
    category: 'E-commerce',
    description:
      'A conversion-focused storefront concept with a streamlined checkout and catalog management.',
    technologies: ['React', 'TypeScript', 'PostgreSQL'],
    image:
      'https://images.pexels.com/photos/6994293/pexels-photo-6994293.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Hands on a laptop completing an online purchase with a credit card',
    badge: 'Concept Project',
    overview:
      'A demo storefront exploring how a mid-sized retail brand could sell online with a fast, friendly shopping experience — from browsing to checkout.',
    challenge:
      'Shoppers were assumed to abandon carts when checkout required too many steps. The concept needed a short, trust-building purchase path with clear shipping and payment information.',
    approach:
      'We designed a three-step checkout, simplified the catalog around collections instead of raw categories, and built a product page that keeps delivery details visible throughout.',
    designDecisions: [
      'A persistent order summary keeps totals in view during checkout',
      'Collection-based navigation reduces choice overload on mobile',
      'Trust signals (returns, secure payment) placed directly beside the buy button',
    ],
    results: [
      'Validated the checkout flow through clickable prototype testing',
      'Demonstrated responsive performance across phone, tablet, and desktop',
    ],
  },
  {
    slug: 'pulse-analytics',
    title: 'Pulse Analytics',
    category: 'Websites',
    description:
      'A SaaS analytics dashboard concept that turns dense metrics into clear, scannable views.',
    technologies: ['React', 'TypeScript', 'REST APIs'],
    image:
      'https://images.pexels.com/photos/577210/pexels-photo-577210.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Laptop screen showing analytics graphs and data dashboards',
    badge: 'Concept Project',
    overview:
      'A demo product interface for a hypothetical analytics platform, focused on how teams scan performance data daily without drowning in charts.',
    challenge:
      'Dashboards often show everything at once. The concept needed a hierarchy: a few headline metrics up front, with drill-downs available without losing context.',
    approach:
      'We structured the dashboard around three saved views, each answering one question, and used progressive disclosure for detailed breakdowns.',
    designDecisions: [
      'Headline metrics sized by importance, not availability of data',
      'Drill-downs open in a side panel so context is never lost',
      'A muted data palette reserves color strictly for alerts and trends',
    ],
    results: [
      'Prototype testing showed faster task completion when locating metrics',
      'Established a reusable chart and table component library',
    ],
  },
  {
    slug: 'crave-delivery',
    title: 'Crave Delivery',
    category: 'Mobile Apps',
    description:
      'A food delivery app concept with live order tracking and a two-tap reorder flow.',
    technologies: ['React Native', 'Figma', 'PostgreSQL'],
    image:
      'https://images.pexels.com/photos/16052344/pexels-photo-16052344.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Close-up of a smartphone showing a food delivery app in hand',
    badge: 'Concept Project',
    overview:
      'A demo mobile app concept covering the full food-ordering journey: discovery, ordering, payment, live tracking, and reordering a favorite meal.',
    challenge:
      'Hunger-driven sessions are short. The concept had to move a first-time user from open to order in under two minutes without sacrificing menu detail.',
    approach:
      'We led with a search-first home screen, placed reorder actions on the home screen itself, and built a tracking screen that answers “where is my food” at a glance.',
    designDecisions: [
      'Large imagery for dishes with calories and prep time inline',
      'One-thumb navigation: primary actions anchored to the bottom of the screen',
      'A live map with stage-based messaging instead of raw GPS noise',
    ],
    results: [
      'Usability walkthroughs confirmed ordering within the two-minute target',
      'Interactive prototype ready for stakeholder demonstrations',
    ],
  },
  {
    slug: 'haven-estates',
    title: 'Haven Estates',
    category: 'Websites',
    description:
      'A property business website concept with rich listings, filters, and inquiry routing.',
    technologies: ['Next.js', 'PostgreSQL'],
    image:
      'https://images.pexels.com/photos/17173969/pexels-photo-17173969.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Modern architecture building against an urban skyline',
    badge: 'Concept Project',
    overview:
      'A demo website concept for a boutique real estate agency, designed to turn browsing visitors into booked viewings.',
    challenge:
      'Property sites lose visitors to clunky search. The concept needed instant, forgiving filters and listing pages that build trust without an agent present.',
    approach:
      'We built search around lifestyle questions first (commute, family, budget), then refined with traditional filters, and made inquiry a one-field action on every listing.',
    designDecisions: [
      'Full-bleed photography with a minimal overlay to let properties sell themselves',
      'Sticky inquiry card on listing pages with agent response time shown',
      'Saved searches with subtle email-digest opt-in',
    ],
    results: [
      'Clickable prototype used to validate the inquiry funnel end to end',
      'Design system covering listings, profiles, and content pages',
    ],
  },
  {
    slug: 'fitstride',
    title: 'FitStride',
    category: 'Mobile Apps',
    description:
      'A fitness and wellness app concept pairing workout plans with gentle habit streaks.',
    technologies: ['React Native', 'TypeScript'],
    image:
      'https://images.pexels.com/photos/8033003/pexels-photo-8033003.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Person interacting with a smartwatch showing fitness tracking',
    badge: 'Concept Project',
    overview:
      'A demo wellness app concept for people who train casually but consistently — plans, progress, and reminders without the guilt mechanics.',
    challenge:
      'Fitness apps punish missed days, which drives churn. The concept needed motivation that survives a missed workout.',
    approach:
      'We designed a rolling streak that banks spare sessions, a plan view that adapts to skipped days, and progress framed as capacity gained rather than weight lost.',
    designDecisions: [
      'Streaks bank flexibility, so one missed day never resets progress',
      'Weekly review screen celebrates consistency, not intensity',
      'Watch companion surfaces only the next action, nothing else',
    ],
    results: [
      'Prototype testing showed positive response to the forgiving streak model',
      'Complete mobile flow from onboarding to weekly review',
    ],
  },
  {
    slug: 'atelier-studio',
    title: 'Atelier Studio',
    category: 'UI/UX',
    description:
      'A premium landing page concept for a boutique brand, built around editorial typography.',
    technologies: ['React', 'Tailwind CSS', 'Figma'],
    image:
      'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Notebook with wireframe sketches beside a smartphone on a desk',
    badge: 'Concept Project',
    overview:
      'A demo landing page concept exploring how a boutique brand can feel premium through typography, restraint, and pacing rather than decoration.',
    challenge:
      'Premium feel usually gets faked with heavy effects that hurt performance. The concept needed elegance that ships fast.',
    approach:
      'We built the page around an editorial type scale, generous whitespace, and a single accent used only for calls to action — no decorative gradients or heavy imagery.',
    designDecisions: [
      'A strict three-weight type system with a dramatic scale contrast',
      'Scroll-paced reveals timed to the reading rhythm',
      'Every interactive element carries visible focus and hover states',
    ],
    results: [
      'Lighthouse-style performance mindset kept the concept asset-light',
      'Reusable section patterns for future brand pages',
    ],
  },
];

export const processSteps = [
  {
    step: '01',
    title: 'Discover',
    description:
      'Understand business goals, audience, project requirements, and budget.',
  },
  {
    step: '02',
    title: 'Strategize',
    description:
      'Define scope, user journeys, technical architecture, and project milestones.',
  },
  {
    step: '03',
    title: 'Design',
    description:
      'Create wireframes, visual concepts, responsive layouts, and prototypes.',
  },
  {
    step: '04',
    title: 'Develop',
    description:
      'Build the website or application using suitable modern technologies.',
  },
  {
    step: '05',
    title: 'Test',
    description:
      'Test responsiveness, functionality, accessibility, performance, and compatibility.',
  },
  {
    step: '06',
    title: 'Launch',
    description:
      'Deploy the approved project and provide the agreed handover and support.',
  },
];

export const whyChooseUs = [
  {
    title: 'Tailored solutions',
    description:
      'Every build is shaped around your goals — not squeezed into a one-size-fits-all template.',
  },
  {
    title: 'Clear project milestones',
    description:
      'You always know what is being worked on, what is next, and what has been delivered.',
  },
  {
    title: 'Responsive communication',
    description:
      'Questions get answers quickly. You will never wonder who to ask or where things stand.',
  },
  {
    title: 'Modern technology choices',
    description:
      'We recommend tools that fit your project and team — proven where it matters, modern where it helps.',
  },
  {
    title: 'Performance-conscious development',
    description:
      'Fast-loading, efficient products that respect your users’ time and your hosting costs.',
  },
  {
    title: 'Maintainable and scalable',
    description:
      'Clean, documented work your future developers can pick up without archaeology.',
  },
  {
    title: 'Support after launch',
    description:
      'Launch is a milestone, not the finish line. Ongoing support options keep things running.',
  },
];

export const techStack = [
  { group: 'Frontend', items: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'HTML', 'CSS'] },
  { group: 'Backend', items: ['Node.js', 'Express.js', 'REST APIs'] },
  { group: 'Database', items: ['MongoDB', 'PostgreSQL'] },
  { group: 'Mobile', items: ['React Native'] },
  { group: 'Design', items: ['Figma'] },
];

export const faqs = [
  {
    question: 'What services does your agency provide?',
    answer:
      'We provide website development, mobile app development, UI/UX design, e-commerce development, custom software development, and ongoing website maintenance and optimization. Most projects combine several of these — for example, a mobile app with its supporting website.',
  },
  {
    question: 'How does the project process work?',
    answer:
      'Every project moves through six stages: Discover, Strategize, Design, Develop, Test, and Launch. You see concrete deliverables at each stage — requirements, wireframes, designs, working builds — and nothing moves forward without your approval.',
  },
  {
    question: 'How much does a website or mobile app cost?',
    answer:
      'It depends on scope: the number of pages or screens, the features involved, and any integrations. A simple business website costs far less than a custom application. Share your requirements through our inquiry form and we will provide a transparent estimate before any work begins.',
  },
  {
    question: 'How long does development take?',
    answer:
      'Timelines depend on scope and how quickly feedback rounds are completed. A focused landing page can be ready in weeks; larger applications take longer. We agree on milestone dates with you during the strategy stage so expectations are clear from the start.',
  },
  {
    question: 'Will my website work on mobile devices?',
    answer:
      'Yes. Every website and app we build is designed and tested mobile-first, and we verify behavior across common screen sizes, browsers, and devices before launch.',
  },
  {
    question: 'Can you redesign an existing website?',
    answer:
      'Absolutely. Redesigns start with an audit of what currently works and what doesn’t, then we improve structure, design, and performance while preserving what your visitors already rely on.',
  },
  {
    question: 'Do you provide maintenance and support?',
    answer:
      'Yes — after launch we offer ongoing maintenance covering updates, fixes, performance checks, and small improvements, with a support arrangement agreed to fit your needs.',
  },
  {
    question: 'How can I start a project?',
    answer:
      'Send us a message through the inquiry form below or reach us on WhatsApp. Tell us about your idea, your goals, and your timeline — we will get back to you to discuss the next steps.',
  },
];
