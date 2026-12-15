export type TeamMember = {
  id: string;
  number: string;
  name: string;
  designation: string;
  description: string;
  initials: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  portfolio?: string;
  whatsapp?: string;
};

export const team: TeamMember[] = [
  {
    id: "annamalai",
    number: "01",
    name: "M. RM. Annamalai",
    designation: "Business Development & Client Management",
    description:
      "Owns new partnerships and client relationships end-to-end — turning every conversation into long-term, measurable growth.",
    initials: "ANNA",
    image: "/images/team/annamalai.jpeg",
    imageAlt: "Portrait of M. RM Annamalai",
    imagePosition: "center 70%",
    portfolio: "https://connectwithannamalai.vercel.app/",
    whatsapp: "919363973591",
  },
  {
    id: "ram-viswanath",
    number: "02",
    name: "V. Ram Viswanath",
    designation: "Creative Director",
    description:
      "Leads creative strategy and brand storytelling — crafting visuals and narratives that captivate audiences and drive engagement.",
    initials: "VISWANATH",
    image: "/images/team/ram-viswanath.png",
    imageAlt: "Portrait of V. Ram Viswanath",
    whatsapp: "918056353850",
  },
];
