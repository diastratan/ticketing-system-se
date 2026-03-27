package com.smd.ticketing.service;

import com.smd.ticketing.api.dto.AttachmentDto;
import com.smd.ticketing.api.dto.CommentDto;
import com.smd.ticketing.api.dto.MaterialDto;
import com.smd.ticketing.api.dto.TicketDetailDto;
import com.smd.ticketing.api.dto.TicketSummaryDto;
import com.smd.ticketing.domain.Ticket;
import org.springframework.stereotype.Component;

@Component
public class TicketMapper {

  public TicketSummaryDto toSummary(Ticket ticket) {
    return new TicketSummaryDto(
        ticket.getTicketNumber(),
        ticket.getTitle(),
        ticket.getTicketType(),
        ticket.getPlant().getName(),
        ticket.getPriority().name(),
        ticket.getStatus().name(),
        ticket.getCreatedAt(),
        ticket.getUpdatedAt(),
        ticket.getRequesterName(),
        ticket.getMaterials().stream().map(material -> new MaterialDto(material.getName(), material.getQuantity())).toList(),
        ticket.isUnreadHandlerReply(),
        ticket.getLastHandlerReplyAt()
    );
  }

  public TicketDetailDto toDetail(Ticket ticket) {
    return new TicketDetailDto(
        ticket.getTicketNumber(),
        ticket.getTitle(),
        ticket.getTicketType(),
        ticket.getDescription(),
        ticket.getPlant().getName(),
        ticket.getPriority().name(),
        ticket.getStatus().name(),
        ticket.getRequesterName(),
        ticket.getRequesterEmail(),
        ticket.getSiteName(),
        ticket.getEquipmentNumber(),
        ticket.getAssignedTo(),
        ticket.getCreatedAt(),
        ticket.getUpdatedAt(),
        ticket.getMaterials().stream().map(material -> new MaterialDto(material.getName(), material.getQuantity())).toList(),
        ticket.getAttachments().stream().map(attachment -> new AttachmentDto(attachment.getName(), attachment.getSize())).toList(),
        ticket.getComments().stream().map(comment -> new CommentDto(comment.getRole().name(), comment.getAuthor(), comment.getMessage(), comment.getTimestamp())).toList(),
        ticket.isUnreadHandlerReply(),
        ticket.getLastHandlerReplyAt()
    );
  }
}
