package com.upx.trocas.repository;
import com.upx.trocas.model.MatchRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List; // 💡 Importação necessária

public interface MatchRepository extends JpaRepository<MatchRecord, Long> {
    List<MatchRecord> findByWhatsappUsed(String whatsappUsed); // 💡 NOVO
}