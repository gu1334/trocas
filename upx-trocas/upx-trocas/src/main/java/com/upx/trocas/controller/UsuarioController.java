package com.upx.trocas.controller;

import com.upx.trocas.model.Usuario;
import com.upx.trocas.service.UsuarioService; // Usar o Service
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioService service; // Usar o Service

    public UsuarioController(UsuarioService service) { this.service = service; }

    // 💡 NOVO ENDPOINT: Cadastro
    @PostMapping("/cadastro")
    public ResponseEntity<Usuario> cadastrar(@RequestBody Map<String, String> dados) {
        try {
            String nome = dados.get("nome");
            String whatsapp = dados.get("whatsapp");
            String senha = dados.get("senha"); // 💡 Receber a senha
            Usuario u = service.cadastrar(nome, whatsapp, senha);
            return new ResponseEntity<>(u, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // 💡 LOGIN ATUALIZADO
    @PostMapping("/login")
    public ResponseEntity<Usuario> login(@RequestBody Map<String, String> dados) {
        try {
            String whatsapp = dados.get("whatsapp");
            String senha = dados.get("senha"); // 💡 Receber a senha
            Usuario u = service.login(whatsapp, senha);
            // Retorna o usuário, mas a anotação @JsonIgnore no modelo esconde a senha
            return ResponseEntity.ok(u);
        } catch (IllegalArgumentException e) {
            // Em um cenário real, nunca dizer se é a senha ou o usuário que está errado, apenas "Credenciais inválidas"
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }
}