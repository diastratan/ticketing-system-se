package com.smd.ticketing.api.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TicketSummaryDto(
    String ticketNumber,
    String title,
    String ticketType,
    String plant,
    String priority,
    String status,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    String requesterName,
    List<MaterialDto> materials,
    boolean unreadHandlerReply,
    LocalDateTime lastHandlerReplyAt
) {
}
