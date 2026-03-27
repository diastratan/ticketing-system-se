package com.smd.ticketing.api;

import com.smd.ticketing.api.dto.DashboardResponse;
import com.smd.ticketing.service.TicketService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

  private final TicketService ticketService;

  public DashboardController(TicketService ticketService) {
    this.ticketService = ticketService;
  }

  @GetMapping
  public DashboardResponse getDashboard() {
    return ticketService.getDashboard();
  }
}
