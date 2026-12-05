package com.shashwat.portfolio.controller;

import com.shashwat.portfolio.dto.ContactDtos.ContactRequest;
import com.shashwat.portfolio.dto.ProfileDto;
import com.shashwat.portfolio.dto.ResumeInfo;
import com.shashwat.portfolio.dto.SectionDto;
import com.shashwat.portfolio.entity.ContactMessage;
import com.shashwat.portfolio.entity.ResumeFile;
import com.shashwat.portfolio.repository.ContactMessageRepository;
import com.shashwat.portfolio.entity.SiteEvent;
import com.shashwat.portfolio.entity.StoredFile;
import com.shashwat.portfolio.service.NotFoundException;
import com.shashwat.portfolio.service.PhotoService;
import com.shashwat.portfolio.service.StatsService;
import org.springframework.http.CacheControl;
import java.time.Duration;
import com.shashwat.portfolio.service.ProfileService;
import com.shashwat.portfolio.service.ResumeService;
import com.shashwat.portfolio.service.SectionService;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final ProfileService profileService;
    private final SectionService sectionService;
    private final ResumeService resumeService;
    private final ContactMessageRepository messages;
    private final PhotoService photoService;
    private final StatsService statsService;

    public PublicController(ProfileService profileService, SectionService sectionService,
                            ResumeService resumeService, ContactMessageRepository messages,
                            PhotoService photoService, StatsService statsService) {
        this.profileService = profileService;
        this.sectionService = sectionService;
        this.resumeService = resumeService;
        this.messages = messages;
        this.photoService = photoService;
        this.statsService = statsService;
    }

    @GetMapping("/photo")
    public ResponseEntity<byte[]> photo() {
        StoredFile file = photoService.current().orElseThrow(() -> new NotFoundException("No photo uploaded"));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                .body(file.getData());
    }

    /** Called once per browser session by the site, for the visitor counter in the admin dashboard. */
    @PostMapping("/track/visit")
    public ResponseEntity<Void> trackVisit() {
        statsService.record(SiteEvent.VISIT);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/profile")
    public ProfileDto profile() {
        return profileService.get();
    }

    @GetMapping("/sections")
    public List<SectionDto> sections() {
        return sectionService.visibleSections();
    }

    @GetMapping("/resume/info")
    public ResumeInfo resumeInfo() {
        return resumeService.info();
    }

    @GetMapping("/resume")
    public ResponseEntity<byte[]> downloadResume() {
        ResumeFile file = resumeService.current().orElseThrow(() -> new NotFoundException("No resume uploaded yet"));
        statsService.record(SiteEvent.RESUME_DOWNLOAD);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(file.getFileName(), StandardCharsets.UTF_8).build().toString()
                        .replaceFirst("filename=\"[^\"]*\"", "filename=\"" + asciiName(file.getFileName()) + "\""))
                .body(file.getData());
    }

    /** Plain ASCII fallback name for old browsers; modern ones use the UTF-8 filename* value. */
    private static String asciiName(String name) {
        return name.replaceAll("[^A-Za-z0-9._-]", "_");
    }

    @PostMapping("/contact")
    public Map<String, String> contact(@Valid @RequestBody ContactRequest req) {
        ContactMessage m = new ContactMessage();
        m.setName(req.name().trim());
        m.setEmail(req.email().trim());
        m.setMessage(req.message().trim());
        messages.save(m);
        return Map.of("status", "received");
    }
}
