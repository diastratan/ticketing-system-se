package com.smd.ticketing.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class TicketMaterial {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String name;
  private String quantity;

  @ManyToOne
  @JoinColumn(name = "ticket_id")
  private Ticket ticket;

  protected TicketMaterial() {
  }

  public TicketMaterial(String name, String quantity) {
    this.name = name;
    this.quantity = quantity;
  }

  void setTicket(Ticket ticket) {
    this.ticket = ticket;
  }

  public String getName() {
    return name;
  }

  public String getQuantity() {
    return quantity;
  }
}
