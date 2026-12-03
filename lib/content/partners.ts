export interface PartnerConfigItem {
  id: string
  name: string
  role: string
  href: string
  accentColor: string
  logoSrc?: string
}

export const PROGRAMME_PARTNERS: PartnerConfigItem[] = [
  {
    id: "gdgoc-nsec",
    name: "GDGoC NSEC",
    role: "Organising Chapter · Netaji Subhash Engineering College",
    href: "https://gdg.community.dev/",
    accentColor: "#4285f4",
  },
  {
    id: "nsec",
    name: "Netaji Subhash Engineering College",
    role: "Host Institution · Kolkata",
    href: "https://www.nsec.ac.in/",
    accentColor: "#34a853",
    logoSrc: "/partners/nsec.png",
  },
  {
    id: "google-developers",
    name: "Google for Developers",
    role: "Ecosystem & Learning Philosophy",
    href: "https://developers.google.com/",
    accentColor: "#ea4335",
    logoSrc: "/partners/google-developers.png",
  },
  {
    id: "ctfd",
    name: "CTFd",
    role: "Capstone Mini CTF Platform",
    href: "https://ctfd.io/",
    accentColor: "#fbbc05",
    logoSrc: "/partners/ctfd.png",
  },
  {
    id: "owasp",
    name: "OWASP",
    role: "Web Application Security Standards",
    href: "https://owasp.org/",
    accentColor: "#4285f4",
    logoSrc: "/partners/owasp.png",
  },
]
