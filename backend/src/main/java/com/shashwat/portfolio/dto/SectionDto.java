package com.shashwat.portfolio.dto;

import com.shashwat.portfolio.entity.Section;
import com.shashwat.portfolio.entity.SectionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record SectionDto(
        Long id,
        @NotBlank String title,
        String subtitle,
        String slug,
        @NotNull SectionType type,
        String content,
        int displayOrder,
        boolean visible,
        boolean showInNav,
        List<SectionItemDto> items
) {
    public static SectionDto from(Section s) {
        return new SectionDto(s.getId(), s.getTitle(), s.getSubtitle(), s.getSlug(), s.getType(), s.getContent(),
                s.getDisplayOrder(), s.isVisible(), s.isShowInNav(),
                s.getItems().stream().map(SectionItemDto::from).toList());
    }
}
