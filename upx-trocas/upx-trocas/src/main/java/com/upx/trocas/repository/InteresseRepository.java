package com.upx.trocas.repository;

import com.upx.trocas.model.Interesse;
import com.upx.trocas.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InteresseRepository extends JpaRepository<Interesse, Long> {
    // Busca todas as categorias de interesse de um usuário
    List<Interesse> findByUsuario(Usuario usuario);
}