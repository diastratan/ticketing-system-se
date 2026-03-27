package com.smd.ticketing.api.dto;

import java.util.List;

public record DashboardResponse(
    DashboardStatsDto stats,
    List<TicketSummaryDto> recentTickets,
    List<CountByLabelDto> openByPriority,
    List<CountByLabelDto> openByPlant,
    List<TicketSummaryDto> pendingTickets
) {
}
