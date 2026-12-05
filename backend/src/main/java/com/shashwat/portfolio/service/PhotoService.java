package com.shashwat.portfolio.service;

import com.shashwat.portfolio.entity.StoredFile;
import com.shashwat.portfolio.repository.StoredFileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.Set;

@Service
public class PhotoService {

    public static final String SLOT = "photo";
    private static final Set<String> ALLOWED = Set.of("image/jpeg", "image/png", "image/webp", "image/gif");
    private static final int MAX_BYTES = 5 * 1024 * 1024;

    private final StoredFileRepository files;

    public PhotoService(StoredFileRepository files) {
        this.files = files;
    }

    @Transactional(readOnly = true)
    public Optional<StoredFile> current() {
        return files.findBySlot(SLOT);
    }

    /** Version number for cache-busting the photo URL, or null when there is no photo. */
    @Transactional(readOnly = true)
    public Long version() {
        return current().map(f -> f.getUploadedAt().toEpochMilli()).orElse(null);
    }

    @Transactional
    public Long replace(String fileName, String contentType, byte[] data) {
        if (contentType == null || !ALLOWED.contains(contentType)) {
            throw new IllegalArgumentException("Use a JPG, PNG, WEBP or GIF image");
        }
        if (data.length > MAX_BYTES) {
            throw new IllegalArgumentException("Image is too large (max 5 MB)");
        }
        StoredFile file = files.findBySlot(SLOT).orElseGet(StoredFile::new);
        file.setSlot(SLOT);
        file.setFileName(fileName);
        file.setContentType(contentType);
        file.setData(data);
        file.setUploadedAt(Instant.now());
        files.save(file);
        return file.getUploadedAt().toEpochMilli();
    }

    @Transactional
    public void delete() {
        files.findBySlot(SLOT).ifPresent(files::delete);
    }
}
