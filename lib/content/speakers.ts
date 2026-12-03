export interface SeminarSpeaker {
  id: string
  weekNumber: number
  name: string
  title: string
  handle: string
  status: string
  statusColor: string
  avatarUrl: string
}

export const SEMINAR_SPEAKERS: SeminarSpeaker[] = [
  {
    id: "speaker-week-1",
    weekNumber: 1,
    name: "Speaker TBD",
    title: "Security Consultant · Week 1",
    handle: "week1-understand",
    status: "Week 1",
    statusColor: "#4285f4",
    avatarUrl: "/images/speakers/speaker-1.svg",
  },
  {
    id: "speaker-week-2",
    weekNumber: 2,
    name: "Speaker TBD",
    title: "OSINT Researcher · Week 2",
    handle: "week2-investigate",
    status: "Week 2",
    statusColor: "#34a853",
    avatarUrl: "/images/speakers/speaker-2.svg",
  },
  {
    id: "speaker-week-3",
    weekNumber: 3,
    name: "Speaker TBD",
    title: "AppSec Engineer · Week 3",
    handle: "week3-test",
    status: "Week 3",
    statusColor: "#fbbc05",
    avatarUrl: "/images/speakers/speaker-3.svg",
  },
  {
    id: "speaker-week-4",
    weekNumber: 4,
    name: "Speaker TBD",
    title: "Bug Bounty Hunter · Week 4",
    handle: "week4-compete",
    status: "Week 4",
    statusColor: "#ea4335",
    avatarUrl: "/images/speakers/speaker-4.svg",
  },
]
