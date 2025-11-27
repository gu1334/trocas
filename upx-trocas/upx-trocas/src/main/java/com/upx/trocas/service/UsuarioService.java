package com.upx.trocas.service;

import com.upx.trocas.model.Usuario;
import com.upx.trocas.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UsuarioService {
    private final UsuarioRepository repo;
    public UsuarioService(UsuarioRepository repo) { this.repo = repo; }

    public Usuario cadastrar(String nome, String whatsapp, String senha) {
        if (repo.findByWhatsapp(whatsapp).isPresent()) {
            throw new IllegalArgumentException("WhatsApp já registado. Por favor, faça login.");
        }
        Usuario novoUsuario = new Usuario(nome, whatsapp, senha);
        return repo.save(novoUsuario);
    }

    public Usuario login(String whatsapp, String senha) {
        Optional<Usuario> usuarioOpt = repo.findByWhatsapp(whatsapp);

        if (usuarioOpt.isEmpty()) {
            throw new IllegalArgumentException("WhatsApp não encontrado.");
        }

        Usuario u = usuarioOpt.get();
        if (!u.getSenha().equals(senha)) {
            throw new IllegalArgumentException("Senha incorreta.");
        }

        return u;
    }
}