package com.smd.ticketing.service;

import com.smd.ticketing.api.dto.AddCommentRequest;
import com.smd.ticketing.api.dto.AttachmentDto;
import com.smd.ticketing.api.dto.CountByLabelDto;
import com.smd.ticketing.api.dto.CreateTicketRequest;
import com.smd.ticketing.api.dto.DashboardResponse;
import com.smd.ticketing.api.dto.DashboardStatsDto;
import com.smd.ticketing.api.dto.MaterialDto;
import com.smd.ticketing.api.dto.TicketDetailDto;
import com.smd.ticketing.api.dto.TicketSummaryDto;
import com.smd.ticketing.domain.CommentRole;
import com.smd.ticketing.domain.Plant;
import com.smd.ticketing.domain.Priority;
import com.smd.ticketing.domain.Ticket;
import com.smd.ticketing.domain.TicketAttachment;
import com.smd.ticketing.domain.TicketComment;
import com.smd.ticketing.domain.TicketMaterial;
import com.smd.ticketing.domain.TicketStatus;
import com.smd.ticketing.repository.PlantRepository;
import com.smd.ticketing.repository.TicketRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Predicate;
import java.util.stream.Collectors;

@Service
public class TicketService {

  private final TicketRepository ticketRepository;
  private final PlantRepository plantRepository;
  private final TicketMapper ticketMapper;
  private final AtomicInteger ticketSequence = new AtomicInteger(1346);

  public TicketService(TicketRepository ticketRepository, PlantRepository plantRepository, TicketMapper ticketMapper) {
    this.ticketRepository = ticketRepository;
    this.plantRepository = plantRepository;
    this.ticketMapper = ticketMapper;
  }

  @Transactional(readOnly = true)
  public DashboardResponse getDashboard() {
    List<Ticket> tickets = getAllTickets();
    List<Ticket> open = tickets.stream().filter(ticket -> ticket.getStatus() != TicketStatus.RESOLVED && ticket.getStatus() != TicketStatus.CANCELLED).toList();
    List<Ticket> pending = tickets.stream().filter(Ticket::isUnreadHandlerReply).toList();
    List<Ticket> closed = tickets.stream().filter(ticket -> ticket.getStatus() == TicketStatus.RESOLVED || ticket.getStatus() == TicketStatus.CANCELLED).toList();
    long inProgress = tickets.stream().filter(ticket -> ticket.getStatus() == TicketStatus.IN_PROGRESS || ticket.getStatus() == TicketStatus.IN_ANALYSIS).count();
    long newThisWeek = tickets.stream().filter(ticket -> ticket.getCreatedAt().isAfter(LocalDateTime.now().minusDays(7))).count();
    long oldestPendingDays = pending.stream()
        .map(Ticket::getLastHandlerReplyAt)
        .filter(java.util.Objects::nonNull)
        .mapToLong(value -> Duration.between(value, LocalDateTime.now()).toDays())
        .max()
        .orElse(0);
    double avgDaysToClose = closed.stream()
        .filter(ticket -> ticket.getResolvedAt() != null)
        .mapToDouble(ticket -> Duration.between(ticket.getCreatedAt(), ticket.getResolvedAt()).toHours() / 24.0)
        .average()
        .orElse(0.0);

    DashboardStatsDto stats = new DashboardStatsDto(
        tickets.size(),
        inProgress,
        closed.size(),
        pending.size(),
        newThisWeek,
        oldestPendingDays,
        tickets.isEmpty() ? 0 : Math.round((double) inProgress / tickets.size() * 100),
        Math.round(avgDaysToClose * 10.0) / 10.0
    );

    List<CountByLabelDto> openByPriority = List.of(Priority.CRITICAL, Priority.HIGH, Priority.MEDIUM, Priority.LOW).stream()
        .map(priority -> new CountByLabelDto(priority.name(), open.stream().filter(ticket -> ticket.getPriority() == priority).count()))
        .toList();

    List<CountByLabelDto> openByPlant = open.stream()
        .collect(Collectors.groupingBy(ticket -> ticket.getPlant().getName(), Collectors.counting()))
        .entrySet().stream()
        .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
        .map(entry -> new CountByLabelDto(entry.getKey(), entry.getValue()))
        .toList();

    return new DashboardResponse(
        stats,
        tickets.stream().limit(5).map(ticketMapper::toSummary).toList(),
        openByPriority,
        openByPlant,
        pending.stream().map(ticketMapper::toSummary).toList()
    );
  }

  @Transactional(readOnly = true)
  public List<TicketSummaryDto> getTickets(String view) {
    Predicate<Ticket> filter = switch (view == null ? "all" : view) {
      case "not-started" -> ticket -> ticket.getStatus() == TicketStatus.SUBMITTED;
      case "in-progress" -> ticket -> ticket.getStatus() == TicketStatus.IN_PROGRESS || ticket.getStatus() == TicketStatus.IN_ANALYSIS;
      case "closed" -> ticket -> ticket.getStatus() == TicketStatus.RESOLVED || ticket.getStatus() == TicketStatus.CANCELLED;
      case "pending-reply" -> Ticket::isUnreadHandlerReply;
      default -> ticket -> true;
    };

    return getAllTickets().stream().filter(filter).map(ticketMapper::toSummary).toList();
  }

  @Transactional(readOnly = true)
  public List<TicketSummaryDto> search(String ticket, String ticketType, String task, String plant, String material,
                                       String ticketStatus, String taskStatus, String requester) {
    return getAllTickets().stream()
        .filter(matches(ticketValue -> ticketValue.getTicketNumber().toLowerCase().contains(normalize(ticket))
            || ticketValue.getTitle().toLowerCase().contains(normalize(ticket)), ticket))
        .filter(matches(ticketValue -> ticketValue.getTicketType().equalsIgnoreCase(ticketType), ticketType))
        .filter(matches(ticketValue -> ticketValue.getTitle().toLowerCase().contains(normalize(task))
            || ticketValue.getTicketType().toLowerCase().contains(normalize(task)), task))
        .filter(matches(ticketValue -> ticketValue.getPlant().getName().equalsIgnoreCase(plant), plant))
        .filter(matches(ticketValue -> ticketValue.getMaterials().stream().anyMatch(item -> item.getName().equalsIgnoreCase(material)), material))
        .filter(matches(ticketValue -> prettyStatus(ticketValue.getStatus()).equalsIgnoreCase(ticketStatus), ticketStatus))
        .filter(matches(ticketValue -> deriveTaskStatus(ticketValue).equalsIgnoreCase(taskStatus), taskStatus))
        .filter(matches(ticketValue -> ticketValue.getRequesterName().equalsIgnoreCase(requester), requester))
        .map(ticketMapper::toSummary)
        .toList();
  }

  @Transactional(readOnly = true)
  public TicketDetailDto getTicket(String ticketNumber) {
    return ticketMapper.toDetail(findByTicketNumber(ticketNumber));
  }

  @Transactional
  public TicketDetailDto createTicket(CreateTicketRequest request) {
    Plant plant = plantRepository.findAll().stream()
        .filter(item -> item.getName().equalsIgnoreCase(request.plantName()))
        .findFirst()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Plant not found"));

    Ticket ticket = new Ticket(
        formatTicketNumber(ticketSequence.getAndIncrement()),
        request.title(),
        request.ticketType(),
        request.description(),
        request.requesterName(),
        request.requesterEmail(),
        defaultString(request.siteName()),
        defaultString(request.equipmentNumber()),
        "Analysis team",
        Priority.valueOf(request.priority()),
        TicketStatus.valueOf(request.status()),
        plant,
        false,
        null,
        LocalDateTime.now(),
        LocalDateTime.now(),
        null
    );

    for (MaterialDto material : request.materials() == null ? List.<MaterialDto>of() : request.materials()) {
      ticket.addMaterial(new TicketMaterial(material.name(), material.quantity()));
    }
    for (AttachmentDto attachment : request.attachments() == null ? List.<AttachmentDto>of() : request.attachments()) {
      ticket.addAttachment(new TicketAttachment(attachment.name(), attachment.size()));
    }

    return ticketMapper.toDetail(ticketRepository.save(ticket));
  }

  @Transactional
  public TicketDetailDto addComment(String ticketNumber, AddCommentRequest request) {
    Ticket ticket = findByTicketNumber(ticketNumber);
    CommentRole role = CommentRole.valueOf(request.role());
    ticket.addComment(new TicketComment(
        role,
        role == CommentRole.REQUESTER ? ticket.getRequesterName() : "Analysis Team",
        request.message(),
        LocalDateTime.now()
    ));
    ticket.setUpdatedAt(LocalDateTime.now());
    if (role == CommentRole.REQUESTER) {
      ticket.setUnreadHandlerReply(false);
    } else {
      ticket.setUnreadHandlerReply(true);
      ticket.setLastHandlerReplyAt(LocalDateTime.now());
    }
    return ticketMapper.toDetail(ticketRepository.save(ticket));
  }

  private List<Ticket> getAllTickets() {
    return ticketRepository.findAll().stream()
        .sorted(Comparator.comparing(Ticket::getCreatedAt).reversed())
        .toList();
  }

  private Ticket findByTicketNumber(String ticketNumber) {
    return ticketRepository.findByTicketNumber(ticketNumber)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
  }

  private String formatTicketNumber(int value) {
    return "SMD-TKT-" + String.format("%07d", value);
  }

  private Predicate<Ticket> matches(Predicate<Ticket> predicate, String value) {
    return ticket -> value == null || value.isBlank() || predicate.test(ticket);
  }

  private String normalize(String value) {
    return value == null ? "" : value.trim().toLowerCase();
  }

  private String deriveTaskStatus(Ticket ticket) {
    return switch (ticket.getStatus()) {
      case RESOLVED, CANCELLED -> "Completed";
      case IN_ANALYSIS -> "Processing";
      default -> "Open";
    };
  }

  private String prettyStatus(TicketStatus status) {
    return switch (status) {
      case DRAFT -> "Draft";
      case SUBMITTED -> "Submitted";
      case IN_ANALYSIS -> "Processing";
      case IN_PROGRESS -> "In Progress";
      case RESOLVED -> "Closed";
      case CANCELLED -> "Cancelled";
    };
  }

  private String defaultString(String value) {
    return value == null ? "" : value;
  }
}
