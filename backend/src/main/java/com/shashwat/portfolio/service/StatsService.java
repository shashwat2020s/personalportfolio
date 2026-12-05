package com.shashwat.portfolio.service;

import com.shashwat.portfolio.dto.StatsDto;
import com.shashwat.portfolio.entity.SiteEvent;
import com.shashwat.portfolio.repository.ContactMessageRepository;
import com.shashwat.portfolio.repository.SectionItemRepository;
import com.shashwat.portfolio.repository.SectionRepository;
import com.shashwat.portfolio.repository.SiteEventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatsService {

    static final int DAYS = 14;

    private final SiteEventRepository events;
    private final ContactMessageRepository messages;
    private final SectionRepository sections;
    private final SectionItemRepository items;

    public StatsService(SiteEventRepository events, ContactMessageRepository messages,
                        SectionRepository sections, SectionItemRepository items) {
        this.events = events;
        this.messages = messages;
        this.sections = sections;
        this.items = items;
    }

    @Transactional
    public void record(String type) {
        events.save(new SiteEvent(type, LocalDate.now()));
    }

    @Transactional(readOnly = true)
    public StatsDto stats() {
        LocalDate today = LocalDate.now();
        LocalDate from = today.minusDays(DAYS - 1L);
        Map<LocalDate, Long> visits = perDay(SiteEvent.VISIT, from);
        Map<LocalDate, Long> downloads = perDay(SiteEvent.RESUME_DOWNLOAD, from);

        List<StatsDto.DayStat> days = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(today); d = d.plusDays(1)) {
            days.add(new StatsDto.DayStat(d, visits.getOrDefault(d, 0L), downloads.getOrDefault(d, 0L)));
        }
        long unread = messages.findAll().stream().filter(m -> !m.isSeen()).count();
        return new StatsDto(
                events.countByType(SiteEvent.VISIT), visits.getOrDefault(today, 0L),
                events.countByType(SiteEvent.RESUME_DOWNLOAD), downloads.getOrDefault(today, 0L),
                messages.count(), unread, sections.count(), items.count(), days);
    }

    private Map<LocalDate, Long> perDay(String type, LocalDate from) {
        Map<LocalDate, Long> map = new HashMap<>();
        for (Object[] row : events.countPerDay(type, from)) {
            map.put((LocalDate) row[0], (Long) row[1]);
        }
        return map;
    }
}
