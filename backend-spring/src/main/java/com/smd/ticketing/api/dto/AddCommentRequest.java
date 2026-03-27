package com.smd.ticketing.api.dto;

import jakarta.validation.constraints.NotBlank;

public record AddCommentRequest(@NotBlank String role, @NotBlank String message) {
}
