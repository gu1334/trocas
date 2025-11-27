/**
 * Mostra uma notificação customizada (Toast) na tela.
 * @param {string} mensagem - O texto a ser exibido.
 * @param {string} tipo - O tipo de notificação ('sucesso', 'erro', 'aviso', 'info').
 */
function mostrarNotificacao(mensagem, tipo = 'info') {
    const container = document.getElementById('toast-container');

    // Define cores e ícones baseados no tipo
    let bgColor, icon;
    switch (tipo) {
        case 'sucesso':
            bgColor = 'bg-green-600'; // Corrigido para uma cor mais escura
            icon = '✅';
            break;
        case 'erro':
            bgColor = 'bg-red-700'; // Corrigido para uma cor mais escura
            icon = '❌';
            break;
        case 'aviso':
            bgColor = 'bg-yellow-600';
            icon = '⚠️';
            break;
        case 'info':
        default:
            bgColor = 'bg-blue-600';
            icon = '💡';
            break;
    }

    // Cria o elemento Toast
    const toast = document.createElement('div');
    // Ajuste: transition-transform para garantir que funciona em todos os browsers
    toast.className = `p-4 rounded-lg text-white font-medium shadow-xl transform transition duration-500 translate-x-full opacity-0 ${bgColor}`;
    toast.innerHTML = `<div class="flex items-center space-x-2"><span>${icon}</span><p>${mensagem}</p></div>`;

    container.appendChild(toast);

    // 1. Força a animação
    setTimeout(() => {
        toast.classList.remove('translate-x-full', 'opacity-0');
        toast.classList.add('translate-x-0', 'opacity-100');
    }, 10);

    // 2. Remove o Toast após 4 segundos (4000ms)
    setTimeout(() => {
        toast.classList.remove('translate-x-0', 'opacity-100');
        toast.classList.add('translate-x-full', 'opacity-0');

        toast.addEventListener('transitionend', () => {
            toast.remove();
        });
    }, 4000);
}

let usuario = null;

// ===========================================
// FUNÇÕES DE CONTROLE DE UI (VISUALIZAÇÃO)
// ===========================================

function mostrarApp() {
    document.getElementById("login-area").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    mudarAba('disponiveis');
}

function mostrarLogin() {
    document.getElementById("app").classList.add("hidden");
    document.getElementById("login-area").classList.remove("hidden");
}

function mudarAba(aba) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('border-blue-600', 'text-blue-600');
        btn.classList.add('border-transparent', 'text-gray-500');
    });

    document.getElementById(`content-${aba}`).classList.remove('hidden');
    const botaoAtivo = document.getElementById(`tab-${aba}`);
    botaoAtivo.classList.remove('border-transparent', 'text-gray-500', 'hover:border-blue-300');
    botaoAtivo.classList.add('border-blue-600', 'text-blue-600');

    if (aba === 'disponiveis') {
        carregarTrocas();
    } else if (aba === 'trocados') {
        carregarMeusTrocados();
    } else if (aba === 'sugestoes') {
        carregarSugestoes();
    }
}


// ===========================================
// FUNÇÕES DE AUTENTICAÇÃO
// ===========================================

async function cadastrar() {
    const nome = document.getElementById("nome").value.trim();
    const whatsapp = document.getElementById("whatsapp").value.trim();
    const senha = document.getElementById("senha").value.trim();

    if (!nome || !whatsapp || !senha) {
        mostrarNotificacao("Por favor, preencha todos os campos para o cadastro!", 'aviso'); // 💡 SUBSTITUÍDO
        return;
    }

    try {
        const res = await fetch("/api/usuarios/cadastro", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, whatsapp, senha })
        });

        if (!res.ok) {
            const errorText = res.status === 400 ? "WhatsApp já registado. Tente o Login." : "Erro ao cadastrar. Tente novamente.";
            throw new Error(errorText);
        }

        mostrarNotificacao("Cadastro realizado com sucesso! Pode fazer login.", 'sucesso'); // 💡 SUBSTITUÍDO
    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}

async function login() {
    const whatsapp = document.getElementById("whatsapp").value.trim();
    const senha = document.getElementById("senha").value.trim();

    if (!whatsapp || !senha) {
        mostrarNotificacao("Por favor, preencha WhatsApp e Senha!", 'aviso'); // 💡 SUBSTITUÍDO
        return;
    }

    try {
        const res = await fetch("/api/usuarios/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ whatsapp, senha })
        });

        if (res.status === 401) {
            throw new Error("Credenciais inválidas. Verifique WhatsApp e Senha.");
        }
        if (!res.ok) {
            throw new Error("Erro ao fazer login. Tente novamente.");
        }

        usuario = await res.json();
        localStorage.setItem("usuarioId", usuario.id);

        mostrarApp();
        mostrarNotificacao(`Bem-vindo(a), ${usuario.nome}!`, 'sucesso'); // 💡 NOVO TOAST DE BOAS-VINDAS

    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}

function logout() {
    localStorage.removeItem("usuarioId");
    usuario = null;
    mostrarLogin();
    mostrarNotificacao("Você saiu da plataforma.", 'info'); // 💡 SUBSTITUÍDO
}


// ===========================================
// FUNÇÕES DE CARREGAMENTO DE LISTAS
// ===========================================

async function carregarTrocas() {
    const userId = localStorage.getItem("usuarioId");
    if (!userId) { logout(); return; }
    if (!usuario) { usuario = { id: parseInt(userId), nome: 'Você' }; }

    const container = document.getElementById("trocas");
    container.innerHTML = "<p class='text-gray-500 text-center p-4'>Carregando trocas...</p>";

    try {
        const res = await fetch("/api/trocas");
        const trocas = await res.json();

        if (trocas.length === 0) {
            container.innerHTML = "<p class='text-gray-500 text-center p-4'>Nenhuma troca disponível no momento. Crie a primeira!</p>";
            return;
        }

        container.innerHTML = trocas.map(t => {
            const isOwner = usuario.id === t.usuario.id;

            let tipoClass = 'bg-gray-100 text-gray-700';
            let tipoEmoji = '❓';

            if (t.tipo.toLowerCase().includes('doação')) {
                tipoClass = 'bg-purple-100 text-purple-700 border-purple-300';
                tipoEmoji = '💖';
            } else if (t.tipo.toLowerCase().includes('oferta')) {
                tipoClass = 'bg-yellow-100 text-yellow-700 border-yellow-300';
                tipoEmoji = '✨';
            } else if (t.tipo.toLowerCase().includes('necessidade')) {
                tipoClass = 'bg-red-100 text-red-700 border-red-300';
                tipoEmoji = '🚨';
            } else if (t.tipo.toLowerCase().includes('troca')) {
                tipoClass = 'bg-teal-100 text-teal-700 border-teal-300';
                tipoEmoji = '🔄';
            }

            let actionButtons = '';
            if (isOwner) {
                actionButtons = `
              <button onclick='marcarTrocado(${t.id})'
                      class='bg-red-600 text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-red-700 transition duration-300 shadow-sm mr-2'>
                  ✅ Trocado
              </button>
              <button onclick='iniciarEdicao(${t.id}, "${t.tipo}", "${t.categoria}", "${t.descricao.replace(/"/g, '&quot;')}")'
                      class='bg-yellow-600 text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-yellow-700 transition duration-300 shadow-sm mr-2'>
                  ✏️ Editar
              </button>
              <button onclick='excluirTrocaAPI(${t.id})'
                      class='bg-gray-400 text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-gray-500 transition duration-300 shadow-sm'>
                  🗑️ Excluir
              </button>
          `;
            } else {
                actionButtons = `
              <button onclick='match(${t.id})'
                      class='bg-blue-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 shadow-md'>
                  📞 Contatar
              </button>
          `;
            }

            return `
        <div class='bg-white rounded-xl p-5 flex justify-between items-center border border-gray-100 shadow-soft hover:shadow-lg transition duration-300'>
          <div class="flex-grow min-w-0 pr-4">
            <span class="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full mb-1 ${tipoClass}">
              ${tipoEmoji} ${t.tipo}
            </span>
            
            <h4 class="text-lg font-semibold text-gray-900 truncate mb-1">${t.descricao}</h4>
            <p class="text-sm text-gray-500">Categoria: <span class="font-medium">${t.categoria}</span></p>
            <p class="text-xs text-gray-400 mt-1">Postado por: <span class="font-medium">${isOwner ? 'Você' : t.usuario.nome}</span></p>
          </div>
          
          <div class="flex-shrink-0 ml-4 flex space-x-2">
              ${actionButtons}
          </div>
        </div>
      `;
        }).join("");

    } catch (err) {
        container.innerHTML = "<p class='text-red-600 text-center p-4'>Erro ao carregar trocas. Verifique o servidor.</p>";
        console.error(err);
        mostrarNotificacao("Erro ao carregar lista. Verifique a conexão.", 'erro'); // 💡 SUBSTITUÍDO
    }
}

async function carregarMeusTrocados() {
    const container = document.getElementById("minhas-trocas-concluidas");
    const userId = localStorage.getItem("usuarioId");
    container.innerHTML = "<p class='text-gray-500 text-center p-4'>Carregando trocas concluídas...</p>";

    try {
        const res = await fetch(`/api/trocas/concluidas?usuarioId=${userId}`);
        const trocas = await res.json();

        if (trocas.length === 0) {
            container.innerHTML = "<p class='text-gray-500 text-center p-4'>Você ainda não tem trocas concluídas (match ou criado).</p>";
            return;
        }

        container.innerHTML = trocas.map(t => {
            const tipoClass = 'bg-green-100 text-green-700 border-green-300';
            const tipoEmoji = '✔️';

            return `
                <div class='bg-white rounded-xl p-5 flex justify-between items-center border border-gray-100 shadow-soft'>
                    <div class="flex-grow min-w-0 pr-4">
                        <span class="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full mb-1 ${tipoClass}">
                            ${tipoEmoji} ${t.tipo} (Concluída)
                        </span>
                        <h4 class="text-lg font-semibold text-gray-900 truncate mb-1">${t.descricao}</h4>
                        <p class="text-sm text-gray-500">Com quem: <span class="font-medium">${t.usuario.nome}</span></p>
                    </div>
                </div>
            `;
        }).join("");

    } catch (err) {
        container.innerHTML = "<p class='text-red-600 text-center p-4'>Erro ao carregar trocas concluídas.</p>";
        console.error(err);
        mostrarNotificacao("Erro ao carregar seus trocados.", 'erro'); // 💡 SUBSTITUÍDO
    }
}

async function carregarSugestoes() {
    const container = document.getElementById("sugestoes-interesse");
    const userId = localStorage.getItem("usuarioId");
    container.innerHTML = "<p class='text-gray-500 text-center p-4'>Carregando sugestões com base nos seus interesses...</p>";

    try {
        const res = await fetch(`/api/trocas/sugestoes?usuarioId=${userId}`);
        const trocas = await res.json();

        if (trocas.length === 0) {
            container.innerHTML = "<p class='text-gray-500 text-center p-4'>Não encontramos sugestões. Tente adicionar novos interesses!</p>";
            return;
        }

        container.innerHTML = trocas.map(t => {
            const tipoClass = 'bg-yellow-200 text-yellow-800 border-yellow-400';
            const tipoEmoji = '💡';

            return `
                <div class='bg-white rounded-xl p-5 flex justify-between items-center border border-yellow-200 shadow-soft hover:shadow-lg transition duration-300'>
                    <div class="flex-grow min-w-0 pr-4">
                        <span class="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full mb-1 ${tipoClass}">
                            ${tipoEmoji} Sugestão (${t.categoria})
                        </span>
                        
                        <h4 class="text-lg font-semibold text-gray-900 truncate mb-1">${t.descricao}</h4>
                        <p class="text-sm text-gray-500">Postado por: <span class="font-medium">${t.usuario.nome}</span></p>
                    </div>
                    <div class="flex-shrink-0 ml-4">
                        <button onclick='match(${t.id})'
                                class='bg-blue-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 shadow-md'>
                            📞 Contatar
                        </button>
                    </div>
                </div>
            `;
        }).join("");

    } catch (err) {
        container.innerHTML = "<p class='text-red-600 text-center p-4'>Erro ao carregar sugestões.</p>";
        console.error(err);
        mostrarNotificacao("Erro ao carregar sugestões.", 'erro'); // 💡 SUBSTITUÍDO
    }
}

// ===========================================
// FUNÇÕES DE AÇÃO (CRUD, MATCH)
// ===========================================

async function criarTroca() {
    const tipo = document.getElementById("tipo").value.trim();
    const categoria = document.getElementById("categoria").value.trim();
    const descricao = document.getElementById("descricao").value.trim();

    if (!tipo || !categoria || !descricao) {
        mostrarNotificacao("Preencha todos os campos para criar uma troca.", 'aviso'); // 💡 SUBSTITUÍDO
        return;
    }

    const userId = localStorage.getItem("usuarioId");

    try {
        const res = await fetch(`/api/trocas?usuarioId=${userId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tipo, categoria, descricao })
        });

        if (!res.ok) {
            throw new Error("Erro ao criar troca.");
        }

        document.getElementById("tipo").value = "";
        document.getElementById("categoria").value = "";
        document.getElementById("descricao").value = "";
        mostrarNotificacao("Troca criada com sucesso!", 'sucesso'); // 💡 SUBSTITUÍDO
        carregarTrocas();

    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}

async function match(id) {
    const userId = localStorage.getItem("usuarioId");

    try {
        const res = await fetch(`/api/trocas/${id}/match?usuarioId=${userId}`, {
            method: "POST"
        });

        if (res.status === 400) {
            throw new Error("Não pode fazer 'match' no seu próprio anúncio.");
        }

        if (res.ok) {
            const proprietario = await res.json();

            // A lógica de abertura do WhatsApp permanece a mesma
            const message = `Olá ${proprietario.nome}, vi a sua troca na plataforma UPX e tenho interesse! Podemos conversar sobre isso?`;
            const whatsappUrl = `https://wa.me/${proprietario.whatsapp}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');

            mostrarNotificacao(`Match realizado! O WhatsApp de ${proprietario.nome} foi aberto.`, 'info'); // 💡 SUBSTITUÍDO
            carregarTrocas();

        } else {
            mostrarNotificacao("Erro ao tentar fazer o match.", 'erro'); // 💡 SUBSTITUÍDO
        }

    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}

async function marcarTrocado(id) {
    const userId = localStorage.getItem("usuarioId");
    if (!confirm("Tem certeza que deseja marcar este item como TROCADO?")) return; // Mantém o confirm para a pergunta crítica

    try {
        const res = await fetch(`/api/trocas/${id}/marcar-trocado?usuarioId=${userId}`, {
            method: "PUT"
        });

        if (res.status === 403) {
            throw new Error("Ação não permitida. Apenas o criador da troca pode marcá-la como trocada.");
        }

        if (res.ok) {
            mostrarNotificacao("Item marcado como trocado com sucesso! 🎉", 'sucesso'); // 💡 SUBSTITUÍDO
            carregarTrocas();
        } else {
            mostrarNotificacao("Erro ao marcar como trocado. Item não encontrado.", 'erro'); // 💡 SUBSTITUÍDO
        }

    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}

async function excluirTrocaAPI(id) {
    const userId = localStorage.getItem("usuarioId");
    if (!confirm("AVISO: Tem certeza que deseja excluir permanentemente esta troca?")) return; // Mantém o confirm para a pergunta crítica

    try {
        const res = await fetch(`/api/trocas/${id}?usuarioId=${userId}`, {
            method: "DELETE"
        });

        if (res.status === 403) {
            throw new Error("Ação não permitida. Apenas o criador da troca pode excluí-la.");
        }

        if (res.status === 204) {
            mostrarNotificacao("Troca excluída com sucesso! 🗑️", 'sucesso'); // 💡 SUBSTITUÍDO
            carregarTrocas();
        } else {
            throw new Error("Erro ao tentar excluir a troca. Item não encontrado.");
        }
    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}

function iniciarEdicao(id, tipo, categoria, descricao) {
    document.getElementById("tipo").value = tipo;
    document.getElementById("categoria").value = categoria;
    document.getElementById("descricao").value = descricao.replace(/&quot;/g, '"');

    const btnCriar = document.getElementById("btn-criar-troca");

    btnCriar.innerText = "SALVAR EDIÇÃO";
    btnCriar.onclick = () => salvarEdicao(id);
    btnCriar.classList.remove('bg-green-600');
    btnCriar.classList.add('bg-yellow-600');

    mostrarNotificacao(`Modo Edição (ID: ${id}) ativado. Altere os campos e salve.`, 'aviso'); // 💡 SUBSTITUÍDO
}

async function salvarEdicao(id) {
    const tipo = document.getElementById("tipo").value.trim();
    const categoria = document.getElementById("categoria").value.trim();
    const descricao = document.getElementById("descricao").value.trim();

    if (!tipo || !categoria || !descricao) {
        mostrarNotificacao("Preencha todos os campos para salvar a edição.", 'aviso'); // 💡 SUBSTITUÍDO
        return;
    }

    const userId = localStorage.getItem("usuarioId");

    try {
        const res = await fetch(`/api/trocas/${id}?usuarioId=${userId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tipo, categoria, descricao })
        });

        if (res.status === 403) {
            throw new Error("Ação não permitida. Apenas o criador pode editar.");
        }

        if (res.ok) {
            mostrarNotificacao("Troca editada com sucesso! ✏️", 'sucesso'); // 💡 SUBSTITUÍDO

            const btnSalvar = document.getElementById("btn-criar-troca");
            btnSalvar.innerText = "✅ CADASTRAR TROCA";
            btnSalvar.onclick = criarTroca;
            btnSalvar.classList.remove('bg-yellow-600');
            btnSalvar.classList.add('bg-green-600');

            document.getElementById("tipo").value = "";
            document.getElementById("categoria").value = "";
            document.getElementById("descricao").value = "";
            carregarTrocas();

        } else {
            throw new Error("Erro ao salvar a edição. Item não encontrado.");
        }
    } catch (err) {
        mostrarNotificacao(err.message, 'erro'); // 💡 SUBSTITUÍDO
    }
}


// ===========================================
// INICIALIZAÇÃO
// ===========================================
document.addEventListener('DOMContentLoaded', () => {
    const userId = localStorage.getItem("usuarioId");
    if (userId) {
        usuario = { id: parseInt(userId), nome: 'Você' }; // Assume o usuário se o ID estiver no storage
        mostrarApp();
    } else {
        mostrarLogin();
    }
});