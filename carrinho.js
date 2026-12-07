// CARRINHO DE COMPRAS - DOCES FINOS G
// esse arquivo é usado em TODAS as paginas do site (index, sob, prod, docinhos e contatos)
// ele cria o botão do carrinho, a gaveta lateral e manda o pedido pro whatsapp
// para funcionar, a pagina precisa ter: <link rel="stylesheet" href="./carrinho.css">
// e o <script src="./carrinho.js"></script> antes do script da propria pagina


// tudo fica dentro dessa função para as variaveis daqui não se misturarem com as dos outros .js
(function () {

    // CONFIGURAÇÕES

    // numero que recebe os pedidos (55 + DDD + numero, sem espaço e sem traço)
    const NUMERO_WHATSAPP = "5511959308149";

    // nome usado para salvar o carrinho no navegador (localStorage)
    const CHAVE_STORAGE = "docesFinosG_carrinho";


    // GUARDAR O CARRINHO NO NAVEGADOR

    // lista com os produtos do carrinho
    // cada produto fica assim: { id, nome, opcao, preco, qtd }
    // ex: { id: "Beijinho|cento", nome: "Beijinho", opcao: "cento", preco: 155, qtd: 2 }
    let carrinho = carregarCarrinho();

    // pega o carrinho salvo no navegador (assim ele não some quando troca de pagina)
    function carregarCarrinho() {
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
            return Array.isArray(salvo) ? salvo : [];
        } catch (erro) {
            // se der algum erro na leitura, começa com o carrinho vazio
            return [];
        }
    }

    // salva o carrinho no navegador, tem que chamar sempre que o carrinho mudar
    function salvarCarrinho() {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(carrinho));
    }


    // FUNÇÕES DE AJUDA

    // transforma 16.5 em "R$ 16,50"
    function formatarPreco(valor) {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    // soma o valor de todos os produtos (preço x quantidade)
    function calcularTotal() {
        return carrinho.reduce((soma, item) => soma + item.preco * item.qtd, 0);
    }

    // soma quantos produtos tem no carrinho (é o numero que aparece na bolinha do botão)
    function contarItens() {
        return carrinho.reduce((soma, item) => soma + item.qtd, 0);
    }

    // serve para o texto aparecer como texto e não ser lido como codigo html
    function escaparHTML(texto) {
        const div = document.createElement("div");
        div.textContent = texto;
        return div.innerHTML;
    }


    // CRIAR O HTML DO CARRINHO
    // o html do carrinho é criado aqui pelo javascript, assim não precisa
    // copiar ele em todas as paginas

    // data de hoje no formato do input date (ex: 2026-12-07), para não deixar escolher dia que já passou
    const hoje = new Date();
    const dataMinima = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000)
        .toISOString()
        .split("T")[0];

    const estrutura = document.createElement("div");
    estrutura.innerHTML = `
        <!-- botão redondo que fica no canto da tela -->
        <button type="button" class="carrinho-flutuante" aria-label="Abrir carrinho">
            <i class="fa-solid fa-cart-shopping"></i>
            <span class="carrinho-contador">0</span>
        </button>

        <!-- fundo escuro que aparece atras da gaveta -->
        <div class="carrinho-fundo"></div>

        <!-- gaveta lateral do carrinho -->
        <aside class="carrinho-gaveta" aria-label="Carrinho de compras">
            <div class="carrinho-topo">
                <h2><i class="fa-solid fa-cart-shopping"></i> Meu carrinho</h2>
                <button type="button" class="carrinho-fechar" aria-label="Fechar carrinho">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <!-- aparece só quando o carrinho está vazio -->
            <div class="carrinho-vazio">
                <i class="fa-solid fa-cookie-bite"></i>
                <p>Seu carrinho está vazio.</p>
                <span>Clique nos produtos do catálogo para adicionar.</span>
                <div class="carrinho-vazio-links">
                    <a href="./prod.html">Ver bolos</a>
                    <a href="./docinhos.html">Ver docinhos</a>
                </div>
            </div>

            <!-- lista dos produtos (é preenchida pela função atualizarTela) -->
            <ul class="carrinho-lista"></ul>

            <!-- total e dados do cliente para finalizar -->
            <form class="carrinho-finalizar" novalidate>
                <div class="carrinho-total">
                    <span>Total</span>
                    <strong class="carrinho-valor-total">R$ 0,00</strong>
                </div>

                <label for="carrinho-nome">Seu nome</label>
                <input type="text" id="carrinho-nome" placeholder="Digite seu nome" autocomplete="name">

                <label for="carrinho-data">Data do evento ou entrega</label>
                <input type="date" id="carrinho-data" min="${dataMinima}">

                <label for="carrinho-obs">Observações (opcional)</label>
                <textarea id="carrinho-obs" rows="2" placeholder="Tema da festa, retirada ou entrega, sabores..."></textarea>

                <p class="carrinho-erro" role="alert"></p>

                <button type="submit" class="carrinho-btn-whats">
                    <i class="fa-brands fa-whatsapp"></i> Finalizar pedido no WhatsApp
                </button>
                <button type="button" class="carrinho-btn-limpar">Esvaziar carrinho</button>
            </form>
        </aside>

        <!-- aviso "adicionado ao carrinho" que aparece embaixo -->
        <div class="carrinho-aviso" role="status" aria-live="polite"></div>

        <!-- tela de carregamento que aparece antes de ir pro whatsapp -->
        <div class="tela-carregamento" role="status" aria-live="assertive">
            <div class="carregamento-giro"></div>
            <h2 class="carregamento-titulo">Enviando seu pedido...</h2>
            <p>Aguarde, estamos te redirecionando para o WhatsApp</p>
        </div>
    `;

    // coloca tudo isso no final do body da pagina
    document.body.appendChild(estrutura);


    // CAPTURAR OS ELEMENTOS DO CARRINHO

    const botaoFlutuante = estrutura.querySelector(".carrinho-flutuante");
    const contador = estrutura.querySelector(".carrinho-contador");
    const fundo = estrutura.querySelector(".carrinho-fundo");
    const botaoFechar = estrutura.querySelector(".carrinho-fechar");
    const lista = estrutura.querySelector(".carrinho-lista");
    const blocoVazio = estrutura.querySelector(".carrinho-vazio");
    const formulario = estrutura.querySelector(".carrinho-finalizar");
    const valorTotal = estrutura.querySelector(".carrinho-valor-total");
    const mensagemErro = estrutura.querySelector(".carrinho-erro");
    const botaoLimpar = estrutura.querySelector(".carrinho-btn-limpar");
    const aviso = estrutura.querySelector(".carrinho-aviso");
    const telaCarregamento = estrutura.querySelector(".tela-carregamento");


    // ABRIR E FECHAR A GAVETA
    // a classe "carrinho-aberto" no body é o que faz a gaveta aparecer (ver carrinho.css)

    function abrirCarrinho() {
        document.body.classList.add("carrinho-aberto");
    }

    function fecharCarrinho() {
        document.body.classList.remove("carrinho-aberto");
    }

    // abre clicando no botão redondo
    botaoFlutuante.addEventListener("click", abrirCarrinho);

    // fecha no X, clicando no fundo escuro ou apertando ESC
    botaoFechar.addEventListener("click", fecharCarrinho);
    fundo.addEventListener("click", fecharCarrinho);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") fecharCarrinho();
    });

    // qualquer link ou botão com a classe "abrir-carrinho" também abre a gaveta
    // ex: o botão "Abrir meu carrinho" da pagina contatos
    document.addEventListener("click", (e) => {
        if (e.target.closest(".abrir-carrinho")) {
            e.preventDefault();
            abrirCarrinho();
        }
    });


    // MOSTRAR O CARRINHO NA TELA
    // essa função desenha a lista de produtos de novo, sempre que o carrinho muda

    function atualizarTela() {

        // atualiza o numero da bolinha do botão (só aparece se tiver produto)
        const quantidade = contarItens();
        contador.textContent = quantidade;
        contador.classList.toggle("tem-itens", quantidade > 0);

        // se estiver vazio mostra a mensagem, se não mostra o total e o formulario
        const vazio = carrinho.length === 0;
        blocoVazio.style.display = vazio ? "flex" : "none";
        formulario.style.display = vazio ? "none" : "flex";

        // monta um <li> para cada produto do carrinho
        lista.innerHTML = carrinho.map((item) => `
            <li class="carrinho-item" data-id="${escaparHTML(item.id)}">
                <div class="carrinho-item-info">
                    <h4>${escaparHTML(item.nome)}</h4>
                    ${item.opcao ? `<span class="carrinho-item-opcao">${escaparHTML(item.opcao)}</span>` : ""}
                    <span class="carrinho-item-unit">${formatarPreco(item.preco)} cada</span>
                </div>
                <div class="carrinho-item-acoes">
                    <div class="carrinho-qtd">
                        <button type="button" data-acao="menos" aria-label="Diminuir quantidade">−</button>
                        <input type="number" min="1" value="${item.qtd}" aria-label="Quantidade">
                        <button type="button" data-acao="mais" aria-label="Aumentar quantidade">+</button>
                    </div>
                    <strong>${formatarPreco(item.preco * item.qtd)}</strong>
                    <button type="button" class="carrinho-remover" data-acao="remover" aria-label="Remover item">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </li>
        `).join("");

        // atualiza o valor total
        valorTotal.textContent = formatarPreco(calcularTotal());
    }


    // ADICIONAR, MUDAR QUANTIDADE E REMOVER

    // adiciona um produto no carrinho
    // se o mesmo produto (mesmo nome e mesma opção) já estiver lá, só soma a quantidade
    function adicionarProduto(nome, opcao, preco, qtd = 1) {
        const id = nome + "|" + opcao;
        const existente = carrinho.find((item) => item.id === id);

        if (existente) {
            existente.qtd += qtd;
        } else {
            carrinho.push({ id, nome, opcao, preco, qtd });
        }

        salvarCarrinho();
        atualizarTela();
        mostrarAviso(`${qtd}x ${nome}${opcao ? " (" + opcao + ")" : ""} adicionado ao carrinho!`);

        // faz o botão do carrinho dar um "pulinho"
        botaoFlutuante.classList.remove("pulando");
        void botaoFlutuante.offsetWidth; // essa linha serve para a animação recomeçar
        botaoFlutuante.classList.add("pulando");
    }

    // muda a quantidade de um produto (se ficar menor que 1, tira do carrinho)
    function mudarQuantidade(id, novaQtd) {
        const item = carrinho.find((i) => i.id === id);
        if (!item) return;

        if (novaQtd < 1) {
            removerItem(id);
            return;
        }
        item.qtd = novaQtd;
        salvarCarrinho();
        atualizarTela();
    }

    // tira o produto do carrinho
    function removerItem(id) {
        carrinho = carrinho.filter((item) => item.id !== id);
        salvarCarrinho();
        atualizarTela();
    }

    // botões + , − e lixeira dentro da gaveta
    // o data-acao do botão diz o que fazer
    lista.addEventListener("click", (e) => {
        const botao = e.target.closest("button[data-acao]");
        if (!botao) return;

        const id = botao.closest(".carrinho-item").dataset.id;
        const item = carrinho.find((i) => i.id === id);
        if (!item) return;

        if (botao.dataset.acao === "mais") mudarQuantidade(id, item.qtd + 1);
        if (botao.dataset.acao === "menos") mudarQuantidade(id, item.qtd - 1);
        if (botao.dataset.acao === "remover") removerItem(id);
    });

    // quando a pessoa digita a quantidade direto no campo da gaveta
    lista.addEventListener("change", (e) => {
        if (e.target.matches(".carrinho-qtd input")) {
            const id = e.target.closest(".carrinho-item").dataset.id;
            const valor = parseInt(e.target.value, 10);
            mudarQuantidade(id, isNaN(valor) ? 1 : valor);
        }
    });

    // botão "esvaziar carrinho" (pergunta antes de apagar tudo)
    botaoLimpar.addEventListener("click", () => {
        if (confirm("Deseja mesmo esvaziar o carrinho?")) {
            carrinho = [];
            salvarCarrinho();
            atualizarTela();
        }
    });


    // COMPRA NOS CARDS DOS PRODUTOS (prod.html e docinhos.html)
    // cada card tem uma <div class="compra"> com:
    //   data-nome  -> nome que vai aparecer no carrinho e no whatsapp
    //   bolos: data-opcao e data-preco direto na div (tamanho fixo 1,5kg)
    //   docinhos: dois botões .opcao (unidade e cento), cada um com seu data-opcao e data-preco
    // e embaixo o campo de quantidade e o botão "Adicionar"

    // a quantidade do card sempre começa em 1
    const QTD_INICIAL = 1;

    // atualiza o texto do botão com o valor (ex: "Adicionar • R$ 16,50")
    function atualizarCompra(compra) {
        // docinhos usam a opção marcada (unidade ou cento), bolos usam a propria div
        const opcao = compra.querySelector(".opcao.ativa") || compra;
        const input = compra.querySelector(".qtd-card input");

        // não deixa a quantidade ficar vazia, zero ou negativa
        let qtd = parseInt(input.value, 10);
        if (isNaN(qtd) || qtd < 1) qtd = 1;
        input.value = qtd;

        const subtotal = parseFloat(opcao.dataset.preco) * qtd;
        compra.querySelector(".btn-adicionar-texto").textContent = "Adicionar • " + formatarPreco(subtotal);
    }

    // ao abrir a pagina, já coloca o valor em todos os botões
    document.querySelectorAll(".compra").forEach(atualizarCompra);

    // cliques dentro da area de compra do card
    document.addEventListener("click", (e) => {
        const compra = e.target.closest(".compra");
        if (!compra) return;

        const input = compra.querySelector(".qtd-card input");

        // passo 1 - trocar entre unidade e cento (só nos docinhos)
        const opcao = e.target.closest(".opcao");
        if (opcao) {
            compra.querySelectorAll(".opcao").forEach((o) => o.classList.remove("ativa"));
            opcao.classList.add("ativa");
            input.value = QTD_INICIAL;
            atualizarCompra(compra);
            return;
        }

        // passo 2 - botões − e + da quantidade
        const botaoQtd = e.target.closest("button[data-q]");
        if (botaoQtd) {
            const atual = parseInt(input.value, 10) || 1;
            input.value = botaoQtd.dataset.q === "mais" ? atual + 1 : Math.max(1, atual - 1);
            atualizarCompra(compra);
            return;
        }

        // passo 3 - botão "Adicionar": manda o produto para o carrinho
        if (e.target.closest(".btn-adicionar")) {
            const escolhida = compra.querySelector(".opcao.ativa") || compra;
            adicionarProduto(
                compra.dataset.nome,
                escolhida.dataset.opcao,
                parseFloat(escolhida.dataset.preco),
                parseInt(input.value, 10) || 1
            );

            // depois de adicionar, a quantidade do card volta para 1
            input.value = QTD_INICIAL;
            atualizarCompra(compra);
        }
    });

    // quando a pessoa digita a quantidade direto no campo do card
    document.addEventListener("input", (e) => {
        if (e.target.matches(".qtd-card input") && e.target.value !== "") {
            atualizarCompra(e.target.closest(".compra"));
        }
    });
    document.addEventListener("change", (e) => {
        if (e.target.matches(".qtd-card input")) {
            atualizarCompra(e.target.closest(".compra"));
        }
    });


    // AVISO "ADICIONADO AO CARRINHO"
    // aparece embaixo da tela por 3 segundos e tem o botão "Ver carrinho"

    let temporizadorAviso;
    function mostrarAviso(texto) {
        aviso.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${escaparHTML(texto)}
            <button type="button" class="abrir-carrinho">Ver carrinho</button>`;
        aviso.classList.add("visivel");

        // se clicar em outro produto antes de sumir, o tempo recomeça
        clearTimeout(temporizadorAviso);
        temporizadorAviso = setTimeout(() => aviso.classList.remove("visivel"), 3000);
    }


    // TELA DE CARREGAMENTO ANTES DE IR PRO WHATSAPP
    // mostra a tela "Enviando seu pedido..." por 2 segundos e depois abre o whatsapp
    // essa função também é usada no formulario de pedido personalizado (contatos.js)

    function irParaWhatsApp(link, titulo) {
        telaCarregamento.querySelector(".carregamento-titulo").textContent = titulo || "Enviando seu pedido...";
        fecharCarrinho();
        telaCarregamento.classList.add("visivel");

        // 2000 = 2 segundos (mude aqui para a tela ficar mais ou menos tempo)
        setTimeout(() => {
            window.location.href = link;
        }, 2000);
    }

    // deixa a função disponivel para os outros arquivos .js usarem
    window.irParaWhatsApp = irParaWhatsApp;

    // se a pessoa voltar do whatsapp pelo botão "voltar" do navegador, esconde a tela
    window.addEventListener("pageshow", () => {
        telaCarregamento.classList.remove("visivel");
    });


    // FINALIZAR O PEDIDO E MANDAR PRO WHATSAPP

    formulario.addEventListener("submit", (e) => {

        // impede que a pagina recarregue
        e.preventDefault();

        // passo 1 - pegar os dados que a pessoa preencheu
        const nome = document.getElementById("carrinho-nome").value.trim();
        const data = document.getElementById("carrinho-data").value;
        const obs = document.getElementById("carrinho-obs").value.trim();

        // passo 2 - conferir se está tudo preenchido (se faltar algo, mostra o erro e para aqui)
        if (carrinho.length === 0) {
            mensagemErro.textContent = "Adicione pelo menos um produto.";
            return;
        }
        if (nome === "") {
            mensagemErro.textContent = "Digite seu nome para finalizar.";
            document.getElementById("carrinho-nome").focus();
            return;
        }
        if (data === "") {
            mensagemErro.textContent = "Escolha a data do evento ou entrega.";
            document.getElementById("carrinho-data").focus();
            return;
        }
        mensagemErro.textContent = "";

        // transforma 2026-12-15 em 15/12/2026
        const dataFormatada = data.split("-").reverse().join("/");

        // passo 3 - montar uma linha para cada produto
        // ex: "• 2x Beijinho (cento) - R$ 310,00"
        const linhasProdutos = carrinho.map((item) => {
            const opcao = item.opcao ? ` (${item.opcao})` : "";
            return `• ${item.qtd}x ${item.nome}${opcao} - ${formatarPreco(item.preco * item.qtd)}`;
        }).join("\n");

        // passo 4 - montar a mensagem que vai ser enviada no whatsapp
        // (os * deixam o texto em negrito no whatsapp)
        let texto =
`Olá! Gostaria de fazer um pedido na Doces Finos G 🍫

*Produtos:*
${linhasProdutos}

*Total: ${formatarPreco(calcularTotal())}*

Nome: ${nome}
Data do evento/entrega: ${dataFormatada}`;

        // as observações só entram se a pessoa escreveu alguma coisa
        if (obs !== "") {
            texto += `\nObservações: ${obs}`;
        }

        // passo 5 - montar o link e mandar pro whatsapp
        // encodeURIComponent - transforma o texto para poder ir no link
        // obs: usamos api.whatsapp.com e não wa.me, porque o wa.me estraga os emojis
        const link = "https://api.whatsapp.com/send?phone=" + NUMERO_WHATSAPP + "&text=" + encodeURIComponent(texto);
        irParaWhatsApp(link, "Enviando seu pedido...");
    });


    // QUANDO A PAGINA ABRE

    // mostra o carrinho que estava salvo
    atualizarTela();

    // na pagina contatos (body com data-abrir-carrinho="sim"), abre o carrinho sozinho se tiver produto
    // menos quando a pessoa veio pelo link do pedido personalizado (#personalizado)
    if (document.body.dataset.abrirCarrinho === "sim" && carrinho.length > 0 && location.hash !== "#personalizado") {
        abrirCarrinho();
    }

    // se o carrinho mudar em outra aba do navegador, atualiza aqui também
    window.addEventListener("storage", (e) => {
        if (e.key === CHAVE_STORAGE) {
            carrinho = carregarCarrinho();
            atualizarTela();
        }
    });
})();
