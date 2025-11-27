package com.upx.trocas.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "interesse")
public class Interesse {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @NotBlank
    private String categoria; // Ex: "Livros", "Educação", "Serviços"

    public Interesse() {}
    public Interesse(Usuario usuario, String categoria) {
        this.usuario = usuario;
        this.categoria = categoria;
    }

    // Getters
    public Long getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public String getCategoria() { return categoria; }
}