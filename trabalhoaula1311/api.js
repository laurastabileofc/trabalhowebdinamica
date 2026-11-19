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
const btn_posts = document.getElementById('btn-posts')
const btn_users = document.getElementById('btn-users')

const btn_theme = document.getElementById('btn-theme')
const themeIcon = document.getElementById('theme-icon')

function configurarNavegacao(){
    btn_posts.addEventListener('click', () => {
        abaAtual = 'posts'
        btn_posts.classList.add('active');
        btn_users.classList.remove('active')
        render()
    })

    btn_users.addEventListener('click', () => {
        abaAtual = 'users';
        btn_users.classList.add('active')
        btn_posts.classList.remove('active')
        render()
    })


    const temaSalvo = localStorage.getItem('tema')
    // verifica em qual tema o usuario tinha deixado

    if (temaSalvo ==- 'light'){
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
    // hora de criar os elementos e listar eles na página
    console.log('x');
}



async function iniciar() {
    // aqui define o endpoint do url
    const users = await getData('users')
    const posts = await getData('posts')
    const comments = await getData('comments')

    console.log(users, posts, comments)

    configurarNavegacao()
}

iniciar();