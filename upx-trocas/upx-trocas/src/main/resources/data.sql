--
-- Usuários iniciais
--
--
-- Usuários iniciais (CORRIGIDO: Removida a coluna 'id' e seu valor)
--
INSERT INTO USUARIO (nome, whatsapp, senha)
VALUES
    ('João Silva', '5511999998888', '123456'),
    ('Maria Oliveira', '5511988889999', '123456'),
    ('Carlos Santos', '5511977776666', '123456');

--
-- Trocas iniciais
--
--
-- Trocas iniciais (usando 0 para FALSE)
--
--
-- Trocas iniciais (CORRIGIDO: Removida a coluna 'id' e seu valor)
--
INSERT INTO TROCA (tipo, categoria, descricao, trocado, usuario_id)
VALUES
    ('Doação', 'Roupas', 'Casaco de inverno tamanho M', 0, 1),
    ('Troca', 'Livros', 'Livro de Java completo', 0, 2),
    ('Troca', 'Brinquedos', 'Carrinho de controle remoto', 0, 3),
    ('Doação', 'Eletrodomésticos', 'Liquidificador em bom estado', 0, 1),
    ('Troca', 'Alimentos', '1kg de arroz por 1kg de feijão', 0, 2),
    ('Troca', 'Serviços', 'Aulas de violão por conserto de bike', 0, 3);


ALTER TABLE USUARIO ALTER COLUMN ID RESTART WITH 4;
ALTER TABLE TROCA ALTER COLUMN ID RESTART WITH 7;


-- NOVO: Interesses Padrão
-- João Silva (ID 1) se interessa por Livros e Serviços
INSERT INTO INTERESSE (usuario_id, categoria) VALUES (1, 'Livros');
INSERT INTO INTERESSE (usuario_id, categoria) VALUES (1, 'Serviços');
-- Maria Oliveira (ID 2) se interessa por Alimentos e Eletrodomésticos
INSERT INTO INTERESSE (usuario_id, categoria) VALUES (2, 'Alimentos');
INSERT INTO INTERESSE (usuario_id, categoria) VALUES (2, 'Eletrodomésticos');


-- NOVO: Registros de Match (Para testar trocas concluídas e matchadas)
-- Usuário 1 (João) matchou na Troca 3 (Brinquedos, de Carlos - ID 3)
INSERT INTO MATCH_RECORD (troca_id, matched_with, whatsapp_used) VALUES (3, 'Carlos Santos', '5511999998888');
-- Usuário 2 (Maria) matchou na Troca 4 (Eletrodomésticos, de João - ID 1)
INSERT INTO MATCH_RECORD (troca_id, matched_with, whatsapp_used) VALUES (4, 'João Silva', '5511988889999');

-- BÔNUS: Marcar algumas trocas como "Trocadas" (Concluídas) para teste
UPDATE TROCA SET trocado = 1 WHERE id = 3; -- Troca de Carlos
UPDATE TROCA SET trocado = 1 WHERE id = 4; -- Troca de João