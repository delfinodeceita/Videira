import React, { useState } from 'react';
import { 
  Users, Home, Calendar, CheckSquare, Plus, Mail, Phone, MapPin, 
  Trash2, ClipboardList, BookOpen, Heart, Landmark, Check, Save, Info, AlertCircle, Edit
} from 'lucide-react';
import { Membro, Celula, Reuniao, PerfilSimulado, StatusMembro } from '../types';

interface LiderDashboardProps {
  liderMembro: Membro;
  membros: Membro[];
  celulas: Celula[];
  reunioes: Reuniao[];
  onAddMembro: (m: Omit<Membro, 'id'>) => void;
  onUpdateMembro: (m: Membro) => void;
  onDeleteMembro: (id: string) => void;
  onAddReuniao: (r: Omit<Reuniao, 'id'>) => void;
  onUpdateReuniao: (r: Reuniao) => void;
  onDeleteReuniao: (id: string) => void;
}

export default function LiderDashboard({
  liderMembro,
  membros,
  celulas,
  reunioes,
  onAddMembro,
  onUpdateMembro,
  onDeleteMembro,
  onAddReuniao,
  onUpdateReuniao,
  onDeleteReuniao
}: LiderDashboardProps) {
  // Encontrar a célula pertencente a este líder ou anfitrião
  const minhaCelula = celulas.find(c => c.liderId === liderMembro.id || c.anfitriaoId === liderMembro.id);

  // Se o líder/anfitrião não estiver associado a nenhuma célula ativa
  if (!minhaCelula) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-8 text-center max-w-xl mx-auto space-y-3">
        <AlertCircle className="h-10 w-10 text-red-600 mx-auto animate-bounce" />
        <h3 className="font-extrabold text-slate-900 text-lg">Célula Não Encontrada</h3>
        <p className="text-sm text-slate-500">
          Você está registrado como {liderMembro.funcao === 'ANFITRIAO' ? 'Anfitrião' : 'Líder'}, mas não há nenhuma célula ativa associada ao seu ID no momento. Entre em contato com seu Pastor ou Discipulador para vincular uma célula.
        </p>
      </div>
    );
  }

  // CONTROLE DE ACESSO RELACIONAL LOCAL
  // Filtrar estritamente apenas os membros pertencentes à célula deste líder
  const meusMembros = membros.filter(m => m.celulaId === minhaCelula.id);
  const minhasReunioes = reunioes.filter(r => r.celulaId === minhaCelula.id);
  const meuAnfitriao = membros.find(m => m.id === minhaCelula.anfitriaoId);

  // Tabs: 'my-members' | 'log-meeting' | 'meeting-history'
  const [activeTab, setActiveTab] = useState<'my-members' | 'log-meeting' | 'meeting-history'>('my-members');

  // Controle de Modais / Cadastros
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [newMember, setNewMember] = useState({
    nome: '',
    telefone: '',
    status: 'Ativo' as StatusMembro,
    dizimista: false,
    encontroComDeus: false,
    consolidado: false,
    batizado: false,
    anjoDaGuarda: false,
    cme: false,
    ctl: false,
    dataNascimento: '',
    dataBatismo: ''
  });

  const [editingMember, setEditingMember] = useState<Membro | null>(null);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);

  // Estado do Formulário de Relatório de Reunião
  const [meetingForm, setMeetingForm] = useState({
    data: new Date().toISOString().split('T')[0],
    tema: '',
    presencas: [] as string[], // IDs dos membros presentes
    visitantes: 0,
    decisoes: 0,
    oferta: '',
    observacoes: '',
  });

  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Controle de Reunião
  const [isEditReuniaoOpen, setIsEditReuniaoOpen] = useState(false);
  const [editingReuniao, setEditingReuniao] = useState<Reuniao | null>(null);
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false);

  const handleOpenEditReuniao = (reuniao: Reuniao) => {
    setEditingReuniao(reuniao);
    setIsEditReuniaoOpen(true);
  };

  const handleEditReuniaoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReuniao || !editingReuniao.tema) return;
    onUpdateReuniao(editingReuniao);
    setIsEditReuniaoOpen(false);
    setEditingReuniao(null);
    setFeedbackMsg('Relatório de reunião atualizado com sucesso!');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const toggleEditReuniaoPresence = (memberId: string) => {
    if (!editingReuniao) return;
    const isPresent = editingReuniao.presencas.includes(memberId);
    const updatedPresencas = isPresent
      ? editingReuniao.presencas.filter(id => id !== memberId)
      : [...editingReuniao.presencas, memberId];
    setEditingReuniao({ ...editingReuniao, presencas: updatedPresencas });
  };

  // Adicionar membro local da célula
  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.nome || !newMember.telefone) {
      alert('Nome e Telefone são campos obrigatórios.');
      return;
    }
    onAddMembro({
      nome: newMember.nome,
      telefone: newMember.telefone,
      funcao: 'MEMBRO',
      status: newMember.status,
      celulaId: minhaCelula.id,
      dizimista: newMember.dizimista,
      encontroComDeus: newMember.encontroComDeus,
      consolidado: newMember.consolidado,
      batizado: newMember.batizado,
      anjoDaGuarda: newMember.anjoDaGuarda,
      cme: newMember.cme,
      ctl: newMember.ctl,
      dataNascimento: newMember.dataNascimento || undefined,
      dataBatismo: newMember.dataBatismo || undefined,
    });
    setIsAddMemberOpen(false);
    setNewMember({
      nome: '',
      telefone: '',
      status: 'Ativo',
      dizimista: false,
      encontroComDeus: false,
      consolidado: false,
      batizado: false,
      anjoDaGuarda: false,
      cme: false,
      ctl: false,
      dataNascimento: '',
      dataBatismo: ''
    });
    setFeedbackMsg('Membro adicionado com sucesso à sua célula!');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  // Editar cadastro do membro da célula (ficha cadastral)
  const handleEditMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !editingMember.nome || !editingMember.telefone) {
      alert('Nome e Telefone são campos obrigatórios.');
      return;
    }
    onUpdateMembro(editingMember);
    setIsEditMemberOpen(false);
    setEditingMember(null);
    setFeedbackMsg('Ficha cadastral do integrante atualizada com sucesso!');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  // Alternar presença no formulário de reunião
  const toggleAttendance = (memberId: string) => {
    const isPresent = meetingForm.presencas.includes(memberId);
    if (isPresent) {
      setMeetingForm({
        ...meetingForm,
        presencas: meetingForm.presencas.filter(id => id !== memberId),
      });
    } else {
      setMeetingForm({
        ...meetingForm,
        presencas: [...meetingForm.presencas, memberId],
      });
    }
  };

  // Submeter Relatório de Célula
  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingForm.tema) {
      alert('Defina o tema/estudo ministrado na reunião.');
      return;
    }
    onAddReuniao({
      celulaId: minhaCelula.id,
      data: meetingForm.data,
      tema: meetingForm.tema,
      presencas: meetingForm.presencas,
      visitantes: Number(meetingForm.visitantes) || 0,
      decisoes: Number(meetingForm.decisoes) || 0,
      oferta: Number(meetingForm.oferta) || 0,
      observacoes: meetingForm.observacoes,
    });

    setMeetingForm({
      data: new Date().toISOString().split('T')[0],
      tema: '',
      presencas: [],
      visitantes: 0,
      decisoes: 0,
      oferta: '',
      observacoes: '',
    });

    setFeedbackMsg('Relatório de Célula salvo com sucesso! Enviado para o Discipulador.');
    setActiveTab('meeting-history');
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  // Alerta de Capacidade da Célula
  const isCélulaSobrecarregada = meusMembros.length > 20;
  const isCélulaVazia = meusMembros.length < 12;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Cabeçalho de Célula */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Célula Ativa
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 mt-1">
            {minhaCelula.nome}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Liderada por <span className="font-bold text-slate-700">{liderMembro.nome}</span> • Encontros toda <span className="font-bold text-slate-700">{minhaCelula.diaSemana} às {minhaCelula.horario}</span>
          </p>
        </div>
      </div>

      {/* Alertas de Tamanho de Célula para o Líder */}
      {isCélulaSobrecarregada && (
        <div className="rounded-2xl border border-amber-100 bg-amber-50/20 p-4 flex gap-3">
          <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-amber-800">Sua célula está com {meusMembros.length} integrantes! (Pronta para Multiplicação)</h4>
            <p className="text-[11px] text-amber-700 mt-0.5">
              Excelente trabalho! Células acima de 20 membros devem se preparar para se multiplicar. Converse com seu discipulador sobre treinar um de seus liderados para assumir uma nova ramificação.
            </p>
          </div>
        </div>
      )}

      {isCélulaVazia && (
        <div className="rounded-2xl border border-red-100 bg-red-50/25 p-4 flex gap-3">
          <Info className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-red-800">Sua célula está com {meusMembros.length} integrantes (Abaixo da média)</h4>
            <p className="text-[11px] text-red-700 mt-0.5">
              O quórum ideal da Igreja Videira é acima de 12 membros. Concentre-se em acolher novos visitantes, incentivando cada membro a levar um convidado na próxima semana!
            </p>
          </div>
        </div>
      )}

      {feedbackMsg && (
        <div className="rounded-xl bg-emerald-500 text-white font-bold p-3.5 text-xs text-center shadow-md animate-bounce">
          {feedbackMsg}
        </div>
      )}

      {/* Seção de Ficha Técnica da Casa (Anfitrião) */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Home className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Anfitrião</p>
            <p className="text-xs font-bold text-slate-800">{meuAnfitriao?.nome || 'Não definido'}</p>
            <p className="text-[10px] text-slate-500">{meuAnfitriao?.telefone}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Local do Encontro</p>
            <p className="text-xs font-bold text-slate-800 truncate" title={minhaCelula.endereco}>{minhaCelula.endereco}</p>
            <p className="text-[10px] text-slate-500">{minhaCelula.bairro}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Tamanho da Célula</p>
            <p className="text-xs font-bold text-slate-800">{meusMembros.length} Integrantes</p>
            <p className="text-[10px] text-slate-500">Média ideal: 12 a 20 pessoas</p>
          </div>
        </div>
      </div>

      {/* Abas */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6 -mb-px">
          {[
            { id: 'my-members', label: `Membros da Minha Célula (${meusMembros.length})` },
            ...(liderMembro.funcao !== 'ANFITRIAO' ? [{ id: 'log-meeting', label: 'Fazer Relatório de Reunião' }] : []),
            { id: 'meeting-history', label: 'Histórico de Encontros' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 text-xs font-bold border-b-2 transition-all px-1 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-emerald-600 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* ABA: MEUS MEMBROS */}
      {activeTab === 'my-members' && (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Ficha Cadastral da Célula</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Membros ativos vinculados sob sua responsabilidade pastoral local.</p>
            </div>
            {liderMembro.funcao !== 'ANFITRIAO' && (
              <button
                onClick={() => setIsAddMemberOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Adicionar Integrante
              </button>
            )}
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 font-bold text-slate-500 border-b border-slate-100">
                  <th className="px-5 py-3.5">Nome do Integrante</th>
                  <th className="px-5 py-3.5">Cargo / Papel</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Contato</th>
                  {liderMembro.funcao !== 'ANFITRIAO' && <th className="px-5 py-3.5 text-right">Ação</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {meusMembros.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-900">{m.nome}</div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {m.dataNascimento && (
                          <span className="inline-flex items-center text-[9px] font-bold text-slate-500 bg-slate-100 px-1 rounded">
                            🎂 Nasc: {m.dataNascimento}
                          </span>
                        )}
                        {m.dataBatismo && (
                          <span className="inline-flex items-center text-[9px] font-bold text-sky-600 bg-sky-50 px-1 rounded">
                            💧 Batismo: {m.dataBatismo}
                          </span>
                        )}
                        {m.dizimista && (
                          <span className="inline-flex items-center text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1 rounded">
                            Dizimista
                          </span>
                        )}
                        {m.encontroComDeus && (
                          <span className="inline-flex items-center text-[9px] font-bold text-violet-700 bg-violet-50 border border-violet-200 px-1 rounded">
                            Encontro com Deus
                          </span>
                        )}
                        {m.consolidado && (
                          <span className="inline-flex items-center text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1 rounded">
                            Consolidado
                          </span>
                        )}
                        {m.batizado && (
                          <span className="inline-flex items-center text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1 rounded">
                            Batizado
                          </span>
                        )}
                        {m.anjoDaGuarda && (
                          <span className="inline-flex items-center text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1 rounded">
                            Anjo da Guarda
                          </span>
                        )}
                        {m.cme && (
                          <span className="inline-flex items-center text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1 rounded">
                            CME
                          </span>
                        )}
                        {m.ctl && (
                          <span className="inline-flex items-center text-[9px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-1 rounded">
                            CTL
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex rounded px-1.5 py-0.2 text-[8px] font-bold uppercase ${
                        m.funcao === 'LIDER' ? 'bg-emerald-100 text-emerald-800' :
                        m.funcao === 'ANFITRIAO' ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-800'
                      }`}>
                        {m.funcao === 'LIDER' ? 'Líder' : (m.funcao === 'ANFITRIAO' ? 'Anfitrião' : 'Membro')}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={m.status}
                        onChange={(e) => onUpdateMembro({ ...m, status: e.target.value as any })}
                        disabled={liderMembro.funcao === 'ANFITRIAO'}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-75 disabled:bg-slate-50"
                      >
                        <option value="Ativo">Ativo</option>
                        <option value="Frequente">Frequente</option>
                        <option value="Visitante">Visitante</option>
                        <option value="Afastado">Afastado</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{m.telefone}</td>
                    {liderMembro.funcao !== 'ANFITRIAO' && (
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingMember(m);
                              setIsEditMemberOpen(true);
                            }}
                            className="text-slate-400 hover:text-emerald-600 p-1 rounded hover:bg-slate-50 cursor-pointer"
                            title="Alterar Ficha Cadastral"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          {m.funcao !== 'LIDER' ? (
                            <button
                              onClick={() => {
                                if(confirm(`Tem certeza que deseja remover "${m.nome}" de sua célula?`)) {
                                  onDeleteMembro(m.id);
                                }
                              }}
                              className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-slate-50 cursor-pointer"
                              title="Remover de Célula"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <span className="text-slate-300 italic text-[10px]">Líder</span>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ABA: LANÇAR REUNIÃO */}
      {activeTab === 'log-meeting' && (
        <form onSubmit={handleReportSubmit} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <ClipboardList className="h-5 w-5 text-emerald-600" />
              Lançar Novo Relatório de Reunião Semanal
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Assegure a prestação de contas espiritual do seu rebanho preenchendo a frequência e frutos do encontro.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" /> Data do Encontro *
              </label>
              <input
                type="date"
                required
                value={meetingForm.data}
                onChange={(e) => setMeetingForm({ ...meetingForm, data: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-slate-400" /> Estudo Ministrado (Tema) *
              </label>
              <input
                type="text"
                required
                value={meetingForm.tema}
                onChange={(e) => setMeetingForm({ ...meetingForm, tema: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                placeholder="Ex: Aliança de Vida e Fidelidade"
              />
            </div>
          </div>

          {/* Chamada: Checkboxes dos Membros */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2 flex items-center gap-1">
              <CheckSquare className="h-3.5 w-3.5 text-slate-400" /> Lista de Chamada (Frequência dos Membros)
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              {meusMembros.map(m => {
                const isSelected = meetingForm.presencas.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleAttendance(m.id)}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                      isSelected 
                        ? 'border-emerald-500 bg-emerald-50/40 text-emerald-950 font-bold'
                        : 'border-slate-100 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                    <div className="truncate min-w-0">
                      <p className="text-xs leading-none">{m.nome.split(' ')[0]} {m.nome.split(' ').slice(-1)[0]}</p>
                      <p className="text-[8px] text-slate-400 mt-0.5">{m.funcao}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 font-medium">
              Marcados como presente: <span className="font-bold text-emerald-600">{meetingForm.presencas.length}</span> de <span className="font-bold text-slate-600">{meusMembros.length}</span> membros totais.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" /> Visitantes Presentes
              </label>
              <input
                type="number"
                min="0"
                value={meetingForm.visitantes}
                onChange={(e) => setMeetingForm({ ...meetingForm, visitantes: Math.max(0, parseInt(e.target.value) || 0) })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
              />
              <p className="text-[9px] text-slate-400 mt-1">Se ≤ 2, o sistema considera como zero.</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-slate-400" /> Decisões (Conversões)
              </label>
              <input
                type="number"
                min="0"
                value={meetingForm.decisoes}
                onChange={(e) => setMeetingForm({ ...meetingForm,  decisoes: Math.max(0, parseInt(e.target.value) || 0) })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Landmark className="h-3.5 w-3.5 text-slate-400" /> Oferta Coletada (Kz)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={meetingForm.oferta}
                onChange={(e) => setMeetingForm({ ...meetingForm, oferta: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none"
                placeholder="Ex: 5000.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Anotações / Motivos de Oração</label>
            <textarea
              value={meetingForm.observacoes}
              onChange={(e) => setMeetingForm({ ...meetingForm, observacoes: e.target.value })}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
              placeholder="Escreva como foi o mover de Deus na reunião, curas, milagres ou necessidades urgentes de oração..."
            />
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all cursor-pointer"
            >
              <Save className="h-4 w-4" /> Registrar Reunião e Notificar
            </button>
          </div>
        </form>
      )}

      {/* ABA: HISTÓRICO */}
      {activeTab === 'meeting-history' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Relatórios de Encontro Enviados ({minhasReunioes.length})</h3>
                <p className="text-xs text-slate-400">Histórico de relatórios enviados para a sua célula.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPDFModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer shadow-sm shadow-emerald-100 transition-colors shrink-0"
              >
                <ClipboardList className="h-4 w-4" />
                Gerar Relatório Célula PDF
              </button>
            </div>
            
            <div className="space-y-4">
              {minhasReunioes.map(r => (
                <div key={r.id} className="rounded-xl border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400">{r.data}</p>
                    <h4 className="font-extrabold text-slate-800 text-sm">{r.tema}</h4>
                    {r.observacoes && (
                      <p className="text-xs text-slate-500 italic max-w-xl">"{r.observacoes}"</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
                    <div className="text-center">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Presenças</p>
                      <p className="text-sm font-extrabold text-slate-800">{r.presencas.length}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Visitantes</p>
                      <p className="text-sm font-extrabold text-blue-600">+{r.visitantes > 2 ? r.visitantes : 0}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Decisões</p>
                      <p className="text-sm font-extrabold text-emerald-600">+{r.decisoes}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Ofertas</p>
                      <p className="text-sm font-bold text-slate-700">Kz {(r.oferta || 0).toLocaleString('pt-AO', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div className="flex items-center gap-1 border-l border-slate-100 pl-3">
                      <button
                        onClick={() => handleOpenEditReuniao(r)}
                        className="text-slate-400 hover:text-emerald-600 p-1 rounded hover:bg-slate-50 cursor-pointer"
                        title="Editar Relatório"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Tem certeza que deseja excluir o relatório de reunião da data ${r.data}?`)) {
                            onDeleteReuniao(r.id);
                          }
                        }}
                        className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 cursor-pointer"
                        title="Excluir Relatório"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {minhasReunioes.length === 0 && (
                <div className="py-8 text-center text-slate-400">
                  Nenhuma reunião registrada para esta célula ainda. Use a aba "Fazer Relatório de Reunião".
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* MODAL CADASTRAR MEMBRO */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-slate-900 mb-1">Novo Irmão na Célula</h3>
              <p className="text-xs text-slate-400">Insira os dados do novo integrante para associá-lo à sua célula.</p>
            </div>
            
            <form onSubmit={handleAddMember} className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={newMember.nome}
                    onChange={(e) => setNewMember({ ...newMember, nome: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="Ex: Rodrigo Souza"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={newMember.telefone}
                    onChange={(e) => setNewMember({ ...newMember, telefone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="Ex: 936 662 910"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Status de Membresia *</label>
                  <select
                    value={newMember.status}
                    onChange={(e) => setNewMember({ ...newMember, status: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-semibold text-slate-600"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Frequente">Frequente</option>
                    <option value="Visitante">Visitante</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Data Nascimento (Opcional)</label>
                  <input
                    type="date"
                    value={newMember.dataNascimento}
                    onChange={(e) => setNewMember({ ...newMember, dataNascimento: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Data Batismo (Opcional)</label>
                  <input
                    type="date"
                    value={newMember.dataBatismo}
                    onChange={(e) => setNewMember({ ...newMember, dataBatismo: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Histórico & Passos na Fé</label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.dizimista}
                      onChange={(e) => setNewMember({ ...newMember, dizimista: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Dizimista?</p>
                      <p className="text-[10px] text-slate-400">Fidelidade nos dízimos</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.encontroComDeus}
                      onChange={(e) => setNewMember({ ...newMember, encontroComDeus: e.target.checked })}
                      className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Encontro com Deus?</p>
                      <p className="text-[10px] text-slate-400">Participou do Encontro</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.consolidado}
                      onChange={(e) => setNewMember({ ...newMember, consolidado: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Consolidado?</p>
                      <p className="text-[10px] text-slate-400">Passou pela consolidação</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.batizado}
                      onChange={(e) => setNewMember({ ...newMember, batizado: e.target.checked })}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Já é Batizado?</p>
                      <p className="text-[10px] text-slate-400">Batismo nas águas</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.anjoDaGuarda}
                      onChange={(e) => setNewMember({ ...newMember, anjoDaGuarda: e.target.checked })}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Anjo da Guarda?</p>
                      <p className="text-[10px] text-slate-400">Acompanha novos convertidos</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.cme}
                      onChange={(e) => setNewMember({ ...newMember, cme: e.target.checked })}
                      className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Fez o CME?</p>
                      <p className="text-[10px] text-slate-400">Curso de Membresia (CME)</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={newMember.ctl}
                      onChange={(e) => setNewMember({ ...newMember, ctl: e.target.checked })}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Fez o CTL?</p>
                      <p className="text-[10px] text-slate-400">Treinamento de Líderes (CTL)</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Salvar Integrante
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR FICHA CADASTRAL DO MEMBRO */}
      {isEditMemberOpen && editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-slate-900 mb-1">Editar Dados do Integrante</h3>
              <p className="text-xs text-slate-400">Atualize os dados e a ficha cadastral de <strong>{editingMember.nome}</strong>.</p>
            </div>
            
            <form onSubmit={handleEditMemberSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={editingMember.nome}
                    onChange={(e) => setEditingMember({ ...editingMember, nome: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="Ex: Rodrigo Souza"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={editingMember.telefone}
                    onChange={(e) => setEditingMember({ ...editingMember, telefone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="Ex: 936 662 910"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Status de Membresia *</label>
                  <select
                    value={editingMember.status}
                    onChange={(e) => setEditingMember({ ...editingMember, status: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none bg-white font-semibold text-slate-600"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Frequente">Frequente</option>
                    <option value="Visitante">Visitante</option>
                    <option value="Afastado">Afastado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Data Nascimento (Opcional)</label>
                  <input
                    type="date"
                    value={editingMember.dataNascimento || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, dataNascimento: e.target.value || undefined })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Data Batismo (Opcional)</label>
                  <input
                    type="date"
                    value={editingMember.dataBatismo || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, dataBatismo: e.target.value || undefined })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Histórico & Passos na Fé</label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.dizimista}
                      onChange={(e) => setEditingMember({ ...editingMember, dizimista: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Dizimista?</p>
                      <p className="text-[10px] text-slate-400">Fidelidade nos dízimos</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.encontroComDeus}
                      onChange={(e) => setEditingMember({ ...editingMember, encontroComDeus: e.target.checked })}
                      className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Encontro com Deus?</p>
                      <p className="text-[10px] text-slate-400">Participou do Encontro</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.consolidado}
                      onChange={(e) => setEditingMember({ ...editingMember, consolidado: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Consolidado?</p>
                      <p className="text-[10px] text-slate-400">Passou pela consolidação</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.batizado}
                      onChange={(e) => setEditingMember({ ...editingMember, batizado: e.target.checked })}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Já é Batizado?</p>
                      <p className="text-[10px] text-slate-400">Batismo nas águas</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.anjoDaGuarda}
                      onChange={(e) => setEditingMember({ ...editingMember, anjoDaGuarda: e.target.checked })}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Anjo da Guarda?</p>
                      <p className="text-[10px] text-slate-400">Acompanha novos convertidos</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.cme}
                      onChange={(e) => setEditingMember({ ...editingMember, cme: e.target.checked })}
                      className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Fez o CME?</p>
                      <p className="text-[10px] text-slate-400">Curso de Membresia (CME)</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={!!editingMember.ctl}
                      onChange={(e) => setEditingMember({ ...editingMember, ctl: e.target.checked })}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-700">Fez o CTL?</p>
                      <p className="text-[10px] text-slate-400">Treinamento de Líderes (CTL)</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditMemberOpen(false);
                    setEditingMember(null);
                  }}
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

      {/* MODAL DE EDIÇÃO DE REUNIÃO */}
      {isEditReuniaoOpen && editingReuniao && (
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
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Estudo Ministrado *</label>
                  <input
                    type="text"
                    required
                    value={editingReuniao.tema}
                    onChange={(e) => setEditingReuniao({ ...editingReuniao, tema: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Lista de Chamada de Membros da Célula */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Lista de Chamada (Membros da Célula)</label>
                <div className="grid gap-2 sm:grid-cols-2 bg-slate-50 p-3 rounded-xl border border-slate-100 max-h-40 overflow-y-auto">
                  {meusMembros.map(m => {
                    const isSelected = editingReuniao.presencas.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleEditReuniaoPresence(m.id)}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all ${
                          isSelected 
                            ? 'border-emerald-500 bg-emerald-50/40 text-emerald-950 font-bold'
                            : 'border-slate-100 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate text-xs">{m.nome}</span>
                      </button>
                    );
                  })}
                  {meusMembros.length === 0 && (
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
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditReuniaoOpen(false);
                    setEditingReuniao(null);
                  }}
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

      {/* MODAL DE IMPRESSÃO / PDF DO RELATÓRIO DA CÉLULA */}
      {isPDFModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl flex flex-col my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 print:hidden">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Relatório Consolidado da Célula</h3>
                <p className="text-xs text-slate-400">Visualize, exporte ou imprima o relatório oficial desta célula.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-lg shadow-emerald-100 cursor-pointer"
                >
                  Confirmar e Imprimir / PDF
                </button>
                <button
                  onClick={() => setIsPDFModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

            {/* ÁREA DE IMPRESSÃO */}
            <div id="print-area" className="bg-white p-8 text-slate-900 font-sans space-y-6 print:p-0 print:text-black">
              <div className="text-center pb-4 border-b border-slate-200">
                <h1 className="text-xl font-extrabold tracking-tight uppercase">Igreja Videira Angola</h1>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">Ministério de Células e Discipulado</p>
                <p className="text-sm font-extrabold text-emerald-700 mt-2">RELATÓRIO OFICIAL DE CÉLULA: {minhaCelula.nome}</p>
              </div>

              {/* Ficha Geral da Célula */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50/50 p-4 rounded-xl border border-slate-100 print:bg-transparent print:border-none print:p-0">
                <div className="space-y-1">
                  <p><strong>Célula:</strong> {minhaCelula.nome}</p>
                  <p><strong>Líder Responsável:</strong> {liderMembro.nome} ({liderMembro.telefone})</p>
                  <p><strong>Anfitrião:</strong> {meuAnfitriao?.nome || 'N/A'}</p>
                  <p><strong>Supervisor (Discipulador):</strong> {membros.find(m => m.id === minhaCelula.discipuladorId)?.nome || 'Não definido'}</p>
                </div>
                <div className="space-y-1">
                  <p><strong>Bairro / Setor:</strong> {minhaCelula.bairro}</p>
                  <p><strong>Endereço de Encontro:</strong> {minhaCelula.endereco}</p>
                  <p><strong>Dia/Horário de Encontro:</strong> {minhaCelula.diaSemana}s às {minhaCelula.horario}</p>
                  <p><strong>Data de Emissão:</strong> {new Date().toLocaleDateString('pt-AO')}</p>
                </div>
              </div>

              {/* Painel de Estatísticas Acumuladas */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 border-b pb-1.5 mb-2">1. Estatísticas Acumuladas</h3>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="border border-slate-200 p-2 rounded-lg">
                    <p className="text-slate-400 font-bold uppercase text-[9px]">Reuniões</p>
                    <p className="text-base font-extrabold text-slate-800">{minhasReunioes.length}</p>
                  </div>
                  <div className="border border-slate-200 p-2 rounded-lg">
                    <p className="text-slate-400 font-bold uppercase text-[9px]">Membros</p>
                    <p className="text-base font-extrabold text-slate-800">{meusMembros.length}</p>
                  </div>
                  <div className="border border-slate-200 p-2 rounded-lg">
                    <p className="text-slate-400 font-bold uppercase text-[9px]">Conversões</p>
                    <p className="text-base font-extrabold text-emerald-600">+{minhasReunioes.reduce((acc, r) => acc + (r.decisoes || 0), 0)}</p>
                  </div>
                  <div className="border border-slate-200 p-2 rounded-lg">
                    <p className="text-slate-400 font-bold uppercase text-[9px]">Oferta Total</p>
                    <p className="text-sm font-extrabold text-slate-800">Kz {minhasReunioes.reduce((acc, r) => acc + (r.oferta || 0), 0).toLocaleString('pt-AO', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>
              </div>

              {/* Lista Completa de Membros */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 border-b pb-1.5 mb-2">2. Membros e Integrantes Cadastrados ({meusMembros.length})</h3>
                <table className="w-full text-left text-[10px] border border-slate-200 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase">
                      <th className="px-3 py-2">Nome Completo</th>
                      <th className="px-3 py-2">Função</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Contato</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {meusMembros.map(m => (
                      <tr key={m.id}>
                        <td className="px-3 py-1.5 font-bold">{m.nome}</td>
                        <td className="px-3 py-1.5 text-slate-500">{m.funcao}</td>
                        <td className="px-3 py-1.5 text-slate-500">{m.status}</td>
                        <td className="px-3 py-1.5 text-slate-500">{m.telefone}</td>
                      </tr>
                    ))}
                    {meusMembros.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-4 text-center text-slate-400">Nenhum integrante cadastrado nesta célula.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Histórico Detalhado dos Encontros */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 border-b pb-1.5 mb-2">3. Histórico Detalhado das Reuniões Realizadas</h3>
                <table className="w-full text-left text-[10px] border border-slate-200 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase">
                      <th className="px-3 py-2">Data</th>
                      <th className="px-3 py-2">Estudo Ministrado (Tema)</th>
                      <th className="px-3 py-2 text-center">Presenças</th>
                      <th className="px-3 py-2 text-center">Visitantes</th>
                      <th className="px-3 py-2 text-center">Decisões</th>
                      <th className="px-3 py-2 text-right">Oferta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {minhasReunioes.map(r => (
                      <tr key={r.id}>
                        <td className="px-3 py-1.5 font-semibold whitespace-nowrap">{r.data}</td>
                        <td className="px-3 py-1.5">{r.tema}</td>
                        <td className="px-3 py-1.5 text-center">{r.presencas.length}</td>
                        <td className="px-3 py-1.5 text-center font-bold text-blue-600">+{r.visitantes > 2 ? r.visitantes : 0}</td>
                        <td className="px-3 py-1.5 text-center font-bold text-emerald-600">+{r.decisoes}</td>
                        <td className="px-3 py-1.5 text-right font-bold">Kz {(r.oferta || 0).toLocaleString('pt-AO', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                    {minhasReunioes.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-4 text-center text-slate-400">Nenhum encontro registrado ainda para esta célula.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Assinatura */}
              <div className="mt-8 pt-6 border-t border-slate-300 flex justify-between text-[10px]">
                <div>
                  <p className="font-bold text-slate-800">Videira Angola - Supervisão de Células</p>
                  <p className="text-slate-500 mt-0.5">Relatório gerado diretamente pelo painel do líder de célula.</p>
                </div>
                <div className="text-center flex flex-col items-center">
                  <div className="w-40 border-b border-slate-400 mb-1" />
                  <p className="font-bold text-slate-900">{liderMembro.nome}</p>
                  <p className="text-slate-500 text-[8px] uppercase tracking-wider">Líder Responsável</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
