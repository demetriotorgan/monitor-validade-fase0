export type PeriodoLote = 'espera' | 'alerta' | 'vence-hoje' | 'vencido';

export function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export function diasEntre(de: string, ate: string): number {
  const inicio = Date.UTC(Number(de.slice(0, 4)), Number(de.slice(5, 7)) - 1, Number(de.slice(8, 10)));
  const fim = Date.UTC(Number(ate.slice(0, 4)), Number(ate.slice(5, 7)) - 1, Number(ate.slice(8, 10)));
  return Math.round((fim - inicio) / 86400000);
}

export function periodoDoLote(
  validade: string,
  antecedenciaDias: number,
  hoje: string = hojeSaoPaulo(),
): { periodo: PeriodoLote; diasRestantes: number } {
  const diasRestantes = diasEntre(hoje, validade);
  if (diasRestantes < 0) return { periodo: 'vencido', diasRestantes };
  if (diasRestantes === 0) return { periodo: 'vence-hoje', diasRestantes };
  if (diasRestantes <= antecedenciaDias) return { periodo: 'alerta', diasRestantes };
  return { periodo: 'espera', diasRestantes };
}