package com.smd.ticketing.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record CreateTicketRequest(
    @NotBlank String title,
    @NotBlank String ticketType,
    @NotBlank String description,
    @NotBlank String plantName,
    @NotBlank String priority,
    @NotBlank String status,
    @NotBlank String requesterName,
    @Email @NotBlank String requesterEmail,
    String siteName,
    String equipmentNumber,
    List<MaterialDto> materials,
    List<AttachmentDto> attachments
) {
}
