package com.shashwat.portfolio.service;

import com.shashwat.portfolio.dto.ResumeInfo;
import com.shashwat.portfolio.entity.ResumeFile;
import com.shashwat.portfolio.repository.ResumeFileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
public class ResumeService {

    private final ResumeFileRepository repository;

    public ResumeService(ResumeFileRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Optional<ResumeFile> current() {
        return repository.findFirstByOrderByUploadedAtDesc();
    }

    @Transactional(readOnly = true)
    public ResumeInfo info() {
        return current().map(r -> new ResumeInfo(true, r.getFileName(), r.getData().length, r.getUploadedAt()))
                .orElse(new ResumeInfo(false, null, 0, null));
    }

    /** Replaces the stored resume (only one is kept). */
    @Transactional
    public ResumeInfo replace(String fileName, String contentType, byte[] data) {
        repository.deleteAll();
        ResumeFile file = new ResumeFile();
        file.setFileName(fileName);
        file.setContentType(contentType == null ? "application/pdf" : contentType);
        file.setData(data);
        file.setUploadedAt(Instant.now());
        repository.save(file);
        return info();
    }
}
