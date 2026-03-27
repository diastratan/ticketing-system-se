package com.smd.ticketing.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class TicketAttachment {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String name;
  private String size;

  @ManyToOne
  @JoinColumn(name = "ticket_id")
  private Ticket ticket;

  protected TicketAttachment() {
  }

  public TicketAttachment(String name, String size) {
    this.name = name;
    this.size = size;
  }

  void setTicket(Ticket ticket) {
    this.ticket = ticket;
  }

  public String getName() {
    return name;
  }

  public String getSize() {
    return size;
  }
}
