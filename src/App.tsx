import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Login from './components/Login';
import PastorDashboard from './components/PastorDashboard';
import DiscipuladorDashboard from './components/DiscipuladorDashboard';
import LiderDashboard from './components/LiderDashboard';
import { 
  todosMembrosIniciais, 
  inicialCelulas, 
  inicialReunioes, 
  perfisSimulados 
} from './data/mockData';
import { Membro, Celula, Reuniao, PerfilSimulado } from './types';
import {
  fetchMembrosFromDb,
  fetchCelulasFromDb,
  fetchReunioesFromDb,
  saveMembroToDb,
  deleteMembroFromDb,
  saveCelulaToDb,
  deleteCelulaFromDb,
  saveReuniaoToDb,
  deleteReuniaoFromDb,
  clearDbAndKeepPastorOnly
} from './lib/firebase';
import { seedDatabase } from './lib/seeder';

export default function App() {
  // Estado principal do banco de dados relacional simulado
  const [membros, setMembros] = useState<Membro[]>([]);
  const [celulas, setCelulas] = useState<Celula[]>([]);
  const [reunioes, setReunioes] = useState<Reuniao[]>([]);
  const [perfilAtivo, setPerfilAtivo] = useState<PerfilSimulado>(perfisSimulados[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Inicialização e Carga do Firebase Firestore + LocalStorage para sessão
  useEffect(() => {
    async function loadData() {
      try {
        const dbMembros = await fetchMembrosFromDb();
        const dbCelulas = await fetchCelulasFromDb();
        const dbReunioes = await fetchReunioesFromDb();
        
        // Seed database if empty or not fully populated
        const { members: seededMembros, cells: seededCelulas } = await seedDatabase(dbCelulas, dbMembros);
        
        setMembros(seededMembros);
        setCelulas(seededCelulas);
        setReunioes(dbReunioes);
      } catch (err) {
        console.error("Erro ao carregar dados do Firestore:", err);
        // Fallback para LocalStorage se falhar
        const savedMembros = localStorage.getItem('videira_membros');
        const savedCelulas = localStorage.getItem('videira_celulas');
        const savedReunioes = localStorage.getItem('videira_reunioes');
        if (savedMembros && savedCelulas && savedReunioes) {
          setMembros(JSON.parse(savedMembros));
          setCelulas(JSON.parse(savedCelulas));
          setReunioes(JSON.parse(savedReunioes));
        } else {
          setMembros(todosMembrosIniciais);
          setCelulas(inicialCelulas);
          setReunioes(inicialReunioes);
        }
      } finally {
        setLoaded(true);
      }
    }

    const savedPerfil = localStorage.getItem('videira_perfilAtivo');
    const savedAuth = localStorage.getItem('videira_isAuthenticated');

    if (savedPerfil) {
      setPerfilAtivo(JSON.parse(savedPerfil));
    } else {
      setPerfilAtivo(perfisSimulados[0]);
      localStorage.setItem('videira_perfilAtivo', JSON.stringify(perfisSimulados[0]));
    }

    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
    
    loadData();
  }, []);

  // Sincronização auxiliar para LocalStorage quando os dados mudam
  const saveStateToStorage = (newMembros: Membro[], newCelulas: Celula[], newReunioes: Reuniao[]) => {
    localStorage.setItem('videira_membros', JSON.stringify(newMembros));
    localStorage.setItem('videira_celulas', JSON.stringify(newCelulas));
    localStorage.setItem('videira_reunioes', JSON.stringify(newReunioes));
  };

  const handleSelectPerfil = (perfil: PerfilSimulado) => {
    setPerfilAtivo(perfil);
    localStorage.setItem('videira_perfilAtivo', JSON.stringify(perfil));
  };

  const handleLoginSuccess = (perfil: PerfilSimulado) => {
    setPerfilAtivo(perfil);
    setIsAuthenticated(true);
    localStorage.setItem('videira_perfilAtivo', JSON.stringify(perfil));
    localStorage.setItem('videira_isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('videira_isAuthenticated');
    localStorage.removeItem('videira_perfilAtivo');
    setPerfilAtivo(perfisSimulados[0]);
  };

  // Resetar Banco de Dados para os padrões de fábrica
  const handleResetDatabase = async () => {
    if (confirm('Deseja realmente redefinir o sistema para os dados originais? Todas as suas alterações locais serão limpas.')) {
      setLoaded(false);
      const membrosRestaurados = await clearDbAndKeepPastorOnly();
      setMembros(membrosRestaurados);
      setCelulas([]);
      setReunioes([]);
      setPerfilAtivo(perfisSimulados[0]);

      localStorage.setItem('videira_membros', JSON.stringify(membrosRestaurados));
      localStorage.setItem('videira_celulas', JSON.stringify([]));
      localStorage.setItem('videira_reunioes', JSON.stringify([]));
      localStorage.setItem('videira_perfilAtivo', JSON.stringify(perfisSimulados[0]));
      setLoaded(true);
    }
  };

  // --- MÉTODOS CRUD RELACIONAIS COM SYNC FIRESTORE ---

  // Cadastrar Membro
  const handleAddMembro = (novoMembro: Omit<Membro, 'id'>) => {
    const membroCompleto: Membro = {
      ...novoMembro,
      id: `m-adicionado-${Date.now()}`
    };

    const updated = [membroCompleto, ...membros];
    setMembros(updated);
    saveStateToStorage(updated, celulas, reunioes);
    saveMembroToDb(membroCompleto); // Sync real DB
  };

  // Atualizar Membro
  const handleUpdateMembro = (membroAtualizado: Membro) => {
    const updated = membros.map(m => m.id === membroAtualizado.id ? membroAtualizado : m);
    setMembros(updated);
    
    // Sincronizar o perfil ativo caso o próprio usuário logado tenha sido atualizado
    if (perfilAtivo.membroId === membroAtualizado.id) {
      const updatedPerfil = {
        ...perfilAtivo,
        nome: membroAtualizado.funcao === 'PASTOR' 
          ? `${membroAtualizado.nome} (Administrador)` 
          : `${membroAtualizado.nome} (${membroAtualizado.funcao.toLowerCase()})`
      };
      setPerfilAtivo(updatedPerfil);
      localStorage.setItem('videira_perfilAtivo', JSON.stringify(updatedPerfil));
    }

    saveStateToStorage(updated, celulas, reunioes);
    saveMembroToDb(membroAtualizado); // Sync real DB
  };

  // Remover Membro
  const handleDeleteMembro = (id: string) => {
    const updated = membros.filter(m => m.id !== id);
    setMembros(updated);
    saveStateToStorage(updated, celulas, reunioes);
    deleteMembroFromDb(id); // Sync real DB
  };

  // Cadastrar Nova Célula
  const handleAddCelula = (novaCelula: Omit<Celula, 'id'>) => {
    const celulaId = `c-${Date.now()}`;
    const celulaCompleta: Celula = {
      ...novaCelula,
      id: celulaId
    };

    // Vincular o líder à nova célula recém-criada
    const membrosAtualizados = membros.map(m => {
      if (m.id === novaCelula.liderId || m.id === novaCelula.anfitriaoId) {
        const mUpdated = { ...m, celulaId };
        saveMembroToDb(mUpdated); // Sync member change
        return mUpdated;
      }
      return m;
    });

    const celulasAtualizadas = [celulaCompleta, ...celulas];
    setMembros(membrosAtualizados);
    setCelulas(celulasAtualizadas);
    saveStateToStorage(membrosAtualizados, celulasAtualizadas, reunioes);
    saveCelulaToDb(celulaCompleta); // Sync real DB
  };

  // Remover Célula
  const handleDeleteCelula = (id: string) => {
    // Desvincular membros desta célula
    const membrosAtualizados = membros.map(m => {
      if (m.celulaId === id) {
        const mUpdated = { ...m, celulaId: null };
        saveMembroToDb(mUpdated); // Sync member change
        return mUpdated;
      }
      return m;
    });

    // Remover reuniões associadas à célula
    const reunioesAtualizadas = reunioes.filter(r => {
      if (r.celulaId === id) {
        deleteReuniaoFromDb(r.id); // Sync delete
        return false;
      }
      return true;
    });
    const celulasAtualizadas = celulas.filter(c => c.id !== id);

    setMembros(membrosAtualizados);
    setCelulas(celulasAtualizadas);
    setReunioes(reunioesAtualizadas);
    saveStateToStorage(membrosAtualizados, celulasAtualizadas, reunioesAtualizadas);
    deleteCelulaFromDb(id); // Sync real DB
  };

  // Adicionar Reunião (Relatório de Célula)
  const handleAddReuniao = (novaReuniao: Omit<Reuniao, 'id'>) => {
    const reuniaoCompleta: Reuniao = {
      ...novaReuniao,
      id: `r-${Date.now()}`
    };

    const updated = [reuniaoCompleta, ...reunioes];
    setReunioes(updated);
    saveStateToStorage(membros, celulas, updated);
    saveReuniaoToDb(reuniaoCompleta); // Sync real DB
  };

  // Atualizar Reunião (Editar Relatório)
  const handleUpdateReuniao = (reuniaoAtualizada: Reuniao) => {
    const updated = reunioes.map(r => r.id === reuniaoAtualizada.id ? reuniaoAtualizada : r);
    setReunioes(updated);
    saveStateToStorage(membros, celulas, updated);
    saveReuniaoToDb(reuniaoAtualizada); // Sync real DB
  };

  // Excluir Reunião (Remover Relatório)
  const handleDeleteReuniao = (id: string) => {
    const updated = reunioes.filter(r => r.id !== id);
    setReunioes(updated);
    saveStateToStorage(membros, celulas, updated);
    deleteReuniaoFromDb(id); // Sync real DB
  };

  // Atualizar Célula
  const handleUpdateCelula = (celulaAtualizada: Celula) => {
    // Garantir que o líder e o anfitrião estão vinculados à célula
    const membrosAtualizados = membros.map(m => {
      if (m.id === celulaAtualizada.liderId || m.id === celulaAtualizada.anfitriaoId) {
        const mUpdated = { ...m, celulaId: celulaAtualizada.id };
        saveMembroToDb(mUpdated); // Sync member change
        return mUpdated;
      }
      return m;
    });
    const celulasAtualizadas = celulas.map(c => c.id === celulaAtualizada.id ? celulaAtualizada : c);
    setMembros(membrosAtualizados);
    setCelulas(celulasAtualizadas);
    saveStateToStorage(membrosAtualizados, celulasAtualizadas, reunioes);
    saveCelulaToDb(celulaAtualizada); // Sync real DB
  };

  // Limpar Base de Dados (Wipe total mantendo apenas o Pr. Hélio Alves)
  const handleClearDatabase = async () => {
    if (confirm('Deseja realmente LIMPAR a base de dados relacional? Isso removerá todos os membros, células e reuniões, exceto o administrador (Pr. Hélio Alves) para que você possa reiniciar do zero.')) {
      setLoaded(false);
      const membrosFinais = await clearDbAndKeepPastorOnly();
      
      setMembros(membrosFinais);
      setCelulas([]);
      setReunioes([]);
      setPerfilAtivo(perfisSimulados[0]); // Pr. Hélio Alves (Administrador)
      
      localStorage.setItem('videira_membros', JSON.stringify(membrosFinais));
      localStorage.setItem('videira_celulas', JSON.stringify([]));
      localStorage.setItem('videira_reunioes', JSON.stringify([]));
      localStorage.setItem('videira_perfilAtivo', JSON.stringify(perfisSimulados[0]));
      setLoaded(true);
    }
  };

  // Renderizar o Painel de acordo com o Nível de Acesso Ativo (perfilAtivo.funcao)
  const renderDashboardByRole = () => {
    if (!loaded) return <div className="text-center py-20 font-semibold text-slate-500">Iniciando Banco de Dados...</div>;

    const associado = membros.find(m => m.id === perfilAtivo.membroId);

    switch (perfilAtivo.funcao) {
      case 'PASTOR':
        return (
          <PastorDashboard
            pastorMembro={associado}
            membros={membros}
            celulas={celulas}
            reunioes={reunioes}
            onAddMembro={handleAddMembro}
            onUpdateMembro={handleUpdateMembro}
            onDeleteMembro={handleDeleteMembro}
            onAddCelula={handleAddCelula}
            onUpdateCelula={handleUpdateCelula}
            onDeleteCelula={handleDeleteCelula}
            onClearDatabase={handleClearDatabase}
            onUpdateReuniao={handleUpdateReuniao}
            onDeleteReuniao={handleDeleteReuniao}
          />
        );
      
      case 'DISCIPULADOR':
        if (!associado) break;
        return (
          <DiscipuladorDashboard
            discipuladorMembro={associado}
            membros={membros}
            celulas={celulas}
            reunioes={reunioes}
            onAddMembro={handleAddMembro}
            onAddCelula={handleAddCelula}
          />
        );

      case 'ANFITRIAO':
      case 'LIDER':
        if (!associado) break;
        return (
          <LiderDashboard
            liderMembro={associado}
            membros={membros}
            celulas={celulas}
            reunioes={reunioes}
            onAddMembro={handleAddMembro}
            onUpdateMembro={handleUpdateMembro}
            onDeleteMembro={handleDeleteMembro}
            onAddReuniao={handleAddReuniao}
            onUpdateReuniao={handleUpdateReuniao}
            onDeleteReuniao={handleDeleteReuniao}
          />
        );
    }

    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center max-w-lg mx-auto">
        <p className="text-sm text-slate-400">Perfil sem privilégios administrativos para visualizar o painel.</p>
      </div>
    );
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} membros={membros} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans antialiased">
      
      {/* Header */}
      <Header perfilAtivo={perfilAtivo} onLogout={handleLogout} />

      {/* Conteúdo Principal */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Dashboard Dinâmico */}
        {renderDashboardByRole()}

      </main>

      {/* Rodapé */}
      <footer className="border-t border-slate-200 bg-white py-8 mt-12 text-center text-xs text-slate-400 font-medium">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-2">
          <p>Igreja Videira - Sistema de Gestão e Supervisão de Células</p>
          <p className="text-[10px] text-slate-300">
            Desenvolvido com integridade de dados e permissões hierárquicas. Banco de dados relacional simulado com persistência local ativa.
          </p>
        </div>
      </footer>

    </div>
  );
}
