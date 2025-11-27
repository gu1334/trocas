package com.upx.trocas.repository;

import com.upx.trocas.model.Troca;
import com.upx.trocas.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrocaRepository extends JpaRepository<Troca, Long> {

    // 💡 MÉTODO OTIMIZADO: Busca todas as trocas onde 'trocado' é falso
    List<Troca> findByTrocadoFalse();

    // Métodos existentes
    List<Troca> findByUsuarioAndTrocado(Usuario usuario, boolean trocado);
    List<Troca> findByTrocadoFalseAndCategoriaIn(List<String> categorias);
}