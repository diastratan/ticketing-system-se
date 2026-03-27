package com.smd.ticketing.api;

import com.smd.ticketing.api.dto.AddCommentRequest;
import com.smd.ticketing.api.dto.CreateTicketRequest;
import com.smd.ticketing.api.dto.TicketDetailDto;
import com.smd.ticketing.api.dto.TicketSummaryDto;
import com.smd.ticketing.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

  private final TicketService ticketService;

  public TicketController(TicketService ticketService) {
    this.ticketService = ticketService;
  }

  @GetMapping
  public List<TicketSummaryDto> getTickets(@RequestParam(required = false) String view) {
    return ticketService.getTickets(view);
  }

  @GetMapping("/search")
  public List<TicketSummaryDto> search(
      @RequestParam(required = false) String ticket,
      @RequestParam(required = false) String ticketType,
      @RequestParam(required = false) String task,
      @RequestParam(required = false) String plant,
      @RequestParam(required = false) String material,
      @RequestParam(required = false) String ticketStatus,
      @RequestParam(required = false) String taskStatus,
      @RequestParam(required = false) String requester
  ) {
    return ticketService.search(ticket, ticketType, task, plant, material, ticketStatus, taskStatus, requester);
  }

  @GetMapping("/{ticketNumber}")
  public TicketDetailDto getTicket(@PathVariable String ticketNumber) {
    return ticketService.getTicket(ticketNumber);
  }

  @PostMapping
  public TicketDetailDto createTicket(@Valid @RequestBody CreateTicketRequest request) {
    return ticketService.createTicket(request);
  }

  @PostMapping("/{ticketNumber}/comments")
  public TicketDetailDto addComment(@PathVariable String ticketNumber, @Valid @RequestBody AddCommentRequest request) {
    return ticketService.addComment(ticketNumber, request);
  }
}
