// fazer com que a onda suma depois da primeira esseão

const topoFixo = document.querySelector(".topo-fixo");

if (topoFixo) {
    function atualizarOndaHeader() {
        if (window.scrollY > 40) {
            topoFixo.classList.add("onda-escondida");
        } else {
            topoFixo.classList.remove("onda-escondida");
        }
    }

    window.addEventListener("scroll", atualizarOndaHeader, { passive: true });
    window.addEventListener("resize", atualizarOndaHeader);
    atualizarOndaHeader();
}

// para deixar as informações só aparecerem quando for rolando a tela

const sr = ScrollReveal({
    origin: "bottom",
    distance: "35px",
    duration: 800,
    delay: 150,
    reset: true //permite esconder/resetar ao rolar para cima e reaparecer depois
});

// Segunda sessão: história
sr.reveal("#text-historia", {
    origin: "left"
});

sr.reveal("#imagem-historia", {
    origin: "right",
    delay: 250
});

// Terceira sessão: mais pedidos (um após o outro)
sr.reveal(".pedidos h1", {
    origin: "top"
});

sr.reveal(".contatiner-pedido", {
    interval: 150
});

sr.reveal(".produtos-saber", {
    delay: 200
});

// Quinta sessão: mapa e loja
sr.reveal(".mapa-ft h1", {
    origin: "top"
});

sr.reveal(".mapa-loja", {
    origin: "left"
});

sr.reveal(".mont-loja", {
    origin: "right",
    delay: 200
});



// FORMULARIO DE PEDIDO PERSONALIZADO
// o pedido normal (produtos do catalogo) é feito pelo carrinho, ver o arquivo carrinho.js
// aqui fica só o formulario de pedido personalizado (outro tamanho de bolo, bolo decorado, festas...)
// que também manda tudo pro whatsapp

// passo 1 - capturar o formulario no html
const formulario = document.getElementById("formulario");

// não deixa escolher no calendario uma data que já passou
const campoData = document.getElementById("data");
const hoje = new Date();
campoData.min = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().split("T")[0];

// passo 2 - ele vai adicionar um evento ao formulario
// (os campos têm "required" no html, então o navegador só deixa enviar se estiver tudo preenchido)
formulario.addEventListener("submit", function (event) {

    // impede que a pagina recarregue
    event.preventDefault();

    // passo 3 - armazenar os dados coletados (o id de cada tag)

    // captura o nome
    const nome = document.getElementById("nome").value.trim();

    // captura a data do evento
    const data = campoData.value;

    // captura o tipo de pedido escolhido no select
    const evento = document.getElementById("Evento").value;

    // captura os detalhes que a pessoa escreveu
    const mensagem = document.getElementById("mensagem").value.trim();

    // transforma 2026-12-15 em 15/12/2026
    const dataFormatada = data.split("-").reverse().join("/");

    // passo 4 - montar a mensagem que vai ser enviada no zapzap
    // (os * deixam o texto em negrito no whatsapp)
    const textoWhatsapp =
`Olá! Gostaria de fazer um *pedido personalizado* na Doces Finos G 🎂

Nome: ${nome}
Data do evento/entrega: ${dataFormatada}
Tipo de pedido: ${evento}
Detalhes: ${mensagem}`;

    // encodeURIComponent - serve para transformar um texto em codigo que pode ir no link
    const mensagemCodificada = encodeURIComponent(textoWhatsapp);

    // numero que recebe os pedidos (55 + DDD + numero)
    const numeroWhatsapp = "5511959308149";

    // obs: usamos api.whatsapp.com e não wa.me, porque o wa.me estraga os emojis
    const link = "https://api.whatsapp.com/send?phone=" + numeroWhatsapp + "&text=" + mensagemCodificada;

    // passo 5 - mostra a tela de carregamento e depois abre o whatsapp
    // (a função irParaWhatsApp fica no carrinho.js, por isso o carrinho.js tem que vir antes no html)
    irParaWhatsApp(link, "Enviando seu pedido personalizado...");
});
