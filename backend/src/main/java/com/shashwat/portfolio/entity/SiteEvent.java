package com.shashwat.portfolio.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

/** One visit or resume download, used for the admin dashboard. Stores no personal data. */
@Entity
@Table(name = "site_event", indexes = @Index(name = "idx_site_event_type_day", columnList = "event_type, event_day"))
public class SiteEvent {

    public static final String VISIT = "VISIT";
    public static final String RESUME_DOWNLOAD = "RESUME_DOWNLOAD";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_type", nullable = false, length = 40)
    private String type;
    @Column(name = "event_day", nullable = false)
    private LocalDate day;
    private Instant createdAt;

    protected SiteEvent() {}

    public SiteEvent(String type, LocalDate day) {
        this.type = type;
        this.day = day;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getType() { return type; }
    public LocalDate getDay() { return day; }
    public Instant getCreatedAt() { return createdAt; }
}
