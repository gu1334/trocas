package com.upx.trocas.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "troca")
public class Troca {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank private String tipo;
    @NotBlank private String categoria;
    @NotBlank @Column(length = 500) private String descricao;
    private boolean trocado = false;

    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    private LocalDateTime criadoEm = LocalDateTime.now();

    public Troca() {}

    public Troca(String tipo, String categoria, String descricao, Usuario usuario) {
        this.tipo = tipo; this.categoria = categoria;
        this.descricao = descricao; this.usuario = usuario;
    }

    // --- Getters ---
    public Long getId() { return id; }
    public String getTipo() { return tipo; }
    public String getCategoria() { return categoria; }
    public String getDescricao() { return descricao; }

    // Este é o getter padrão para um campo boolean 'trocado' (sem a duplicação)
    public boolean isTrocado() { return trocado; }

    public Usuario getUsuario() { return usuario; }
    public LocalDateTime getCriadoEm() { return criadoEm; }

    // --- Setters ---
    public void setTipo(String tipo) { this.tipo = tipo; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public void setTrocado(boolean trocado) { this.trocado = trocado; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}