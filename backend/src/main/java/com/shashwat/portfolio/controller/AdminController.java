package com.shashwat.portfolio.controller;

import com.shashwat.portfolio.dto.ContactDtos.ContactMessageDto;
import com.shashwat.portfolio.dto.ProfileDto;
import com.shashwat.portfolio.dto.ResumeInfo;
import com.shashwat.portfolio.dto.SectionDto;
import com.shashwat.portfolio.dto.SectionItemDto;
import com.shashwat.portfolio.entity.SectionType;
import com.shashwat.portfolio.repository.ContactMessageRepository;
import com.shashwat.portfolio.dto.StatsDto;
import com.shashwat.portfolio.service.NotFoundException;
import com.shashwat.portfolio.service.PhotoService;
import com.shashwat.portfolio.service.StatsService;
import java.util.Map;
import com.shashwat.portfolio.service.ProfileService;
import com.shashwat.portfolio.service.ResumeService;
import com.shashwat.portfolio.service.SectionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProfileService profileService;
    private final SectionService sectionService;
    private final ResumeService resumeService;
    private final ContactMessageRepository messages;
    private final PhotoService photoService;
    private final StatsService statsService;

    public AdminController(ProfileService profileService, SectionService sectionService,
                           ResumeService resumeService, ContactMessageRepository messages,
                           PhotoService photoService, StatsService statsService) {
        this.profileService = profileService;
        this.sectionService = sectionService;
        this.resumeService = resumeService;
        this.messages = messages;
        this.photoService = photoService;
        this.statsService = statsService;
    }

    @GetMapping("/stats")
    public StatsDto stats() {
        return statsService.stats();
    }

    // ---- Photo ----
    @PostMapping("/photo")
    public Map<String, Long> uploadPhoto(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");
        String name = file.getOriginalFilename() == null ? "photo" : file.getOriginalFilename();
        return Map.of("photoVersion", photoService.replace(name, file.getContentType(), file.getBytes()));
    }

    @DeleteMapping("/photo")
    public ResponseEntity<Void> deletePhoto() {
        photoService.delete();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/section-types")
    public List<SectionType> sectionTypes() {
        return Arrays.asList(SectionType.values());
    }

    // ---- Profile ----
    @PutMapping("/profile")
    public ProfileDto updateProfile(@Valid @RequestBody ProfileDto dto) {
        return profileService.update(dto);
    }

    // ---- Sections ----
    @GetMapping("/sections")
    public List<SectionDto> sections() {
        return sectionService.allSections();
    }

    @PostMapping("/sections")
    public SectionDto createSection(@Valid @RequestBody SectionDto dto) {
        return sectionService.create(dto);
    }

    @PutMapping("/sections/{id}")
    public SectionDto updateSection(@PathVariable Long id, @Valid @RequestBody SectionDto dto) {
        return sectionService.update(id, dto);
    }

    @DeleteMapping("/sections/{id}")
    public ResponseEntity<Void> deleteSection(@PathVariable Long id) {
        sectionService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/sections/reorder")
    public List<SectionDto> reorderSections(@RequestBody List<Long> orderedIds) {
        return sectionService.reorder(orderedIds);
    }

    // ---- Items ----
    @PostMapping("/sections/{sectionId}/items")
    public SectionItemDto addItem(@PathVariable Long sectionId, @RequestBody SectionItemDto dto) {
        return sectionService.addItem(sectionId, dto);
    }

    @PutMapping("/sections/{sectionId}/items/reorder")
    public SectionDto reorderItems(@PathVariable Long sectionId, @RequestBody List<Long> orderedIds) {
        return sectionService.reorderItems(sectionId, orderedIds);
    }

    @PutMapping("/items/{id}")
    public SectionItemDto updateItem(@PathVariable Long id, @RequestBody SectionItemDto dto) {
        return sectionService.updateItem(id, dto);
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        sectionService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Resume ----
    @PostMapping("/resume")
    public ResumeInfo uploadResume(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");
        String name = file.getOriginalFilename() == null ? "resume.pdf" : file.getOriginalFilename();
        return resumeService.replace(name, file.getContentType(), file.getBytes());
    }

    // ---- Messages ----
    @GetMapping("/messages")
    public List<ContactMessageDto> messages() {
        return messages.findAllByOrderByCreatedAtDesc().stream().map(ContactMessageDto::from).toList();
    }

    @PutMapping("/messages/{id}/seen")
    @Transactional
    public ContactMessageDto markSeen(@PathVariable Long id) {
        var m = messages.findById(id).orElseThrow(() -> new NotFoundException("Message not found"));
        m.setSeen(true);
        return ContactMessageDto.from(m);
    }

    @DeleteMapping("/messages/{id}")
    public ResponseEntity<Void> deleteMessage(@PathVariable Long id) {
        messages.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
