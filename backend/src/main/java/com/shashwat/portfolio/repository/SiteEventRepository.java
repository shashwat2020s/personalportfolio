package com.shashwat.portfolio.repository;

import com.shashwat.portfolio.entity.SiteEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface SiteEventRepository extends JpaRepository<SiteEvent, Long> {

    long countByType(String type);

    long countByTypeAndDay(String type, LocalDate day);

    @Query("select e.day, count(e) from SiteEvent e where e.type = :type and e.day >= :from group by e.day")
    List<Object[]> countPerDay(@Param("type") String type, @Param("from") LocalDate from);
}
