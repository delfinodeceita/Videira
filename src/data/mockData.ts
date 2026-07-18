import { Membro, Celula, Reuniao, PerfilSimulado } from '../types';

export const inicialPastores: Membro[] = [
  {
    id: 'm-pastor-1',
    nome: 'Pr. Hélio Alves',
    email: 'helioalves@gmail.com',
    telefone: '923 888 001',
    funcao: 'PASTOR',
    status: 'Ativo',
    celulaId: null,
    dataNascimento: '1975-04-12',
    dataBatismo: '1992-08-20',
  }
];

export const inicialObreiros: Membro[] = [];
export const inicialDiscipuladores: Membro[] = [];
export const inicialLideres: Membro[] = [];
export const inicialAnfitrioes: Membro[] = [];

export const todosMembrosIniciais: Membro[] = [
  ...inicialPastores
];

export const inicialCelulas: Celula[] = [];
export const inicialReunioes: Reuniao[] = [];

export const perfisSimulados: PerfilSimulado[] = [
  {
    id: 'p-1',
    nome: 'Pr. Hélio Alves (Administrador)',
    funcao: 'PASTOR',
    membroId: 'm-pastor-1'
  }
];
