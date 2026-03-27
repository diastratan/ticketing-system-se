package com.smd.ticketing.api.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TicketDetailDto(
    String ticketNumber,
    String title,
    String ticketType,
    String description,
    String plant,
    String priority,
    String status,
    String requesterName,
    String requesterEmail,
    String siteName,
    String equipmentNumber,
    String assignedTo,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    List<MaterialDto> materials,
    List<AttachmentDto> attachments,
    List<CommentDto> comments,
    boolean unreadHandlerReply,
    LocalDateTime lastHandlerReplyAt
) {
}
