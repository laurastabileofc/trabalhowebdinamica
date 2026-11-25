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
// 3. CÓDIGO DO TRABALHO
// ==========================================================================


const BASE_URL = 'https://jsonplaceholder.typicode.com';

let abaAtual = 'users';
let tituloAtual = 'Usuários';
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
const contador = document.getElementById('contador');


function adicionarComIcone(elemento, nomeIcone, texto) {
    const span = document.createElement('span');
    span.classList.add('material-symbols-outlined');
    span.textContent = nomeIcone;

    elemento.append(span, ' ' + texto);
}

function getAutorComentario(comment) {
    if (todos_users.length === 0) return null;
    const indice = (comment.id - 1) % todos_users.length;
    return todos_users[indice];
}

function getClasseCor(id) {
    return `avatar-color-${(id - 1) % 10}`;
}

function mostrarMensagemVazia(mensagem) {
    const p = document.createElement('p');
    p.classList.add('empty-message');
    p.textContent = mensagem;
    grid_container.appendChild(p);
}

function atualizarAbasVisuais() {
    btn_users.classList.toggle('active', abaAtual === 'users');
    btn_posts.classList.toggle('active', abaAtual === 'posts');
    btn_comments.classList.toggle('active', abaAtual === 'comments');
}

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

function abrirPerfilUsuario(userId){
    usuarioSelecionadoId = userId;
    abaPerfilAtual = 'posts'
    abaAtual = 'user-detail'
    tituloAtual = 'Perfil'
    atualizarAbasVisuais()
    salvarHistorico()
    render()
}

function abrirThreadPost(postId){
    postSelecionadoId = postId
    abaAtual = 'post-detail'
    tituloAtual = 'Thread'
    atualizarAbasVisuais()
    salvarHistorico()
    render()
}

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
            input_search.value = evento.state.busca;
            tituloAtual = evento.state.titulo || 'Usuários';
            usuarioSelecionadoId = evento.state.postId || null
            abaPerfilAtual = evento.state.abaPerfil || 'posts'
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
            postId:postSelecionadoId,
            abaPerfil: abaPerfilAtual
        }, '');
        render();
    });
}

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

function render() {
    page_title.textContent = tituloAtual;
    grid_container.innerHTML = '';

    const texto_busca = input_search.value.toLowerCase().trim();

    if (abaAtual === 'posts') {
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
                    total_comments: total_comments,
                    nome_autor: autor ? autor.name : '',
                    primeiro_comentario: comments_post[0] || null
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

        posts_filtrados.forEach(post => {
            const card = document.createElement('div');
            card.classList.add('card');

            const h4 = document.createElement('h4');
            h4.classList.add('card-title');
            h4.textContent = post.title;

            const p_autor = document.createElement('p');
            p_autor.classList.add('card-subtitle');
            p_autor.textContent = post.username_autor + ' | ' + post.email_autor;

            p_autor.addEventListener('click', (evento) => {
                evento.preventDefault();
                evento.stopPropagation();

                input_search.value = post.email_autor;
                tituloAtual = `Perfil de ${post.username_autor}`;

                abaAtual = 'users';
                atualizarAbasVisuais();
                salvarHistorico();

                render();
            });

            const p_body = document.createElement('p');
            p_body.classList.add('card-text');

            if (post.body.length > 120) {
                p_body.textContent = post.body.slice(0, 120) + '...';
            } else {
                p_body.textContent = post.body;
            }

            const comentarios = document.createElement('a');
            comentarios.href = '#';
            comentarios.textContent = post.total_comments + ' Comentarios';

            card.append(h4, p_autor, p_body, comentarios);
            grid_container.appendChild(card);
        });

        if (posts_filtrados.length === 0) {
            mostrarMensagemVazia('Nenhum post encontrado.');
        }

        contador.textContent = `${posts_filtrados.length} posts carregados`;
    }


    if (abaAtual === 'users') {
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

            const link_posts = document.createElement('a');
            link_posts.href = '#';
            link_posts.classList.add('card-footer-link');
            link_posts.textContent = `${user.total_posts} posts publicados`;

            link_posts.addEventListener('click', (evento) => {
                evento.preventDefault();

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


    if (abaAtual === 'comments') {
        grid_container.classList.remove('users-mode');

        const comments_filtrados = todos_comments
            .map(comment => {
                const post_comment = todos_posts.filter(post => post.id === comment.postId)[0];
                const autor = post_comment ? todos_users.filter(u => u.id === post_comment.userId)[0] : null;

                return {
                    ...comment,
                    post: post_comment ? {
                        ...post_comment,
                        nome_autor: autor ? autor.name : '',
                        username_autor: autor ? autor.username : '',
                        email_autor: autor ? autor.email : 'Desconhecido'
                    } : null
                };
            })
            .filter(comment => {
                return (
                    comment.name.toLowerCase().includes(texto_busca) ||
                    comment.email.toLowerCase().includes(texto_busca) ||
                    (comment.post && String(comment.post.id) === texto_busca)
                );
            });

        comments_filtrados.forEach(comment => {
            const card = document.createElement('div');
            card.classList.add('card');

            const h4 = document.createElement('h4');
            h4.classList.add('card-title');
            h4.textContent = comment.name;

            const p_email = document.createElement('p');
            p_email.classList.add('card-subtitle');
            p_email.textContent = comment.email;

            const p_body = document.createElement('p');
            p_body.classList.add('card-text');

            if (comment.body.length > 150) {
                p_body.textContent = comment.body.slice(0, 170) + '...';
            } else {
                p_body.textContent = comment.body;
            }

            const link_post = document.createElement('a');
            link_post.href = '#';
            link_post.classList.add('card-footer-link');
            adicionarComIcone(link_post, 'article', 'Ver Post');

            card.append(h4, p_email, p_body, link_post);
            grid_container.appendChild(card);
        });

        if (comments_filtrados.length === 0) {
            mostrarMensagemVazia('Nenhum comentário encontrado.');
        }

        contador.textContent = `${comments_filtrados.length} comentários carregados`;
    }
}


async function iniciar() {
    todos_users = await getData('users');
    todos_posts = await getData('posts');
    todos_comments = await getData('comments');

    configurarNavegacao();

    history.replaceState({
        aba: abaAtual,
        busca: '',
        titulo: tituloAtual
    }, '');

    render();
}

iniciar();