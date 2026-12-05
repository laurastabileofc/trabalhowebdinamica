/* ==========================================================================
1. CONCEITOS TEÓRICOS APLICADOS NESTE ARQUIVO (GUIA PARA APRESENTAÇÃO)
==========================================================================
- API (Application Programming Interface): Conjunto de regras e endpoints
que permitem ao front-end buscar dados externos (aqui: JSONPlaceholder).
- fetch(): Função nativa do JavaScript que realiza requisições HTTP (GET).
- async / await: Sintaxe para lidar com operações assíncronas (Promises)
de forma sequencial e legível, esperando a resposta da rede antes de seguir.
- try / catch: Tratamento de erros para evitar que falhas de rede ou HTTP
quebrem a aplicação.
- localStorage: Armazenamento persistente no navegador. Garantimos que o
fetch seja feito APENAS 1 VEZ; nas próximas execuções, os dados vêm do cache.
- map(), filter() e reduce(): Métodos funcionais combinados para relacionar
entidades (usuários, posts e comentários), calcular totais e filtrar buscas.
========================================================================== */

// URL base da API pública JSONPlaceholder
const BASE_URL = 'https://jsonplaceholder.typicode.com';

// Arrays em memória que armazenam os dados consumidos da API
let todos_users = [];
let todos_posts = [];
let todos_comments = [];


// ==========================================================================
// 2. CONSUMO DA API COM CACHE EM LOCALSTORAGE
// ==========================================================================

/**
 * Busca os dados de um endpoint ('users', 'posts' ou 'comments').
 * 1º Verifica se já existe no localStorage (evita requisições repetidas).
 * 2º Se não existir, faz a requisição HTTP GET com fetch() e salva no cache.
 */
async function getData(endpoint) {
    // 1. Consulta o cache local antes de ir para a rede
    const cache = localStorage.getItem(endpoint);
    if (cache) {
        return JSON.parse(cache);
    }

    // 2. Requisição HTTP assíncrona protegida por try/catch
    try {
        const resposta = await fetch(`${BASE_URL}/${endpoint}`);

        // Verifica se o status HTTP indica sucesso (ex: 200 OK)
        if (!resposta.ok) {
            throw new Error(`Erro HTTP ao acessar /${endpoint}: ${resposta.status}`);
        }

        // Converte o corpo da resposta de JSON para objetos/arrays JavaScript
        const dados = await resposta.json();

        // Salva no localStorage como string JSON para futuras consultas
        localStorage.setItem(endpoint, JSON.stringify(dados));
        return dados;

    } catch (erro) {
        console.error('Falha ao consumir a API:', erro);
        return [];
    }
}

/**
 * Carrega os 3 recursos principais da API ('users', 'posts' e 'comments')
 * e preenche as variáveis globais da aplicação.
 */
async function carregarDadosAPI() {
    todos_users = await getData('users');
    todos_posts = await getData('posts');
    todos_comments = await getData('comments');
}


// ==========================================================================
// 3. RELACIONAMENTO DE DADOS E CONSULTAS (MAP + FILTER + REDUCE)
// ==========================================================================

/**
 * Vincula cada comentário a um dos 10 usuários existentes na API.
 * Como a rota /comments não possui o campo 'userId', utilizamos o operador
 * módulo (%) sobre o ID do comentário para associá-lo de forma fixa e consistente.
 */
function getAutorComentario(comment) {
    if (todos_users.length === 0) return null;
    const indice = (comment.id - 1) % todos_users.length;
    return todos_users[indice];
}

/**
 * Retorna os posts enriquecidos com os dados do autor e o total de comentários,
 * já filtrados pelo termo digitado na busca.
 * Demonstra o uso combinado de: filter(), reduce() e map().
 */
function buscarPosts(texto_busca = '') {
    const termo = texto_busca.toLowerCase().trim();

    return todos_posts
        .map(post => {
            // Relaciona o post ao seu autor através do userId (1:N)
            const autor = todos_users.filter(user => user.id === post.userId)[0];

            // Filtra os comentários pertencentes a este post (1:N)
            const comments_post = todos_comments.filter(comment => comment.postId === post.id);

            // Usa reduce() para contabilizar o total de comentários do post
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
                post.email_autor.toLowerCase().includes(termo) ||
                post.username_autor.toLowerCase().includes(termo) ||
                post.title.toLowerCase().includes(termo) ||
                post.nome_autor.toLowerCase().includes(termo) ||
                String(post.id) === termo
            );
        });
}

/**
 * Retorna os usuários com a contagem de posts publicados por cada um,
 * filtrados por nome, username, e-mail ou ID.
 */
function buscarUsuarios(texto_busca = '') {
    const termo = texto_busca.toLowerCase().trim();

    return todos_users
        .map(user => {
            const posts_do_usuario = todos_posts.filter(post => post.userId === user.id);
            const total_posts = posts_do_usuario.reduce((acc) => acc + 1, 0);

            return {
                ...user,
                total_posts: total_posts
            };
        })
        .filter(user => {
            return (
                user.name.toLowerCase().includes(termo) ||
                user.email.toLowerCase().includes(termo) ||
                user.username.toLowerCase().includes(termo) ||
                String(user.id) === termo
            );
        });
}

/**
 * Retorna os comentários vinculados aos usuários existentes e aos posts
 * originais, filtrados por título, e-mail, autor do post ou ID do post.
 */
function buscarComentarios(texto_busca = '') {
    const termo = texto_busca.toLowerCase().trim();

    return todos_comments
        .map(comment => {
            const post_comment = todos_posts.filter(post => post.id === comment.postId)[0];
            const autor_post = post_comment
                ? todos_users.filter(u => u.id === post_comment.userId)[0]
                : null;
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
                comment.name.toLowerCase().includes(termo) ||
                comment.email_vinculado.toLowerCase().includes(termo) ||
                comment.autor_post_nome.toLowerCase().includes(termo) ||
                (comment.post && String(comment.post.id) === termo)
            );
        });
}

/**
 * Retorna todos os dados consolidados de um usuário específico para a tela de Perfil:
 * objeto do usuário, lista de posts criados e lista de comentários vinculados.
 */
function getDetalhesUsuario(userId) {
    const user = todos_users.filter(u => u.id === userId)[0] || null;
    if (!user) return null;

    const posts = todos_posts.filter(p => p.userId === user.id);
    const comentarios = todos_comments.filter(c => {
        const autor = getAutorComentario(c);
        return autor && autor.id === user.id;
    });

    return { user, posts, comentarios };
}

/**
 * Retorna os dados consolidados de um post específico para a tela de Thread:
 * objeto do post, autor do post e lista de comentários da discussão.
 */
function getDetalhesPost(postId) {
    const post = todos_posts.filter(p => p.id === postId)[0] || null;
    if (!post) return null;

    const autor = todos_users.filter(u => u.id === post.userId)[0] || null;
    const comentarios = todos_comments.filter(c => c.postId === post.id);

    return { post, autor, comentarios };
}
