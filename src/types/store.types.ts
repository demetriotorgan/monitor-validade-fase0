export interface IStore {
  nome: string;
  slug: string;
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}


export interface ICriarStore {
  nome: string;
  slug: string;
  ativo?: boolean;
}