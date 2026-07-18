import React, { useState } from 'react';
import { 
  Users, Home, AlertTriangle, Search, ShieldCheck, Mail, Phone, MapPin, 
  Plus, TrendingUp, HelpCircle, UserPlus, CheckCircle
} from 'lucide-react';
import { Membro, Celula, Reuniao, PerfilSimulado, FuncaoUsuario } from '../types';
import MetricCard from './MetricCard';

interface DiscipuladorDashboardProps {
  discipuladorMembro: Membro;
  membros: Membro[];
  celulas: Celula[];
  reunioes: Reuniao[];
  onAddMembro: (m: Omit<Membro, 'id'>) => void;
  onAddCelula: (c: Omit<Celula, 'id'>) => void;
}

export default function DiscipuladorDashboard({
  discipuladorMembro,
  membros,
  celulas,
  reunioes,
  onAddMembro,
  onAddCelula
}: DiscipuladorDashboardProps) {
  // Tabs: 'my-cells' | 'my-leaders' | 'all-members'
  const [activeTab, setActiveTab] = useState<'my-cells' | 'my-leaders' | 'all-members'>('my-cells');
  const [searchQuery, setSearchQuery] = useState('');

  // Modais
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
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

  const [isCellModalOpen, setIsCellModalOpen] = useState(false);
  const [newCell, setNewCell] = useState({
    nome: '',
    liderId: '',
    discipuladorId: discipuladorMembro.id,
    anfitriaoId: '',
    diaSemana: 'Quarta' as 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo',
    horario: '19:30',
    endereco: '',
    bairro: ''
  });

  // CONTROLE DE ACESSO RELACIONAL (Hierarquia do Discipulador)
  const minhasCelulas = celulas.filter(c => c.discipuladorId === discipuladorMembro.id);
  const minhasCelulasIds = minhasCelulas.map(c => c.id);

  const meusLideresIds = minhasCelulas.map(c => c.liderId);
  const meusLideres = membros.filter(m => meusLideresIds.includes(m.id));

  const meusMembros = membros.filter(m => m.celulaId && minhasCelulasIds.includes(m.celulaId));
  const minhasReunioes = reunioes.filter(r => minhasCelulasIds.includes(r.celulaId));

  // Auxiliares de consulta
  const getLiderNome = (liderId: string) => meusLideres.find(m => m.id === liderId)?.nome || 'Não definido';
  const getAnfitriaoNome = (anfId: string) => membros.find(m => m.id === anfId)?.nome || 'Não definido';
  const getMembrosDeCelula = (celulaId: string) => meusMembros.filter(m => m.celulaId === celulaId);

  // Saúde das Células
  const minhasCelulasComSaude = minhasCelulas.map(c => {
    const total = getMembrosDeCelula(c.id).length;
    let saude: 'ideal' | 'baixo' | 'cheio' = 'ideal';
    if (total < 12) saude = 'baixo';
    else if (total > 20) saude = 'cheio';
    return { ...c, totalIntegrantes: total, saude };
  });

  const celulasAlerta = minhasCelulasComSaude.filter(c => c.saude !== 'ideal');
  const totalDecisoes = minhasReunioes.reduce((acc, r) => acc + r.decisoes, 0);

  const handleMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.nome || !newMember.celulaId) {
      alert('Por favor, preencha o nome do membro e selecione uma das suas células.');
      return;
    }
    onAddMembro(newMember);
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
      alert('Por favor, preencha o Nome da Célula e selecione o Líder.');
      return;
    }
    onAddCelula(newCell);
    setIsCellModalOpen(false);
    setNewCell({
      nome: '',
      liderId: '',
      discipuladorId: discipuladorMembro.id,
      anfitriaoId: '',
      diaSemana: 'Quarta',
      horario: '19:30',
      endereco: '',
      bairro: ''
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            Setor de Discipulado: {discipuladorMembro.nome}
          </h2>
          <p className="text-xs text-slate-500">
            Você possui acesso limitado a este setor. Células e líderes fora do seu discipulado estão ocultos por segurança hierárquica.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsMemberModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all cursor-pointer"
          >
            <UserPlus className="h-4 w-4" /> Cadastrar Membro
          </button>
          <button
            onClick={() => setIsCellModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Criar Célula
          </button>
        </div>
      </div>

      {/* Cartões de Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Minhas Células"
          value={minhasCelulas.length}
          icon={Home}
          description="Células ativas que você assessora"
          color="indigo"
        />
        <MetricCard
          title="Meus Líderes"
          value={meusLideres.length}
          icon={ShieldCheck}
          description="Líderes de célula sob seu cuidado"
          color="emerald"
        />
        <MetricCard
          title="Membros no Setor"
          value={meusMembros.length}
          icon={Users}
          description="Total de fiéis integrados"
          color="slate"
        />
        <MetricCard
          title="Decisões de Fé"
          value={totalDecisoes}
          icon={TrendingUp}
          description="Conversões reportadas na região"
          color="blue"
        />
      </div>

      {/* Abas */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6 -mb-px">
          {[
            { id: 'my-cells', label: 'Células Supervisionadas' },
            { id: 'my-leaders', label: 'Meus Líderes de Célula' },
            { id: 'all-members', label: 'Todos os Membros' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 text-xs font-bold border-b-2 transition-all px-1 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* CONTEÚDO DAS ABAS */}

      {/* ABA: CÉLULAS */}
      {activeTab === 'my-cells' && (
        <div className="space-y-6">
          {celulasAlerta.length > 0 && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/20 p-4 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-950">Atenção ao Crescimento / Multiplicação ({celulasAlerta.length} Alertas)</h4>
                <p className="text-[11px] text-indigo-800 mt-0.5">
                  Lembre-se de apoiar os líderes das células em alerta. Células de tamanho ideal (12-20 membros) produzem líderes maduros de forma mais orgânica.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {minhasCelulasComSaude.map(c => {
              const reunioesDaCel = minhasReunioes.filter(r => r.celulaId === c.id);
              
              return (
                <div key={c.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-slate-800 text-sm">{c.nome}</h4>
                      <p className="text-[10px] text-slate-400 flex items-center gap-0.5"><MapPin className="h-3 w-3" /> {c.bairro}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold uppercase ${
                      c.saude === 'ideal' ? 'bg-emerald-50 text-emerald-700' : (c.saude === 'cheio' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700')
                    }`}>
                      {c.saude === 'ideal' ? 'Ideal' : (c.saude === 'cheio' ? 'Multiplicar' : 'Crescer')}
                    </span>
                  </div>

                  <div className="space-y-1 py-2.5 border-y border-slate-50 text-xs text-slate-600">
                    <p className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Líder Responsável:</span>
                      <span className="font-bold text-slate-800">{getLiderNome(c.liderId)}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Anfitrião / Casa:</span>
                      <span className="font-medium text-slate-700">{getAnfitriaoNome(c.anfitriaoId)}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Local:</span>
                      <span className="font-medium text-slate-700 truncate max-w-[140px]" title={c.endereco}>{c.endereco}</span>
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-2 text-[10px] text-slate-600 font-medium">
                    <p className="font-bold text-[9px] text-slate-400 uppercase mb-1">Status de Encontros</p>
                    <p className="flex justify-between">
                      <span>Dia/Horário:</span>
                      <span className="font-bold text-slate-800">{c.diaSemana}s, às {c.horario}</span>
                    </p>
                    <p className="flex justify-between mt-0.5">
                      <span>Relatórios preenchidos:</span>
                      <span className="font-bold text-slate-800">{reunioesDaCel.length} registrados</span>
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Censo Atual</span>
                    <span className="bg-indigo-50 text-indigo-700 rounded-full px-2 py-0.5">{c.totalIntegrantes} integrantes</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA: MEUS LÍDERES */}
      {activeTab === 'my-leaders' && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800">Líderes de Célula no Setor</h3>
          <p className="text-xs text-slate-400">Você lidera e apoia diretamente estes líderes de célula. Eles ministram o estudo e guiam as ovelhas semanalmente.</p>

          <div className="grid gap-4 sm:grid-cols-2">
            {meusLideres.map(lider => {
              const celulaDoLider = minhasCelulas.find(c => c.liderId === lider.id);
              return (
                <div key={lider.id} className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs shrink-0">
                    LD
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <h4 className="font-bold text-slate-800 text-xs truncate">{lider.nome}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">
                      Lidera: {celulaDoLider ? celulaDoLider.nome : 'Nenhuma célula vinculada'}
                    </p>
                    <div className="text-[10px] text-slate-500 space-y-0.5 pt-1">
                      <p className="truncate"><Mail className="inline h-3 w-3 mr-1 text-slate-400" /> {lider.email}</p>
                      <p><Phone className="inline h-3 w-3 mr-1 text-slate-400" /> {lider.telefone}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA: TODOS OS MEMBROS */}
      {activeTab === 'all-members' && (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Membros Integrados nas Suas Células</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Visão unificada de membros comuns e anfitriões sob tutela do seu discipulado.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 font-bold text-slate-500 border-b border-slate-100">
                  <th className="px-6 py-4">Nome completo</th>
                  <th className="px-6 py-4">Célula</th>
                  <th className="px-6 py-4">Status de Membresia</th>
                  <th className="px-6 py-4">Cargo / Função</th>
                  <th className="px-6 py-4">Contato</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {meusMembros.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-900">{m.nome}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {minhasCelulas.find(c => c.id === m.celulaId)?.nome}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {m.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded px-1.5 py-0.5 text-[8px] font-bold ${
                        m.funcao === 'ANFITRIAO' ? 'bg-cyan-50 text-cyan-700' : 'bg-slate-50 text-slate-700'
                      }`}>
                        {m.funcao}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{m.telefone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* MODAL INCLUIR MEMBRO */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">Adicionar Membro no Setor</h3>
            <p className="text-xs text-slate-400 mb-4">Insira o novo discípulo e associe a uma das suas células supervisionadas.</p>
            
            <form onSubmit={handleMemberSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={newMember.nome}
                  onChange={(e) => setNewMember({ ...newMember, nome: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="Nome do discípulo"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Telefone *</label>
                <input
                  type="text"
                  required
                  value={newMember.telefone}
                  onChange={(e) => setNewMember({ ...newMember, telefone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
                  placeholder="Ex: 936 662 910"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Destinar à Célula *</label>
                <select
                  required
                  value={newMember.celulaId}
                  onChange={(e) => setNewMember({ ...newMember, celulaId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-medium"
                >
                  <option value="">Selecione uma das suas células</option>
                  {minhasCelulas.map(c => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Função</label>
                  <select
                    value={newMember.funcao}
                    onChange={(e) => setNewMember({ ...newMember, funcao: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-semibold"
                  >
                    <option value="MEMBRO">Membro</option>
                    <option value="ANFITRIAO">Anfitrião</option>
                    <option value="LIDER">Líder</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Status de Entrada</label>
                  <select
                    value={newMember.status}
                    onChange={(e) => setNewMember({ ...newMember, status: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-semibold"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Visitante">Visitante</option>
                  </select>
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
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Salvar discípulo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CRIAR CÉLULA */}
      {isCellModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-slate-900 mb-1">Criar Nova Célula</h3>
              <p className="text-xs text-slate-400">Insira as informações da nova célula supervisionada por você.</p>
            </div>

            <form onSubmit={handleCellSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nome da Célula *</label>
                <input
                  type="text"
                  required
                  value={newCell.nome}
                  onChange={(e) => setNewCell({ ...newCell, nome: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="Ex: Célula Atos 2"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Líder Responsável *</label>
                  <select
                    required
                    value={newCell.liderId}
                    onChange={(e) => setNewCell({ ...newCell, liderId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-medium text-slate-700"
                  >
                    <option value="">Selecione o Líder</option>
                    {membros.filter(m => m.funcao === 'LIDER' || m.funcao === 'PASTOR').map(m => (
                      <option key={m.id} value={m.id}>{m.nome}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Anfitrião / Casa *</label>
                  <select
                    required
                    value={newCell.anfitriaoId}
                    onChange={(e) => setNewCell({ ...newCell, anfitriaoId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-medium text-slate-700"
                  >
                    <option value="">Selecione o Anfitrião</option>
                    {membros.filter(m => m.funcao === 'ANFITRIAO' || m.funcao === 'PASTOR' || m.funcao === 'MEMBRO' || m.funcao === 'LIDER').map(m => (
                      <option key={m.id} value={m.id}>{m.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dia de Encontro *</label>
                  <select
                    required
                    value={newCell.diaSemana}
                    onChange={(e) => setNewCell({ ...newCell, diaSemana: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-medium text-slate-700"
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
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Horário *</label>
                  <input
                    type="text"
                    required
                    value={newCell.horario}
                    onChange={(e) => setNewCell({ ...newCell, horario: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="Ex: 19:30"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Bairro *</label>
                  <input
                    type="text"
                    required
                    value={newCell.bairro}
                    onChange={(e) => setNewCell({ ...newCell, bairro: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="Ex: Maianga"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Endereço Completo *</label>
                  <input
                    type="text"
                    required
                    value={newCell.endereco}
                    onChange={(e) => setNewCell({ ...newCell, endereco: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="Ex: Rua Direita da Maianga, nº 14"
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

    </div>
  );
}
