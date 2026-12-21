const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatCurrency(value: number): string {
  return brl.format(value);
}

/**
 * Converte o valor digitado pelo usuário em número.
 * Aceita o formato brasileiro ("1.299,90", "1299,9", "R$ 50") e também ponto decimal ("150.50").
 * Retorna null quando o texto não é um valor válido maior que zero.
 */
export function parseCurrency(input: string): number | null {
  let text = input.replace(/[R$\s]/g, '');
  if (!/^[\d.,]+$/.test(text)) return null;

  const lastComma = text.lastIndexOf(',');
  const lastDot = text.lastIndexOf('.');

  if (lastComma > -1) {
    // Vírgula é o separador decimal; pontos são de milhar.
    text = text.replace(/\./g, '').replace(',', '.');
  } else if (lastDot > -1) {
    const decimals = text.length - lastDot - 1;
    const dots = text.split('.').length - 1;
    // "1.299" ou "1.299.000" são milhares; "150.5" e "150.50" são decimais.
    if (dots > 1 || decimals === 3) text = text.replace(/\./g, '');
  }

  if ((text.match(/\./g) || []).length > 1) return null;
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}
