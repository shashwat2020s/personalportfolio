package com.shashwat.portfolio.repository;

import com.shashwat.portfolio.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findAllByOrderByDisplayOrderAscIdAsc();
    List<Section> findByVisibleTrueOrderByDisplayOrderAscIdAsc();
    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);
}
