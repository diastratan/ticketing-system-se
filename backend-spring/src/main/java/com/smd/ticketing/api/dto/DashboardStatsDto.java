package com.smd.ticketing.api.dto;

public record DashboardStatsDto(
    long total,
    long inProgress,
    long closed,
    long pendingReply,
    long newThisWeek,
    long oldestPendingDays,
    long inProgressPercent,
    double avgDaysToClose
) {
}
