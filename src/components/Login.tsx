import React, { useState } from 'react';
import { Mail, Lock, Shield, ArrowRight, UserCheck, Eye, EyeOff } from 'lucide-react';
import { PerfilSimulado, Membro } from '../types';
import { perfisSimulados, todosMembrosIniciais } from '../data/mockData';
import Logo from './Logo';

interface LoginProps {
  onLoginSuccess: (perfil: PerfilSimulado) => void;
  membros?: Membro[];
}

export default function Login({ onLoginSuccess, membros }: LoginProps) {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const inputCleaned = usernameOrEmail.trim().toLowerCase();

    // 1. Validar Administrador Principal "Pr. Hélio Alves"
    // Pode logar tanto com o ID "helio alves" quanto com o e-mail "helioalves@gmail.com"
    const isAdminUser = 
      inputCleaned === 'pr. hélio alves' || 
      inputCleaned === 'pr. helio alves' || 
      inputCleaned === 'hélio alves' || 
      inputCleaned === 'helio alves' || 
      inputCleaned === 'helioalves@gmail.com';

    if (isAdminUser) {
      if (password === 'AmordeDeus26') {
        // Encontra o perfil correspondente (Pr. Hélio Alves)
        const adminPerfil = perfisSimulados.find(p => p.id === 'p-1');
        if (adminPerfil) {
          onLoginSuccess(adminPerfil);
          return;
        }
      } else {
        setError('Senha incorreta para o administrador "Pr. Hélio Alves".');
        return;
      }
    }

    // 2. Validar outros perfis simulados por email
    // Mapear emails para os perfis
    const emailToPerfilMap: { [key: string]: string } = {
      'helioalves@gmail.com': 'p-1',
      'marcio.souza@videira.com': 'p-2',
      'helena.costa@videira.com': 'p-3',
      'ana.paula@videira.com': 'p-4',
      'bruno.santos@videira.com': 'p-5',
      'carlos.eduardo@videira.com': 'p-6',
      'roberto.silva@videira.com': 'p-7',
    };

    const targetPerfilId = emailToPerfilMap[inputCleaned];

    if (targetPerfilId) {
      const listToSearch = membros && membros.length > 0 ? membros : todosMembrosIniciais;
      const matchingMembro = listToSearch.find(m => m.email && m.email.trim().toLowerCase() === inputCleaned);
      const customPassword = matchingMembro?.senha;
      
      const isCorrectPassword = customPassword 
        ? password === customPassword 
        : (targetPerfilId === 'p-1' ? password === 'AmordeDeus26' : password === '1234');

      if (isCorrectPassword) {
        const matchingPerfil = perfisSimulados.find(p => p.id === targetPerfilId);
        if (matchingPerfil) {
          onLoginSuccess(matchingPerfil);
          return;
        }
      } else {
        setError('Senha inválida para este usuário.');
        return;
      }
    }

    // Se não encontrou o e-mail direto, vamos tentar achar nos membros do sistema
    // para dar maior flexibilidade para login com qualquer e-mail de membro simulado
    const listToSearch = membros && membros.length > 0 ? membros : todosMembrosIniciais;
    const membroCorrespondente = listToSearch.find(m => m.email && m.email.trim().toLowerCase() === inputCleaned);
    if (membroCorrespondente) {
      const correctPassword = membroCorrespondente.senha || (membroCorrespondente.id === 'm-pastor-1' ? 'AmordeDeus26' : '1234');
      if (password === correctPassword) {
        // Mapear a função do membro para algum perfil compatível ou criar um sob demanda
        let compatiblePerfil = perfisSimulados.find(p => p.membroId === membroCorrespondente.id);
        if (!compatiblePerfil) {
          compatiblePerfil = {
            id: `p-dynamic-${membroCorrespondente.id}`,
            nome: `${membroCorrespondente.nome} (${membroCorrespondente.funcao.toLowerCase()})`,
            funcao: membroCorrespondente.funcao as any,
            membroId: membroCorrespondente.id
          };
        }
        onLoginSuccess(compatiblePerfil);
        return;
      } else {
        setError('Senha incorreta para esta conta de membro.');
        return;
      }
    }

    setError('Usuário ou e-mail não cadastrado no sistema.');
  };

  const handleDemoAccess = (emailOrId: string) => {
    setUsernameOrEmail(emailOrId);
    setPassword('AmordeDeus26');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased animate-in fade-in duration-300">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo da Igreja Videira estilizada */}
        <div className="flex justify-center">
          <Logo size={72} className="shadow-xl shadow-emerald-100 rounded-full" />
        </div>

        <h2 className="mt-6 text-center text-2xl font-extrabold tracking-tight text-slate-900">
          Igreja Videira
        </h2>
        <p className="mt-2 text-center text-xs text-slate-500 font-medium">
          Sistema de Gestão de Células e Supervisão Hierárquica
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl border border-slate-100 rounded-3xl sm:px-10 space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-emerald-600" /> Acesso ao Sistema
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Faça o login com as suas credenciais cadastradas.</p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-xs font-semibold text-red-600 animate-shake">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleLogin}>
            <div>
              <label htmlFor="username" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                E-mail ou ID do Usuário
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium"
                  placeholder="Ex: helioalves@gmail.com ou Pr. Hélio Alves"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Senha
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium"
                  placeholder="Sua senha de acesso"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all cursor-pointer shadow-emerald-100"
            >
              Entrar no Sistema
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
