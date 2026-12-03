/**
 * Funções utilitárias de formatação e comparação segura de IDs.
 */

export function formatarPreco(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numero);
}

/**
 * Compara IDs de forma segura entre string e number
 * (versões diferentes do JSON Server podem gerar IDs numéricos ou textuais).
 */
export function idsIguais(idA, idB) {
  return String(idA) === String(idB);
}

/**
 * Imagem substituta em SVG inline para uso no evento onError,
 * evitando falhas de rede ou loops infinitos.
 */
export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#e2e8f0"/>
      <g fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <rect x="210" y="120" width="180" height="130" rx="12"/>
        <circle cx="255" cy="165" r="14"/>
        <path d="M210 225l50-45 38 35 30-26 62 56"/>
      </g>
      <text x="300" y="295" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#475569">Imagem indisponível</text>
    </svg>`
  );
