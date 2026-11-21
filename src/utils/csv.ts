import type { Transaction } from '../database/database';

const HEADER = ['ID', 'Tipo', 'Valor', 'Categoria', 'Data', 'Descricao', 'MetodoPagamento'];

/** Coloca o campo entre aspas quando ele tem vírgula, aspas ou quebra de linha (padrão RFC 4180). */
function escapeField(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Gera o CSV do backup. O BOM no início faz o Excel abrir os acentos corretamente. */
export function buildTransactionsCsv(transactions: Transaction[]): string {
  const rows = transactions.map(t =>
    [t.id, t.type, t.amount, t.category, t.date, t.description, t.paymentMethod ?? ''].map(escapeField).join(',')
  );
  return '﻿' + [HEADER.join(','), ...rows].join('\r\n') + '\r\n';
}
