import alafir from '../assets/logos/alafir.webp';
import alaqs from '../assets/logos/alaqs.webp';
import brush from '../assets/logos/brush.webp';
import foodeza from '../assets/logos/foodeza.webp';
import greenpeas from '../assets/logos/greenpeas.webp';
import maverick from '../assets/logos/maverick.webp';
import mousein from '../assets/logos/mousein.webp';
import netsecis from '../assets/logos/netsecis.webp';

/** Everything you are likely to edit lives in this file. */

export const LINKS = {
  behance: 'https://www.behance.net/usamaraheemDESIGNER',
  linkedin: 'https://www.linkedin.com/in/usama-raheem-41879b271/',
  hire: 'https://www.behance.net/usamaraheemDESIGNER/services/763881/landing-pages',
  email: 'raheemusama755@gmail.com',
};

export const NAV = [
  { label: 'Work', to: '#/work', accent: '#ff00ff' },
  { label: 'Services', to: '#services', accent: '#ff4500' },
  { label: 'About', to: '#/about', accent: '#1878ff' },
];

export const STATS = [
  { value: 5, suffix: '+', label: 'Years in graphic design' },
  { value: 50, suffix: '+', label: 'Brands worked with' },
  { value: 25, suffix: '+', label: 'Projects on Behance' },
  { value: 18, suffix: '', label: 'Web & app products' },
];

/** Logo files are white-on-transparent masks, tinted by the current scene. */
export const BRANDS = [
  { name: 'Maverick Tours & Travels', src: maverick, ratio: 143 / 150, size: 0.62 },
  { name: 'Foodeza', src: foodeza, ratio: 342 / 150, size: 0.4 },
  { name: 'Al-Afir Perfumes', src: alafir, ratio: 116 / 150, size: 0.66 },
  { name: 'Brush', src: brush, ratio: 80 / 150, size: 0.62 },
  { name: 'Netsecis Academy', src: netsecis, ratio: 158 / 150, size: 0.62 },
  { name: 'Green Peas', src: greenpeas, ratio: 145 / 150, size: 0.62 },
  { name: 'mouse.in', src: mousein, ratio: 319 / 150, size: 0.36 },
  { name: 'Al Aqs', src: alaqs, ratio: 88 / 150, size: 0.66 },
];

export interface Service {
  id: string;
  title: string;
  short: string;
  color: string;
  description: string;
  listLabel: string;
  list: string[];
}

export const SERVICES: Service[] = [
  {
    id: 'landing',
    title: 'Landing Pages',
    short: 'a landing page',
    color: '#ff00ff',
    description: 'Clean, high-converting pages built around user experience and your business goals.',
    listLabel: 'The offer:',
    list: ['Starting from $100', 'Delivered in under 1 week', '3 concepts, 7 revisions', 'Fully responsive'],
  },
  {
    id: 'uiux',
    title: 'UI / UX Design',
    short: 'UI / UX design',
    color: '#ff4500',
    description: 'User journeys, wireframes and prototypes that turn complex ideas into effortless flows.',
    listLabel: 'Includes:',
    list: ['UX architecture', 'Wireframes', 'Interactive prototypes', 'Design systems'],
  },
  {
    id: 'app',
    title: 'Mobile Apps',
    short: 'a mobile app',
    color: '#fff000',
    description: 'End-to-end iOS, Android and dashboard products, from food ordering to school management.',
    listLabel: 'Includes:',
    list: ['iOS & Android UI', 'Dashboard systems', 'Component libraries', '8 published products'],
  },
  {
    id: 'web',
    title: 'Website Design',
    short: 'a website',
    color: '#0fe646',
    description: 'Responsive websites with sharp hierarchy, balanced type and a flow that holds on every screen.',
    listLabel: 'Includes:',
    list: ['Responsive layouts', 'Framer & web UI', 'Visual direction', '10 published interfaces'],
  },
  {
    id: 'brand',
    title: 'Brand Identity',
    short: 'a brand identity',
    color: '#1878ff',
    description: 'Logo marks, monograms and visual systems that give a business an unmistakable voice.',
    listLabel: 'Includes:',
    list: ['Logo & wordmark', 'Brand guidelines', 'Stationery systems', 'Brand boards'],
  },
  {
    id: 'print',
    title: 'Graphic & Print',
    short: 'graphics or print',
    color: '#ffffff',
    description: 'Campaigns, packaging and print collateral made in Illustrator, Photoshop and InDesign.',
    listLabel: 'Includes:',
    list: ['Packaging & print', 'Social campaigns', 'Editorial layouts', 'Posters & flyers'],
  },
];

export const BUDGETS = ['$100 to $300', '$300 to $750', '$750 to $2,000', '$2,000+', 'not decided yet'];

export interface Note {
  word: string;
  text: string;
  title: string;
  meta: string;
  /** Project id whose cover is used as the thumbnail. `0` uses the portrait. */
  thumb: number;
}

export const NOTES: Note[] = [
  {
    word: 'First',
    text: 'Logos, print, social media, packaging. Learning how a single visual composition can carry an entire brand story.',
    title: 'Graphic design',
    meta: 'Where it started',
    thumb: 25,
  },
  {
    word: 'Then',
    text: 'Interfaces, apps, dashboards, prototypes. Turning that visual instinct into usable, structured digital systems.',
    title: 'UI / UX design',
    meta: 'Where it grew',
    thumb: 16,
  },
  {
    word: 'Today',
    text: 'I bridge the two. Identity and interaction in one clear language: modern, clean, responsive and built around real human needs.',
    title: 'Both, together',
    meta: 'Where I am now',
    thumb: 13,
  },
  {
    word: 'Craft',
    text: 'Websites, mobile apps, dashboards and landing pages made with clarity first, turning rough concepts into products that perform.',
    title: 'UI / UX & product practice',
    meta: '10 web interfaces, 8 app products',
    thumb: 11,
  },
  {
    word: 'Voice',
    text: 'Logos, business cards, packaging and social visuals that give founders a memorable presence across screen and print.',
    title: 'Branding & graphic design',
    meta: '7 identity series, 70+ assets',
    thumb: 24,
  },
  {
    word: 'Promise',
    text: 'I love spending time on new creations, and I ensure professional, quality work delivered for every client.',
    title: 'Usama Raheem',
    meta: 'Karachi, Pakistan',
    thumb: 0,
  },
];

export const NUMBERS = [
  { value: '5+', label: 'Years in graphic design' },
  { value: '50+', label: 'Brands, from startups to established names' },
  { value: '25+', label: 'Projects published on Behance' },
  { value: '10', label: 'Web interfaces' },
  { value: '8', label: 'Mobile app & dashboard products' },
  { value: '7', label: 'Identity & portfolio series' },
];

export const EXPERIENCE = [
  { year: '2025', place: 'MSN Global IT Solutions', role: 'Video & motion for web and social' },
  { year: '2024', place: '82 Solutions', role: 'UI / UX design, including Arabic right-to-left interfaces' },
  { year: '2023', place: 'Stallyons Technologies', role: 'Prototypes, branding and user testing' },
  { year: '2022', place: 'Askari Technologies', role: 'Interface design and user research' },
  { year: '2022', place: 'Freelance', role: 'Independent projects for founders and small businesses' },
];

export const TOOLS = ['Figma', 'Illustrator', 'Photoshop', 'InDesign', 'Adobe XD', 'Framer', 'Premiere Pro'];
