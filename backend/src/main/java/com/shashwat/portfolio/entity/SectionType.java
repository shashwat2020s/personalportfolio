package com.shashwat.portfolio.entity;

/**
 * Decides how the frontend renders a section. Add a new value here and a matching
 * renderer in the React app (src/sections) to introduce a brand-new layout.
 */
public enum SectionType {
    /** Free text paragraphs (uses Section.content). */
    TEXT,
    /** Vertical timeline: experience, education, journey. */
    TIMELINE,
    /** Skill groups: item.title = group name, item.tags = skills. */
    SKILLS,
    /** Project cards with tech tags and links. */
    PROJECTS,
    /** Generic cards: certifications, achievements, services. */
    CARDS,
    /** Big animated numbers: item.highlight = value, item.title = label. */
    STATS,
    /** Testimonials / recommendations: item.description = quote, title = person, subtitle = role. */
    QUOTES
}
