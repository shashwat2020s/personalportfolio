package com.shashwat.portfolio.dto;

import java.time.LocalDate;
import java.util.List;

public record StatsDto(
        long totalVisits,
        long visitsToday,
        long totalDownloads,
        long downloadsToday,
        long totalMessages,
        long unreadMessages,
        long sections,
        long items,
        List<DayStat> days
) {
    public record DayStat(LocalDate date, long visits, long downloads) {}
}
