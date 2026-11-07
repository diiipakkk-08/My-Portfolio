/**
 * Curated profile facts and writing links. Add future portfolio articles or
 * LinkedIn posts here; this site intentionally does not scrape LinkedIn.
 */
export const portfolioProfile = {
  name: 'Deepak Shaw',
  education: 'B.P. Poddar Institute of Management and Technology',
  degree: 'B.Tech CSE',
  years: '2024–2028',
  location: 'Kolkata, India',
  community: 'GDG on Campus',
  experience: { organization: 'HexaFalls', location: 'Kolkata' },
  campusMarket: { activeUsers: '100+', transactions: '50+' },
};

export const linkedinPosts = [
  {
    type: 'LinkedIn · Learning note',
    title: 'Consistency over motivation',
    summary: 'A reflection on making steady progress through coding, learning concepts, DSA practice, and project work.',
    href: 'https://www.linkedin.com/posts/deepak-shaw-btech_developerslife-csstudent-learningjourney-activity-7510649201182203905-h8M6',
  },
  {
    type: 'LinkedIn · Community',
    title: 'HexaFalls 2 — House of the Brave',
    summary: 'A post about the event’s visual identity, its Sorting Hat experience, and inviting the community to join in.',
    href: 'https://www.linkedin.com/in/deepak-shaw-btech',
  },
];

export const projects = [
  {
    name: 'Kavach 2.0',
    category: 'Privacy · local AI',
    summary: 'Private file checks, designed to stay on-device.',
    href: 'https://github.com/diiipakkk-08/Kavach',
    preview: '/projects/kavach.svg',
    brand: 'KAVACH',
    accent: '#DFE9FF',
    tabs: ['Overview', 'Inspect', 'Privacy'],
    mobileEyebrow: 'Private by default',
    mobileTitle: 'Your files stay yours.',
    mobileDetail: 'Private checks, right on your device.',
  },
  {
    name: 'Campus Market',
    category: 'Campus · marketplace',
    summary: 'A trusted place for students to trade campus essentials.',
    href: 'https://campus-market-zeta-silk.vercel.app/index.html',
    preview: '/projects/campus.svg',
    brand: 'CAMPUS MARKET',
    accent: '#FFEAA3',
    tabs: ['Marketplace', 'Messages', 'My listings'],
    mobileEyebrow: 'Made for your campus',
    mobileTitle: 'Good finds, close by.',
    mobileDetail: 'Buy and sell with your campus community.',
  },
  {
    name: 'LearnOpia',
    category: 'Learning · Android',
    summary: 'Focused coursework with a companion Android experience.',
    href: 'https://github.com/diiipakkk-08',
    preview: '/projects/learnopia.svg',
    brand: 'LEARNOPIA',
    accent: '#DFE9FF',
    tabs: ['My learning', 'Course', 'Offline'],
    mobileEyebrow: 'Your learning space',
    mobileTitle: 'Make room to learn.',
    mobileDetail: 'Your courses and notes, ready when you are.',
  },
];
