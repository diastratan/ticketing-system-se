package com.smd.ticketing.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import java.time.LocalDateTime;

@Entity
public class TicketComment {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Enumerated(EnumType.STRING)
  private CommentRole role;

  private String author;
  private String message;
  private LocalDateTime timestamp;

  @ManyToOne
  @JoinColumn(name = "ticket_id")
  private Ticket ticket;

  protected TicketComment() {
  }

  public TicketComment(CommentRole role, String author, String message, LocalDateTime timestamp) {
    this.role = role;
    this.author = author;
    this.message = message;
    this.timestamp = timestamp;
  }

  void setTicket(Ticket ticket) {
    this.ticket = ticket;
  }

  public CommentRole getRole() {
    return role;
  }

  public String getAuthor() {
    return author;
  }

  public String getMessage() {
    return message;
  }

  public LocalDateTime getTimestamp() {
    return timestamp;
  }
}
