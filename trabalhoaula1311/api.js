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

let abaAtual = 'posts';
let todos_users = [];
let todos_posts = [];
let todos_comments = [];

const btn_posts = document.getElementById('btn-posts')
const btn_comments = document.getElementById('btn-comments')
const btn_users = document.getElementById('btn-users')
const btn_theme = document.getElementById('btn-theme')
const themeIcon = document.getElementById('theme-icon')

const grid_container = document.getElementById('grid-container')
const input_search = document.getElementById('input-search')
const contador = document.getElementById('contador')


function adicionarComIcone(elemento, nomeIcone, texto) {
    const span = document.createElement('span');
    span.classList.add('material-symbols-outlined'); 
    span.textContent = nomeIcone;

    elemento.append(span, ' ' + texto);
}

function configurarNavegacao(){
    btn_posts.addEventListener('click', () => {
        abaAtual = 'posts'
        btn_posts.classList.add('active');
        btn_users.classList.remove('active')
        btn_comments.classList.remove('active')
        input_search.value = ''
        render()
    })
    
    btn_users.addEventListener('click', () => {
        abaAtual = 'users';
        btn_users.classList.add('active')
        btn_posts.classList.remove('active')
        btn_comments.classList.remove('active')
        input_search.value = ''
        render()
    })

    btn_comments.addEventListener('click', () => {
        abaAtual = 'comments';
        btn_comments.classList.add('active')
        btn_users.classList.remove('active')
        btn_posts.classList.remove('active')
        input_search.value = ''
        render()
    })


    const temaSalvo = localStorage.getItem('tema')
    // verifica em qual tema o usuario tinha deixado

    if (temaSalvo == 'light'){
        document.body.classList.add('light-mode');
        themeIcon.textContent = 'dark-mode';
    }

    btn_theme.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');

        const modoClaro = document.body.classList.contains('light-mode')

        if(modoClaro){
            themeIcon.textContent = 'dark_mode';
            localStorage.setItem('tema', 'light');
        }
        else{
            themeIcon.textContent = 'light_mode';
            localStorage.setItem('tema', 'dark')
        }
    })

    input_search.addEventListener('input', () => {
        render();
    });
}

async function getData(endpoint) {
    const cache = localStorage.getItem(endpoint)
    if (cache){
        return JSON.parse(cache)
        // esse if verifica se tem algo salvo e ja retorna
    }
    try {
        const resposta = await fetch(`${BASE_URL}/${endpoint}`);
        // aqui mudamos o endpoint do url

        if (!resposta.ok) {
            throw new Error('Erro de HTTP' + resposta.status);
        }

        const dados = await resposta.json();

        localStorage.setItem(endpoint, JSON.stringify(dados))
        return dados

    } catch (erro) {
        console.log('Algo deu errado.', erro);
    }
}


function render() {
    grid_container.innerHTML = '' 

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
                    total_comments: total_comments
                };
            })

            .filter(post => {
                return(
                    post.email_autor.toLowerCase().includes(texto_busca) ||
                    post.username_autor.toLowerCase().includes(texto_busca) ||
                    post.title.toLowerCase().includes(texto_busca) 
                )
            })
          
        posts_filtrados.forEach( post => {
            const card = document.createElement('div')
            card.classList.add("card")

            const h4 = document.createElement('h4')
            h4.classList.add("card-title")
            h4.textContent = post.title
            
            const p_autor = document.createElement('p')
            p_autor.classList.add("card-subtitle")
            p_autor.textContent = post.username_autor + " | " + post.email_autor

            p_autor.addEventListener('click', (evento) => {
                evento.preventDefault()

                input_search.value = post.email_autor

                abaAtual = 'users'
                btn_users.classList.add('active')
                btn_posts.classList.remove('active')
                btn_comments.classList.remove('active')

                render()
            })
            
            const p_body = document.createElement('p')
            p_body.classList.add("card-text")

            if (post.body.length > 120) {
                p_body.textContent = post.body.slice(0, 120) + "...";
            } else {
                p_body.textContent = post.body;
            }
            
            const comentarios = document.createElement('a')
            comentarios.href = "#"
            comentarios.textContent = post.total_comments + " Comentarios"

            comentarios.addEventListener('click', (evento) =>{
                evento.preventDefault()

                if (post.total_comments > 0){
                    input_search.value = post.id
                }

                abaAtual = 'comments'
                btn_comments.classList.add('active')
                btn_posts.classList.remove('active')
                btn_users.classList.remove('active')

                render()
            })

            card.append(h4, p_autor, p_body, comentarios)

            grid_container.appendChild(card)

        })

        contador.textContent = `${posts_filtrados.length} posts carregados`

    }


    if(abaAtual === 'users'){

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
                    String(user.id).includes(texto_busca) ||
                    user.username.toLowerCase().includes(texto_busca) 
                )
            })
          
        users_filtrados.forEach( user => {
            const card = document.createElement('div')
            card.classList.add("card")

            const h4 = document.createElement('h4');
            h4.classList.add('card-title');
            h4.textContent = user.username

            const p_email = document.createElement('p');
            p_email.classList.add('card-text');
            adicionarComIcone(p_email, 'mail', user.email);

            const p_cidade = document.createElement('p');
            p_cidade.classList.add('card-text');
            adicionarComIcone(p_cidade, 'location_on', user.address.city);

            const p_telefone = document.createElement('p');
            p_telefone.classList.add('card-text');
            adicionarComIcone(p_telefone, 'phone', user.phone);

            const link_site = document.createElement('a');
            link_site.href = `https://${user.website}`;
            link_site.target = '_blank';
            adicionarComIcone(link_site, 'language', user.website);

            const link_posts = document.createElement('a');
            link_posts.href = '#';
            link_posts.classList.add('card-footer-link');
            adicionarComIcone(link_posts, 'article', `${user.total_posts} posts publicados`);


            link_posts.addEventListener('click', (evento) => {
                evento.preventDefault(); // Evita que o href="#" jogue a página para o topo

                // 1. Preenche a barra de busca com o nome do usuário clicado
                input_search.value = user.username;

                // 2. Troca para a aba de posts
                abaAtual = 'posts';
                btn_posts.classList.add('active');
                btn_users.classList.remove('active');
                btn_comments.classList.remove('active');


                // 3. Renderiza a tela já aplicando o filtro
                render();
            });

            card.append(h4, p_email, p_cidade, p_telefone, link_site, link_posts);

            grid_container.appendChild(card)

        })

        contador.textContent = `${users_filtrados.length} users carregados`
  
    }


    if(abaAtual === 'comments'){

        const comments_filtrados = todos_comments
            .map(comment => {

                const post_comment = todos_posts.filter(post => post.id === comment.postId)[0];

                return{
                    ...comment,
                    post: post_comment
                };
            })

            .filter(comment => {
                return(
                    comment.name.toLowerCase().includes(texto_busca) ||
                    comment.email.toLowerCase().includes(texto_busca) ||
                    String(comment.post.id).includes(texto_busca) 
                )
            })
          
        comments_filtrados.forEach( comment => {
            const card = document.createElement('div')
            card.classList.add("card")

            const h4 = document.createElement('h4');
            h4.classList.add('card-title');
            h4.textContent = comment.name

            const p_email = document.createElement('p');
            p_email.classList.add('card-subtitle');
            p_email.textContent = comment.email

            const p_body = document.createElement('p');
            p_body.classList.add('card-text');

            if (comment.body.length > 150){
                p_body.textContent = comment.body.slice(0, 170) + "..."
            }else{
                p_body.textContent = comment.body
            }

            const link_post = document.createElement('a');
            link_post.href = '#';
            link_post.classList.add('card-footer-link');
            adicionarComIcone(link_post, 'article', `Ver Post`);


            link_post.addEventListener('click', (evento) => {
                evento.preventDefault(); 

                if (comment.post){
                    input_search.value = comment.post.title;
                }

                abaAtual = 'posts';
                btn_posts.classList.add('active');
                btn_users.classList.remove('active');
                btn_comments.classList.remove('active');

                render();
            });

            card.append(h4, p_email, p_body, link_post);

            grid_container.appendChild(card)

        })

        contador.textContent = `${comments_filtrados.length} comentarios carregados`
  
    }

}



async function iniciar() {
    // aqui define o endpoint do url
    todos_users = await getData('users')
    todos_posts = await getData('posts')
    todos_comments = await getData('comments')
    
    configurarNavegacao()

    render()
}

iniciar();