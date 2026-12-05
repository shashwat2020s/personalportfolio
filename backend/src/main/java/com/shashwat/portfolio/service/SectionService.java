package com.shashwat.portfolio.service;

import com.shashwat.portfolio.dto.SectionDto;
import com.shashwat.portfolio.dto.SectionItemDto;
import com.shashwat.portfolio.entity.Section;
import com.shashwat.portfolio.entity.SectionItem;
import com.shashwat.portfolio.repository.SectionItemRepository;
import com.shashwat.portfolio.repository.SectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
public class SectionService {

    private final SectionRepository sections;
    private final SectionItemRepository items;

    public SectionService(SectionRepository sections, SectionItemRepository items) {
        this.sections = sections;
        this.items = items;
    }

    @Transactional(readOnly = true)
    public List<SectionDto> visibleSections() {
        return sections.findByVisibleTrueOrderByDisplayOrderAscIdAsc().stream().map(SectionDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<SectionDto> allSections() {
        return sections.findAllByOrderByDisplayOrderAscIdAsc().stream().map(SectionDto::from).toList();
    }

    @Transactional
    public SectionDto create(SectionDto dto) {
        Section s = new Section();
        apply(dto, s);
        s.setDisplayOrder(sections.findAllByOrderByDisplayOrderAscIdAsc().stream()
                .mapToInt(Section::getDisplayOrder).max().orElse(0) + 1);
        return SectionDto.from(sections.save(s));
    }

    @Transactional
    public SectionDto update(Long id, SectionDto dto) {
        Section s = find(id);
        apply(dto, s);
        return SectionDto.from(s);
    }

    @Transactional
    public void delete(Long id) {
        sections.delete(find(id));
    }

    @Transactional
    public List<SectionDto> reorder(List<Long> orderedIds) {
        for (int i = 0; i < orderedIds.size(); i++) {
            find(orderedIds.get(i)).setDisplayOrder(i + 1);
        }
        return allSections();
    }

    @Transactional
    public SectionItemDto addItem(Long sectionId, SectionItemDto dto) {
        Section s = find(sectionId);
        SectionItem item = new SectionItem();
        dto.applyTo(item);
        item.setDisplayOrder(s.getItems().stream().mapToInt(SectionItem::getDisplayOrder).max().orElse(0) + 1);
        s.addItem(item);
        return SectionItemDto.from(items.save(item));
    }

    @Transactional
    public SectionItemDto updateItem(Long itemId, SectionItemDto dto) {
        SectionItem item = findItem(itemId);
        dto.applyTo(item);
        return SectionItemDto.from(item);
    }

    @Transactional
    public void deleteItem(Long itemId) {
        SectionItem item = findItem(itemId);
        item.getSection().getItems().remove(item);
    }

    @Transactional
    public SectionDto reorderItems(Long sectionId, List<Long> orderedIds) {
        Section s = find(sectionId);
        for (SectionItem item : s.getItems()) {
            int idx = orderedIds.indexOf(item.getId());
            if (idx >= 0) item.setDisplayOrder(idx + 1);
        }
        s.getItems().sort((a, b) -> Integer.compare(a.getDisplayOrder(), b.getDisplayOrder()));
        return SectionDto.from(s);
    }

    private void apply(SectionDto dto, Section s) {
        s.setTitle(dto.title().trim());
        s.setSubtitle(dto.subtitle());
        s.setType(dto.type());
        s.setContent(dto.content());
        s.setVisible(dto.visible());
        s.setShowInNav(dto.showInNav());
        String base = slugify(dto.slug() == null || dto.slug().isBlank() ? dto.title() : dto.slug());
        String slug = base;
        int n = 2;
        while (s.getId() == null ? sections.existsBySlug(slug) : sections.existsBySlugAndIdNot(slug, s.getId())) {
            slug = base + "-" + n++;
        }
        s.setSlug(slug);
    }

    static String slugify(String input) {
        String s = Normalizer.normalize(input, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        return s.isEmpty() ? "section" : s;
    }

    private Section find(Long id) {
        return sections.findById(id).orElseThrow(() -> new NotFoundException("Section " + id + " not found"));
    }

    private SectionItem findItem(Long id) {
        return items.findById(id).orElseThrow(() -> new NotFoundException("Item " + id + " not found"));
    }
}
