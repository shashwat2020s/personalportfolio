package com.shashwat.portfolio.config;

import com.shashwat.portfolio.entity.Profile;
import com.shashwat.portfolio.entity.Section;
import com.shashwat.portfolio.entity.SectionItem;
import com.shashwat.portfolio.entity.SectionType;
import com.shashwat.portfolio.repository.ProfileRepository;
import com.shashwat.portfolio.repository.ResumeFileRepository;
import com.shashwat.portfolio.repository.SectionRepository;
import com.shashwat.portfolio.service.ResumeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;

/**
 * Fills an empty database with the content of the resume. It only runs when the tables are empty,
 * so everything you change from the admin panel afterwards is kept.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ProfileRepository profiles;
    private final SectionRepository sections;
    private final ResumeFileRepository resumes;
    private final ResumeService resumeService;
    private final JdbcTemplate jdbc;

    public DataSeeder(ProfileRepository profiles, SectionRepository sections,
                      ResumeFileRepository resumes, ResumeService resumeService, JdbcTemplate jdbc) {
        this.profiles = profiles;
        this.sections = sections;
        this.resumes = resumes;
        this.resumeService = resumeService;
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void run(String... args) throws IOException {
        allowNewSectionTypes();
        if (profiles.count() == 0) seedProfile();
        if (sections.count() == 0) seedSections();
        if (resumes.count() == 0) seedResume();
    }

    private void seedProfile() {
        Profile p = new Profile();
        p.setFullName("Shashwat Shukla");
        p.setHeadline("Software Developer");
        p.setRoles("Full Stack Java Developer,Spring Boot Engineer,React.js Developer,REST API Architect");
        p.setTagline("I build end-to-end web applications with Spring Boot and React.js: secure REST APIs, "
                + "PostgreSQL data layers and responsive multi-role dashboards.");
        p.setEmail("shashwatshukla13557@gmail.com");
        p.setPhone("+91 8005335255");
        p.setLocation("India");
        p.setLinkedinUrl("https://www.linkedin.com/in/shashwatshukla");
        p.setGithubUrl("https://github.com/shashwatshukla2020");
        p.setAvailableForWork(true);
        p.setAccentTheme("aurora");
        profiles.save(p);
        log.info("Seeded profile");
    }

    private void seedSections() {
        int order = 1;

        Section about = section("About Me", "Who I am", "about", SectionType.TEXT, order++);
        about.setContent("""
                I'm a Full Stack Java Developer with commercial experience delivering end-to-end web applications using Spring Boot and React.js.

                I'm skilled in RESTful API design and integration, JWT / OAuth 2.0 authentication, microservice-oriented architecture and PostgreSQL / SQL data layers, with a track record of building responsive, multi-role dashboards and production-grade backend modules within Agile teams.""");
        sections.save(about);

        Section stats = section("At a Glance", "Impact in numbers", "impact", SectionType.STATS, order++);
        stats.setShowInNav(false);
        stats.addItem(item("Colleges running my ERP modules", null, null, null, null, "20+"));
        stats.addItem(item("Critical bugs resolved", null, null, null, null, "100+"));
        stats.addItem(item("System uptime maintained", null, null, null, null, "100%"));
        stats.addItem(item("Less unauthorized API access (MealFlow)", null, null, null, null, "90%"));
        sections.save(stats);

        Section exp = section("Experience", "Where I've worked", "experience", SectionType.TIMELINE, order++);
        SectionItem saral = item("Software Developer", "Saral ERP Solutions Pvt Ltd.", "08/2024 - Present", """
                Designed and developed backend modules and multi-layer application components for ERP portals across 20+ colleges, covering requirement analysis through deployment.
                Troubleshot and debugged production issues while maintaining 100% system uptime, proactively monitoring applications and resolving performance issues.
                Identified and resolved 100+ critical bugs through systematic testing and debugging, improving application stability and reliability.
                Collaborated with a 5-8 person cross-functional team of developers, QA engineers and stakeholders in an Agile, iterative delivery model.""",
                "Java,Spring Boot,ASP.NET,SQL Server,REST APIs,Agile", null);
        exp.addItem(saral);
        sections.save(exp);

        Section skills = section("Skills", "My toolbox", "skills", SectionType.SKILLS, order++);
        skills.addItem(item("Programming Languages", null, null, null, "Java,C#,Python,JavaScript", null));
        skills.addItem(item("APIs & Backend", null, null, null, "RESTful API Design,Spring Boot,ASP.NET,JWT,OAuth 2.0,Webhooks", null));
        skills.addItem(item("Frontend", null, null, null, "React.js,Responsive Dashboards,JavaScript", null));
        skills.addItem(item("Core Java & OOP", null, null, null, "OOP,Data Structures,Collections,Streams", null));
        skills.addItem(item("Databases", null, null, null, "SQL,PostgreSQL,MySQL,SQL Server,ADO.NET", null));
        skills.addItem(item("Architecture & Design", null, null, null, "Microservices,MVC,Client-Server,Design Patterns,Multi-Layer Design", null));
        skills.addItem(item("Practices", null, null, null, "Full SDLC,Agile,Troubleshooting & Debugging,Manual Testing", null));
        skills.addItem(item("Tools", null, null, null, "Git,GitHub,Visual Studio,Postman", null));
        sections.save(skills);

        Section projects = section("Projects", "Things I've built", "projects", SectionType.PROJECTS, order++);
        SectionItem mealflow = item("MealFlow", "Full-stack multi-role meal subscription platform", null, """
                Full-stack, multi-role application (subscriptions, meal scheduling, order tracking, delivery) for 3+ user roles using a modular, microservice-oriented architecture.
                Secure JWT authentication and RBAC, reducing unauthorized API access by nearly 90%.
                REST APIs integrated across application logic, payment gateway and webhook notifications, all validated via Postman.
                Responsive React.js dashboards with real-time order-status updates across all 3 user roles.""",
                "Spring Boot,React.js,PostgreSQL,JWT,Microservices", "Featured");
        projects.addItem(mealflow);
        SectionItem crypto = item("Document Encryption / Decryption", "Secure document encryption tool", null, """
                Developed a secure document encryption tool in Java, boosting operational efficiency by 45%.
                User-friendly UI that improved accessibility by 60%.""",
                "Java,Cryptography,NetBeans", null);
        crypto.setLinkUrl("https://github.com/shashwatshukla2020");
        crypto.setLinkLabel("GitHub");
        projects.addItem(crypto);
        SectionItem attendance = item("Employee Attendance Management System", "Face-recognition attendance platform", null, """
                Implemented 3 attendance capture methods: live face recognition, manual entry and bulk import.
                Used ADO.NET and pyodbc to integrate Python components with SQL Server.""",
                "ASP.NET,C#,Python,SQL Server", null);
        attendance.setLinkUrl("https://github.com/shashwatshukla2020");
        attendance.setLinkLabel("GitHub");
        projects.addItem(attendance);
        sections.save(projects);

        Section certs = section("Certifications", "Credentials", "certifications", SectionType.CARDS, order++);
        certs.addItem(item("Java", "HackerRank", null,
                "Certification affirming a strong foundation in Java programming.", "Java", null));
        certs.addItem(item("Introduction to Cyber Security", "Cisco", null,
                "Certification covering Cyber Security fundamentals.", "Security", null));
        sections.save(certs);

        Section edu = section("Education", "Where I studied", "education", SectionType.TIMELINE, order);
        SectionItem btech = item("B.Tech in Computer Science and Engineering (AI)",
                "Meerut Institute of Engineering and Technology", "2020 - 2024", null, null, "CGPA 7.8");
        btech.setLocation("Meerut, U.P.");
        edu.addItem(btech);
        sections.save(edu);

        log.info("Seeded {} sections from the resume", order);
    }

    /**
     * Hibernate adds a CHECK constraint listing the enum values when it first creates the table,
     * and never updates it. Dropping it lets new SectionType values (like QUOTES) be saved.
     */
    private void allowNewSectionTypes() {
        try {
            jdbc.execute("ALTER TABLE section DROP CONSTRAINT IF EXISTS section_type_check");
        } catch (Exception e) {
            log.debug("Could not drop section_type_check: {}", e.getMessage());
        }
    }

    private void seedResume() throws IOException {
        ClassPathResource pdf = new ClassPathResource("seed/resume.pdf");
        if (!pdf.exists()) return;
        try (InputStream in = pdf.getInputStream()) {
            resumeService.replace("Shashwat_Shukla_Resume.pdf", "application/pdf", in.readAllBytes());
        }
        log.info("Seeded resume PDF");
    }

    private static Section section(String title, String subtitle, String slug, SectionType type, int order) {
        Section s = new Section();
        s.setTitle(title);
        s.setSubtitle(subtitle);
        s.setSlug(slug);
        s.setType(type);
        s.setDisplayOrder(order);
        return s;
    }

    private int itemCounter = 0;

    private SectionItem item(String title, String subtitle, String period, String description, String tags, String highlight) {
        SectionItem i = new SectionItem();
        i.setTitle(title);
        i.setSubtitle(subtitle);
        i.setPeriod(period);
        i.setDescription(description == null ? null : description.strip());
        i.setTags(tags);
        i.setHighlight(highlight);
        i.setDisplayOrder(++itemCounter);
        return i;
    }
}
