package com.smd.ticketing.repository;

import com.smd.ticketing.domain.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

  @Override
  List<Ticket> findAll();

  Optional<Ticket> findByTicketNumber(String ticketNumber);
}
