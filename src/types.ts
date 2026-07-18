export type FuncaoUsuario = 'PASTOR' | 'DISCIPULADOR' | 'LIDER' | 'ANFITRIAO' | 'MEMBRO';

export type StatusMembro = 'Ativo' | 'Frequente' | 'Visitante' | 'Afastado';

export interface Membro {
  id: string;
  nome: string;
  email?: string;
  telefone: string;
  funcao: FuncaoUsuario;
  status: StatusMembro;
  celulaId: string | null; // Célula onde é membro ou líder
  dataNascimento?: string;
  dataBatismo?: string;
  senha?: string; // Senha para acesso ao sistema
  dizimista?: boolean;
  encontroComDeus?: boolean;
  consolidado?: boolean;
  batizado?: boolean;
  anjoDaGuarda?: boolean;
  cme?: boolean;
  ctl?: boolean;
}

export interface Celula {
  id: string;
  nome: string;
  liderId: string;         // ID do Membro Líder
  discipuladorId: string;   // ID do Membro Discipulador que supervisiona
  anfitriaoId: string;     // ID do Membro Anfitrião
  diaSemana: 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';
  horario: string;
  endereco: string;
  bairro: string;
}

export interface Reuniao {
  id: string;
  celulaId: string;
  data: string;
  tema: string;
  presencas: string[];     // IDs dos Membros presentes
  visitantes: number;
  decisoes: number;        // Quantidade de decisões/conversões
  oferta?: number;
  observacoes?: string;
}

export interface PerfilSimulado {
  id: string;
  nome: string;
  funcao: FuncaoUsuario;
  membroId: string; // Id associado na tabela de Membros
}
