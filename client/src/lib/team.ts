// The team shown on /why-places, also used for its structured data
// (aboutPageSchema). Names, titles and photos only: no invented experience.

export interface TeamMember {
  name: string;
  title: string;
  image: string;
  objectPosition?: string;
}

export const TEAM: TeamMember[] = [
  // Founders
  { name: "Ahmed Eslam", title: "Co-Founder", image: "/images/optimized/why-places/Ahmed Eslam.JPG" },
  { name: "Mohamed Safwat", title: "Co-Founder", image: "/images/optimized/why-places/Mohamed Safwat .JPG", objectPosition: "center 25%" },
  // Senior leadership
  { name: "Omar Gamal", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Omar Gamal.JPG", objectPosition: "center 25%" },
  // Senior consultants
  { name: "Abdelrhman Younis", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Abdelrahman Younes.JPG" },
  { name: "Ahmed Ali", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Ahmed Ali.JPG" },
  { name: "Ibrahim Samir", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Ebrahim Samir .jpeg" },
  { name: "Mohamed Mohsen", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Mohamed Mohsen .JPG" },
  { name: "Mostafa Ezzat", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Mostafa Ezzat.JPG" },
  { name: "Abdallah Sleem", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Abdallah Sleem - senior corporate consultant _ 4  transactions - Celebrating exceptional performance and commitment throughout 2025..JPG" },
  { name: "Youssef Safwat", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Youssef Safwa.JPG" },
  { name: "Mohamed Eid", title: "Senior Corporate Consultant", image: "/images/optimized/why-places/Mohamed Eid.JPG" },
  // Consultants
  { name: "Ahmed Khaled", title: "Senior Sales Consultant", image: "/images/optimized/why-places/Ahmed Khaled .JPG" },
  { name: "Dalia Ramadan", title: "Real Estate & Corporate Leasing Consultant", image: "/images/optimized/why-places/Dalia Ramadan.jpeg" },
  { name: "Youssef Hosny", title: "Corporate Consultant", image: "/images/optimized/why-places/Youssef Hussni.JPG" },
  { name: "Mohamed Sami", title: "Corporate Consultant", image: "/images/optimized/why-places/Mohamed Sami.JPG" },
  { name: "Ahmed Amr", title: "Corporate Consultant", image: "/images/optimized/why-places/Ahmed Amr .JPG" },
  { name: "Anas Harirah", title: "Corporate Consultant", image: "/images/optimized/why-places/Anas Harira.JPG" },
  { name: "Abdelrhman Salah", title: "Corporate Consultant", image: "/images/optimized/why-places/Abdelrahman Salah .JPG" },
  { name: "Ahmed Medhat", title: "Corporate Consultant", image: "/images/optimized/why-places/Ahmed Medhat.JPG" },
  { name: "Zeyad Medhat", title: "Senior Sales", image: "/images/optimized/why-places/Zeyad Medhat .JPG" },
  { name: "Mohamed Khaled", title: "Real Estate Advisor", image: "/images/optimized/why-places/Mohamed Khaled.JPG" },
];

/** Anchor of a person's card, e.g. "omar-gamal". Founders' ids match blog-authors.ts. */
export const teamId = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");
