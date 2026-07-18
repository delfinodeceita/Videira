import { Membro, Celula } from '../types';
import { saveMembroToDb, saveCelulaToDb } from './firebase';

function cleanNameForEmail(nome: string): string {
  return nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '') // remove spaces completely as requested
    .replace(/[^a-z0-9]/g, '');
}

interface SeedMember {
  nome: string;
  isLider?: boolean;
  isFrequentador?: boolean;
  customId?: string;
}

interface SeedCell {
  id: string;
  nome: string;
  diaSemana: 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';
  horario: string;
  endereco: string;
  bairro: string;
  liderName: string;
  membros: SeedMember[];
}

export async function seedDatabase(existingCelulas: Celula[], existingMembros: Membro[]): Promise<{ members: Membro[], cells: Celula[] }> {
  const newMembers: Membro[] = [...existingMembros];
  const newCells: Celula[] = [...existingCelulas];

  const cellsToCreate: SeedCell[] = [
    {
      id: 'c-alianca',
      nome: 'Célula Aliança',
      diaSemana: 'Sábado' as const,
      horario: '18:00',
      endereco: 'Rua Principal, nº 45',
      bairro: 'Alvalade',
      liderName: 'Moisés do Carmo',
      membros: [
        { nome: 'Moisés do Carmo', isLider: true },
        { nome: 'Chelcia do Carmo' },
        { nome: 'Gelilson Luemba' },
        { nome: 'Inês Luemba' },
        { nome: 'Carlos Moco' },
        { nome: 'Carlos Minxinge' },
        { nome: 'Vitória Matias' },
        { nome: 'Tatiana Francisco' },
        { nome: 'Bernarda Henrique' },
        { nome: 'Elma Solange' },
        { nome: 'José Ramiro' },
        { nome: 'Edvanio Lopes' },
        { nome: 'Duce Gomes' },
        { nome: 'Nataniela Samuka' },
        { nome: 'Dercia Manuel' },
        { nome: 'Gabriel Cunha' },
        { nome: 'Rafael Cunha' },
        { nome: 'Vasco Marcelino' },
        { nome: 'Carlos Catema' },
        { nome: 'Janice Ndaudako', isFrequentador: true }
      ]
    },
    {
      id: 'c-adulao',
      nome: 'Célula Adulão',
      diaSemana: 'Sexta' as const,
      horario: '19:30',
      endereco: 'Avenida de Portugal, Qd 12',
      bairro: 'Talatona',
      liderName: 'Cândido Canfunga',
      membros: [
        { nome: 'Cândido Canfunga', isLider: true },
        { nome: 'Jovita Camuli' },
        { nome: 'Filomeno Zola' },
        { nome: 'Amália Camuli' },
        { nome: 'Irene de Oliveira' },
        { nome: 'Avelino de Oliveira' },
        { nome: 'Adelaide Zola' },
        { nome: 'Gerson Zola' },
        { nome: 'Hugo Vernador', isFrequentador: true }
      ]
    },
    {
      id: 'c-y1',
      nome: 'Célula Y1',
      diaSemana: 'Sexta' as const,
      horario: '18:00',
      endereco: 'Rua das Madres, nº 12',
      bairro: 'Benfica',
      liderName: 'Pr. Hélio Alves',
      membros: [
        { nome: 'Pr. Hélio Alves', isLider: true, customId: 'm-pastor-1' },
        { nome: 'Loana', isFrequentador: true },
        { nome: 'Erica', isFrequentador: true },
        { nome: 'Ana', isFrequentador: true },
        { nome: 'Candela', isFrequentador: true }
      ]
    },
    {
      id: 'c-b3',
      nome: 'Célula B3',
      diaSemana: 'Sábado' as const,
      horario: '18:30',
      endereco: 'Condomínio Bem Morar',
      bairro: 'Camama',
      liderName: 'Edmerson',
      membros: [
        { nome: 'Edmerson', isLider: true },
        { nome: 'Isabel' },
        { nome: 'Leonel' },
        { nome: 'Josemar', isFrequentador: true },
        { nome: 'Aires', isFrequentador: true }
      ]
    },
    {
      id: 'c-betel',
      nome: 'Célula Betel',
      diaSemana: 'Quinta' as const,
      horario: '19:00',
      endereco: 'Rua dos Comandos, Casa 12B',
      bairro: 'Maianga',
      liderName: 'Simão Miguel',
      membros: [
        { nome: 'Simão Miguel', isLider: true },
        { nome: 'Gisele da Costa' },
        { nome: 'Adélia Felipe' },
        { nome: 'Juvinaldo Chicumba' },
        { nome: 'Rui Cano' },
        { nome: 'Judith Joaquim' },
        { nome: 'Assafe de Oliveira', isFrequentador: true },
        { nome: 'Herman Paulino', isFrequentador: true }
      ]
    },
    {
      id: 'c-juda',
      nome: 'Célula Judá',
      diaSemana: 'Sexta' as const,
      horario: '19:00',
      endereco: 'Rua do Centro de Produção',
      bairro: 'Viana',
      liderName: 'Júvia Vaba',
      membros: [
        { nome: 'Júvia Vaba', isLider: true },
        { nome: 'Teresa Paim' },
        { nome: 'David Mateus' },
        { nome: 'Cristina Timóteo' },
        { nome: 'Josué Paim' },
        { nome: 'Maria Paulo' },
        { nome: 'Inês Kamati' },
        { nome: 'Tiffany Cheron' },
        { nome: 'Antónia Gaspar' },
        { nome: 'Formosa Gomes' },
        { nome: 'Clélia Vanessa Santiago' }
      ]
    },
    {
      id: 'c-atos',
      nome: 'Célula ATOS',
      diaSemana: 'Sábado' as const,
      horario: '18:00',
      endereco: 'Rua das Pedras, Casa 44',
      bairro: 'Patriota',
      liderName: 'Delvieira',
      membros: [
        { nome: 'Delvieira', isLider: true },
        { nome: 'Marilaira' },
        { nome: 'Roberto' },
        { nome: 'José' },
        { nome: 'Sérgio' },
        { nome: 'Aly' },
        { nome: 'Eduarda' },
        { nome: 'Tatiana' },
        { nome: 'Tamara' },
        { nome: 'Suzana' },
        { nome: 'Wami' },
        { nome: 'Nice' },
        { nome: 'Duarte', isFrequentador: true },
        { nome: 'Faustino', isFrequentador: true },
        { nome: 'Estevão', isFrequentador: true },
        { nome: 'Ricardo', isFrequentador: true },
        { nome: 'Sebastião', isFrequentador: true },
        { nome: 'Teresa', isFrequentador: true },
        { nome: 'Lélio', isFrequentador: true },
        { nome: 'Milagres', isFrequentador: true }
      ]
    },
    {
      id: 'c-timoteo',
      nome: 'Célula Timóteo',
      diaSemana: 'Sábado' as const,
      horario: '17:30',
      endereco: 'Rua Principal do Lar do Patriota',
      bairro: 'Patriota',
      liderName: 'Rosaria André',
      membros: [
        { nome: 'Rosaria André', isLider: true },
        { nome: 'Anderson André' },
        { nome: 'Frank kanganje' },
        { nome: 'Vitch Manuel' },
        { nome: 'Luina André' },
        { nome: 'juenne Morais' },
        { nome: 'Cristo André' },
        { nome: 'Janne Soares' },
        { nome: 'Heide Morais' },
        { nome: 'Sérgio Fernandes', isFrequentador: true },
        { nome: 'Natália Satonho', isFrequentador: true },
        { nome: 'Avelino Manuel', isFrequentador: true }
      ]
    }
  ];

  for (const cellDef of cellsToCreate) {
    // Skip if cell ID already exists in db
    if (existingCelulas.some(c => c.id === cellDef.id)) {
      continue;
    }

    let leaderId = '';

    // Create members for this cell
    for (const memDef of cellDef.membros) {
      // Check if custom ID (like pastor)
      if (memDef.customId) {
        const found = newMembers.find(m => m.id === memDef.customId);
        if (found) {
          leaderId = found.id;
          // Update properties if needed
          found.celulaId = cellDef.id;
          await saveMembroToDb(found);
          continue;
        }
      }

      // Check if member already exists
      const cleanName = cleanNameForEmail(memDef.nome);
      const mId = `m-${cellDef.id}-${cleanName}`;
      const existing = newMembers.find(m => m.id === mId || m.nome.toLowerCase() === memDef.nome.toLowerCase());
      
      if (existing) {
        existing.celulaId = cellDef.id;
        if (memDef.isLider) {
          existing.funcao = 'LIDER';
          leaderId = existing.id;
        }
        await saveMembroToDb(existing);
      } else {
        const newMembro: Membro = {
          id: mId,
          nome: memDef.nome,
          email: `${cleanName}@videira.com`, // @videira.com as requested
          telefone: `923 ${Math.floor(100 + Math.random() * 900)} ${Math.floor(100 + Math.random() * 900)}`, // No +244 prefix as requested
          funcao: memDef.isLider ? 'LIDER' : 'MEMBRO',
          status: memDef.isFrequentador ? 'Frequente' : 'Ativo',
          celulaId: cellDef.id,
          senha: '1234'
        };
        newMembers.push(newMembro);
        if (memDef.isLider) {
          leaderId = newMembro.id;
        }
        await saveMembroToDb(newMembro);
      }
    }

    // Now save the cell itself
    const newCell: Celula = {
      id: cellDef.id,
      nome: cellDef.nome,
      liderId: leaderId,
      discipuladorId: '',
      anfitriaoId: '',
      diaSemana: cellDef.diaSemana,
      horario: cellDef.horario,
      endereco: cellDef.endereco,
      bairro: cellDef.bairro
    };

    newCells.push(newCell);
    await saveCelulaToDb(newCell);
  }

  return { members: newMembers, cells: newCells };
}
