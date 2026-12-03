# 🛒 TechStore — Mini E-commerce com React e JSON Server

> **Avaliação Semestral (AS)**  
> **Curso:** Análise e Desenvolvimento de Sistemas (ADS)  
> **Disciplina:** Aplicações Frontend  
> **Instituição:** Universidade Luterana do Brasil (ULBRA – Campus Torres)  
> **Professor:** Juliano Ramos Matos  
> **Aluno:** Adalicio Jr
> **Formato:** Individual (implementação completa incluindo regras de estoque, edição e funcionalidades opcionais)
> **(professor como estou ficando sem tempo, peço desculpas, mas não consegui estar mandando todos os prints só alguns. Contudo  o sistema esta atendendo todos dos requisitos)**

---

## 1. Descrição do Projeto e Tecnologias Utilizadas

O **TechStore** é um mini e-commerce de tecnologia e periféricos desenvolvido em **React** com **Vite**, estilizado com **Tailwind CSS** e integrado a uma API REST simulada com **JSON Server**. A aplicação permite explorar produtos paginados, filtrar por nome e categoria, ordenar por preço, favoritar itens, gerenciar um carrinho global com controle rigoroso de estoque, finalizar pedidos com baixa automática de estoque e realizar CRUD completo de produtos com rotas protegidas por autenticação.

### Tecnologias e versões (`package.json`)

| Tecnologia | Versão no projeto | Finalidade |
| :--- | :--- | :--- |
| **React** | `^18.3.1` | Construção da interface reativa e componentes funcionais |
| **React DOM** | `^18.3.1` | Renderização da árvore React no navegador |
| **React Router DOM** | `^6.28.0` | Roteamento declarativo, `Outlet`, rotas dinâmicas e proteção |
| **Vite** | `^5.4.11` | Empacotador e servidor de desenvolvimento |
| **Tailwind CSS** | `^3.4.15` | Estilização utilitária responsiva com suporte a `dark:` |
| **Lucide React** | `^1.16.0` | Biblioteca de ícones vetoriais |
| **JSON Server** | `0.17.4` *(versão fixada)* | API REST simulada a partir do arquivo `db.json` |
| **Fetch API (nativa)** | Nativa do navegador | Consumo da API REST sem uso de `axios` ou caches externos |

---

## 2. Como Rodar o Projeto do Zero

### Pré-requisitos
- **Node.js** (versão 18 ou superior recomendada) e **npm** instalados.

### Passo a passo

1. **Clone ou acesse a pasta do projeto:**
   ```bash
   cd "Front-End AS"
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie a API simulada (JSON Server) em um terminal:**
   ```bash
   npm run server
   ```
   > A API ficará disponível em `http://localhost:3001` (endpoints `/produtos`, `/usuarios` e `/pedidos`).

4. **Inicie o frontend (Vite) em outro terminal:**
   ```bash
   npm run dev
   ```
   > Abra o endereço exibido no terminal (normalmente `http://localhost:5173`).

### Credenciais de teste para Login (`/login`)
Para acessar as rotas protegidas (`/cadastro` e `/editar/:id`), utilize um dos usuários cadastrados em `db.json`:
- **E-mail:** `aluno@ulbra.br` | **Senha:** `123456`
- **E-mail:** `admin@techstore.com` | **Senha:** `123456`

---

## 3. Estrutura de Pastas e Fluxo de Navegação

```text
Front-End AS/
├── db.json                          # Base de dados versionada (produtos, usuarios, pedidos)
├── index.html                       # Documento HTML raiz
├── package.json                     # Dependências e scripts (dev, server, build)
├── tailwind.config.js               # Configuração do Tailwind (darkMode: 'class')
├── vite.config.js                   # Configuração do Vite
├── .gitignore                       # Exclusão de node_modules, dist e arquivos locais
├── README.md                        # Documentação completa da aplicação
└── src/
    ├── App.jsx                      # Provedores globais e definição das rotas
    ├── main.jsx                     # Ponto de entrada da aplicação React
    ├── index.css                    # Diretivas do Tailwind CSS e scrollbar
    ├── services/
    │   └── api.js                   # Endereço único da API e funções com fetch nativo
    ├── utils/
    │   └── formatters.js            # Formatação BRL, comparação segura de IDs e fallback de imagem
    ├── context/
    │   ├── CartContext.jsx          # Estado global do carrinho, estoque, localStorage e checkout
    │   ├── AuthContext.jsx          # Estado global de autenticação contra /usuarios
    │   ├── FavoritesContext.jsx     # Estado global de favoritos persistido no localStorage
    │   └── ThemeContext.jsx         # Alternância de tema claro/escuro com Tailwind dark:
    ├── hooks/
    │   ├── useCarrinho.js           # Hook próprio de acesso ao CartContext
    │   ├── useAuth.js               # Hook próprio de acesso ao AuthContext
    │   ├── useFavoritos.js          # Hook próprio de acesso ao FavoritesContext
    │   ├── useTema.js               # Hook próprio de acesso ao ThemeContext
    │   └── useFetch.js              # Hook reutilizável para requisições assíncronas
    ├── components/
    │   ├── Layout.jsx               # Cabeçalho persistente, menu responsivo, Outlet e rodapé
    │   ├── ProtectedRoute.jsx       # Guarda de rotas para /cadastro e /editar/:id
    │   ├── ProductCard.jsx          # Card de produto com selo Esgotado, ações e favorito
    │   ├── ProductForm.jsx          # Formulário único reutilizado no cadastro e edição
    │   ├── DeleteConfirmModal.jsx   # Modal acessível de confirmação de exclusão
    │   ├── LoadingSpinner.jsx       # Feedback visual de carregamento
    │   └── ErrorState.jsx           # Estado de erro da API com botão "Tentar novamente"
    └── pages/
        ├── Home.jsx                 # Listagem paginada, busca, filtro por categoria e ordenação
        ├── ProductDetails.jsx       # Detalhes do produto (/produto/:id) e adição ao carrinho
        ├── Cart.jsx                 # Carrinho (/carrinho), controle de estoque e finalização
        ├── OrderConfirmation.jsx    # Confirmação de pedido (/pedido-confirmado)
        ├── CreateProduct.jsx        # Cadastro de produto (/cadastro)
        ├── EditProduct.jsx          # Edição de produto (/editar/:id)
        ├── Favorites.jsx            # Lista de favoritos (/favoritos)
        ├── Login.jsx                # Autenticação de usuário (/login)
        └── NotFound.jsx             # Página 404 para rotas inexistentes (*)
```

### Fluxo de navegação entre as rotas

- `/` (**Home**): Exibe o catálogo paginado com busca, filtro e ordenação. Permite navegar para detalhes, editar, excluir ou favoritar.
- `/produto/:id` (**Detalhes**): Busca o produto pelo `id` da URL, exibe descrição completa e permite adicionar ao carrinho respeitando o estoque.
- `/carrinho` (**Carrinho**): Lista itens adicionados, permite ajustar quantidades até o limite de estoque, remover itens, limpar carrinho ou finalizar compra.
- `/pedido-confirmado` (**Confirmação de Pedido**): Apresenta o resumo do pedido recém-criado após `POST /pedidos` e baixa de estoque via `PATCH`.
- `/favoritos` (**Favoritos**): Lista os produtos marcados como favoritos pelo usuário.
- `/login` (**Login**): Autentica o usuário contra `/usuarios` e redireciona de volta para a rota protegida de origem ou Home.
- `/cadastro` (**Novo Produto**, protegida): Exige login via `ProtectedRoute` e renderiza `ProductForm` para envio via `POST`.
- `/editar/:id` (**Editar Produto**, protegida): Exige login via `ProtectedRoute`, carrega os dados existentes e reutiliza `ProductForm` para envio via `PUT`.
- `*` (**404**): Captura qualquer rota inválida e oferece link de retorno para a Home.

---

## 4. Uso do Context API

O estado global foi segmentado por responsabilidade em `src/context/`:

- **Criação do `CartContext` (`src/context/CartContext.jsx`):** Criado com `createContext(null)` e exposto pelo componente `CartProvider` envolvendo toda a aplicação em `src/App.jsx`. O acesso é encapsulado pelo custom hook `useCarrinho` (`src/hooks/useCarrinho.js`).
- **Dados armazenados:** Mantém a lista hidratada de `itens` (com `id`, `nome`, `preco`, `imagem`, `estoque`, `categoria` e `quantidade`), além dos estados `carregandoCarrinho`, `erroRevalidacao` e `avisoRevalidacao`. No `localStorage` (`techstore_carrinho`), salva apenas `{ id, quantidade }` e revalida contra `/produtos` ao inicializar.
- **Manipulação do carrinho:** Disponibiliza `adicionarAoCarrinho`, `aumentarQuantidade`, `diminuirQuantidade`, `removerDoCarrinho`, `limparCarrinho`, `sincronizarProdutoEditado`, `sincronizarProdutoExcluido`, `revalidarCarrinho` e `finalizarCompra`. Todas as comparações de ID usam `idsIguais(a, b)` (`String(a) === String(b)`), evitando problemas entre IDs numéricos ou textuais.
- **Componentes consumidores:** `Layout` (exibe `totalItens` no cabeçalho), `ProductDetails` (verifica quantidade no carrinho e adiciona itens), `Cart` (lista, ajusta quantidades, calcula total e finaliza compra), `Home` e `Favorites` (removem do carrinho ao excluir um produto) e `EditProduct` (atualiza/limita o item no carrinho após edição de estoque).
- **Contextos complementares:** `AuthContext` (`useAuth`), `FavoritesContext` (`useFavoritos`) e `ThemeContext` (`useTema`) seguem o mesmo padrão de isolamento e hooks próprios.

---

## 5. Consumo da API (`src/services/api.js`)

O endereço base da API é definido em um único ponto (`API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'`). Nenhum componente monta URLs ou chama `fetch` diretamente.

### Endpoints e métodos utilizados

| Método | Endpoint | Função em `api.js` | Uso na aplicação |
| :---: | :--- | :--- | :--- |
| `GET` | `/produtos` | `getTodosProdutos` | Categorias, favoritos e revalidação de estoque |
| `GET` | `/produtos?_page=1&_limit=6&...` | `getProdutosPaginados` | Listagem paginada, busca por nome, filtro e ordenação |
| `GET` | `/produtos/:id` | `getProdutoPorId` | Página de detalhes e carregamento da edição |
| `POST` | `/produtos` | `criarProduto` | Cadastro de novo produto |
| `PUT` | `/produtos/:id` | `atualizarProduto` | Edição completa de produto existente |
| `PATCH` | `/produtos/:id` | `atualizarEstoqueProduto` | Redução de estoque após finalizar compra |
| `DELETE` | `/produtos/:id` | `excluirProduto` | Exclusão de produto após confirmação |
| `GET` | `/usuarios?email=...` | `autenticarUsuario` | Validação de login |
| `POST` | `/pedidos` | `criarPedido` | Registro do pedido na finalização de compra |

### Exemplos de requisições

```js
// GET paginado com filtro e ordenação
fetch(`${API_BASE_URL}/produtos?_page=1&_limit=6&categoria=Teclados&_sort=preco&_order=asc`);

// POST (cadastro)
fetch(`${API_BASE_URL}/produtos`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome, descricao, preco, imagem, estoque, categoria }),
});

// PUT (edição)
fetch(`${API_BASE_URL}/produtos/1`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome, descricao, preco, imagem, estoque, categoria }),
});

// DELETE (exclusão)
fetch(`${API_BASE_URL}/produtos/1`, { method: 'DELETE' });
```

### Tratamento de loading e erros
Todas as páginas assíncronas gerenciam estados explícitos de **carregando** (`LoadingSpinner` com `role="status"`), **erro de comunicação** (`ErrorState` com `role="alert"` e botão `Tentar novamente` quando o JSON Server está desligado) e **vazio / 404** (tratando `response.status === 404` sem quebrar a página).

---

## 6. Funcionalidades Implementadas, Regra de Estoque e Validações

### Regra de estoque
- Produtos com `estoque === 0` exibem o selo **Esgotado** na Home e mantêm o botão **Adicionar ao carrinho** desativado nos Detalhes.
- Nunca é possível adicionar ou aumentar a quantidade acima de `produto.estoque`; ao atingir o limite, o botão é bloqueado e a mensagem **"Estoque máximo atingido"** (`role="alert"`) é exibida.
- Ao editar um produto (`/editar/:id`), se o novo estoque for menor que a quantidade no carrinho, a quantidade é reduzida automaticamente para o novo estoque; se for `0`, o item é removido do carrinho.
- Ao excluir um produto, ele também é removido do carrinho e dos favoritos.
- Ao finalizar compra, o estoque é validado novamente e decrementado na API via `PATCH /produtos/:id`.

### Validação do formulário (`ProductForm.jsx`)
- **Nome:** obrigatório, mínimo de 3 caracteres.
- **Descrição:** obrigatória.
- **Preço:** número válido maior que zero.
- **URL da imagem:** obrigatória e iniciada por `http://` ou `https://`.
- **Estoque:** número inteiro maior ou igual a zero.
- Mensagens de erro são exibidas abaixo do respectivo campo com `role="alert"`, o envio é bloqueado e o primeiro campo inválido recebe foco automático via `useRef`. Em caso de falha na requisição, os dados digitados são preservados.

### Funcionalidades opcionais implementadas
- **Carrinho no `localStorage`:** persiste somente `{ id, quantidade }` e revalida contra a API ao carregar.
- **Busca, filtro e ordenação:** busca por nome (`nome_like`), filtro por categoria e ordenação por preço na Home.
- **Paginação:** paginação via `_page` e `_limit` do JSON Server com leitura de `X-Total-Count`.
- **Favoritos:** marcação de produtos favoritos persistida no `localStorage` com página dedicada `/favoritos`.
- **Finalizar compra:** registro via `POST /pedidos`, redução de estoque via `PATCH /produtos/:id`, limpeza do carrinho e página `/pedido-confirmado`.
- **Login e rotas protegidas:** login validado contra `/usuarios`, nome do usuário e botão Logout no cabeçalho e proteção de `/cadastro` e `/editar/:id`.
- **Tema claro e escuro:** alternância com variantes `dark:` do Tailwind CSS e persistência da preferência.

---

## 7. Decisões Técnicas e Dificuldades Encontradas

Optou-se por fixar o JSON Server na versão `0.17.4` para manter compatibilidade estável com parâmetros de busca (`nome_like`), paginação via cabeçalho `X-Total-Count` e ordenação tradicional (`_sort` e `_order`), além de centralizar toda a lógica de comparação de IDs no helper `idsIguais` para prevenir divergências entre números e strings. A principal dificuldade de modelagem foi garantir a sincronização consistente entre o carrinho salvo no `localStorage` e mutações externas no catálogo (como edição de estoque, exclusão de produtos e baixa após finalização de compra), resolvida através de métodos dedicados de revalidação e sincronização dentro do `CartContext`.

---

## 8. Declaração de Uso de Ferramentas de IA

Este projeto contou com o auxílio de assistente de inteligência artificial (**Antigravity / Gemini**) como ferramenta de apoio ao desenvolvimento para estruturação inicial dos componentes React, revisão das regras de acessibilidade e organização da documentação em Markdown. Todo o código, fluxo de dados, regras de estoque e integração com a API foram revisados e compreendidos integralmente pelo acadêmico para apresentação e arguição.

---

## 9. Capturas de Tela Obrigatórias

> **Nota:** Salve as capturas de tela com os nomes exatos abaixo na pasta `docs/screenshots/` após executar o projeto localmente (`npm run server` e `npm run dev`) para que todas apareçam renderizadas no corpo do documento:

### 1. Home com a listagem de produtos, incluindo um produto esgotado
*Demonstra o grid responsivo da loja, paginação, busca, filtros e o selo **Esgotado** no produto com estoque zero.*
![Home com a listagem de produtos e selo Esgotado](docs/screenshots/01-home-listagem.png)

### 2. Home em tela de celular (~375px)
*Demonstra a adaptação responsiva do cabeçalho, menu mobile, filtros e cards em largura de celular.*
![Home em tela de celular](docs/screenshots/02-home-mobile.png)

### 3. Detalhes de um produto
*Demonstra a rota `/produto/:id` com imagem, descrição completa, estoque disponível e botão de adicionar ao carrinho.*
![Detalhes de um produto](docs/screenshots/03-detalhes-produto.png)

### 4. Cadastro com o formulário preenchido corretamente
*Demonstra a rota protegida `/cadastro` com todos os campos válidos e pré-visualização da imagem.*
![Cadastro com o formulário preenchido corretamente](docs/screenshots/04-cadastro-valido.png)

### 5. Cadastro com erros de validação exibidos
*Demonstra o bloqueio de envio, mensagens abaixo de cada campo inválido e foco no primeiro erro via `useRef`.*
![Cadastro com erros de validação exibidos](docs/screenshots/05-cadastro-erros.png)

### 6. Edição de um produto existente
*Demonstra a rota `/editar/:id` reaproveitando o `ProductForm` preenchido com os dados do item.*
![Edição de um produto existente](docs/screenshots/06-edicao-produto.png)

### 7. Confirmação de exclusão de um produto
*Demonstra o modal acessível de confirmação antes do envio da requisição `DELETE`.*
![Confirmação de exclusão de um produto](docs/screenshots/07-confirmacao-exclusao.png)

### 8. Carrinho com itens adicionados
*Demonstra a rota `/carrinho` com preço unitário, quantidade, subtotal, estoque máximo e total geral.*
![Carrinho com itens adicionados](docs/screenshots/08-carrinho-itens.png)

### 9. Carrinho com a mensagem de estoque máximo atingido
*Demonstra a regra de bloqueio ao atingir a quantidade máxima disponível em estoque.*
![Carrinho com mensagem de estoque máximo atingido](docs/screenshots/09-carrinho-estoque-maximo.png)

### 10. Estado de erro da API (JSON Server desligado)
*Demonstra o feedback amigável de erro de comunicação com botão **Tentar novamente**.*
![Estado de erro da API com JSON Server desligado](docs/screenshots/10-erro-api.png)

### 11. Página 404
*Demonstra a rota coringa `*` para endereços inexistentes com link de retorno para a Home.*
![Página 404 para rota inexistente](docs/screenshots/11-pagina-404.png)

### 12. Login e cabeçalho com o usuário logado
*Demonstra a autenticação contra `/usuarios`, exibição do nome no cabeçalho e botão **Logout**.*
![Login e cabeçalho com usuário logado](docs/screenshots/12-login-usuario.png)
