package com.smd.ticketing.config;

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
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class SeedDataConfig {

  @Bean
  CommandLineRunner seedData(PlantRepository plantRepository, TicketRepository ticketRepository) {
    return args -> {
      if (ticketRepository.count() > 0) {
        return;
      }

      Plant morocco = plantRepository.save(new Plant("15S1", "15S1 - Morocco 534T"));
      Plant germany = plantRepository.save(new Plant("20S1", "20S1 - Germany Senvion"));
      Plant morocco575 = plantRepository.save(new Plant("24S1", "24S1 - Morocco 575V"));
      Plant mauritania = plantRepository.save(new Plant("26S1", "26S1 - Mauritania 551W"));

      Ticket t1 = ticket("SMD-TKT-0001345", "Activation request for replacement controller", "Activation",
          "Replacement controller has been installed and needs activation for the site before handover.",
          Priority.HIGH, TicketStatus.IN_PROGRESS, germany, false, null,
          LocalDateTime.now().minusDays(2), LocalDateTime.now().minusHours(5), null);
      t1.addMaterial(new TicketMaterial("CTRL-7782", "1"));
      t1.addMaterial(new TicketMaterial("CAT6 patch cable", "2"));
      t1.addAttachment(new TicketAttachment("controller-photo.jpg", "1.3 MB"));
      t1.addComment(new TicketComment(CommentRole.ANALYSIS_HANDLER, "Analysis Team", "We have registered the replacement serial number and started the activation process.", LocalDateTime.now().minusDays(1)));
      t1.addComment(new TicketComment(CommentRole.REQUESTER, "Diana Stratan", "Please keep this one prioritised. The turbine is ready for restart.", LocalDateTime.now().minusHours(18)));

      Ticket t2 = ticket("SMD-TKT-0001344", "Additional requester needs access to ticket updates", "Additional requester",
          "Please add the local site lead as an additional requester so they receive all status changes.",
          Priority.LOW, TicketStatus.SUBMITTED, morocco, false, null,
          LocalDateTime.now().minusDays(3), LocalDateTime.now().minusDays(2), null);

      Ticket t3 = ticket("SMD-TKT-0001343", "Awaiting requester comment for activation", "Activation",
          "Analysis team needs confirmation of the final installation date before completing activation.",
          Priority.MEDIUM, TicketStatus.IN_PROGRESS, morocco, true, LocalDateTime.now().minusHours(8),
          LocalDateTime.now().minusDays(4), LocalDateTime.now().minusHours(8), null);
      t3.addMaterial(new TicketMaterial("ACT-KEY-991", "1"));
      t3.addComment(new TicketComment(CommentRole.ANALYSIS_HANDLER, "Analysis Team", "Please confirm whether installation is planned for Monday or Tuesday next week.", LocalDateTime.now().minusHours(8)));

      Ticket t4 = ticket("SMD-TKT-0001342", "Cancelled downgrade request", "Downgrading",
          "Customer cancelled the downgrade request before material reservation.",
          Priority.LOW, TicketStatus.CANCELLED, morocco575, false, null,
          LocalDateTime.now().minusDays(12), LocalDateTime.now().minusDays(10), LocalDateTime.now().minusDays(10));

      Ticket t5 = ticket("SMD-TKT-0001341", "Closed activation for turbine batch", "Activation",
          "Activation completed and validated across the requested turbine batch.",
          Priority.MEDIUM, TicketStatus.RESOLVED, morocco, false, null,
          LocalDateTime.now().minusDays(16), LocalDateTime.now().minusDays(13), LocalDateTime.now().minusDays(13));
      t5.addMaterial(new TicketMaterial("EE", "1"));

      Ticket t6 = ticket("SMD-TKT-0001340", "Processing ticket for spare parts follow-up", "Activation",
          "Parts were sourced and the team is preparing the processing package.",
          Priority.HIGH, TicketStatus.IN_ANALYSIS, germany, true, LocalDateTime.now().minusHours(20),
          LocalDateTime.now().minusDays(7), LocalDateTime.now().minusHours(20), null);
      t6.addMaterial(new TicketMaterial("TEST 78", "1"));
      t6.addComment(new TicketComment(CommentRole.ANALYSIS_HANDLER, "Analysis Team", "We are processing the order and checking stock reservations.", LocalDateTime.now().minusHours(20)));

      Ticket t7 = ticket("SMD-TKT-0001339", "Not started material request", "Material request",
          "Request logged and waiting for initial analysis assignment.",
          Priority.MEDIUM, TicketStatus.SUBMITTED, mauritania, false, null,
          LocalDateTime.now().minusDays(1), LocalDateTime.now().minusDays(1), null);
      t7.addMaterial(new TicketMaterial("WINDOW WHAT", "2"));
      t7.addMaterial(new TicketMaterial("G R", "1"));
      t7.addAttachment(new TicketAttachment("material-sheet.xlsx", "240 KB"));

      Ticket t8 = ticket("SMD-TKT-0001338", "Closed site activation with multiple plants", "Activation",
          "Activation scope completed across multiple linked plants after serial validation.",
          Priority.LOW, TicketStatus.RESOLVED, morocco575, false, null,
          LocalDateTime.now().minusDays(20), LocalDateTime.now().minusDays(18), LocalDateTime.now().minusDays(18));
      t8.addMaterial(new TicketMaterial("WINDOW WHAT", "1"));
      t8.addAttachment(new TicketAttachment("closeout-report.pdf", "880 KB"));

      Ticket t9 = ticket("SMD-TKT-0001337", "Controller inspection requested before shipment", "Inspection",
          "Site team requested a final controller inspection and packaging check before the unit leaves warehouse.",
          Priority.MEDIUM, TicketStatus.IN_ANALYSIS, germany, false, null,
          LocalDateTime.now().minusDays(5), LocalDateTime.now().minusHours(30), null);
      t9.addMaterial(new TicketMaterial("CTRL-CHECK-44", "1"));
      t9.addComment(new TicketComment(CommentRole.REQUESTER, "Diana Stratan", "Please make sure the label photo is included with the inspection.", LocalDateTime.now().minusDays(4)));
      t9.addComment(new TicketComment(CommentRole.ANALYSIS_HANDLER, "Analysis Team", "Inspection slot has been reserved for tomorrow morning.", LocalDateTime.now().minusHours(30)));

      Ticket t10 = ticket("SMD-TKT-0001336", "Pending requester confirmation on material batch", "Material request",
          "Warehouse identified two possible material batches and needs the site team to confirm the preferred lot.",
          Priority.HIGH, TicketStatus.IN_PROGRESS, morocco575, true, LocalDateTime.now().minusHours(14),
          LocalDateTime.now().minusDays(6), LocalDateTime.now().minusHours(14), null);
      t10.addMaterial(new TicketMaterial("BLADE-KIT-08", "3"));
      t10.addMaterial(new TicketMaterial("GASKET-55", "12"));
      t10.addComment(new TicketComment(CommentRole.ANALYSIS_HANDLER, "Analysis Team", "Can you confirm whether batch A or batch B should be released?", LocalDateTime.now().minusHours(14)));

      Ticket t11 = ticket("SMD-TKT-0001335", "Draft request for spare fuses", "Material request",
          "Draft ticket saved while the requester finalises the exact fuse quantities and voltage classes.",
          Priority.LOW, TicketStatus.DRAFT, germany, false, null,
          LocalDateTime.now().minusHours(16), LocalDateTime.now().minusHours(16), null);
      t11.addMaterial(new TicketMaterial("FUSE-10A", "6"));

      Ticket t12 = ticket("SMD-TKT-0001334", "Closed request for nacelle sensor swap", "Activation",
          "Nacelle sensor replacement completed and the activation ticket was closed after validation.",
          Priority.HIGH, TicketStatus.RESOLVED, germany, false, null,
          LocalDateTime.now().minusDays(11), LocalDateTime.now().minusDays(8), LocalDateTime.now().minusDays(8));
      t12.addMaterial(new TicketMaterial("SNSR-778", "1"));
      t12.addAttachment(new TicketAttachment("sensor-swap-photo.jpg", "1.1 MB"));

      Ticket t13 = ticket("SMD-TKT-0001333", "Not started request for access platform bolts", "Material request",
          "Requested bolts for the access platform are waiting for triage and assignment.",
          Priority.MEDIUM, TicketStatus.SUBMITTED, morocco, false, null,
          LocalDateTime.now().minusDays(2), LocalDateTime.now().minusDays(2), null);
      t13.addMaterial(new TicketMaterial("BOLT-M16", "24"));
      t13.addMaterial(new TicketMaterial("WASHER-M16", "24"));

      Ticket t14 = ticket("SMD-TKT-0001332", "In progress downgrade planning request", "Downgrading",
          "Engineering is preparing the downgrade package and reviewing the field compatibility list.",
          Priority.CRITICAL, TicketStatus.IN_PROGRESS, mauritania, false, null,
          LocalDateTime.now().minusDays(9), LocalDateTime.now().minusHours(6), null);
      t14.addComment(new TicketComment(CommentRole.REQUESTER, "Diana Stratan", "This one impacts next week's outage window, so please keep it visible.", LocalDateTime.now().minusDays(8)));
      t14.addComment(new TicketComment(CommentRole.ANALYSIS_HANDLER, "Analysis Team", "Compatibility review is in progress and we expect the package by end of day.", LocalDateTime.now().minusHours(6)));

      Ticket t15 = ticket("SMD-TKT-0001331", "Cancelled attachment update request", "Additional requester",
          "The requester cancelled the update after the recipient list was corrected through another process.",
          Priority.LOW, TicketStatus.CANCELLED, germany, false, null,
          LocalDateTime.now().minusDays(15), LocalDateTime.now().minusDays(14), LocalDateTime.now().minusDays(14));

      ticketRepository.saveAll(List.of(t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13, t14, t15));
    };
  }

  private Ticket ticket(String ticketNumber, String title, String ticketType, String description, Priority priority,
                        TicketStatus status, Plant plant, boolean unreadHandlerReply, LocalDateTime lastHandlerReplyAt,
                        LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime resolvedAt) {
    return new Ticket(ticketNumber, title, ticketType, description, "Diana Stratan", "diana.stratan@company.com",
        "tt", "t", "Analysis team", priority, status, plant, unreadHandlerReply, lastHandlerReplyAt, createdAt, updatedAt, resolvedAt);
  }
}
