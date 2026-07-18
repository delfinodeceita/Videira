import React from 'react';
import { Shield, LogOut } from 'lucide-react';
import { PerfilSimulado, FuncaoUsuario } from '../types';
import Logo from './Logo';

interface HeaderProps {
  perfilAtivo: PerfilSimulado;
  onLogout: () => void;
}

export default function Header({ perfilAtivo, onLogout }: HeaderProps) {

  const getFuncaoBadgeColor = (funcao: FuncaoUsuario) => {
    switch (funcao) {
      case 'PASTOR':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'DISCIPULADOR':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'LIDER':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getFuncaoLabel = (funcao: FuncaoUsuario) => {
    switch (funcao) {
      case 'PASTOR': return 'Pastor';
      case 'DISCIPULADOR': return 'Discipulador (Supervisor)';
      case 'LIDER': return 'Líder de Célula';
      default: return funcao;
    }
  };

  // Descrever de forma simples a quem este perfil supervisiona ou se reporta
  const getHierarchyContext = (funcao: FuncaoUsuario) => {
    switch (funcao) {
      case 'PASTOR':
        return 'Acesso Global: Supervisiona Discipuladores, Líderes e Células';
      case 'DISCIPULADOR':
        return 'Acesso Setorial: Supervisiona Líderes e Células designadas';
      case 'LIDER':
        return 'Acesso Local: Gerencia membros e reuniões de sua célula específica';
      default:
        return 'Visualização básica';
    }
  };

  return (
    <header id="app-header" className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo e Nome da Igreja */}
        <div className="flex items-center gap-3">
          <Logo size={42} className="shadow-lg shadow-emerald-100 rounded-full" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">Igreja Videira</h1>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">Gestão de Células</p>
          </div>
        </div>

        {/* Perfil Ativo e Logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Shield className="h-4 w-4" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-700 text-xs">{perfilAtivo.nome}</span>
                <span className={`rounded-md border px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider ${getFuncaoBadgeColor(perfilAtivo.funcao)}`}>
                  {getFuncaoLabel(perfilAtivo.funcao)}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium truncate max-w-[280px]">
                {getHierarchyContext(perfilAtivo.funcao)}
              </p>
            </div>
          </div>

          {/* Botão de Sair */}
          <button
            onClick={onLogout}
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors cursor-pointer shadow-sm"
            title="Sair do Sistema"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>

      </div>
    </header>
  );
}
