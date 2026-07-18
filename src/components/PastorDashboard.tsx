import React, { useState } from 'react';
import { 
  Users, Home, TrendingUp, AlertTriangle, CheckCircle, Plus, Edit, Database,
  Search, ShieldCheck, Mail, Phone, Calendar, MapPin, Map,
  ChevronRight, FolderMinus, Trash2, Heart, Award, ArrowUpRight,
  Lock, Key, Eye, EyeOff
} from 'lucide-react';
import { Membro, Celula, Reuniao, FuncaoUsuario } from '../types';
import MetricCard from './MetricCard';
import DiscipuladorDashboard from './DiscipuladorDashboard';

interface PastorDashboardProps {
  pastorMembro?: Membro;
  membros: Membro[];
  celulas: Celula[];
  reunioes: Reuniao[];
  onAddMembro: (m: Omit<Membro, 'id'>) => void;
  onUpdateMembro: (m: Membro) => void;
  onDeleteMembro: (id: string) => void;
  onAddCelula: (c: Omit<Celula, 'id'>) => void;
  onUpdateCelula: (c: Celula) => void;
  onDeleteCelula: (id: string) => void;
  onClearDatabase: () => void;
  onUpdateReuniao: (r: Reuniao) => void;
  onDeleteReuniao: (id: string) => void;
}

export default function PastorDashboard({
  pastorMembro,
  membros,
  celulas,
  reunioes,
  onAddMembro,
  onUpdateMembro,
  onDeleteMembro,
  onAddCelula,
  onUpdateCelula,
  onDeleteCelula,
  onClearDatabase,
  onUpdateReuniao,
  onDeleteReuniao
}: PastorDashboardProps) {
  // Tabs: 'overview' | 'cells' | 'members' | 'hierarchy' | 'meetings' | 'disciples'
  const [activeTab, setActiveTab] = useState<'overview' | 'cells' | 'members' | 'hierarchy' | 'meetings' | 'disciples'>('overview');
  
  // Modal de Edição de Reuniões
  const [isEditReuniaoModalOpen, setIsEditReuniaoModalOpen] = useState(false);
  const [editingReuniao, setEditingReuniao] = useState<Reuniao | null>(null);

  // Modal de Controle de Acesso e Senhas
  const [isAccessManagementOpen, setIsAccessManagementOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'users' | 'promote'>('users');
  const [visiblePasswords, setVisiblePasswords] = useState<{[key: string]: boolean}>({});
  const [selectedUserToEdit, setSelectedUserToEdit] = useState<Membro | null>(null);
  const [tempPassword, setTempPassword] = useState('');
  const [tempRole, setTempRole] = useState<FuncaoUsuario | ''>('');
  const [searchNewUserQuery, setSearchNewUserQuery] = useState('');
  const [selectedNewUser, setSelectedNewUser] = useState<Membro | null>(null);

  // Filtros e Pesquisas
  const [searchMember, setSearchMember] = useState('');
  const [filterRole, setFilterRole] = useState<string>('todos');
  const [searchCell, setSearchCell] = useState('');
  const [filterCellHealth, setFilterCellHealth] = useState<string>('todos');

  // Modais de Criação
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isCellModalOpen, setIsCellModalOpen] = useState(false);
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [selectedMemberForUser, setSelectedMemberForUser] = useState<Membro | null>(null);
  const [newUser, setNewUser] = useState({
    nome: '',
    email: '',
    telefone: '',
    funcao: 'LIDER' as FuncaoUsuario,
    status: 'Ativo' as const,
    celulaId: '',
    senha: ''
  });

  // Modais de Edição
  const [isEditMemberModalOpen, setIsEditMemberModalOpen] = useState(false);
  const [isEditCellModalOpen, setIsEditCellModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Membro | null>(null);
  const [editingCell, setEditingCell] = useState<Celula | null>(null);

  const handleOpenEditMember = (membro: Membro) => {
    setEditingMember(membro);
    setIsEditMemberModalOpen(true);
  };

  const handleOpenEditCell = (celula: Celula) => {
    setEditingCell(celula);
    setIsEditCellModalOpen(true);
  };

  const handleEditMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !editingMember.nome) return;
    onUpdateMembro(editingMember);
    setIsEditMemberModalOpen(false);
    setEditingMember(null);
  };

  const handleEditCellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell || !editingCell.nome) return;
    onUpdateCelula(editingCell);
    setIsEditCellModalOpen(false);
    setEditingCell(null);
  };

  const handleOpenEditReuniao = (reuniao: Reuniao) => {
    setEditingReuniao(reuniao);
    setIsEditReuniaoModalOpen(true);
  };

  const handleEditReuniaoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReuniao || !editingReuniao.tema) return;
    onUpdateReuniao(editingReuniao);
    setIsEditReuniaoModalOpen(false);
    setEditingReuniao(null);
  };

  const toggleEditReuniaoPresence = (memberId: string) => {
    if (!editingReuniao) return;
    const isPresent = editingReuniao.presencas.includes(memberId);
    const updatedPresencas = isPresent
      ? editingReuniao.presencas.filter(id => id !== memberId)
      : [...editingReuniao.presencas, memberId];
    setEditingReuniao({ ...editingReuniao, presencas: updatedPresencas });
  };

  // Formulário de Novo Membro
  const [newMember, setNewMember] = useState({
    nome: '',
    email: '',
    telefone: '',
    funcao: 'MEMBRO' as FuncaoUsuario,
    status: 'Ativo' as any,
    celulaId: '',
    dataNascimento: '',
    dataBatismo: ''
  });

  // Formulário de Nova Célula
  const [newCell, setNewCell] = useState({
    nome: '',
    liderId: '',
    discipuladorId: '',
    anfitriaoId: '',
    diaSemana: 'Quarta' as any,
    horario: '19:30',
    endereco: '',
    bairro: ''
  });

  // Auxiliares de Consulta
  const getLiderNome = (liderId: string) => membros.find(m => m.id === liderId)?.nome || 'Não definido';
  const getDiscipuladorNome = (discId: string) => membros.find(m => m.id === discId)?.nome || 'Não definido';
  const getAnfitriaoNome = (anfId: string) => membros.find(m => m.id === anfId)?.nome || 'Não definido';
  const getMembrosCelula = (celulaId: string) => membros.filter(m => m.celulaId === celulaId);

  // Métricas Globais
  const totalCelulas = celulas.length;
  const totalMembros = membros.length;
  const totalMembrosEmCelulas = membros.filter(m => m.celulaId !== null && m.funcao === 'MEMBRO').length;
  
  // Alertas de Saúde da Célula
  const celulasSaude = celulas.map(c => {
    const integrantes = getMembrosCelula(c.id).length;
    let status: 'ideal' | 'baixo' | 'cheio' = 'ideal';
    if (integrantes < 12) status = 'baixo';
    else if (integrantes > 20) status = 'cheio';
    return { ...c, totalIntegrantes: integrantes, saude: status };
  });

  const celulasAbaixo = celulasSaude.filter(c => c.saude === 'baixo');
  const celulasAcima = celulasSaude.filter(c => c.saude === 'cheio');
  const celulasIdeais = celulasSaude.filter(c => c.saude === 'ideal');

  // Relatórios de Reuniões Recentes
  const totalDecisoes = reunioes.reduce((acc, r) => acc + (r.decisoes || 0), 0);
  const totalVisitantes = reunioes.reduce((acc, r) => acc + (r.visitantes > 2 ? r.visitantes : 0), 0);
  const totalOfertas = reunioes.reduce((acc, r) => acc + (r.oferta || 0), 0);

  // Manipuladores de Cadastro
  const handleMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.nome) return;
    onAddMembro({
      ...newMember,
      celulaId: newMember.celulaId || null
    });
    setIsMemberModalOpen(false);
    setNewMember({
      nome: '',
      email: '',
      telefone: '',
      funcao: 'MEMBRO',
      status: 'Ativo',
      celulaId: '',
      dataNascimento: '',
      dataBatismo: ''
    });
  };

  const handleCellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCell.nome || !newCell.liderId) {
      alert('Por favor, preencha o Nome da Célula e selecione o Líder da Célula.');
      return;
    }
    onAddCelula(newCell);
    setIsCellModalOpen(false);
    setNewCell({
      nome: '',
      liderId: '',
      discipuladorId: '',
      anfitriaoId: '',
      diaSemana: 'Quarta',
      horario: '19:30',
      endereco: '',
      bairro: ''
    });
  };

  // Listagem de Membros Filtrada
  const filteredMembers = membros.filter(m => {
    const matchesSearch = m.nome.toLowerCase().includes(searchMember.toLowerCase()) || 
                          m.email.toLowerCase().includes(searchMember.toLowerCase()) ||
                          m.telefone.includes(searchMember);
    let matchesRole = false;
    if (filterRole === 'todos') {
      matchesRole = true;
    } else if (filterRole === 'usuarios_sistema') {
      matchesRole = ['PASTOR', 'DISCIPULADOR', 'LIDER'].includes(m.funcao) || !!m.senha;
    } else if (filterRole === 'DISCIPULADOR') {
      matchesRole = m.funcao === 'DISCIPULADOR' || m.funcao === 'PASTOR';
    } else {
      matchesRole = m.funcao === filterRole;
    }
    return matchesSearch && matchesRole;
  });

  // Listagem de Células Filtrada
  const filteredCells = celulasSaude.filter(c => {
    const matchesSearch = c.nome.toLowerCase().includes(searchCell.toLowerCase()) || 
                          getLiderNome(c.liderId).toLowerCase().includes(searchCell.toLowerCase()) ||
                          c.bairro.toLowerCase().includes(searchCell.toLowerCase());
    const matchesHealth = filterCellHealth === 'todos' || c.saude === filterCellHealth;
    return matchesSearch && matchesHealth;
  });

  // Listas de possíveis líderes/discipuladores para o formulário
  const lidersDisponiveis = membros.filter(m => m.funcao === 'LIDER' || m.funcao === 'PASTOR');
  const discipuladoresDisponiveis = membros.filter(m => m.funcao === 'DISCIPULADOR' || m.funcao === 'PASTOR');
  const anfitrioesDisponiveis = membros.filter(m => m.funcao === 'ANFITRIAO' || m.funcao === 'PASTOR');

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Resumo Rápido */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Dashboard Pastoral</h2>
          <p className="text-sm text-slate-500">Visão integrada de crescimento, saúde celular e estrutura da Igreja Videira.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMemberModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Cadastrar Membro
          </button>
          <button
            onClick={() => setIsCellModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition-all cursor-pointer"
          >
            <Home className="h-4 w-4 text-slate-500" /> Nova Célula
          </button>
        </div>
      </div>

      {/* Cartões de Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total de Células"
          value={totalCelulas}
          icon={Home}
          description="Células ativas em multiplicação"
          color="emerald"
          trend={{ value: celulas.length > 6 ? `+${((celulas.length - 6) / 6 * 100).toFixed(1)}% este mês` : '+2.0% este mês', isPositive: true }}
        />
        <MetricCard
          title="Total de Membros"
          value={totalMembros}
          icon={Users}
          description={`${totalMembrosEmCelulas} integrados em células`}
          color="indigo"
        />
        <MetricCard
          title="Decisões / Conversões"
          value={totalDecisoes}
          icon={TrendingUp}
          description={`Frutos das células em reuniões recentes`}
          color="blue"
          trend={{ value: `+${totalVisitantes} visitantes`, isPositive: true }}
        />
        <MetricCard
          title="Células Alerta"
          value={celulasAbaixo.length + celulasAcima.length}
          icon={AlertTriangle}
          description={`${celulasAcima.length} prontas para multiplicar / ${celulasAbaixo.length} pequenas`}
          color={celulasAbaixo.length + celulasAcima.length > 0 ? 'amber' : 'slate'}
          warning={celulasAbaixo.length + celulasAcima.length > 0}
          warningText={`${celulasAcima.length} prontas p/ multiplicar`}
        />
      </div>

      {/* Navegação de Abas */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6 -mb-px">
          {[
            { id: 'overview', label: 'Visão Geral e Alertas' },
            { id: 'disciples', label: 'Minha Rede (Discipulador)' },
            { id: 'cells', label: 'Células' },
            { id: 'members', label: 'Membros da Igreja' },
            { id: 'hierarchy', label: 'Árvore Hierárquica' },
            { id: 'meetings', label: 'Relatórios de Células' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 text-sm font-semibold border-b-2 transition-all px-1 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-emerald-600 text-emerald-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* CONTEÚDO DAS ABAS */}

      {/* ABA DE DISCIPULADOR PARA O PASTOR */}
      {activeTab === 'disciples' && pastorMembro && (
        <DiscipuladorDashboard
          discipuladorMembro={pastorMembro}
          membros={membros}
          celulas={celulas}
          reunioes={reunioes}
          onAddMembro={onAddMembro}
          onAddCelula={onAddCelula}
        />
      )}

      {/* ABA 1: VISÃO GERAL */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-3">
          
          {/* Seção Central de Alertas e Saúde */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Alertas da Estrutura de Células
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Na Igreja Videira, a célula ideal possui entre 12 e 20 membros. Células que superam 20 necessitam de multiplicação, e aquelas abaixo de 12 necessitam de evangelismo intensivo.
              </p>

              <div className="mt-6 space-y-4">
                
                {/* Multiplicação Necessária */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Prontas para Multiplicar ({celulasAcima.length}) — Acima de 20 Membros
                  </h4>
                  {celulasAcima.length === 0 ? (
                    <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-3 text-center border border-dashed border-slate-200">
                      Nenhuma célula acima do limite no momento.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {celulasAcima.map(c => (
                        <div key={c.id} className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/20 p-3">
                          <div>
                            <p className="text-sm font-bold text-slate-800">{c.nome}</p>
                            <p className="text-xs text-slate-500">Líder: {getLiderNome(c.liderId)}</p>
                          </div>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                            {c.totalIntegrantes} membros
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Baixo Quórum - Cuidado */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5 mb-2.5">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    Precisa de Foco em Evangelismo ({celulasAbaixo.length}) — Abaixo de 12 Membros
                  </h4>
                  {celulasAbaixo.length === 0 ? (
                    <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-3 text-center border border-dashed border-slate-200">
                      Nenhuma célula abaixo do limite no momento.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {celulasAbaixo.map(c => (
                        <div key={c.id} className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50/20 p-3">
                          <div>
                            <p className="text-sm font-bold text-slate-800">{c.nome}</p>
                            <p className="text-xs text-slate-500">Líder: {getLiderNome(c.liderId)}</p>
                          </div>
                          <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800">
                            {c.totalIntegrantes} membros
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Gráfico Visual de Distribuição de Saúde */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Saúde Geral das Células</h3>
              <div className="flex h-6 w-full rounded-full overflow-hidden bg-slate-100 font-bold text-[10px] text-white">
                <div 
                  className="bg-emerald-500 flex items-center justify-center transition-all" 
                  style={{ width: `${(celulasIdeais.length / totalCelulas) * 100}%` }}
                  title="Ideais"
                >
                  {celulasIdeais.length > 0 && `${Math.round((celulasIdeais.length / totalCelulas) * 100)}% Ideal`}
                </div>
                <div 
                  className="bg-amber-500 flex items-center justify-center transition-all" 
                  style={{ width: `${(celulasAcima.length / totalCelulas) * 100}%` }}
                  title="Fartas (Multiplicação)"
                >
                  {celulasAcima.length > 0 && `${Math.round((celulasAcima.length / totalCelulas) * 100)}% Multiplicação`}
                </div>
                <div 
                  className="bg-red-500 flex items-center justify-center transition-all" 
                  style={{ width: `${(celulasAbaixo.length / totalCelulas) * 100}%` }}
                  title="Pequenas"
                >
                  {celulasAbaixo.length > 0 && `${Math.round((celulasAbaixo.length / totalCelulas) * 100)}% Baixo`}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                <div className="border-r border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">Células Ideais (12-20)</p>
                  <p className="text-lg font-bold text-emerald-600 mt-1">{celulasIdeais.length}</p>
                </div>
                <div className="border-r border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">Excedentes (&gt;20)</p>
                  <p className="text-lg font-bold text-amber-600 mt-1">{celulasAcima.length}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold">Pequenas (&lt;12)</p>
                  <p className="text-lg font-bold text-red-600 mt-1">{celulasAbaixo.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Coluna Direita: Frutos de Célula Recentes */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-600" />
                Resumo de Frutos Recentes
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold text-sm">
                      V
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">Visitantes acolhidos</p>
                      <p className="text-sm font-extrabold text-slate-800">Células atraindo novas vidas</p>
                    </div>
                  </div>
                  <span className="text-lg font-extrabold text-slate-800">{totalVisitantes}</span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 font-bold text-sm">
                      D
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">Novas Conversões (Decisões)</p>
                      <p className="text-sm font-extrabold text-slate-800">Fruto espiritual</p>
                    </div>
                  </div>
                  <span className="text-lg font-extrabold text-emerald-600">+{totalDecisoes}</span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600 font-bold text-sm">
                      $
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">Ofertas de Célula Coletadas</p>
                      <p className="text-sm font-extrabold text-slate-800">Arrecadação missionária</p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-slate-800">Kz {totalOfertas.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-dashed border-slate-200 p-3 bg-emerald-50/10 text-center">
                <p className="text-xs text-emerald-800 font-medium">
                  "Eu sou a videira, vós, as varas; quem está em mim, e eu nele, esse dá muito fruto." - João 15:5
                </p>
              </div>
            </div>

            {/* Estatísticas Rápidas de Perfis */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Distribuição do Clero & Liderança</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Discipuladores Setoriais:</span>
                  <span className="text-slate-900">{membros.filter(m => m.funcao === 'DISCIPULADOR').length}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Líderes de Célula:</span>
                  <span className="text-slate-900">{membros.filter(m => m.funcao === 'LIDER').length}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Anfitriões (Casas):</span>
                  <span className="text-slate-900">{membros.filter(m => m.funcao === 'ANFITRIAO').length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: CÉLULAS */}
      {activeTab === 'cells' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            {/* Filtros */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar célula, líder ou bairro..."
                value={searchCell}
                onChange={(e) => setSearchCell(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-xs font-medium focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-400 font-semibold">Filtrar Saúde:</span>
              <select
                value={filterCellHealth}
                onChange={(e) => setFilterCellHealth(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="todos">Todos os estados</option>
                <option value="ideal">Ideal (12-20 membros)</option>
                <option value="baixo">Pequena (&lt;12 membros)</option>
                <option value="cheio">Farta (&gt;20 membros)</option>
              </select>
            </div>
          </div>

          {/* Grid de Células */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCells.map(c => (
              <div key={c.id} className="group relative rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-base">{c.nome}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" /> {c.bairro}
                    </p>
                  </div>

                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                    c.saude === 'ideal' 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : (c.saude === 'cheio' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700')
                  }`}>
                    {c.saude === 'ideal' ? 'Ideal' : (c.saude === 'cheio' ? 'Multiplicar' : 'Baixo Quórum')}
                  </span>
                </div>

                <div className="space-y-1.5 py-3 border-y border-slate-50 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-400">Líder:</span>
                    <span className="font-bold text-slate-700">{getLiderNome(c.liderId)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-400">Discipulador:</span>
                    <span className="font-medium text-slate-700">{getDiscipuladorNome(c.discipuladorId)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-400">Anfitrião:</span>
                    <span className="font-medium text-slate-700">{getAnfitriaoNome(c.anfitriaoId)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">
                    {c.diaSemana}s às {c.horario}
                  </div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
                    <span>{c.totalIntegrantes} Integrantes</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </div>
                </div>

                {/* Ações da Célula */}
                <div className="absolute bottom-4 right-4 flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditCell(c)}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-slate-50 cursor-pointer"
                    title="Editar Célula"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if(confirm(`Tem certeza que deseja excluir a célula "${c.nome}"?`)) {
                        onDeleteCelula(c.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-50 cursor-pointer"
                    title="Excluir Célula"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {filteredCells.length === 0 && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <FolderMinus className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400 font-semibold">Nenhuma célula corresponde aos filtros.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ABA 3: MEMBROS */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            {/* Filtros */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar membro por nome, email ou telefone..."
                value={searchMember}
                onChange={(e) => setSearchMember(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-xs font-medium focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-400 font-semibold">Cargo/Função:</span>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 mr-2"
              >
                <option value="todos">Todos os cargos</option>
                <option value="usuarios_sistema">Apenas Usuários com Acesso</option>
                <option value="PASTOR">Pastores</option>
                <option value="DISCIPULADOR">Discípulos / Discipuladores</option>
                <option value="LIDER">Líderes de Célula</option>
                <option value="ANFITRIAO">Anfitriões</option>
                <option value="MEMBRO">Membros comuns</option>
              </select>

              <button
                onClick={() => {
                  setNewUser({
                    nome: '',
                    email: '',
                    telefone: '',
                    funcao: 'LIDER',
                    status: 'Ativo',
                    celulaId: '',
                    senha: ''
                  });
                  setSelectedMemberForUser(null);
                  setSearchUserQuery('');
                  setIsCreateUserModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-100 hover:bg-violet-700 transition-all cursor-pointer mr-1"
              >
                <Key className="h-4 w-4" /> Criar Usuário
              </button>

              <button
                onClick={() => setIsAccessManagementOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 transition-all cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" /> Usuários e Senhas
              </button>
            </div>
          </div>

          {/* Tabela de Membros */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 font-bold text-slate-500">
                    <th className="px-6 py-4">Nome completo</th>
                    <th className="px-6 py-4">Email & Contato</th>
                    <th className="px-6 py-4">Função / Perfil</th>
                    <th className="px-6 py-4">Célula Associada</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                  {filteredMembers.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{m.nome}</td>
                      <td className="px-6 py-4 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>{m.email || 'Não cadastrado'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          <span>{m.telefone || 'Não cadastrado'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                          m.funcao === 'PASTOR' ? 'bg-red-50 text-red-700' :
                          m.funcao === 'DISCIPULADOR' ? 'bg-indigo-50 text-indigo-700' :
                          m.funcao === 'LIDER' ? 'bg-emerald-50 text-emerald-700' :
                          m.funcao === 'ANFITRIAO' ? 'bg-cyan-50 text-cyan-700' : 'bg-slate-50 text-slate-700'
                        }`}>
                          {m.funcao}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {m.celulaId 
                          ? celulas.find(c => c.id === m.celulaId)?.nome || `Célula ID: ${m.celulaId}`
                          : <span className="text-slate-300 italic">Sem Célula</span>
                        }
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          m.status === 'Ativo' ? 'bg-emerald-50 text-emerald-700' :
                          m.status === 'Frequente' ? 'bg-blue-50 text-blue-700' :
                          m.status === 'Visitante' ? 'bg-purple-50 text-purple-700' : 'bg-red-50 text-red-700'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            m.status === 'Ativo' ? 'bg-emerald-500' :
                            m.status === 'Frequente' ? 'bg-blue-500' :
                            m.status === 'Visitante' ? 'bg-purple-500' : 'bg-red-500'
                          }`} />
                          {m.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenEditMember(m)}
                          className="text-slate-400 hover:text-emerald-600 p-1 rounded hover:bg-slate-50 cursor-pointer inline-flex"
                          title="Editar Membro"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {m.funcao !== 'PASTOR' ? (
                          <button
                            onClick={() => {
                              if(confirm(`Tem certeza que deseja excluir o membro "${m.nome}"?`)) {
                                onDeleteMembro(m.id);
                              }
                            }}
                            className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 cursor-pointer inline-flex"
                            title="Remover Membro"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="text-slate-300 text-[10px] italic">Fixo</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        Nenhum membro encontrado com estes critérios.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ABA 4: ÁRVORE HIERÁRQUICA */}
      {activeTab === 'hierarchy' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Visão Geral da Hierarquia</h3>
            <p className="text-xs text-slate-500">
              Abaixo está representada a estrutura de supervisão e acompanhamento espiritual da Igreja Videira. Clique para ver quem supervisiona quem.
            </p>

            <div className="mt-8 space-y-8 pl-4 border-l-2 border-emerald-500/30">
              {membros.filter(m => m.funcao === 'PASTOR').map(pastor => (
                <div key={pastor.id} className="space-y-4">
                  {/* Pastor */}
                  <div className="flex items-center gap-3 bg-red-50/50 rounded-xl p-3 border border-red-100 max-w-lg shadow-sm">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white font-bold text-xs animate-pulse">
                      PR
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{pastor.nome}</h4>
                      <p className="text-[10px] text-slate-500">Pastor Supervisor Geral • Supervisão Global</p>
                    </div>
                  </div>

                  {/* Discipuladores */}
                  <div className="pl-6 sm:pl-10 space-y-4 relative">
                    <div className="absolute top-0 bottom-0 left-3 border-l border-dashed border-slate-200" />

                    {membros.filter(m => m.funcao === 'DISCIPULADOR' || (m.funcao === 'PASTOR' && celulas.some(c => c.discipuladorId === m.id))).map(disc => {
                      const celulasDoDisc = celulas.filter(c => c.discipuladorId === disc.id);
                      if (celulasDoDisc.length === 0) return null;

                      return (
                        <div key={disc.id} className="space-y-3 relative">
                          <span className="absolute -left-[14px] top-4 h-2 w-2 rounded-full bg-indigo-400 border border-white" />
                          
                          {/* Discipulador */}
                          <div className={`flex items-center gap-3 rounded-xl p-2.5 border max-w-md shadow-inner ${disc.funcao === 'PASTOR' ? 'bg-red-50/50 border-red-100' : 'bg-indigo-50/50 border-indigo-100'}`}>
                            <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-white font-semibold text-xs ${disc.funcao === 'PASTOR' ? 'bg-red-600' : 'bg-indigo-600'}`}>
                              {disc.funcao === 'PASTOR' ? 'PR' : 'DS'}
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-slate-800">{disc.nome}</h5>
                              <p className={`text-[9px] ${disc.funcao === 'PASTOR' ? 'text-red-700 font-semibold' : 'text-indigo-700'}`}>
                                {disc.funcao === 'PASTOR' ? 'Pastor / Discipulador' : 'Discipulador'} ({celulasDoDisc.length} {celulasDoDisc.length === 1 ? 'célula' : 'células'})
                              </p>
                            </div>
                          </div>

                          {/* Líderes e Células deste Discipulador */}
                          <div className="pl-6 sm:pl-10 grid gap-3 sm:grid-cols-2 max-w-2xl relative">
                            <div className="absolute top-0 bottom-0 left-3 border-l border-dotted border-slate-200" />
                            
                            {celulasDoDisc.map(cel => (
                              <div key={cel.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 relative">
                                <span className="absolute -left-[20px] top-1/2 -translate-y-1/2 h-1 w-2.5 bg-slate-200" />
                                <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-600 text-white font-bold text-[10px]">
                                  C
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-slate-800">{cel.nome}</p>
                                  <p className="text-[10px] text-slate-500">Líder: {getLiderNome(cel.liderId)}</p>
                                  <p className="text-[9px] text-emerald-600 font-semibold">{getMembrosCelula(cel.id).length} membros</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ABA 5: REUNIÕES */}
      {activeTab === 'meetings' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Relatórios Consolidados de Célula</h3>
                <p className="text-xs text-slate-500">
                  Histórico consolidado de presença, orações e comunhão registrado pelos líderes de célula em reuniões semanais.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPDFModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer shadow-sm shadow-indigo-100 transition-colors shrink-0"
              >
                <Award className="h-4 w-4" />
                Gerar Relatório PDF / Imprimir
              </button>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-slate-100">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 font-bold text-slate-500 border-b border-slate-100">
                    <th className="px-6 py-4">Célula</th>
                    <th className="px-6 py-4">Data</th>
                    <th className="px-6 py-4">Estudo / Tema</th>
                    <th className="px-6 py-4 text-center">Presenças</th>
                    <th className="px-6 py-4 text-center">Visitantes</th>
                    <th className="px-6 py-4 text-center">Decisões</th>
                    <th className="px-6 py-4 text-right">Oferta</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                  {reunioes.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">
                        {celulas.find(c => c.id === r.celulaId)?.nome || 'Célula Desconhecida'}
                      </td>
                      <td className="px-6 py-4 text-slate-500">{r.data}</td>
                      <td className="px-6 py-4 space-y-1">
                        <span className="font-semibold text-slate-800">{r.tema}</span>
                        {r.observacoes && (
                          <p className="text-[10px] text-slate-400 italic max-w-xs truncate" title={r.observacoes}>
                            "{r.observacoes}"
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-slate-800">{r.presencas.length}</td>
                      <td className="px-6 py-4 text-center text-blue-600 font-bold">+{r.visitantes > 2 ? r.visitantes : 0}</td>
                      <td className="px-6 py-4 text-center text-emerald-600 font-bold">+{r.decisoes}</td>
                      <td className="px-6 py-4 text-right font-semibold">
                        {r.oferta ? `Kz ${r.oferta.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}` : 'Kz 0,00'}
                      </td>
                      <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEditReuniao(r)}
                          className="text-slate-400 hover:text-emerald-600 p-1 rounded hover:bg-slate-50 cursor-pointer inline-flex"
                          title="Editar Relatório"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if(confirm(`Tem certeza que deseja excluir o relatório de reunião da data ${r.data}?`)) {
                              onDeleteReuniao(r.id);
                            }
                          }}
                          className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 cursor-pointer inline-flex"
                          title="Excluir Relatório"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {reunioes.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Nenhum relatório de reunião preenchido até o momento.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {/* MODAL CADASTRAR MEMBRO */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Cadastrar Novo Membro</h3>
            <p className="text-xs text-slate-400 mb-4">Insira os dados do novo membro na base de dados relacional simulada.</p>
            
            <form onSubmit={handleMemberSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={newMember.nome}
                    onChange={(e) => setNewMember({ ...newMember, nome: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: João da Silva"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: joao@gmail.com"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Telefone *</label>
                  <input
                    type="text"
                    required
                    value={newMember.telefone}
                    onChange={(e) => setNewMember({ ...newMember, telefone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: 936 662 910"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Função / Perfil *</label>
                  <select
                    value={newMember.funcao}
                    onChange={(e) => setNewMember({ ...newMember, funcao: e.target.value as FuncaoUsuario })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="MEMBRO">Membro Comum</option>
                    <option value="LIDER">Líder de Célula</option>
                    <option value="DISCIPULADOR">Discipulador</option>
                    <option value="ANFITRIAO">Anfitrião (Casas)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Status de Membresia</label>
                  <select
                    value={newMember.status}
                    onChange={(e) => setNewMember({ ...newMember, status: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Frequente">Frequente</option>
                    <option value="Visitante">Visitante</option>
                    <option value="Afastado">Afastado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Célula Vinculada</label>
                  <select
                    value={newMember.celulaId}
                    onChange={(e) => setNewMember({ ...newMember, celulaId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="">Nenhuma célula</option>
                    {celulas.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Data de Nascimento</label>
                  <input
                    type="date"
                    value={newMember.dataNascimento}
                    onChange={(e) => setNewMember({ ...newMember, dataNascimento: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Data de Batismo</label>
                  <input
                    type="date"
                    value={newMember.dataBatismo}
                    onChange={(e) => setNewMember({ ...newMember, dataBatismo: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsMemberModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Confirmar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CADASTRAR CÉLULA */}
      {isCellModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Nova Célula Videira</h3>
            <p className="text-xs text-slate-400 mb-4">Insira os dados da célula e estabeleça os vínculos de supervisão relacional.</p>
            
            <form onSubmit={handleCellSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome da Célula *</label>
                <input
                  type="text"
                  required
                  value={newCell.nome}
                  onChange={(e) => setNewCell({ ...newCell, nome: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  placeholder="Ex: Célula Videira de Atos"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Líder da Célula *</label>
                  <select
                    required
                    value={newCell.liderId}
                    onChange={(e) => setNewCell({ ...newCell, liderId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="">Selecione o líder *</option>
                    {lidersDisponiveis.map(l => (
                      <option key={l.id} value={l.id}>{l.nome} ({l.funcao})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Anfitrião (Opcional)</label>
                  <select
                    value={newCell.anfitriaoId}
                    onChange={(e) => setNewCell({ ...newCell, anfitriaoId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="">Sem anfitrião (Definir depois)</option>
                    {anfitrioesDisponiveis.map(a => (
                      <option key={a.id} value={a.id}>{a.nome} ({a.funcao})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Discipulador Responsável (Opcional)</label>
                <select
                  value={newCell.discipuladorId}
                  onChange={(e) => setNewCell({ ...newCell, discipuladorId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                >
                  <option value="">Sem discipulador (Definir depois)</option>
                  {discipuladoresDisponiveis.map(d => (
                    <option key={d.id} value={d.id}>{d.nome} ({d.funcao})</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Dia da Semana *</label>
                  <select
                    value={newCell.diaSemana}
                    onChange={(e) => setNewCell({ ...newCell, diaSemana: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="Segunda">Segunda-feira</option>
                    <option value="Terça">Terça-feira</option>
                    <option value="Quarta">Quarta-feira</option>
                    <option value="Quinta">Quinta-feira</option>
                    <option value="Sexta">Sexta-feira</option>
                    <option value="Sábado">Sábado</option>
                    <option value="Domingo">Domingo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Horário da Reunião *</label>
                  <input
                    type="text"
                    required
                    value={newCell.horario}
                    onChange={(e) => setNewCell({ ...newCell, horario: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: 19:30"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Endereço de Encontro *</label>
                  <input
                    type="text"
                    required
                    value={newCell.endereco}
                    onChange={(e) => setNewCell({ ...newCell, endereco: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: Av. Principal, 120"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Bairro *</label>
                  <input
                    type="text"
                    required
                    value={newCell.bairro}
                    onChange={(e) => setNewCell({ ...newCell, bairro: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: Centro"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCellModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Criar Célula
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL EDITAR MEMBRO */}
      {isEditMemberModalOpen && editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Editar Membro</h3>
            <p className="text-xs text-slate-400 mb-4">Modifique os dados do membro na base de dados relacional.</p>
            
            <form onSubmit={handleEditMemberSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={editingMember.nome}
                    onChange={(e) => setEditingMember({ ...editingMember, nome: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: João da Silva"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={editingMember.email || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: joao@gmail.com"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Telefone *</label>
                  <input
                    type="text"
                    required
                    value={editingMember.telefone}
                    onChange={(e) => setEditingMember({ ...editingMember, telefone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: 936 662 910"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Função / Perfil *</label>
                  <select
                    value={editingMember.funcao}
                    onChange={(e) => setEditingMember({ ...editingMember, funcao: e.target.value as FuncaoUsuario })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="MEMBRO">Membro Comum</option>
                    <option value="LIDER">Líder de Célula</option>
                    <option value="DISCIPULADOR">Discipulador</option>
                    <option value="ANFITRIAO">Anfitrião (Casas)</option>
                    <option value="PASTOR">Pastor</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Status de Membresia</label>
                  <select
                    value={editingMember.status}
                    onChange={(e) => setEditingMember({ ...editingMember, status: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Frequente">Frequente</option>
                    <option value="Visitante">Visitante</option>
                    <option value="Afastado">Afastado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Célula Vinculada</label>
                  <select
                    value={editingMember.celulaId || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, celulaId: e.target.value || null })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="">Nenhuma célula</option>
                    {celulas.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Data de Nascimento</label>
                  <input
                    type="date"
                    value={editingMember.dataNascimento || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, dataNascimento: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Data de Batismo</label>
                  <input
                    type="date"
                    value={editingMember.dataBatismo || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, dataBatismo: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditMemberModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CÉLULA */}
      {isEditCellModalOpen && editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Editar Célula Videira</h3>
            <p className="text-xs text-slate-400 mb-4">Atualize os dados e a estrutura da célula.</p>
            
            <form onSubmit={handleEditCellSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome da Célula *</label>
                <input
                  type="text"
                  required
                  value={editingCell.nome}
                  onChange={(e) => setEditingCell({ ...editingCell, nome: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  placeholder="Ex: Célula Videira de Atos"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Líder da Célula *</label>
                  <select
                    required
                    value={editingCell.liderId}
                    onChange={(e) => setEditingCell({ ...editingCell, liderId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="">Selecione o líder *</option>
                    {membros.filter(m => m.funcao === 'LIDER' || m.funcao === 'PASTOR').map(l => (
                      <option key={l.id} value={l.id}>{l.nome} ({l.funcao})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Anfitrião (Opcional)</label>
                  <select
                    value={editingCell.anfitriaoId}
                    onChange={(e) => setEditingCell({ ...editingCell, anfitriaoId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="">Sem anfitrião (Definir depois)</option>
                    {membros.filter(m => m.funcao === 'ANFITRIAO' || m.funcao === 'PASTOR').map(a => (
                      <option key={a.id} value={a.id}>{a.nome} ({a.funcao})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Discipulador Responsável (Opcional)</label>
                <select
                  value={editingCell.discipuladorId}
                  onChange={(e) => setEditingCell({ ...editingCell, discipuladorId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                >
                  <option value="">Sem discipulador (Definir depois)</option>
                  {membros.filter(m => m.funcao === 'DISCIPULADOR' || m.funcao === 'PASTOR').map(d => (
                    <option key={d.id} value={d.id}>{d.nome} ({d.funcao})</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Dia da Semana *</label>
                  <select
                    value={editingCell.diaSemana}
                    onChange={(e) => setEditingCell({ ...editingCell, diaSemana: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="Segunda">Segunda-feira</option>
                    <option value="Terça">Terça-feira</option>
                    <option value="Quarta">Quarta-feira</option>
                    <option value="Quinta">Quinta-feira</option>
                    <option value="Sexta">Sexta-feira</option>
                    <option value="Sábado">Sábado</option>
                    <option value="Domingo">Domingo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Horário da Reunião *</label>
                  <input
                    type="text"
                    required
                    value={editingCell.horario}
                    onChange={(e) => setEditingCell({ ...editingCell, horario: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: 19:30"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Endereço de Encontro *</label>
                  <input
                    type="text"
                    required
                    value={editingCell.endereco}
                    onChange={(e) => setEditingCell({ ...editingCell, endereco: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: Av. Principal, 120"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Bairro *</label>
                  <input
                    type="text"
                    required
                    value={editingCell.bairro}
                    onChange={(e) => setEditingCell({ ...editingCell, bairro: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                    placeholder="Ex: Centro"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditCellModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* MODAL CONTROLE DE ACESSOS E SENHAS */}
      {isAccessManagementOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-100 bg-white shadow-2xl animate-in zoom-in-95 duration-150 flex flex-col max-h-[85vh] overflow-hidden">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-100 shrink-0">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <Key className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Gerenciamento de Usuários & Acessos</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Defina senhas personalizadas e demonstre quem serão os próximos usuários hierárquicos.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsAccessManagementOpen(false);
                    setSelectedUserToEdit(null);
                    setSelectedNewUser(null);
                    setSearchNewUserQuery('');
                  }}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <span className="text-lg font-bold px-1.5">&times;</span>
                </button>
              </div>

              {/* Tabs do modal */}
              <div className="flex border-b border-slate-100 mt-5">
                <button
                  onClick={() => setModalTab('users')}
                  className={`border-b-2 px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    modalTab === 'users'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Usuários Ativos no Sistema
                </button>
                <button
                  onClick={() => setModalTab('promote')}
                  className={`border-b-2 px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    modalTab === 'promote'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Demonstrar e Habilitar Próximos Usuários
                </button>
              </div>
            </div>

            {/* Content (Scrollable) */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              
              {modalTab === 'users' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-indigo-50/50 border border-indigo-100 p-4 text-[11px] text-indigo-800 leading-relaxed">
                    Aqui estão listados os membros que possuem funções administrativas/supervisão (pastores, discipuladores, líderes). Eles podem entrar no sistema usando seu respectivo e-mail fictício e a senha definida abaixo. A senha padrão do Pastor é <strong className="text-indigo-950">AmordeDeus26</strong>, e dos demais é <strong className="text-indigo-950">1234</strong> (caso não seja alterada).
                  </div>

                  {/* Lista de usuários */}
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-slate-50/20">
                    {membros
                      .filter(m => ['PASTOR', 'DISCIPULADOR', 'LIDER'].includes(m.funcao))
                      .map(user => {
                        const isEditingThis = selectedUserToEdit?.id === user.id;
                        const isPasswordVisible = visiblePasswords[user.id] || false;
                        const currentPasswordText = user.senha || (user.id === 'm-pastor-1' ? 'AmordeDeus26' : '1234');

                        return (
                          <div key={user.id} className="p-4 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors hover:bg-slate-50/40">
                            {/* Dados do Usuário */}
                            <div className="space-y-1 flex-1 min-w-[200px]">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 text-xs">{user.nome}</span>
                                <span className={`inline-flex rounded px-1.5 py-0.5 text-[8px] font-bold tracking-wider uppercase ${
                                  user.funcao === 'PASTOR' ? 'bg-red-50 text-red-700' :
                                  user.funcao === 'DISCIPULADOR' ? 'bg-indigo-50 text-indigo-700' :
                                  'bg-emerald-50 text-emerald-700'
                                }`}>
                                  {user.funcao}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                <span>{user.email}</span>
                              </div>
                            </div>

                            {/* Editar Senha */}
                            {isEditingThis ? (
                              <div className="flex flex-wrap items-center gap-2">
                                <div className="space-y-1">
                                  <label className="block text-[9px] font-bold uppercase text-slate-400">Nova Senha</label>
                                  <input
                                    type="text"
                                    value={tempPassword}
                                    onChange={(e) => setTempPassword(e.target.value)}
                                    placeholder="Defina a senha"
                                    className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs focus:border-indigo-500 focus:outline-none w-36 font-mono font-bold text-indigo-900"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="block text-[9px] font-bold uppercase text-slate-400">Função</label>
                                  <select
                                    value={tempRole}
                                    onChange={(e) => setTempRole(e.target.value as FuncaoUsuario)}
                                    className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none font-semibold text-slate-700"
                                  >
                                    <option value="PASTOR">Pastor</option>
                                    <option value="DISCIPULADOR">Discipulador</option>
                                    <option value="LIDER">Líder de Célula</option>
                                  </select>
                                </div>
                                <div className="flex gap-1.5 self-end">
                                  <button
                                    onClick={() => {
                                      if (!tempPassword.trim()) {
                                        alert('A senha não pode estar em branco.');
                                        return;
                                      }
                                      onUpdateMembro({
                                        ...user,
                                        senha: tempPassword,
                                        funcao: tempRole || user.funcao
                                      });
                                      setSelectedUserToEdit(null);
                                    }}
                                    className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                  >
                                    Salvar
                                  </button>
                                  <button
                                    onClick={() => setSelectedUserToEdit(null)}
                                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px] font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-3">
                                {/* Visualização da Senha */}
                                <div className="bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 flex items-center gap-2 font-mono text-xs">
                                  <span className="text-[10px] text-slate-400 font-bold font-sans uppercase">Senha:</span>
                                  <span className="font-bold text-slate-700">
                                    {isPasswordVisible ? currentPasswordText : '••••••••'}
                                  </span>
                                  <button
                                    onClick={() => setVisiblePasswords(prev => ({ ...prev, [user.id]: !prev[user.id] }))}
                                    className="text-slate-400 hover:text-slate-600 ml-1 cursor-pointer"
                                    title={isPasswordVisible ? 'Ocultar senha' : 'Ver senha'}
                                  >
                                    {isPasswordVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                  </button>
                                </div>

                                <button
                                  onClick={() => {
                                    setSelectedUserToEdit(user);
                                    setTempPassword(currentPasswordText);
                                    setTempRole(user.funcao);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[10px] font-bold text-indigo-700 bg-white hover:bg-indigo-50/50 cursor-pointer"
                                >
                                  <Edit className="h-3 w-3" /> Alterar
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {modalTab === 'promote' && (
                <div className="space-y-6">
                  <div className="rounded-xl bg-indigo-50/50 border border-indigo-100 p-4 text-[11px] text-indigo-800 leading-relaxed">
                    Demonstre aos membros da igreja o caminho para se tornarem usuários do sistema! Escolha qualquer membro da igreja abaixo, mude sua função para um cargo de liderança e defina sua senha para habilitar o login imediato no sistema.
                  </div>

                  {/* Busca e seleção de membro comum */}
                  <div className="space-y-3">
                    <label className="block text-[11px] font-bold uppercase text-slate-400">Selecionar um Membro Comum</label>
                    <div className="relative">
                      <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Pesquise por nome do membro para habilitar como usuário..."
                        value={searchNewUserQuery}
                        onChange={(e) => {
                          setSearchNewUserQuery(e.target.value);
                          setSelectedNewUser(null);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    {/* Resultados da Pesquisa de Membros */}
                    {searchNewUserQuery && !selectedNewUser && (
                      <div className="border border-slate-100 rounded-xl divide-y divide-slate-50 bg-white shadow-lg max-h-40 overflow-y-auto">
                        {membros
                          .filter(m => m.nome.toLowerCase().includes(searchNewUserQuery.toLowerCase()))
                          .map(m => (
                            <button
                              key={m.id}
                              onClick={() => {
                                setSelectedNewUser(m);
                                setTempPassword('1234');
                                setTempRole('LIDER');
                                setSearchNewUserQuery(m.nome);
                              }}
                              className="w-full text-left p-3 text-xs hover:bg-slate-50 flex justify-between items-center cursor-pointer"
                            >
                              <div>
                                <p className="font-bold text-slate-800">{m.nome}</p>
                                <p className="text-[10px] text-slate-400">{m.email || 'Sem e-mail cadastrado'}</p>
                              </div>
                              <span className="text-[10px] text-slate-400 italic bg-slate-100 px-2 py-0.5 rounded-full font-bold">
                                {m.funcao}
                              </span>
                            </button>
                          ))}
                        {membros.filter(m => m.nome.toLowerCase().includes(searchNewUserQuery.toLowerCase())).length === 0 && (
                          <p className="p-3 text-center text-xs text-slate-400 italic">Nenhum irmão encontrado com esse nome.</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Configuração do Novo Usuário Selecionado */}
                  {selectedNewUser && (
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/20 p-5 space-y-4 animate-in slide-in-from-top-2 duration-200">
                      <div className="flex items-center justify-between border-b border-indigo-50 pb-3">
                        <div>
                          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Habilitando Novo Usuário</p>
                          <h4 className="text-sm font-extrabold text-slate-950">{selectedNewUser.nome}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">E-mail de Login: <strong>{selectedNewUser.email || '(requer cadastrar email)'}</strong></p>
                        </div>
                        <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-xl font-bold">
                          Atual: {selectedNewUser.funcao}
                        </span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Novo Cargo/Função (Acesso ao Sistema) *</label>
                          <select
                            value={tempRole}
                            onChange={(e) => setTempRole(e.target.value as FuncaoUsuario)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none bg-white font-semibold text-slate-700"
                          >
                            <option value="LIDER">Líder de Célula (Visualiza sua célula)</option>
                            <option value="DISCIPULADOR">Discipulador (Visualiza sua rede)</option>
                            <option value="PASTOR">Pastor (Administração total)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Definir Senha de Acesso *</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={tempPassword}
                              onChange={(e) => setTempPassword(e.target.value)}
                              placeholder="Defina a senha"
                              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none font-mono font-bold text-indigo-900"
                            />
                          </div>
                        </div>
                      </div>

                      {!selectedNewUser.email && (
                        <p className="text-[10px] text-red-500 font-bold bg-red-50 p-2 rounded-lg border border-red-100">
                          Atenção: Este membro não possui e-mail cadastrado. Um e-mail fictício/real válido é gerado automaticamente se você salvar sem preencher, mas sinta-se à vontade para alterá-lo no cadastro.
                        </p>
                      )}

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNewUser(null);
                            setSearchNewUserQuery('');
                          }}
                          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!tempPassword.trim()) {
                              alert('Insira uma senha para o usuário.');
                              return;
                            }
                            const updatedEmail = selectedNewUser.email || `${selectedNewUser.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '')}@videira.com`;
                            onUpdateMembro({
                              ...selectedNewUser,
                              email: updatedEmail,
                              funcao: tempRole || 'LIDER',
                              senha: tempPassword
                            });
                            alert(`Sucesso! "${selectedNewUser.nome}" agora é um usuário com cargo de ${tempRole || 'LIDER'}.\nE-mail de login: ${updatedEmail}\nSenha: ${tempPassword}`);
                            setSelectedNewUser(null);
                            setSearchNewUserQuery('');
                          }}
                          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                        >
                          Habilitar Acesso do Usuário
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Membros comuns sugeridos */}
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-bold uppercase text-slate-400">Sugestões de Membros Próximos de Promoção</h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {membros
                        .filter(m => m.funcao === 'MEMBRO' && m.status === 'Ativo')
                        .slice(0, 4)
                        .map(m => (
                          <div key={m.id} className="border border-slate-100 rounded-xl p-3 bg-white flex flex-col justify-between gap-3 shadow-sm hover:border-indigo-100 transition-colors">
                            <div>
                              <p className="font-extrabold text-slate-900 text-xs">{m.nome}</p>
                              <p className="text-[10px] text-slate-400 truncate mt-0.5">{m.email || 'E-mail não cadastrado'}</p>
                              <span className="inline-flex rounded-full bg-slate-50 border border-slate-100 px-1.5 py-0.5 text-[8px] font-bold text-slate-500 mt-2">
                                Status: {m.status}
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedNewUser(m);
                                setTempPassword('1234');
                                setTempRole('LIDER');
                                setSearchNewUserQuery(m.nome);
                              }}
                              className="w-full text-center rounded-lg bg-indigo-50 hover:bg-indigo-100 py-1.5 text-[10px] font-bold text-indigo-700 transition-colors cursor-pointer"
                            >
                              Promover & Definir Senha
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAccessManagementOpen(false);
                  setSelectedUserToEdit(null);
                  setSelectedNewUser(null);
                  setSearchNewUserQuery('');
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL CRIAR NOVO USUÁRIO DO SISTEMA */}
      {isCreateUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Key className="h-5 w-5 text-violet-600" />
              Criar Novo Usuário do Sistema
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Selecione um membro existente no sistema pelo nome para habilitar seu login e definir sua senha de acesso.
            </p>
            
            <div className="space-y-4">
              {/* SELEÇÃO DO MEMBRO */}
              {!selectedMemberForUser ? (
                <div className="space-y-3">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Buscar Membro Cadastrado *</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchUserQuery}
                      onChange={(e) => setSearchUserQuery(e.target.value)}
                      placeholder="Digite o nome para filtrar os membros..."
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-xs focus:border-violet-500 focus:outline-none"
                      autoFocus
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-50 bg-slate-50/50">
                    {membros
                      .filter(m => m.nome.toLowerCase().includes(searchUserQuery.toLowerCase()))
                      .slice(0, 6)
                      .map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSelectedMemberForUser(m);
                            setNewUser({
                              nome: m.nome,
                              email: m.email || '',
                              telefone: m.telefone || '',
                              funcao: m.funcao,
                              status: m.status,
                              celulaId: m.celulaId || '',
                              senha: m.senha || ''
                            });
                          }}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-violet-50 transition-colors flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-slate-700">{m.nome}</span>
                            <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] bg-slate-200 text-slate-600 font-semibold">{m.funcao}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">{m.email || 'Sem e-mail'}</span>
                        </button>
                      ))}
                    {searchUserQuery.trim() !== '' && membros.filter(m => m.nome.toLowerCase().includes(searchUserQuery.toLowerCase())).length === 0 && (
                      <p className="p-3 text-xs text-slate-400 text-center">Nenhum membro correspondente encontrado.</p>
                    )}
                    {searchUserQuery.trim() === '' && (
                      <p className="p-3 text-xs text-slate-400 text-center">Digite o nome acima para filtrar os membros existentes.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-violet-500">Membro Selecionado</p>
                    <p className="text-sm font-bold text-slate-800">{selectedMemberForUser.nome}</p>
                    <p className="text-xs text-slate-500">{selectedMemberForUser.funcao} • {selectedMemberForUser.email || 'Sem e-mail'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMemberForUser(null)}
                    className="text-xs font-bold text-violet-600 hover:text-violet-800 underline"
                  >
                    Alterar
                  </button>
                </div>
              )}

              {selectedMemberForUser && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newUser.email) {
                    alert('Por favor, defina um e-mail de login.');
                    return;
                  }
                  if (!newUser.senha) {
                    alert('Por favor, defina uma senha de acesso.');
                    return;
                  }
                  
                  // Atualiza as propriedades de acesso do membro selecionado
                  onUpdateMembro({
                    ...selectedMemberForUser,
                    email: newUser.email,
                    funcao: newUser.funcao,
                    senha: newUser.senha
                  });
                  
                  alert(`Usuário habilitado com sucesso!\nLogin: ${newUser.email}\nSenha: ${newUser.senha}`);
                  setIsCreateUserModalOpen(false);
                }} className="space-y-4 pt-2">
                  
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">E-mail de Login *</label>
                    <input
                      type="email"
                      required
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-violet-500 focus:outline-none"
                      placeholder="Ex: joao@videira.com"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">O e-mail é utilizado apenas como credencial para acessar o sistema.</span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Função / Perfil do Usuário *</label>
                      <select
                        value={newUser.funcao}
                        onChange={(e) => setNewUser({ ...newUser, funcao: e.target.value as FuncaoUsuario })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-violet-500 focus:outline-none bg-white font-semibold text-slate-700"
                      >
                        <option value="LIDER">Líder de Célula</option>
                        <option value="DISCIPULADOR">Discipulador</option>
                        <option value="PASTOR">Pastor</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Senha de Acesso *</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={newUser.senha}
                          onChange={(e) => setNewUser({ ...newUser, senha: e.target.value })}
                          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-violet-500 focus:outline-none font-mono font-bold text-violet-900"
                          placeholder="Defina a senha"
                        />
                        <button
                          type="button"
                          onClick={() => setNewUser(prev => ({ ...prev, senha: '1234' }))}
                          className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-2 text-[10px] font-bold text-slate-500 transition-colors"
                        >
                          Padrão (1234)
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsCreateUserModalOpen(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700 cursor-pointer"
                    >
                      Salvar e Habilitar Acesso
                    </button>
                  </div>
                </form>
              )}

              {!selectedMemberForUser && (
                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsCreateUserModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE IMPRESSÃO / PDF DO RELATÓRIO CONSOLIDADO */}
      {isPDFModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 md:p-10 print:p-0 print:bg-white print:static">
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body {
                background: white !important;
                color: black !important;
              }
              body > * {
                display: none !important;
              }
              #printable-modal-container {
                display: block !important;
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                height: auto;
                background: white !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `}} />
          
          <div id="printable-modal-container" className="bg-slate-100 rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden print:bg-white print:border-none print:shadow-none print:rounded-none">
            {/* Control Bar */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider">Visualizador de Relatório Oficial</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <Award className="h-4 w-4" />
                  Imprimir / Salvar em PDF
                </button>
                <button
                  type="button"
                  onClick={() => setIsPDFModalOpen(false)}
                  className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700 cursor-pointer transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>

            {/* Document Content */}
            <div className="bg-white p-8 sm:p-12 overflow-y-auto max-h-[80vh] print:max-h-none print:p-0">
              
              {/* Timbre / Cabeçalho */}
              <div className="border-b-4 border-slate-900 pb-6 text-center">
                <div className="flex justify-center mb-2">
                  <div className="h-12 w-12 rounded-xl bg-slate-950 flex items-center justify-center text-white font-extrabold text-lg tracking-wider shadow">
                    V
                  </div>
                </div>
                <h1 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Igreja Videira em Angola</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Sede Nacional • Rede de Células de Crescimento</p>
                <div className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-1 text-slate-600 text-[11px] font-bold">
                  <span>Data de Emissão: {new Date().toLocaleDateString('pt-AO')}</span>
                  <span>Supervisor: {pastorMembro?.nome || 'Pr. Hélio Alves'}</span>
                  <span>Âmbito: Relatório Geral e Consolidado</span>
                </div>
              </div>

              {/* Título Principal */}
              <div className="my-6 text-center">
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-wider">Relatório Consolidado de Saúde e Frutos</h2>
                <div className="h-0.5 w-16 bg-slate-400 mx-auto mt-2" />
              </div>

              {/* Seção 1: Indicadores Gerais */}
              <div className="mb-8">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded mb-4">
                  1. Indicadores Estatísticos Consolidados
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase">Total de Células</span>
                    <span className="text-lg font-extrabold text-slate-900">{totalCelulas}</span>
                    <span className="block text-[9px] text-slate-500 font-semibold mt-0.5">Ativas</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase">Crescimento de Células</span>
                    <span className="text-lg font-extrabold text-slate-900">
                      {celulas.length > 6 ? `+${((celulas.length - 6) / 6 * 100).toFixed(1)}%` : '+2.0%'}
                    </span>
                    <span className="block text-[9px] text-slate-500 font-semibold mt-0.5">Este mês</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase">Membros Registrados</span>
                    <span className="text-lg font-extrabold text-slate-900">{membros.length}</span>
                    <span className="block text-[9px] text-slate-500 font-semibold mt-0.5">Integrantes ativos</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase">Visitantes Consolidados</span>
                    <span className="text-lg font-extrabold text-blue-600">{totalVisitantes}</span>
                    <span className="block text-[9px] text-slate-500 font-semibold mt-0.5">Frequência &gt; 2 visit.</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase">Conversões / Decisões</span>
                    <span className="text-lg font-extrabold text-emerald-600">{totalDecisoes}</span>
                    <span className="block text-[9px] text-slate-500 font-semibold mt-0.5">Novas almas salvas</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase">Ofertas de Célula</span>
                    <span className="text-sm font-extrabold text-slate-900">
                      Kz {totalOfertas.toLocaleString('pt-AO', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="block text-[9px] text-slate-500 font-semibold mt-0.5">Total arrecadado</span>
                  </div>
                </div>
              </div>

              {/* Seção 2: Detalhamento por Célula */}
              <div className="mb-8">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded mb-3">
                  2. Células Ativas em Funcionamento
                </h3>
                <table className="w-full text-left text-[10px] border border-slate-200 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase">
                      <th className="px-3 py-2">Célula</th>
                      <th className="px-3 py-2">Líder</th>
                      <th className="px-3 py-2">Discipulador</th>
                      <th className="px-3 py-2 text-center">Nº Integrantes</th>
                      <th className="px-3 py-2 text-right">Status / Saúde</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                    {celulasSaude.map(c => {
                      const lider = membros.find(m => m.id === c.liderId);
                      const discipulador = membros.find(m => m.id === c.discipuladorId);
                      return (
                        <tr key={c.id}>
                          <td className="px-3 py-2 font-bold text-slate-900">{c.nome}</td>
                          <td className="px-3 py-2">{lider?.nome || 'N/A'}</td>
                          <td className="px-3 py-2">{discipulador?.nome || 'N/A'}</td>
                          <td className="px-3 py-2 text-center font-bold">{c.totalIntegrantes}</td>
                          <td className="px-3 py-2 text-right">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                              c.saude === 'baixo' ? 'bg-amber-100 text-amber-800' :
                              c.saude === 'cheio' ? 'bg-emerald-100 text-emerald-800' :
                              'bg-slate-100 text-slate-800'
                            }`}>
                              {c.saude === 'baixo' ? 'Abaixo do Ideal (Alerta)' :
                               c.saude === 'cheio' ? 'Pronta p/ Multiplicar' :
                               'Ideal / Estável'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Seção 3: Células em Alerta */}
              <div className="grid sm:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-red-50 text-red-900 px-3 py-1.5 rounded mb-3">
                    3. Células em Alerta (Baixo Quórum)
                  </h3>
                  {celulasAbaixo.length === 0 ? (
                    <p className="text-[10px] text-slate-500 italic">Nenhuma célula em alerta de quórum baixo.</p>
                  ) : (
                    <ul className="space-y-1 text-[10px] font-medium text-slate-700">
                      {celulasAbaixo.map(c => (
                        <li key={c.id} className="flex justify-between items-center bg-red-50/20 p-2 rounded border border-red-100">
                          <span className="font-bold text-slate-900">{c.nome}</span>
                          <span className="text-red-600 font-bold">{c.totalIntegrantes} integrantes (Mínimo: 12)</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-emerald-50 text-emerald-900 px-3 py-1.5 rounded mb-3">
                    4. Células Prontas para Multiplicação
                  </h3>
                  {celulasAcima.length === 0 ? (
                    <p className="text-[10px] text-slate-500 italic">Nenhuma célula atingiu a meta de multiplicação.</p>
                  ) : (
                    <ul className="space-y-1 text-[10px] font-medium text-slate-700">
                      {celulasAcima.map(c => (
                        <li key={c.id} className="flex justify-between items-center bg-emerald-50/20 p-2 rounded border border-emerald-100">
                          <span className="font-bold text-slate-900">{c.nome}</span>
                          <span className="text-emerald-700 font-bold">{c.totalIntegrantes} integrantes (Meta: &gt;20)</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Seção 5: Histórico Consolidadas */}
              <div className="mb-8">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded mb-3">
                  5. Log Geral de Reuniões Registradas
                </h3>
                <table className="w-full text-left text-[9px] border border-slate-200 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase">
                      <th className="px-3 py-2">Célula</th>
                      <th className="px-3 py-2">Data</th>
                      <th className="px-3 py-2">Estudo Ministrado</th>
                      <th className="px-3 py-2 text-center">Presenças</th>
                      <th className="px-3 py-2 text-center">Visitantes</th>
                      <th className="px-3 py-2 text-center">Decisões</th>
                      <th className="px-3 py-2 text-right">Ofertas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                    {reunioes.map(r => {
                      const cel = celulas.find(c => c.id === r.celulaId);
                      return (
                        <tr key={r.id}>
                          <td className="px-3 py-2 font-bold text-slate-900">{cel?.nome || 'N/A'}</td>
                          <td className="px-3 py-2 whitespace-nowrap">{r.data}</td>
                          <td className="px-3 py-2 font-semibold max-w-[150px] truncate">{r.tema}</td>
                          <td className="px-3 py-2 text-center">{r.presencas.length}</td>
                          <td className="px-3 py-2 text-center font-bold text-blue-600">
                            +{r.visitantes > 2 ? r.visitantes : 0}
                          </td>
                          <td className="px-3 py-2 text-center font-bold text-emerald-600">+{r.decisoes}</td>
                          <td className="px-3 py-2 text-right">
                            Kz {r.oferta ? r.oferta.toLocaleString('pt-AO', { minimumFractionDigits: 2 }) : '0,00'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Termo e Assinatura */}
              <div className="mt-12 pt-8 border-t border-slate-300 grid grid-cols-2 gap-8 text-[11px]">
                <div>
                  <p className="font-bold text-slate-800">Videira Angola - Supervisão de Células</p>
                  <p className="text-slate-500 mt-1">Este documento constitui o relatório oficial consolidado das células em funcionamento no território de Luanda e províncias associadas.</p>
                </div>
                <div className="text-center flex flex-col items-center justify-end">
                  <div className="w-48 border-b border-slate-400 mb-1" />
                  <p className="font-bold text-slate-900">{pastorMembro?.nome || 'Pr. Hélio Alves'}</p>
                  <p className="text-slate-500 text-[9px] uppercase tracking-wider">Pastor Geral e Supervisor Geral</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL DE EDIÇÃO DE REUNIÃO */}
      {isEditReuniaoModalOpen && editingReuniao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-slate-900 mb-1">Editar Relatório de Reunião</h3>
              <p className="text-xs text-slate-400">Modifique as informações do relatório da reunião.</p>
            </div>
            
            <form onSubmit={handleEditReuniaoSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Data do Encontro *</label>
                  <input
                    type="date"
                    required
                    value={editingReuniao.data}
                    onChange={(e) => setEditingReuniao({ ...editingReuniao, data: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Estudo Ministrado *</label>
                  <input
                    type="text"
                    required
                    value={editingReuniao.tema}
                    onChange={(e) => setEditingReuniao({ ...editingReuniao, tema: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Lista de Chamada de Membros da Célula */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Lista de Chamada (Membros da Célula)</label>
                <div className="grid gap-2 sm:grid-cols-2 bg-slate-50 p-3 rounded-xl border border-slate-100 max-h-40 overflow-y-auto">
                  {membros.filter(m => m.celulaId === editingReuniao.celulaId).map(m => {
                    const isSelected = editingReuniao.presencas.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleEditReuniaoPresence(m.id)}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all ${
                          isSelected 
                            ? 'border-indigo-500 bg-indigo-50/40 text-indigo-950 font-bold'
                            : 'border-slate-100 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate text-xs">{m.nome}</span>
                      </button>
                    );
                  })}
                  {membros.filter(m => m.celulaId === editingReuniao.celulaId).length === 0 && (
                    <p className="text-[10px] text-slate-400 col-span-2 text-center py-2">Nenhum membro cadastrado nesta célula.</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Visitantes</label>
                  <input
                    type="number"
                    min="0"
                    value={editingReuniao.visitantes}
                    onChange={(e) => setEditingReuniao({ ...editingReuniao, visitantes: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Decisões</label>
                  <input
                    type="number"
                    min="0"
                    value={editingReuniao.decisoes}
                    onChange={(e) => setEditingReuniao({ ...editingReuniao, decisoes: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Oferta (Kz)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editingReuniao.oferta || 0}
                    onChange={(e) => setEditingReuniao({ ...editingReuniao, oferta: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Anotações / Motivos de Oração</label>
                <textarea
                  value={editingReuniao.observacoes || ''}
                  onChange={(e) => setEditingReuniao({ ...editingReuniao, observacoes: e.target.value })}
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditReuniaoModalOpen(false);
                    setEditingReuniao(null);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
