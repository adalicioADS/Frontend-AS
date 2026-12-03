import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  getTodosProdutos,
  criarPedido,
  atualizarEstoqueProduto,
} from '../services/api';
import { idsIguais } from '../utils/formatters';

export const CartContext = createContext(null);

const CART_STORAGE_KEY = 'techstore_carrinho';

/**
 * Lê do localStorage apenas os pares { id, quantidade }.
 */
function lerCarrinhoLocal() {
  try {
    const salvo = localStorage.getItem(CART_STORAGE_KEY);
    if (!salvo) return [];
    const parsed = JSON.parse(salvo);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.id !== undefined && Number(item.quantidade) > 0)
      .map((item) => ({ id: item.id, quantidade: Number(item.quantidade) }));
  } catch {
    return [];
  }
}

/**
 * Persiste no localStorage apenas id e quantidade.
 */
function salvarCarrinhoLocal(itens) {
  const resumido = itens.map((item) => ({
    id: item.id,
    quantidade: item.quantidade,
  }));
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(resumido));
}

export function CartProvider({ children }) {
  const [itens, setItens] = useState([]);
  const [carregandoCarrinho, setCarregandoCarrinho] = useState(true);
  const [erroRevalidacao, setErroRevalidacao] = useState(null);
  const [avisoRevalidacao, setAvisoRevalidacao] = useState(null);

  /**
   * Revalida os itens salvos no localStorage contra os dados reais da API.
   */
  const revalidarCarrinho = useCallback(async () => {
    const salvos = lerCarrinhoLocal();
    if (salvos.length === 0) {
      setItens([]);
      setCarregandoCarrinho(false);
      setErroRevalidacao(null);
      return;
    }

    setCarregandoCarrinho(true);
    setErroRevalidacao(null);
    try {
      const produtosApi = await getTodosProdutos();
      const mensagensAjuste = [];
      const itensValidados = [];

      for (const salvo of salvos) {
        const produto = produtosApi.find((p) => idsIguais(p.id, salvo.id));

        if (!produto) {
          mensagensAjuste.push(`Um produto (ID ${salvo.id}) foi removido porque não existe mais no catálogo.`);
          continue;
        }

        if (produto.estoque <= 0) {
          mensagensAjuste.push(`"${produto.nome}" foi removido do carrinho porque ficou sem estoque.`);
          continue;
        }

        const quantidadeAjustada = Math.min(salvo.quantidade, produto.estoque);
        if (quantidadeAjustada < salvo.quantidade) {
          mensagensAjuste.push(
            `A quantidade de "${produto.nome}" foi ajustada para ${quantidadeAjustada} conforme o estoque disponível.`
          );
        }

        itensValidados.push({
          id: produto.id,
          nome: produto.nome,
          preco: Number(produto.preco),
          imagem: produto.imagem,
          estoque: Number(produto.estoque),
          categoria: produto.categoria,
          quantidade: quantidadeAjustada,
        });
      }

      setItens(itensValidados);
      salvarCarrinhoLocal(itensValidados);

      if (mensagensAjuste.length > 0) {
        setAvisoRevalidacao(mensagensAjuste.join(' '));
      }
    } catch (err) {
      setErroRevalidacao(err.message || 'Erro ao sincronizar carrinho com a API.');
    } finally {
      setCarregandoCarrinho(false);
    }
  }, []);

  useEffect(() => {
    revalidarCarrinho();
  }, [revalidarCarrinho]);

  // Mantém localStorage sincronizado após carregamento inicial
  useEffect(() => {
    if (!carregandoCarrinho) {
      salvarCarrinhoLocal(itens);
    }
  }, [itens, carregandoCarrinho]);

  const quantidadeNoCarrinho = useCallback(
    (id) => {
      const item = itens.find((i) => idsIguais(i.id, id));
      return item ? item.quantidade : 0;
    },
    [itens]
  );

  const adicionarAoCarrinho = useCallback(
    (produto, quantidadeDesejada = 1) => {
      if (!produto || produto.estoque <= 0) {
        return { ok: false, mensagem: 'Produto esgotado. Não pode ser adicionado ao carrinho.' };
      }

      const existente = itens.find((i) => idsIguais(i.id, produto.id));
      const qtdAtual = existente ? existente.quantidade : 0;

      if (qtdAtual >= produto.estoque) {
        return { ok: false, mensagem: 'Estoque máximo atingido' };
      }

      const novaQtd = Math.min(qtdAtual + quantidadeDesejada, produto.estoque);

      setItens((prev) => {
        if (existente) {
          return prev.map((i) =>
            idsIguais(i.id, produto.id)
              ? { ...i, quantidade: novaQtd, estoque: Number(produto.estoque), preco: Number(produto.preco), nome: produto.nome, imagem: produto.imagem }
              : i
          );
        }
        return [
          ...prev,
          {
            id: produto.id,
            nome: produto.nome,
            preco: Number(produto.preco),
            imagem: produto.imagem,
            estoque: Number(produto.estoque),
            categoria: produto.categoria,
            quantidade: novaQtd,
          },
        ];
      });

      return { ok: true, mensagem: 'Produto adicionado ao carrinho!' };
    },
    [itens]
  );

  const aumentarQuantidade = useCallback(
    (id) => {
      const alvo = itens.find((i) => idsIguais(i.id, id));
      if (!alvo) return { ok: false, mensagem: 'Item não encontrado.' };

      if (alvo.quantidade >= alvo.estoque) {
        return { ok: false, mensagem: 'Estoque máximo atingido.' };
      }

      setItens((prev) =>
        prev.map((i) =>
          idsIguais(i.id, id) ? { ...i, quantidade: i.quantidade + 1 } : i
        )
      );
      return { ok: true };
    },
    [itens]
  );

  const diminuirQuantidade = useCallback((id) => {
    setItens((prev) =>
      prev.map((i) =>
        idsIguais(i.id, id) && i.quantidade > 1
          ? { ...i, quantidade: i.quantidade - 1 }
          : i
      )
    );
  }, []);

  const removerDoCarrinho = useCallback((id) => {
    setItens((prev) => prev.filter((i) => !idsIguais(i.id, id)));
  }, []);

  const limparCarrinho = useCallback(() => {
    setItens([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  }, []);

  /**
   * Atualiza ou remove um item do carrinho quando um produto é editado.
   */
  const sincronizarProdutoEditado = useCallback((produtoAtualizado) => {
    setItens((prev) => {
      const existe = prev.some((i) => idsIguais(i.id, produtoAtualizado.id));
      if (!existe) return prev;

      const novoEstoque = Number(produtoAtualizado.estoque);
      if (novoEstoque <= 0) {
        setAvisoRevalidacao(
          `"${produtoAtualizado.nome}" foi removido do carrinho pois teve o estoque zerado.`
        );
        return prev.filter((i) => !idsIguais(i.id, produtoAtualizado.id));
      }

      return prev.map((i) => {
        if (!idsIguais(i.id, produtoAtualizado.id)) return i;
        const qtdAjustada = Math.min(i.quantidade, novoEstoque);
        if (qtdAjustada < i.quantidade) {
          setAvisoRevalidacao(
            `A quantidade de "${produtoAtualizado.nome}" no carrinho foi ajustada para ${qtdAjustada} após atualização de estoque.`
          );
        }
        return {
          ...i,
          nome: produtoAtualizado.nome,
          preco: Number(produtoAtualizado.preco),
          imagem: produtoAtualizado.imagem,
          estoque: novoEstoque,
          categoria: produtoAtualizado.categoria,
          quantidade: qtdAjustada,
        };
      });
    });
  }, []);

  /**
   * Remove um item do carrinho quando o produto é excluído do catálogo.
   */
  const sincronizarProdutoExcluido = useCallback((idExcluido) => {
    setItens((prev) => prev.filter((i) => !idsIguais(i.id, idExcluido)));
  }, []);

  /**
   * Finaliza a compra: cria pedido via POST /pedidos, reduz estoque via PATCH e limpa carrinho.
   */
  const finalizarCompra = useCallback(
    async (usuarioLogado) => {
      if (itens.length === 0) {
        throw new Error('O carrinho está vazio.');
      }

      // Revalida estoque atual na API antes de efetivar a baixa
      const produtosAtuais = await getTodosProdutos();
      for (const item of itens) {
        const prodApi = produtosAtuais.find((p) => idsIguais(p.id, item.id));
        if (!prodApi || prodApi.estoque < item.quantidade) {
          throw new Error(
            `Estoque insuficiente para "${item.nome}". Disponível: ${prodApi ? prodApi.estoque : 0}.`
          );
        }
      }

      const total = itens.reduce((acc, item) => acc + item.preco * item.quantidade, 0);

      const novoPedido = await criarPedido({
        data: new Date().toISOString(),
        cliente: usuarioLogado ? usuarioLogado.nome : 'Visitante',
        email: usuarioLogado ? usuarioLogado.email : null,
        itens: itens.map((item) => ({
          produtoId: item.id,
          nome: item.nome,
          precoUnitario: item.preco,
          quantidade: item.quantidade,
          subtotal: item.preco * item.quantidade,
        })),
        total,
      });

      // Reduz o estoque de cada produto comprado via PATCH
      await Promise.all(
        itens.map((item) => {
          const prodApi = produtosAtuais.find((p) => idsIguais(p.id, item.id));
          const novoEstoque = Math.max(0, Number(prodApi.estoque) - item.quantidade);
          return atualizarEstoqueProduto(item.id, novoEstoque);
        })
      );

      limparCarrinho();
      return novoPedido;
    },
    [itens, limparCarrinho]
  );

  const totalItens = useMemo(
    () => itens.reduce((soma, item) => soma + item.quantidade, 0),
    [itens]
  );

  const totalCompra = useMemo(
    () => itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0),
    [itens]
  );

  return (
    <CartContext.Provider
      value={{
        itens,
        totalItens,
        totalCompra,
        carregandoCarrinho,
        erroRevalidacao,
        avisoRevalidacao,
        limparAviso: () => setAvisoRevalidacao(null),
        revalidarCarrinho,
        quantidadeNoCarrinho,
        adicionarAoCarrinho,
        aumentarQuantidade,
        diminuirQuantidade,
        removerDoCarrinho,
        limparCarrinho,
        sincronizarProdutoEditado,
        sincronizarProdutoExcluido,
        finalizarCompra,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
