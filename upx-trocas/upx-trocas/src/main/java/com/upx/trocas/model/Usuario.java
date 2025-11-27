package com.upx.trocas.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import com.fasterxml.jackson.annotation.JsonIgnore; // Importar

@Entity
@Table(name = "usuario")
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank private String nome;
    @NotBlank @Column(unique = true) private String whatsapp;

    // 💡 NOVO CAMPO: Senha
    @NotBlank
    @JsonIgnore // Garante que a senha NUNCA será enviada na resposta da API
    private String senha;

    public Usuario() {}
    public Usuario(String nome, String whatsapp, String senha) { // Construtor atualizado
        this.nome = nome;
        this.whatsapp = whatsapp;
        this.senha = senha;
    }

    // Getters e Setters...
    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getWhatsapp() { return whatsapp; }
    public String getSenha() { return senha; } // Manter o getter para verificação de login

    public void setNome(String nome) { this.nome = nome; }
    public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
    public void setSenha(String senha) { this.senha = senha; } // 💡 NOVO SETTER
}