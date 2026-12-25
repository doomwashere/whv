import { SiteContent } from '../types/content';

export const DEFAULT_CONTENT: SiteContent = {
  hero: {
    badge: '15+ Years Collective Experience • Bengaluru',
    brandTitle: 'WHITE HORSE VENTURES',
    headlineMain: 'Building Trust.',
    headlineAccent: 'Creating Value.',
    headlineEnd: 'Driving Growth.',
    subtitle:
      'Curated residential, commercial, and plotted real estate mandates across Bengaluru’s fastest-growing corridors.',
    stat1Value: '15+ Yrs',
    stat1Label: 'Industry Pedigree',
    stat2Value: '18 Mandates',
    stat2Label: '9 Ongoing • 9 Past',
    stat3Value: '100% Clear',
    stat3Label: 'RERA Verified',
  },
  contact: {
    advisoryPhone: '+91 63629 06329',
    advisoryPhoneRaw: '916362906329',
    directPhone: '+91 97429 90000',
    directPhoneRaw: '919742990000',
    email: 'info.whitehorseventures@gmail.com',
    ccEmail: 'info@whitehorseventures.in',
    addressTitle: 'RK Hegde Nagar HQ:',
    addressFull: '#41, 2nd Floor, 80 Ft Road, MCECHS Layout, Bengaluru – 560077',
    googleMapsUrl: 'https://maps.app.goo.gl/rfCbe2WvMcx8BxND9',
    instagramUrl: 'https://www.instagram.com/whitehorseventures',
    facebookUrl: 'https://www.facebook.com/share/1D7616779g/?mibextid=wwXIfr',
    whatsappNumber: '916362906329',
  },
  projects: [
    // 9 ONGOING PROJECTS
    {
      id: 'futurity-homes',
      name: 'Futurity Homes',
      status: 'Ongoing',
      category: 'Smart Residential',
      corridor: 'North Bengaluru',
      tag: 'Active Mandate',
      metrics: '2 & 3 BHK Smart Residences',
      description:
        'Next-generation residential enclave designed for modern families in North Bengaluru’s high-appreciation growth corridor.',
      image:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'royal-crest',
      name: 'Royal Crest',
      status: 'Ongoing',
      category: 'Luxury High-Rise',
      corridor: 'Hebbal – Thanisandra',
      tag: 'Signature Launch',
      metrics: '3 & 4 BHK Sky Residences',
      description:
        'Elevated architectural living with double-height sky decks, curated clubhouse amenities, and panoramic city views.',
      image:
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'secret-grove',
      name: 'Secret Grove',
      status: 'Ongoing',
      category: 'Nature Plotted & Villas',
      corridor: 'Devanahalli Corridor',
      tag: 'Eco-Luxury',
      metrics: 'Boutique Villa Plots',
      description:
        'Verdant, tree-lined gated community blending serene botanical landscapes with seamless international airport connectivity.',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'siena-earth',
      name: 'Siena Earth',
      status: 'Ongoing',
      category: 'Sustainable Living',
      corridor: 'Yelahanka Extension',
      tag: 'Green Mandate',
      metrics: 'Earth-Inspired Townhomes',
      description:
        'Climate-responsive residences crafted with natural terracotta textures, cross-ventilated layouts, and lush courtyards.',
      image:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'tranquil-hills',
      name: 'Tranquil Hills',
      status: 'Ongoing',
      category: 'Hillview Enclave',
      corridor: 'Nandi Foothills',
      tag: 'Weekend & Primary',
      metrics: 'Luxury Estates & Villas',
      description:
        'Low-density hillside sanctuary offering resort-grade wellness spaces and strong long-term capital appreciation.',
      image:
        'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'urban-x',
      name: 'Urban X',
      status: 'Ongoing',
      category: 'Mixed-Use Urban',
      corridor: 'IT Investment Belt',
      tag: 'High Rental Yield',
      metrics: 'Executive Suites & Retail',
      description:
        'High-velocity urban living tailored for tech professionals and strategic investors seeking resilient rental yields.',
      image:
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'dh-fortune-residence',
      name: 'DH Fortune Residence',
      status: 'Ongoing',
      category: 'Premium Apartments',
      corridor: 'RK Hegde Nagar',
      tag: 'Fast-Selling',
      metrics: 'Spacious 2 & 3 BHK',
      description:
        'Vastu-compliant contemporary apartments with premium specifications and direct proximity to Manyata Tech Park.',
      image:
        'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'garuda-enclave',
      name: 'Garuda Enclave',
      status: 'Ongoing',
      category: 'Gated Community',
      corridor: 'Hennur Main Road',
      tag: 'Exclusive Mandate',
      metrics: 'Boutique Residential Block',
      description:
        'Thoughtfully proportioned residences offering privacy, rooftop leisure zones, and effortless urban commuting.',
      image:
        'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'slv-balaji-homes',
      name: 'SLV Balaji Homes',
      status: 'Ongoing',
      category: 'Family Residences',
      corridor: 'North-East Bengaluru',
      tag: 'Ready-to-Book',
      metrics: 'Value-Driven 2 & 3 BHK',
      description:
        'Dependable construction quality paired with transparent documentation and family-centric neighborhood conveniences.',
      image:
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=85',
    },

    // 9 PAST / COMPLETED PROJECTS
    {
      id: 'elegancy',
      name: 'Elegancy',
      status: 'Completed',
      category: 'Boutique Luxury',
      corridor: 'Bengaluru North',
      tag: '100% Sold Out',
      metrics: 'Delivered On Schedule',
      description:
        'A landmark residential mandate successfully marketed and handed over to discerning homeowners.',
      image: '/projects/elegancy.jpg',
    },
    {
      id: 'topaz-terraces',
      name: 'Topaz Terraces',
      status: 'Completed',
      category: 'Terrace Apartments',
      corridor: 'Outer Ring Corridor',
      tag: 'Delivered',
      metrics: 'Full Occupancy Achieved',
      description:
        'Architectural terrace homes celebrated for expansive sit-outs and rapid sales absorption.',
      image: '/projects/topaz-terraces.jpg',
    },
    {
      id: 'avalon-homes',
      name: 'Avalon Homes',
      status: 'Completed',
      category: 'Premium Residential',
      corridor: 'Growth Corridor',
      tag: 'Delivered',
      metrics: '100% Handed Over',
      description:
        'Modern community living delivered with complete buyer satisfaction and strong secondary market appreciation.',
      image:
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85',
    },
    {
      id: 'villa-pavilion',
      name: 'Villa Pavilion',
      status: 'Completed',
      category: 'Signature Villas',
      corridor: 'North Bengaluru',
      tag: 'Sold Out Mandate',
      metrics: 'Exclusive Villa Enclave',
      description:
        'Private luxury villas curated for high-net-worth families seeking timeless architecture and privacy.',
      image: '/projects/villa-pavilion.jpg',
    },
    {
      id: 'garden-residency',
      name: 'Garden Residency',
      status: 'Completed',
      category: 'Green Community',
      corridor: 'Bengaluru East',
      tag: 'Delivered',
      metrics: 'Thriving Community',
      description:
        'Landscaped residential enclave combining central garden courts with functional family floorplans.',
      image: '/projects/garden-residency.jpg',
    },
    {
      id: 'sruthika-springfields',
      name: 'Shruthika Springfields',
      status: 'Completed',
      category: 'Residential Layout',
      corridor: 'North Bengaluru',
      tag: 'Delivered',
      metrics: '100% Inventory Sold',
      description:
        'Strategically positioned residential development achieving benchmark sales velocity from launch to closure.',
      image: '/projects/sruthika-springfields.jpg',
    },
    {
      id: 'srushti-enclave',
      name: 'Srushti Enclave',
      status: 'Completed',
      category: 'Urban Apartments',
      corridor: 'Karanth Nagar Belt',
      tag: 'Delivered',
      metrics: '100% Occupied',
      description:
        'Well-connected urban homes that delivered exceptional value to early-stage homebuyers and investors.',
      image: '/projects/srushti-enclave.jpg',
    },
    {
      id: 'visalakshi-prakruthi',
      name: 'Visalakshi Prakruthi',
      status: 'Completed',
      category: 'Eco-Residential',
      corridor: 'Green Belt Bengaluru',
      tag: 'Delivered',
      metrics: 'Successful Handover',
      description:
        'Nature-focused community recognized for clear titles, serene surroundings, and lasting resident trust.',
      image: '/projects/visalakshi-prakruthi.jpg',
    },
    {
      id: 'meda-greens',
      name: 'Meda Greens',
      status: 'Completed',
      category: 'Gated Enclave',
      corridor: 'Bengaluru Corridor',
      tag: 'Delivered',
      metrics: '100% Sold Out',
      description:
        'A flagship completed project demonstrating White Horse Ventures’ end-to-end sales and CRM execution.',
      image: '/projects/meda-greens.jpg',
    },
  ],
  corridors: [
    {
      primary: 'North Bengaluru',
      accent: 'Sky Residences',
      projectRef: 'Royal Crest',
    },
    {
      primary: 'Devanahalli',
      accent: 'Villa Plots',
      projectRef: 'Secret Grove',
    },
    {
      primary: '100% RERA & Title',
      accent: 'Verified Mandates',
      projectRef: 'Futurity Homes',
    },
    {
      primary: 'Grade-A Commercial',
      accent: '& Retail Assets',
      projectRef: 'Urban X',
    },
    {
      primary: 'Yelahanka & Nandi',
      accent: 'Hill Estates',
      projectRef: 'Tranquil Hills',
    },
    {
      primary: 'RK Hegde Nagar',
      accent: 'Signature Homes',
      projectRef: 'DH Fortune Residence',
    },
    {
      primary: 'Exclusive Builder',
      accent: 'Sales Mandates',
      projectRef: 'Garuda Enclave',
    },
  ],
  pillars: [
    {
      id: '01',
      title: 'Project Mandates',
      tag: 'Exclusive Developer Sales',
      summary: 'End-to-end mandate execution, velocity strategy & on-site closing teams.',
      image:
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: '02',
      title: 'Luxury Residential',
      tag: 'Villas, Plots & Sky Homes',
      summary: 'Curated residential developments across North, East & South Bengaluru.',
      image:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: '03',
      title: 'Commercial Assets',
      tag: 'Grade-A Office & Retail',
      summary: 'High-yield commercial spaces and pre-leased investment opportunities.',
      image:
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: '04',
      title: '100% Title Diligence',
      tag: 'RERA & Legal Clarity',
      summary: 'Strict developer verification so every transaction is transparent and secure.',
      image:
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: '05',
      title: 'Growth Advisory',
      tag: '15+ Years Market Pedigree',
      summary: 'Data-backed capital appreciation guidance across emerging corridors.',
      image:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85',
    },
    {
      id: '06',
      title: 'Client Concierge',
      tag: 'Site Visits to Registration',
      summary: 'Dedicated advisory from private walkthroughs to home-loan closure.',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85',
    },
  ],
};
