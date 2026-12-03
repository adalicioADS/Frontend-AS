/**
 * Camada centralizada de comunicação com a API (JSON Server).
 * Todos os endpoints utilizam exclusivamente fetch nativo.
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Função auxiliar para padronizar requisições HTTP e tratamento de erros.
 */
async function request(endpoint, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  } catch (networkError) {
    const err = new Error('Não foi possível conectar ao servidor da API. Verifique se o JSON Server está em execução.');
    err.isNetworkError = true;
    throw err;
  }

  if (!response.ok) {
    const err = new Error(
      response.status === 404
        ? 'Recurso não encontrado na API.'
        : `Erro HTTP ${response.status}: falha na comunicação com a API.`
    );
    err.status = response.status;
    throw err;
  }

  return response;
}

/**
 * Busca todos os produtos sem paginação (usado para categorias, revalidação de carrinho e favoritos).
 */
export async function getTodosProdutos() {
  const response = await request('/produtos');
  return response.json();
}

/**
 * Busca produtos paginados com filtros opcionais via parâmetros do JSON Server.
 */
export async function getProdutosPaginados({
  page = 1,
  limit = 6,
  search = '',
  categoria = 'TODAS',
  sortBy = '',
} = {}) {
  const params = new URLSearchParams();
  params.set('_page', String(page));
  params.set('_limit', String(limit));

  if (search.trim()) {
    params.set('nome_like', search.trim());
  }

  if (categoria && categoria !== 'TODAS') {
    params.set('categoria', categoria);
  }

  if (sortBy === 'precoAsc') {
    params.set('_sort', 'preco');
    params.set('_order', 'asc');
  } else if (sortBy === 'precoDesc') {
    params.set('_sort', 'preco');
    params.set('_order', 'desc');
  } else if (sortBy === 'nomeAsc') {
    params.set('_sort', 'nome');
    params.set('_order', 'asc');
  }

  const response = await request(`/produtos?${params.toString()}`);
  const items = await response.json();
  const totalHeader = response.headers.get('X-Total-Count');
  const total = totalHeader !== null ? Number(totalHeader) : items.length;

  return { items, total };
}

/**
 * Busca detalhes de um único produto pelo ID.
 */
export async function getProdutoPorId(id) {
  const response = await request(`/produtos/${id}`);
  return response.json();
}

/**
 * Cadastra um novo produto via POST.
 */
export async function criarProduto(produto) {
  const response = await request('/produtos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(produto),
  });
  return response.json();
}

/**
 * Atualiza um produto existente via PUT.
 */
export async function atualizarProduto(id, produto) {
  const response = await request(`/produtos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(produto),
  });
  return response.json();
}

/**
 * Atualiza parcialmente o estoque de um produto via PATCH.
 */
export async function atualizarEstoqueProduto(id, estoque) {
  const response = await request(`/produtos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estoque }),
  });
  return response.json();
}

/**
 * Exclui um produto pelo ID via DELETE.
 */
export async function excluirProduto(id) {
  await request(`/produtos/${id}`, {
    method: 'DELETE',
  });
  return true;
}

/**
 * Autentica usuário consultando o endpoint /usuarios do JSON Server.
 */
export async function autenticarUsuario(email, senha) {
  const response = await request(`/usuarios?email=${encodeURIComponent(email.trim())}`);
  const usuarios = await response.json();

  const encontrado = usuarios.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.senha === senha
  );

  if (!encontrado) {
    const err = new Error('E-mail ou senha inválidos.');
    err.status = 401;
    throw err;
  }

  const { senha: _removida, ...usuarioSeguro } = encontrado;
  return usuarioSeguro;
}

/**
 * Registra um novo pedido via POST em /pedidos.
 */
export async function criarPedido(pedido) {
  const response = await request('/pedidos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pedido),
  });
  return response.json();
}
