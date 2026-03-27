package com.smd.ticketing.api.dto;

import java.time.LocalDateTime;

public record CommentDto(String role, String author, String message, LocalDateTime timestamp) {
}
