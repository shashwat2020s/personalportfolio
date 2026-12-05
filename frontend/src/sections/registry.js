import TextSection from './TextSection.jsx';
import TimelineSection from './TimelineSection.jsx';
import SkillsSection from './SkillsSection.jsx';
import ProjectsSection from './ProjectsSection.jsx';
import CardsSection from './CardsSection.jsx';
import StatsSection from './StatsSection.jsx';
import QuotesSection from './QuotesSection.jsx';

/**
 * Maps a section type from the backend (SectionType enum) to the component that renders it.
 * To add a new layout: add the enum value in Spring Boot, then register a component here.
 */
export const sectionRenderers = {
  TEXT: TextSection,
  TIMELINE: TimelineSection,
  SKILLS: SkillsSection,
  PROJECTS: ProjectsSection,
  CARDS: CardsSection,
  STATS: StatsSection,
  QUOTES: QuotesSection,
};

/** Shown in the admin panel so you know which fields each layout uses. */
export const sectionTypeHelp = {
  TEXT: 'Paragraphs from "Content" (blank line = new paragraph). Items are optional highlight cards.',
  TIMELINE: 'Experience / education. Item: title, subtitle (company), period, location, bullet points, tags, highlight.',
  SKILLS: 'Skill groups. Item: title = group name, tags = comma separated skills.',
  PROJECTS: 'Project cards. Item: title, subtitle, bullet points, tags = tech stack, link, image, highlight badge.',
  CARDS: 'Generic cards (certifications, awards, services). Item: title, subtitle, description, link, image.',
  STATS: 'Animated numbers. Item: highlight = value (e.g. 20+), title = label.',
  QUOTES: 'Testimonials / recommendations. Item: description = the quote, title = person, subtitle = their role, image = their photo URL.',
};
