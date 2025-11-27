package com.upx.trocas.service;

import com.upx.trocas.model.*;
import com.upx.trocas.repository.*;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TrocaService {
    private final TrocaRepository repo;
    private final MatchRepository matchRepo;
    private final InteresseRepository interesseRepo;
    private final UsuarioRepository usuarioRepo;

    public TrocaService(TrocaRepository repo, MatchRepository matchRepo, InteresseRepository interesseRepo, UsuarioRepository usuarioRepo) {
        this.repo = repo;
        this.matchRepo = matchRepo;
        this.interesseRepo = interesseRepo;
        this.usuarioRepo = usuarioRepo;
    }

    // LISTA ITENS DISPONÍVEIS (Query otimizada no Repository)
    public List<Troca> listarDisponiveis() {
        return repo.findByTrocadoFalse();
    }

    public Troca criarTroca(Troca t, Usuario u) {
        t.setUsuario(u);
        t.setTrocado(false);
        return repo.save(t);
    }

    // LISTAGEM DE TROCAS CONCLUÍDAS PELO USUÁRIO (Lógica refatorada)
    public List<Troca> listarTrocasConcluidasDoUsuario(Long usuarioId) {
        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        // Usaremos um Set para combinar listas e garantir que não haja duplicatas
        java.util.Set<Troca> trocasConcluidas = new java.util.HashSet<>();

        // 1. Trocas que ele criou e marcou como trocadas
        trocasConcluidas.addAll(repo.findByUsuarioAndTrocado(usuario, true));

        // 2. Trocas nas quais ele fez match
        List<MatchRecord> matches = matchRepo.findByWhatsappUsed(usuario.getWhatsapp());
        List<Long> trocasIdsMatchadas = matches.stream()
                .map(MatchRecord::getTrocaId)
                .collect(Collectors.toList());

        if (!trocasIdsMatchadas.isEmpty()) {
            List<Troca> matchadas = repo.findAllById(trocasIdsMatchadas);

            // CRÍTICO: Filtra apenas as Trocas que o criador realmente marcou como CONCLUÍDAS
            matchadas.stream()
                    .filter(Troca::isTrocado)
                    .forEach(trocasConcluidas::add);
        }

        // Retorna a lista combinada e filtrada
        return new java.util.ArrayList<>(trocasConcluidas);
    }

    // LISTAGEM DE SUGESTÕES
    public List<Troca> listarSugestoes(Long usuarioId) {
        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        List<String> interesses = interesseRepo.findByUsuario(usuario).stream()
                .map(Interesse::getCategoria)
                .toList();

        if (interesses.isEmpty()) {
            return java.util.Collections.emptyList();
        }

        return repo.findByTrocadoFalseAndCategoriaIn(interesses);
    }

    public Usuario fazerMatch(Long trocaId, Usuario solicitante) {
        Troca t = repo.findById(trocaId)
                .orElseThrow(() -> new IllegalArgumentException("Troca não encontrada"));

        if (t.getUsuario().getId().equals(solicitante.getId()))
            throw new IllegalArgumentException("Não pode fazer 'match' consigo mesmo. Edite ou elimine o seu próprio anúncio.");

        MatchRecord m = new MatchRecord(trocaId, t.getUsuario().getNome(), solicitante.getWhatsapp());
        matchRepo.save(m);

        return t.getUsuario();
    }

    // AUTORIZAÇÃO: Marcar como Trocado (Apenas o Dono)
    public Troca marcarComoTrocado(Long trocaId, Long usuarioIdDoDono) {
        Troca t = repo.findById(trocaId)
                .orElseThrow(() -> new IllegalArgumentException("Troca não encontrada"));

        if (!t.getUsuario().getId().equals(usuarioIdDoDono)) {
            throw new SecurityException("Apenas o criador da troca pode marcá-la como trocada.");
        }

        t.setTrocado(true);
        return repo.save(t);
    }

    // AUTORIZAÇÃO: Editar Troca (Apenas o Dono)
    public Troca editarTroca(Long trocaId, Troca dadosAtualizados, Long usuarioIdDoDono) {
        Troca trocaExistente = repo.findById(trocaId)
                .orElseThrow(() -> new IllegalArgumentException("Troca não encontrada para edição."));

        if (!trocaExistente.getUsuario().getId().equals(usuarioIdDoDono)) {
            throw new SecurityException("Apenas o criador da troca pode editá-la.");
        }

        trocaExistente.setTipo(dadosAtualizados.getTipo());
        trocaExistente.setCategoria(dadosAtualizados.getCategoria());
        trocaExistente.setDescricao(dadosAtualizados.getDescricao());

        return repo.save(trocaExistente);
    }

    // AUTORIZAÇÃO: Excluir Troca (Apenas o Dono)
    public void excluirTroca(Long trocaId, Long usuarioIdDoDono) {
        Troca trocaExistente = repo.findById(trocaId)
                .orElseThrow(() -> new IllegalArgumentException("Troca não encontrada para exclusão."));

        if (!trocaExistente.getUsuario().getId().equals(usuarioIdDoDono)) {
            throw new SecurityException("Apenas o criador da troca pode excluí-la.");
        }

        repo.delete(trocaExistente);
    }
}