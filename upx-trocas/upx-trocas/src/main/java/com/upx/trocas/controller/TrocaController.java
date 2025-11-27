package com.upx.trocas.controller;

import com.upx.trocas.model.*;
import com.upx.trocas.repository.UsuarioRepository;
import com.upx.trocas.service.TrocaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/trocas")
@CrossOrigin(origins = "*")
public class TrocaController {
    private final TrocaService service;
    private final UsuarioRepository usuarioRepo;

    public TrocaController(TrocaService service, UsuarioRepository usuarioRepo) {
        this.service = service;
        this.usuarioRepo = usuarioRepo;
    }

    @GetMapping
    public List<Troca> listarDisponiveis() { return service.listarDisponiveis(); }

    @PostMapping
    public ResponseEntity<Troca> criar(@RequestBody Troca t, @RequestParam Long usuarioId) {
        Usuario u = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado"));
        return ResponseEntity.ok(service.criarTroca(t, u));
    }

    @PostMapping("/{id}/match")
    public ResponseEntity<Usuario> match(@PathVariable Long id, @RequestParam Long usuarioId) {
        Usuario u = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuário solicitante não encontrado"));
        Usuario proprietario = service.fazerMatch(id, u);
        return ResponseEntity.ok(proprietario);
    }

    @PutMapping("/{id}/marcar-trocado")
    public ResponseEntity<Troca> marcarTrocado(@PathVariable Long id, @RequestParam Long usuarioId) {
        try {
            Troca trocaAtualizada = service.marcarComoTrocado(id, usuarioId);
            return ResponseEntity.ok(trocaAtualizada);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Troca> editar(@PathVariable Long id, @RequestBody Troca t, @RequestParam Long usuarioId) {
        try {
            Troca trocaAtualizada = service.editarTroca(id, t, usuarioId);
            return ResponseEntity.ok(trocaAtualizada);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id, @RequestParam Long usuarioId) {
        try {
            service.excluirTroca(id, usuarioId);
            return ResponseEntity.noContent().build();
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/concluidas")
    public ResponseEntity<List<Troca>> listarConcluidas(@RequestParam Long usuarioId) {
        // Usa o método refatorado
        return ResponseEntity.ok(service.listarTrocasConcluidasDoUsuario(usuarioId));
    }

    @GetMapping("/sugestoes")
    public ResponseEntity<List<Troca>> listarSugestoes(@RequestParam Long usuarioId) {
        return ResponseEntity.ok(service.listarSugestoes(usuarioId));
    }
}