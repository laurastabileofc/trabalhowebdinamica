/* ==========================================================================
1. ANOTAÇÕES TEÓRICAS DA AULA (APENAS CONSULTA)
==========================================================================
api -> conjuntos de regras e protocolos
fetch -> faz requisições HTTP
async await 
promise 
GET, POST (requisições http)
todas as vezes que vou fazer uma conexão no meu sistema ela deve fazer uma função try(tenta fazer algo) catch(acha o erro)
JSON placeholder api publica que consome endpoints(rotas que vao retornar dados)
vamos pegar todos esses dados que estao em uma api, vamos consumir esses dados (mandei uma requisição, peguei todos os dados e trouxe de volta p meu pc), vamos pegar os dados e colocarmos em variaveis
getAll() -> retorna uma lista[], getPostId(id) -> retorna um objeto{}
========================================================================== */


/* ==========================================================================
2. REQUISITOS DO TRABALHO FINAL
==========================================================================
! faço a requisição apenas 1 vez, depois devo pegar do localStorage 
1° criar uma página p isso tudo e mostrar todos esses posts 
cada post dentro de uma grid de 200 por 200
usar um filter que conforme for digitando ele vai filtrando por nome
criar links, um para users (para cada usuario associar as fotos p ele, pelo id)
consumir ao menos 3 de cada uma delas (user, posts, comments)
ver o post e ver todos os comentários, mostrar o usuario de cada post
usar map filter e reduce COMBINADOS
layout levado em consideraação
busca filter por email e por id do post 
consumir apis, users tem q ter listagem de usuarios, fetch p user p comments e p posts, quando clicar nos posts aparecer todos, e quando clicar no post aparecer todos os comentários, tem q ter uma pesquisa por nome e por outra coisa, mostrar a quantidade de itens que foram carregados.
========================================================================== */


// ==========================================================================
// 3. CONFIGURAÇÕES GLOBAIS E ESTADO DA APLICAÇÃO
// ==========================================================================

const BASE_URL = 'https://jsonplaceholder.typicode.com';

let abaAtual = 'users';
let tituloAtual = 'Usuários';
let usuarioSelecionadoId = null;
let postSelecionadoId = null;
let abaPerfilAtual = 'posts';

let todos_users = [];
let todos_posts = [];
let todos_comments = [];

const btn_posts = document.getElementById('btn-posts');
const btn_comments = document.getElementById('btn-comments');
const btn_users = document.getElementById('btn-users');
const btn_theme = document.getElementById('btn-theme');
const themeIcon = document.getElementById('theme-icon');

const page_title = document.getElementById('page-title');
const grid_container = document.getElementById('grid-container');
const input_search = document.getElementById('input-search');
const search_container = document.querySelector('.search-container');
const contador = document.getElementById('contador');


// ==========================================================================
// 4. FUNÇÕES AUXILIARES (ÍCONES, VÍNCULOS, CORES E MENSAGENS)
// ==========================================================================

// Adiciona um ícone do Material Symbols antes de um texto
function adicionarComIcone(elemento, nomeIcone, texto) {
    const span = document.createElement('span');
    span.classList.add('material-symbols-outlined');
    span.textContent = nomeIcone;

    elemento.append(span, ' ' + texto);
}

// Liga cada comentário a um dos 10 usuários existentes da API de forma fixa
function getAutorComentario(comment) {
    if (todos_users.length === 0) return null;
    const indice = (comment.id - 1) % todos_users.length;
    return todos_users[indice];
}

// Retorna uma das 10 classes de gradiente baseada no ID do usuário
function getClasseCor(id) {
    return `avatar-color-${(id - 1) % 10}`;
}

// Exibe mensagem padrão quando a busca não encontra resultados
function mostrarMensagemVazia(mensagem) {
    const p = document.createElement('p');
    p.classList.add('empty-message');
    p.textContent = mensagem;
    grid_container.appendChild(p);
}


// ==========================================================================
// 5. CONTROLE DE NAVEGAÇÃO, HISTÓRICO E TELAS INTEIRAS
// ==========================================================================

// Destaca o botão ativo na barra lateral
function atualizarAbasVisuais() {
    btn_users.classList.toggle('active', abaAtual === 'users' || abaAtual === 'user-detail');
    btn_posts.classList.toggle('active', abaAtual === 'posts' || abaAtual === 'post-detail');
    btn_comments.classList.toggle('active', abaAtual === 'comments');
}

// Salva o estado atual no histórico do navegador (permite usar a seta de voltar)
function salvarHistorico() {
    history.pushState({
        aba: abaAtual,
        busca: input_search.value,
        titulo: tituloAtual,
        userId: usuarioSelecionadoId,
        postId: postSelecionadoId,
        abaPerfil: abaPerfilAtual
    }, '');
}

// Abre a tela inteira de Perfil de um usuário específico
function abrirPerfilUsuario(userId) {
    usuarioSelecionadoId = userId;
    abaPerfilAtual = 'posts';
    abaAtual = 'user-detail';
    tituloAtual = 'Perfil';
    atualizarAbasVisuais();
    salvarHistorico();
    render();
}

// Abre a tela inteira de Thread (post + comentários)
function abrirThreadPost(postId) {
    postSelecionadoId = postId;
    abaAtual = 'post-detail';
    tituloAtual = 'Thread';
    atualizarAbasVisuais();
    salvarHistorico();
    render();
}

// Registra os cliques do menu lateral, barra de busca, tema e botão voltar
function configurarNavegacao() {
    btn_posts.addEventListener('click', () => {
        abaAtual = 'posts';
        tituloAtual = 'Posts';
        atualizarAbasVisuais();
        input_search.value = '';
        salvarHistorico();
        render();
    });

    btn_users.addEventListener('click', () => {
        abaAtual = 'users';
        tituloAtual = 'Usuários';
        atualizarAbasVisuais();
        input_search.value = '';
        salvarHistorico();
        render();
    });

    btn_comments.addEventListener('click', () => {
        abaAtual = 'comments';
        tituloAtual = 'Comentários';
        atualizarAbasVisuais();
        input_search.value = '';
        salvarHistorico();
        render();
    });

    window.addEventListener('popstate', (evento) => {
        if (evento.state) {
            abaAtual = evento.state.aba;
            input_search.value = evento.state.busca || '';
            tituloAtual = evento.state.titulo || 'Usuários';
            usuarioSelecionadoId = evento.state.userId || null;
            postSelecionadoId = evento.state.postId || null;
            abaPerfilAtual = evento.state.abaPerfil || 'posts';
            atualizarAbasVisuais();
            render();
        }
    });

    const temaSalvo = localStorage.getItem('tema');

    if (temaSalvo == 'light') {
        document.body.classList.add('light-mode');
        themeIcon.textContent = 'dark_mode';
    }

    btn_theme.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');

        const modoClaro = document.body.classList.contains('light-mode');

        if (modoClaro) {
            themeIcon.textContent = 'dark_mode';
            localStorage.setItem('tema', 'light');
        } else {
            themeIcon.textContent = 'light_mode';
            localStorage.setItem('tema', 'dark');
        }
    });

    input_search.addEventListener('input', () => {
        if (abaAtual === 'users') tituloAtual = 'Usuários';
        if (abaAtual === 'posts') tituloAtual = 'Posts';
        if (abaAtual === 'comments') tituloAtual = 'Comentários';

        history.replaceState({
            aba: abaAtual,
            busca: input_search.value,
            titulo: tituloAtual,
            userId: usuarioSelecionadoId,
            postId: postSelecionadoId,
            abaPerfil: abaPerfilAtual
        }, '');
        render();
    });
}


// ==========================================================================
// 6. CONSUMO DA API COM CACHE NO LOCALSTORAGE
// ==========================================================================

// Busca os dados do localStorage ou faz o fetch na API na primeira vez
async function getData(endpoint) {
    const cache = localStorage.getItem(endpoint);
    if (cache) {
        return JSON.parse(cache);
    }
    try {
        const resposta = await fetch(`${BASE_URL}/${endpoint}`);

        if (!resposta.ok) {
            throw new Error('Erro de HTTP' + resposta.status);
        }

        const dados = await resposta.json();

        localStorage.setItem(endpoint, JSON.stringify(dados));
        return dados;

    } catch (erro) {
        console.log('Algo deu errado.', erro);
    }
}

// ==========================================================================
// 7. ROTEADOR PRINCIPAL DE TELAS (RENDER)
// ==========================================================================

// Limpa o container, ajusta visibilidade da busca e chama a tela ativa
function render() {
    page_title.textContent = tituloAtual;
    grid_container.innerHTML = '';

    const ehTelaDetalhe = abaAtual === 'user-detail' || abaAtual === 'post-detail';
    if (search_container) {
        search_container.classList.toggle('hidden', ehTelaDetalhe);
    }
    contador.classList.toggle('hidden', ehTelaDetalhe);

    const texto_busca = input_search.value.toLowerCase().trim();

    if (abaAtual === 'posts') renderPosts(texto_busca);
    if (abaAtual === 'users') renderUsers(texto_busca);
    if (abaAtual === 'comments') renderComments(texto_busca);
    if (abaAtual === 'user-detail') renderUserDetail();
    if (abaAtual === 'post-detail') renderPostDetail();
}


// ==========================================================================
// 8. RENDERIZAÇÃO DAS TELAS DE LISTAGEM (POSTS, USUÁRIOS E COMENTÁRIOS)
// ==========================================================================

// Renderiza o Feed de Posts e o card lateral de Perfil durante buscas por autor
function renderPosts(texto_busca) {
    grid_container.classList.remove('users-mode', 'comments-mode', 'detail-mode');
    grid_container.classList.add('feed-mode');

    const posts_filtrados = todos_posts
        .map(post => {
            const autor = todos_users.filter(user => user.id === post.userId)[0];
            const comments_post = todos_comments.filter(comment => comment.postId === post.id);
            const total_comments = comments_post.reduce((acc) => acc + 1, 0);

            return {
                ...post,
                autor_obj: autor || null,
                email_autor: autor ? autor.email : 'Desconhecido',
                username_autor: autor ? autor.username : '',
                nome_autor: autor ? autor.name : '',
                total_comments: total_comments
            };
        })
        .filter(post => {
            return (
                post.email_autor.toLowerCase().includes(texto_busca) ||
                post.username_autor.toLowerCase().includes(texto_busca) ||
                post.title.toLowerCase().includes(texto_busca) ||
                post.nome_autor.toLowerCase().includes(texto_busca) ||
                String(post.id) === texto_busca
            );
        });

    if (posts_filtrados.length === 0) {
        mostrarMensagemVazia('Nenhum post encontrado.');
    } else {
        const feedList = document.createElement('div');
        feedList.classList.add('feed-list');

        posts_filtrados.forEach(post => {
            const item = document.createElement('article');
            item.classList.add('feed-item');
            item.addEventListener('click', () => abrirThreadPost(post.id));

            const avatar = document.createElement('div');
            avatar.classList.add('avatar-circle', 'feed-avatar', getClasseCor(post.userId));
            avatar.textContent = (post.nome_autor || post.username_autor).charAt(0).toUpperCase();
            avatar.addEventListener('click', (evento) => {
                evento.stopPropagation();
                abrirPerfilUsuario(post.userId);
            });

            const body = document.createElement('div');
            body.classList.add('feed-body');

            const authorLine = document.createElement('div');
            authorLine.classList.add('feed-author-line');

            const authorName = document.createElement('span');
            authorName.classList.add('feed-author-name');
            authorName.textContent = post.nome_autor;
            authorName.addEventListener('click', (evento) => {
                evento.stopPropagation();
                abrirPerfilUsuario(post.userId);
            });

            const authorMeta = document.createElement('span');
            authorMeta.classList.add('feed-author-meta');
            authorMeta.textContent = `@${post.username_autor} • ${post.email_autor}`;

            authorLine.append(authorName, authorMeta);

            const titulo = document.createElement('h4');
            titulo.classList.add('feed-title');
            titulo.textContent = post.title;

            const texto = document.createElement('p');
            texto.classList.add('feed-text');
            texto.textContent = post.body;

            const stats = document.createElement('div');
            stats.classList.add('feed-stats');
            adicionarComIcone(stats, 'chat_bubble_outline', `${post.total_comments} comentários`);

            body.append(authorLine, titulo, texto, stats);
            item.append(avatar, body);
            feedList.appendChild(item);
        });

        grid_container.appendChild(feedList);

        // Card lateral de Perfil (aparece quando há busca e todos os posts filtrados são do mesmo autor)
        const primeiroAutor = posts_filtrados[0].autor_obj;
        const mesmoAutor = texto_busca !== '' && primeiroAutor && posts_filtrados.every(p => p.userId === primeiroAutor.id);

        if (mesmoAutor) {
            const totalPostsUsuario = todos_posts.filter(p => p.userId === primeiroAutor.id).length;

            const sideCard = document.createElement('aside');
            sideCard.classList.add('feed-side-profile');

            const sideTitle = document.createElement('h3');
            sideTitle.textContent = 'Perfil';

            const header = document.createElement('div');
            header.classList.add('side-profile-header');

            const sAvatar = document.createElement('div');
            sAvatar.classList.add('avatar-circle', 'feed-avatar', getClasseCor(primeiroAutor.id));
            sAvatar.textContent = primeiroAutor.name.charAt(0).toUpperCase();

            const sInfo = document.createElement('div');
            sInfo.classList.add('side-profile-info');
            sInfo.innerHTML = `<strong>${primeiroAutor.name}</strong><span>@${primeiroAutor.username}</span>`;

            header.append(sAvatar, sInfo);

            const details = document.createElement('div');
            details.classList.add('side-profile-details');
            details.innerHTML = `
                <span>${primeiroAutor.address.city}</span>
                <span>${primeiroAutor.email}</span>
                <a href="https://${primeiroAutor.website}" target="_blank">${primeiroAutor.website}</a>
            `;

            const btnPerfil = document.createElement('button');
            btnPerfil.type = 'button';
            btnPerfil.classList.add('btn-gradient');
            btnPerfil.textContent = `Ver perfil (${totalPostsUsuario} posts)`;
            btnPerfil.addEventListener('click', () => abrirPerfilUsuario(primeiroAutor.id));

            sideCard.append(sideTitle, header, details, btnPerfil);
            grid_container.appendChild(sideCard);
        }
    }

    contador.textContent = `${posts_filtrados.length} posts carregados`;
}

// Renderiza o Grid de Cards de Usuários
function renderUsers(texto_busca) {
    grid_container.classList.remove('feed-mode', 'comments-mode', 'detail-mode');
    grid_container.classList.add('users-mode');

    const users_filtrados = todos_users
        .map(user => {
            const user_post = todos_posts.filter(post => post.userId === user.id);
            const total_posts = user_post.reduce((acc) => acc + 1, 0);

            return {
                ...user,
                total_posts: total_posts
            };
        })
        .filter(user => {
            return (
                user.name.toLowerCase().includes(texto_busca) ||
                user.email.toLowerCase().includes(texto_busca) ||
                String(user.id) === texto_busca ||
                user.username.toLowerCase().includes(texto_busca)
            );
        });

    users_filtrados.forEach(user => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => abrirPerfilUsuario(user.id));

        const banner = document.createElement('div');
        banner.classList.add('user-banner', getClasseCor(user.id));

        const header = document.createElement('div');
        header.classList.add('user-header');

        const avatar = document.createElement('div');
        avatar.classList.add('user-avatar', getClasseCor(user.id));
        avatar.textContent = user.name.charAt(0).toUpperCase();

        const h4 = document.createElement('h4');
        h4.classList.add('card-title');
        h4.textContent = user.name;

        const subtitle = document.createElement('p');
        subtitle.classList.add('card-subtitle');
        subtitle.textContent = `@${user.username}`;

        header.append(avatar, h4, subtitle);

        const p_cidade = document.createElement('p');
        p_cidade.classList.add('card-text');
        p_cidade.textContent = user.address.city;

        const p_email = document.createElement('p');
        p_email.classList.add('card-text');
        p_email.textContent = user.email;

        const link_site = document.createElement('a');
        link_site.classList.add('card-website');
        link_site.href = `https://${user.website}`;
        link_site.target = '_blank';
        link_site.textContent = user.website;
        link_site.addEventListener('click', (evento) => evento.stopPropagation());

        const link_posts = document.createElement('a');
        link_posts.href = '#';
        link_posts.classList.add('card-footer-link');
        link_posts.textContent = `${user.total_posts} posts publicados`;

        link_posts.addEventListener('click', (evento) => {
            evento.preventDefault();
            evento.stopPropagation();

            input_search.value = user.username;
            tituloAtual = `Posts de ${user.username}`;

            abaAtual = 'posts';
            atualizarAbasVisuais();
            salvarHistorico();

            render();
        });

        card.append(banner, header, p_cidade, p_email, link_site, link_posts);
        grid_container.appendChild(card);
    });

    if (users_filtrados.length === 0) {
        mostrarMensagemVazia('Nenhum usuário encontrado.');
    }

    contador.textContent = `${users_filtrados.length} usuários carregados`;
}

// Renderiza o Grid de Comentários vinculados aos usuários existentes
function renderComments(texto_busca) {
    grid_container.classList.remove('users-mode', 'feed-mode', 'detail-mode');
    grid_container.classList.add('comments-mode');

    const comments_filtrados = todos_comments
        .map(comment => {
            const post_comment = todos_posts.filter(post => post.id === comment.postId)[0];
            const autor_post = post_comment ? todos_users.filter(u => u.id === post_comment.userId)[0] : null;
            const autor_comentario = getAutorComentario(comment);

            return {
                ...comment,
                email_vinculado: autor_comentario ? autor_comentario.email : comment.email,
                autor_comentario: autor_comentario,
                autor_post_nome: autor_post ? autor_post.name : 'usuário',
                post: post_comment || null
            };
        })
        .filter(comment => {
            return (
                comment.name.toLowerCase().includes(texto_busca) ||
                comment.email_vinculado.toLowerCase().includes(texto_busca) ||
                comment.autor_post_nome.toLowerCase().includes(texto_busca) ||
                (comment.post && String(comment.post.id) === texto_busca)
            );
        });

    comments_filtrados.forEach(comment => {
        const card = document.createElement('div');
        card.classList.add('comment-card');
        card.addEventListener('click', () => {
            if (comment.post) abrirThreadPost(comment.post.id);
        });

        const header = document.createElement('div');
        header.classList.add('comment-card-header');

        const avatar = document.createElement('div');
        const corId = comment.autor_comentario ? comment.autor_comentario.id : comment.id;
        const inicial = comment.autor_comentario ? comment.autor_comentario.name : comment.email_vinculado;
        avatar.classList.add('avatar-circle', 'comment-card-avatar', getClasseCor(corId));
        avatar.textContent = inicial.charAt(0).toUpperCase();

        const meta = document.createElement('div');
        meta.classList.add('comment-card-meta');
        meta.innerHTML = `<strong>${comment.email_vinculado}</strong> comentou`;

        header.append(avatar, meta);

        const h4 = document.createElement('h4');
        h4.classList.add('comment-card-title');
        h4.textContent = comment.name;

        const p_body = document.createElement('p');
        p_body.classList.add('comment-card-body');
        p_body.textContent = comment.body.length > 140 ? comment.body.slice(0, 140) + '...' : comment.body;

        const replyPill = document.createElement('a');
        replyPill.href = '#';
        replyPill.classList.add('reply-pill');
        replyPill.innerHTML = `Em resposta a <strong>${comment.autor_post_nome}</strong>...`;

        replyPill.addEventListener('click', (evento) => {
            evento.preventDefault();
            evento.stopPropagation();
            if (comment.post) abrirThreadPost(comment.post.id);
        });

        card.append(header, h4, p_body, replyPill);
        grid_container.appendChild(card);
    });

    if (comments_filtrados.length === 0) {
        mostrarMensagemVazia('Nenhum comentário encontrado.');
    }

    contador.textContent = `${comments_filtrados.length} comentários carregados`;
}

// ==========================================================================
// 9. RENDERIZAÇÃO DAS TELAS INTEIRAS (PERFIL DO USUÁRIO E THREAD DO POST)
// ==========================================================================

// Renderiza a tela inteira de Perfil do Usuário com abas de Posts e Comentários
function renderUserDetail() {
    grid_container.classList.remove('users-mode', 'feed-mode', 'comments-mode');
    grid_container.classList.add('detail-mode');

    const user = todos_users.filter(u => u.id === usuarioSelecionadoId)[0];
    if (!user) return;

    const postsDoUsuario = todos_posts.filter(p => p.userId === user.id);
    const comentariosDoUsuario = todos_comments.filter(c => {
        const autor = getAutorComentario(c);
        return autor && autor.id === user.id;
    });

    const btnVoltar = document.createElement('button');
    btnVoltar.type = 'button';
    btnVoltar.classList.add('btn-back-view');
    adicionarComIcone(btnVoltar, 'arrow_back', 'Voltar');
    btnVoltar.addEventListener('click', () => history.back());

    const box = document.createElement('div');
    box.classList.add('detail-card-box');

    const banner = document.createElement('div');
    banner.classList.add('user-detail-banner', getClasseCor(user.id));

    const body = document.createElement('div');
    body.classList.add('user-detail-body');

    const avatar = document.createElement('div');
    avatar.classList.add('avatar-circle', 'user-detail-avatar', getClasseCor(user.id));
    avatar.textContent = user.name.charAt(0).toUpperCase();

    const nome = document.createElement('h2');
    nome.classList.add('user-detail-name');
    nome.textContent = user.name;

    const handle = document.createElement('p');
    handle.classList.add('user-detail-handle');
    handle.textContent = `@${user.username} • ${user.company.name}`;

    const stats = document.createElement('div');
    stats.classList.add('user-detail-stats');
    stats.innerHTML = `<span><strong>${postsDoUsuario.length}</strong> posts</span><span><strong>${comentariosDoUsuario.length}</strong> comentários</span>`;

    const contacts = document.createElement('div');
    contacts.classList.add('user-detail-contacts');
    contacts.innerHTML = `
        <div><span class="material-symbols-outlined">mail</span><span>${user.email}</span></div>
        <div><span class="material-symbols-outlined">call</span><span>${user.phone}</span></div>
        <div><span class="material-symbols-outlined">language</span><a href="https://${user.website}" target="_blank">${user.website}</a></div>
        <div><span class="material-symbols-outlined">location_on</span><span>${user.address.city}, ${user.address.street}</span></div>
    `;

    const tabs = document.createElement('div');
    tabs.classList.add('detail-tabs');

    const tabPosts = document.createElement('button');
    tabPosts.type = 'button';
    tabPosts.classList.add('detail-tab-btn');
    if (abaPerfilAtual === 'posts') tabPosts.classList.add('active');
    tabPosts.textContent = 'Posts';
    tabPosts.addEventListener('click', () => {
        abaPerfilAtual = 'posts';
        render();
    });

    const tabComments = document.createElement('button');
    tabComments.type = 'button';
    tabComments.classList.add('detail-tab-btn');
    if (abaPerfilAtual === 'comments') tabComments.classList.add('active');
    tabComments.textContent = 'Comentários';
    tabComments.addEventListener('click', () => {
        abaPerfilAtual = 'comments';
        render();
    });

    tabs.append(tabPosts, tabComments);

    const listContainer = document.createElement('div');

    if (abaPerfilAtual === 'posts') {
        postsDoUsuario.forEach(post => {
            const totalResp = todos_comments.filter(c => c.postId === post.id).reduce((acc) => acc + 1, 0);

            const item = document.createElement('div');
            item.classList.add('detail-list-item');
            item.addEventListener('click', () => abrirThreadPost(post.id));

            const h4 = document.createElement('h4');
            h4.textContent = post.title;

            const p = document.createElement('p');
            p.textContent = post.body;

            const link = document.createElement('span');
            link.classList.add('detail-list-link');
            link.textContent = `Ver discussão (${totalResp} comentários)`;

            item.append(h4, p, link);
            listContainer.appendChild(item);
        });
    } else {
        comentariosDoUsuario.forEach(comment => {
            const postOrigem = todos_posts.filter(p => p.id === comment.postId)[0];
            const autorOrigem = postOrigem ? todos_users.filter(u => u.id === postOrigem.userId)[0] : null;

            const item = document.createElement('div');
            item.classList.add('detail-list-item');
            item.addEventListener('click', () => {
                if (postOrigem) abrirThreadPost(postOrigem.id);
            });

            const h4 = document.createElement('h4');
            h4.textContent = comment.name;

            const p = document.createElement('p');
            p.textContent = comment.body;

            const link = document.createElement('span');
            link.classList.add('detail-list-link');
            link.textContent = `Em resposta a ${autorOrigem ? autorOrigem.name : 'usuário'}...`;

            item.append(h4, p, link);
            listContainer.appendChild(item);
        });
    }

    body.append(avatar, nome, handle, stats, contacts, tabs, listContainer);
    box.append(banner, body);
    grid_container.append(btnVoltar, box);
}

// Renderiza a tela inteira de Thread (Post principal + lista de respostas)
function renderPostDetail() {
    grid_container.classList.remove('users-mode', 'feed-mode', 'comments-mode');
    grid_container.classList.add('detail-mode');

    const post = todos_posts.filter(p => p.id === postSelecionadoId)[0];
    if (!post) return;

    const autor = todos_users.filter(u => u.id === post.userId)[0];
    const comentariosDoPost = todos_comments.filter(c => c.postId === post.id);

    const btnVoltar = document.createElement('button');
    btnVoltar.type = 'button';
    btnVoltar.classList.add('btn-back-view');
    adicionarComIcone(btnVoltar, 'arrow_back', 'Thread');
    btnVoltar.addEventListener('click', () => history.back());

    const box = document.createElement('div');
    box.classList.add('detail-card-box', 'thread-box');

    const mainHeader = document.createElement('div');
    mainHeader.classList.add('thread-main-header');
    if (autor) {
        mainHeader.addEventListener('click', () => abrirPerfilUsuario(autor.id));
    }

    const avatar = document.createElement('div');
    avatar.classList.add('avatar-circle', 'feed-avatar', getClasseCor(post.userId));
    avatar.textContent = (autor ? autor.name : 'U').charAt(0).toUpperCase();

    const authorInfo = document.createElement('div');
    authorInfo.classList.add('side-profile-info');
    authorInfo.innerHTML = `
        <strong>${autor ? autor.name : 'Desconhecido'}</strong>
        <span>@${autor ? autor.username : ''} • ${autor ? autor.email : ''}</span>
    `;

    mainHeader.append(avatar, authorInfo);

    const titulo = document.createElement('h2');
    titulo.classList.add('thread-main-title');
    titulo.textContent = post.title;

    const corpo = document.createElement('p');
    corpo.classList.add('thread-main-body');
    corpo.textContent = post.body;

    const stats = document.createElement('div');
    stats.classList.add('feed-stats');
    stats.style.marginTop = '14px';
    adicionarComIcone(stats, 'chat_bubble_outline', `${comentariosDoPost.length} comentários`);

    const heading = document.createElement('h3');
    heading.classList.add('thread-replies-heading');
    heading.textContent = 'Respostas';

    const repliesList = document.createElement('div');

    comentariosDoPost.forEach(comment => {
        const autorComent = getAutorComentario(comment);
        const corId = autorComent ? autorComent.id : comment.id;
        const nomeExibido = autorComent ? autorComent.name : comment.email;
        const emailExibido = autorComent ? autorComent.email : comment.email;

        const row = document.createElement('div');
        row.classList.add('thread-reply-row');

        const cAvatar = document.createElement('div');
        cAvatar.classList.add('avatar-circle', 'comment-card-avatar', getClasseCor(corId));
        cAvatar.textContent = nomeExibido.charAt(0).toUpperCase();
        if (autorComent) {
            cAvatar.style.cursor = 'pointer';
            cAvatar.addEventListener('click', () => abrirPerfilUsuario(autorComent.id));
        }

        const cBody = document.createElement('div');
        cBody.classList.add('feed-body');

        const cLine = document.createElement('div');
        cLine.classList.add('feed-author-line');

        const cName = document.createElement('span');
        cName.classList.add('feed-author-name');
        cName.textContent = nomeExibido;
        if (autorComent) {
            cName.addEventListener('click', () => abrirPerfilUsuario(autorComent.id));
        }

        const cEmail = document.createElement('span');
        cEmail.classList.add('feed-author-meta');
        cEmail.textContent = emailExibido;

        cLine.append(cName, cEmail);

        const cTitle = document.createElement('h4');
        cTitle.classList.add('comment-card-title');
        cTitle.textContent = comment.name;

        const cText = document.createElement('p');
        cText.classList.add('comment-card-body');
        cText.textContent = comment.body;

        cBody.append(cLine, cTitle, cText);
        row.append(cAvatar, cBody);
        repliesList.appendChild(row);
    });

    box.append(mainHeader, titulo, corpo, stats, heading, repliesList);
    grid_container.append(btnVoltar, box);
}


// ==========================================================================
// 10. INICIALIZAÇÃO DO SISTEMA
// ==========================================================================

// Carrega os dados iniciais, ativa os eventos e renderiza a primeira tela
async function iniciar() {
    todos_users = await getData('users');
    todos_posts = await getData('posts');
    todos_comments = await getData('comments');

    configurarNavegacao();

    history.replaceState({
        aba: abaAtual,
        busca: '',
        titulo: tituloAtual,
        userId: null,
        postId: null,
        abaPerfil: 'posts'
    }, '');

    render();
}

iniciar();

