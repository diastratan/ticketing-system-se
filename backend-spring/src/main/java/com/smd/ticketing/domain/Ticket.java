package com.smd.ticketing.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Ticket {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String ticketNumber;
  private String title;
  private String ticketType;
  private String description;
  private String requesterName;
  private String requesterEmail;
  private String siteName;
  private String equipmentNumber;
  private String assignedTo;
  private boolean unreadHandlerReply;
  private LocalDateTime lastHandlerReplyAt;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;
  private LocalDateTime resolvedAt;

  @Enumerated(EnumType.STRING)
  private Priority priority;

  @Enumerated(EnumType.STRING)
  private TicketStatus status;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "plant_id")
  private Plant plant;

  @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<TicketMaterial> materials = new ArrayList<>();

  @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<TicketAttachment> attachments = new ArrayList<>();

  @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
  @OrderBy("timestamp ASC")
  private List<TicketComment> comments = new ArrayList<>();

  protected Ticket() {
  }

  public Ticket(String ticketNumber, String title, String ticketType, String description, String requesterName,
                String requesterEmail, String siteName, String equipmentNumber, String assignedTo, Priority priority,
                TicketStatus status, Plant plant, boolean unreadHandlerReply, LocalDateTime lastHandlerReplyAt,
                LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime resolvedAt) {
    this.ticketNumber = ticketNumber;
    this.title = title;
    this.ticketType = ticketType;
    this.description = description;
    this.requesterName = requesterName;
    this.requesterEmail = requesterEmail;
    this.siteName = siteName;
    this.equipmentNumber = equipmentNumber;
    this.assignedTo = assignedTo;
    this.priority = priority;
    this.status = status;
    this.plant = plant;
    this.unreadHandlerReply = unreadHandlerReply;
    this.lastHandlerReplyAt = lastHandlerReplyAt;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.resolvedAt = resolvedAt;
  }

  public void addMaterial(TicketMaterial material) {
    materials.add(material);
    material.setTicket(this);
  }

  public void addAttachment(TicketAttachment attachment) {
    attachments.add(attachment);
    attachment.setTicket(this);
  }

  public void addComment(TicketComment comment) {
    comments.add(comment);
    comment.setTicket(this);
  }

  public Long getId() {
    return id;
  }

  public String getTicketNumber() {
    return ticketNumber;
  }

  public String getTitle() {
    return title;
  }

  public String getTicketType() {
    return ticketType;
  }

  public String getDescription() {
    return description;
  }

  public String getRequesterName() {
    return requesterName;
  }

  public String getRequesterEmail() {
    return requesterEmail;
  }

  public String getSiteName() {
    return siteName;
  }

  public String getEquipmentNumber() {
    return equipmentNumber;
  }

  public String getAssignedTo() {
    return assignedTo;
  }

  public boolean isUnreadHandlerReply() {
    return unreadHandlerReply;
  }

  public void setUnreadHandlerReply(boolean unreadHandlerReply) {
    this.unreadHandlerReply = unreadHandlerReply;
  }

  public LocalDateTime getLastHandlerReplyAt() {
    return lastHandlerReplyAt;
  }

  public void setLastHandlerReplyAt(LocalDateTime lastHandlerReplyAt) {
    this.lastHandlerReplyAt = lastHandlerReplyAt;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(LocalDateTime createdAt) {
    this.createdAt = createdAt;
  }

  public LocalDateTime getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(LocalDateTime updatedAt) {
    this.updatedAt = updatedAt;
  }

  public LocalDateTime getResolvedAt() {
    return resolvedAt;
  }

  public Priority getPriority() {
    return priority;
  }

  public TicketStatus getStatus() {
    return status;
  }

  public Plant getPlant() {
    return plant;
  }

  public List<TicketMaterial> getMaterials() {
    return materials;
  }

  public List<TicketAttachment> getAttachments() {
    return attachments;
  }

  public List<TicketComment> getComments() {
    return comments;
  }
}
