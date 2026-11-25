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
// mudei de URL para BASE_URL p nao termos que criar 3 funções diferentes para 'users', 'posts' e 'comments'. Desse jeito nós mudamos o fim dela (que na aula colocamos como /posts/1) diretamente em 1 unica função

let abaAtual = 'users';
let tituloAtual = 'Users';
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

const post_modal = document.getElementById('post-modal');
const modal_content = document.getElementById('modal-content');
const btn_close_modal = document.getElementById('btn-close-modal');


function adicionarComIcone(elemento, nomeIcone, texto) {
    const span = document.createElement('span');
    span.classList.add('material-symbols-outlined'); 
    span.textContent = nomeIcone;

    elemento.append(span, ' ' + texto);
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
        titulo: tituloAtual
    }, '');
}

function configurarNavegacao(){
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
        tituloAtual = 'Users';
        atualizarAbasVisuais();
        input_search.value = '';
        salvarHistorico();
        render();
    });

    btn_comments.addEventListener('click', () => {
        abaAtual = 'comments';
        tituloAtual = 'Comments';
        atualizarAbasVisuais();
        input_search.value = '';
        salvarHistorico();
        render();
    });

    window.addEventListener('popstate', (evento) => {
        if (evento.state) {
            abaAtual = evento.state.aba;
            input_search.value = evento.state.busca;
            tituloAtual = evento.state.titulo || 'Users';
            atualizarAbasVisuais();
            post_modal.classList.add('hidden');
            render();
        }
    });

    const temaSalvo = localStorage.getItem('tema');
    // verifica em qual tema o usuario tinha deixado

    if (temaSalvo == 'light'){
        document.body.classList.add('light-mode');
        themeIcon.textContent = 'dark_mode';
    }

    btn_theme.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');

        const modoClaro = document.body.classList.contains('light-mode');

        if(modoClaro){
            themeIcon.textContent = 'dark_mode';
            localStorage.setItem('tema', 'light');
        }
        else{
            themeIcon.textContent = 'light_mode';
            localStorage.setItem('tema', 'dark');
        }
    });

    input_search.addEventListener('input', () => {
        if (abaAtual === 'users') tituloAtual = 'Users';
        if (abaAtual === 'posts') tituloAtual = 'Posts';
        if (abaAtual === 'comments') tituloAtual = 'Comments';

        history.replaceState({
            aba: abaAtual,
            busca: input_search.value,
            titulo: tituloAtual
        }, '');
        render();
    });

    btn_close_modal.addEventListener('click', () => {
        post_modal.classList.add('hidden');
    });

    post_modal.addEventListener('click', (evento) => {
        if (evento.target === post_modal){
            post_modal.classList.add('hidden');
        }
    });
}

async function getData(endpoint) {
    const cache = localStorage.getItem(endpoint);
    if (cache){
        return JSON.parse(cache);
        // esse if verifica se tem algo salvo e ja retorna
    }
    try {
        const resposta = await fetch(`${BASE_URL}/${endpoint}`);
        // aqui mudamos o endpoint do url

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

function abrirModalPost(post){
    modal_content.innerHTML = '';

    const comentariosDoPost = todos_comments.filter(c => c.postId === post.id);

    const postDiv = document.createElement('div');
    postDiv.classList.add('thread-main-post');

    const authorRow = document.createElement('div');
    authorRow.classList.add('thread-author-row');

    const avatar = document.createElement('img');
    avatar.classList.add('user-avatar');
    avatar.src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${post.userId}`;

    const authorInfo = document.createElement('div');
    authorInfo.classList.add('thread-author-info');

    const authorName = document.createElement('span');
    authorName.classList.add('thread-author-name');
    authorName.textContent = post.nome_autor || post.username_autor;

    const authorHandle = document.createElement('span');
    authorHandle.classList.add('thread-author-handle');
    authorHandle.textContent = `@${post.username_autor} - ${post.email_autor}`;

    authorInfo.append(authorName, authorHandle);
    authorRow.append(avatar, authorInfo);

    const titulo = document.createElement('h3');
    titulo.classList.add('thread-post-title');
    titulo.textContent = post.title;

    const corpo = document.createElement('p');
    corpo.classList.add('thread-post-body');
    corpo.textContent = post.body;

    postDiv.append(authorRow, titulo, corpo);

    
    const commentsList = document.createElement('div');
    commentsList.classList.add('thread-comments-list');

    comentariosDoPost.forEach(comment => {
        const item = document.createElement('div');
        item.classList.add('thread-comment');

        const cAvatar = document.createElement('img');
        cAvatar.classList.add('thread-comment-avatar');
        cAvatar.src = `https://api.dicebear.com/9.x/identicon/svg?seed=${comment.email}`;

        const cContent = document.createElement('div');
        cContent.classList.add('thread-comment-content');

        const cEmail = document.createElement('span');
        cEmail.classList.add('thread-comment-email');
        cEmail.textContent = comment.email;

        const cTitle = document.createElement('span');
        cTitle.classList.add('thread-comment-title');
        cTitle.textContent = comment.name;

        const cBody = document.createElement('p');
        cBody.classList.add('thread-comment-body');
        cBody.textContent = comment.body;

        cContent.append(cEmail, cTitle, cBody);
        item.append(cAvatar, cContent);
        commentsList.appendChild(item);
    });

    modal_content.append(postDiv, commentsList);
    post_modal.classList.remove('hidden');
}

function render() {
    page_title.textContent = tituloAtual;
    grid_container.innerHTML = '';

    const texto_busca = input_search.value.toLowerCase().trim();

    if(abaAtual === 'posts'){

        const posts_filtrados = todos_posts
            .map(post => {
                const autor = todos_users.filter(user => user.id === post.userId)[0];

                const comments_post = todos_comments.filter(comment => comment.postId === post.id);

                const total_comments = comments_post.reduce((acc) => acc + 1, 0);

                return{
                    ...post,
                    email_autor: autor ? autor.email : 'Desconhecido',
                    username_autor: autor ? autor.username : '',
                    total_comments: total_comments,
                    nome_autor: autor ? autor.name: ''
                };
            })

            .filter(post => {
                return(
                    post.email_autor.toLowerCase().includes(texto_busca) ||
                    post.username_autor.toLowerCase().includes(texto_busca) ||
                    post.title.toLowerCase().includes(texto_busca) ||
                    post.nome_autor.toLowerCase().includes(texto_busca) ||
                    String(post.id) === texto_busca
                );
            });
        
        posts_filtrados.forEach( post => {
            const card = document.createElement('div');
            card.classList.add("card");

            card.addEventListener('click', () => {
                abrirModalPost(post);
            });

            const h4 = document.createElement('h4');
            h4.classList.add("card-title");
            h4.textContent = post.title;
            
            const p_autor = document.createElement('p');
            p_autor.classList.add("card-subtitle");
            p_autor.textContent = post.username_autor + " | " + post.email_autor;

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
            p_body.classList.add("card-text");

            if (post.body.length > 120) {
                p_body.textContent = post.body.slice(0, 120) + "...";
            } else {
                p_body.textContent = post.body;
            }
            
            const comentarios = document.createElement('a');
            comentarios.href = "#";
            comentarios.textContent = post.total_comments + " Comentarios";

            comentarios.addEventListener('click', (evento) => {
                evento.preventDefault();
                evento.stopPropagation();
                abrirModalPost(post);
            });

            card.append(h4, p_autor, p_body, comentarios);

            grid_container.appendChild(card);

        });

        if (posts_filtrados.length === 0) {
            mostrarMensagemVazia('Nenhum post encontrado.');
        }

        contador.textContent = `${posts_filtrados.length} posts carregados`;

    }


    if(abaAtual === 'users'){

        grid_container.classList.add('users-mode');
        grid_container.classList.remove('feed-mode');

        const users_filtrados = todos_users
            .map(user => {

                const user_post = todos_posts.filter(post => post.userId === user.id);

                const total_posts = user_post.reduce((acc) => acc + 1, 0);

                return{
                    ...user,
                    total_posts: total_posts
                };
            })

            .filter(user => {
                return(
                    user.name.toLowerCase().includes(texto_busca) ||
                    user.email.toLowerCase().includes(texto_busca) ||
                    String(user.id) === texto_busca ||
                    user.username.toLowerCase().includes(texto_busca) 
                );
            });
        
        users_filtrados.forEach(user => {
    const card = document.createElement('div');
    card.classList.add('card');

    // Banner superior com gradiente
    const banner = document.createElement('div');
    banner.classList.add('user-banner');

    // Cabeçalho com Avatar + Nome + @Username
    const header = document.createElement('div');
    header.classList.add('user-header');

    // Avatar com a inicial do nome (ou <img> se preferir manter o Dicebear)
    const avatar = document.createElement('div');
    avatar.classList.add('user-avatar');
    avatar.textContent = user.name.charAt(0).toUpperCase();

    const h4 = document.createElement('h4');
    h4.classList.add('card-title');
    h4.textContent = user.name;

    const subtitle = document.createElement('p');
    subtitle.classList.add('card-subtitle');
    subtitle.textContent = `@${user.username}`;

    header.append(avatar, h4, subtitle);

    // Informações (Cidade, Email, Site)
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

    // Botão do rodapé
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

        if (users_filtrados.length === 0) {
            mostrarMensagemVazia('Nenhum usuário encontrado.');
        }

        contador.textContent = `${users_filtrados.length} users carregados`;
        
    }


    if(abaAtual === 'comments'){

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
                return(
                    comment.name.toLowerCase().includes(texto_busca) ||
                    comment.email.toLowerCase().includes(texto_busca) ||
                    (comment.post && String(comment.post.id) === texto_busca)
                );
            });
        
        comments_filtrados.forEach( comment => {
            const card = document.createElement('div');
            card.classList.add("card");

            card.addEventListener('click', () => {
                if (comment.post) abrirModalPost(comment.post);
            });

            const h4 = document.createElement('h4');
            h4.classList.add('card-title');
            h4.textContent = comment.name;

            const p_email = document.createElement('p');
            p_email.classList.add('card-subtitle');
            p_email.textContent = comment.email;

            const p_body = document.createElement('p');
            p_body.classList.add('card-text');

            if (comment.body.length > 150){
                p_body.textContent = comment.body.slice(0, 170) + "...";
            }else{
                p_body.textContent = comment.body;
            }

            const link_post = document.createElement('a');
            link_post.href = '#';
            link_post.classList.add('card-footer-link');
            adicionarComIcone(link_post, 'article', `Ver Post`);

            link_post.addEventListener('click', (evento) => {
                evento.preventDefault(); 
                evento.stopPropagation();

                if (comment.post) abrirModalPost(comment.post);
            });

            card.append(h4, p_email, p_body, link_post);

            grid_container.appendChild(card);

        });

        if (comments_filtrados.length === 0) {
            mostrarMensagemVazia('Nenhum comentário encontrado.');
        }

        contador.textContent = `${comments_filtrados.length} comentarios carregados`;
        
    }

}


async function iniciar() {
    // aqui define o endpoint do url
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