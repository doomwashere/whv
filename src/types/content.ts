export interface ProjectItem {
  id: string;
  name: string;
  status: 'Ongoing' | 'Completed';
  category: string;
  corridor: string;
  tag: string;
  metrics: string;
  description: string;
  image: string;
}

export interface ContactInfo {
  advisoryPhone: string;
  advisoryPhoneRaw: string;
  directPhone: string;
  directPhoneRaw: string;
  email: string;
  ccEmail: string;
  addressTitle: string;
  addressFull: string;
  googleMapsUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  whatsappNumber: string;
}

export interface HeroContent {
  badge: string;
  brandTitle: string;
  headlineMain: string;
  headlineAccent: string;
  headlineEnd: string;
  subtitle: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
}

export interface CorridorItem {
  primary: string;
  accent: string;
  projectRef: string;
}

export interface PillarItem {
  id: string;
  title: string;
  tag: string;
  summary: string;
  image: string;
}

export interface SiteContent {
  projects: ProjectItem[];
  contact: ContactInfo;
  hero: HeroContent;
  corridors: CorridorItem[];
  pillars: PillarItem[];
  lastUpdated?: string;
}
