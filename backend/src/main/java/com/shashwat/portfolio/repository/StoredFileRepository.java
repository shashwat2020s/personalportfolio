package com.shashwat.portfolio.repository;

import com.shashwat.portfolio.entity.StoredFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StoredFileRepository extends JpaRepository<StoredFile, Long> {
    Optional<StoredFile> findBySlot(String slot);
}
