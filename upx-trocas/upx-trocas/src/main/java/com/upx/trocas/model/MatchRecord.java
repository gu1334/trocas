package com.upx.trocas.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "match_record")
public class MatchRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long trocaId;
    private String matchedWith;
    private String whatsappUsed;
    private LocalDateTime occurredAt = LocalDateTime.now();

    public MatchRecord() {}
    public MatchRecord(Long trocaId, String matchedWith, String whatsappUsed) {
        this.trocaId = trocaId;
        this.matchedWith = matchedWith;
        this.whatsappUsed = whatsappUsed;
    }

    public Long getId() { return id; }
    public Long getTrocaId() { return trocaId; }
    public String getMatchedWith() { return matchedWith; }
    public String getWhatsappUsed() { return whatsappUsed; }
    public LocalDateTime getOccurredAt() { return occurredAt; }
}