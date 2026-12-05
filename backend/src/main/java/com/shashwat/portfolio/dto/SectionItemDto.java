package com.shashwat.portfolio.dto;

import com.shashwat.portfolio.entity.SectionItem;

public record SectionItemDto(
        Long id,
        String title,
        String subtitle,
        String period,
        String location,
        String description,
        String tags,
        String linkUrl,
        String linkLabel,
        String imageUrl,
        String highlight,
        int displayOrder
) {
    public static SectionItemDto from(SectionItem i) {
        return new SectionItemDto(i.getId(), i.getTitle(), i.getSubtitle(), i.getPeriod(), i.getLocation(),
                i.getDescription(), i.getTags(), i.getLinkUrl(), i.getLinkLabel(), i.getImageUrl(),
                i.getHighlight(), i.getDisplayOrder());
    }

    public void applyTo(SectionItem i) {
        i.setTitle(title);
        i.setSubtitle(subtitle);
        i.setPeriod(period);
        i.setLocation(location);
        i.setDescription(description);
        i.setTags(tags);
        i.setLinkUrl(linkUrl);
        i.setLinkLabel(linkLabel);
        i.setImageUrl(imageUrl);
        i.setHighlight(highlight);
    }
}
