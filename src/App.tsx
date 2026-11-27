import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Sparkles,
  CalendarClock,
  Monitor,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Plus,
  Search,
  Copy,
  Check,
  Trash2,
  Edit3,
  LogOut,
  Rocket,
  KeyRound,
  X,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { AccountDevice, AccountRecord, AppRelease, PlanType } from './types';


function FitCorelMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" fill="none" className="shrink-0">
      <rect x="32" y="32" width="960" height="960" rx="210" fill="#1E3A2B" stroke="#4F7048" strokeWidth="28" />
      <rect x="260" y="224" width="136" height="576" rx="36" fill="#F4EFE6" />
      <rect x="442" y="224" width="322" height="152" rx="36" fill="#F4EFE6" />
      <rect x="442" y="430" width="136" height="148" rx="36" fill="#F4EFE6" />
      <circle cx="690" cy="504" r="74" fill="#B4643C" />
    </svg>
  );
}

function FitCorelWordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const txtCls = size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <div className="flex items-center gap-2.5">
      <FitCorelMark size={size === 'lg' ? 38 : 32} />
      <div>
        <div className={`font-display ${txtCls} leading-none tracking-tight`}>
          <span className="font-bold text-[#F4EFE6]">Fit</span>
          <span className="font-normal text-[#AFC0A0]">Corel</span>
        </div>
        <div className="text-[11px] text-[#AFC0A0] mt-0.5">Automação modular têxtil</div>
      </div>
    </div>
  );
}

const PLAN_LABELS: Record<PlanType, string> = {
  trial_7d: 'Teste 7 Dias',
  mensal: 'Mensal',
  trimestral: 'Trimestral',
  anual: 'Anual',
  vitalicio: 'Vitalício',
};

function generatePassword(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function addDaysISO(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 59, 0);
  return d.toISOString();
}

function toDateInputValue(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatDateBR(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('pt-BR');
}

function formatDateTimeBR(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function daysRemaining(acc: AccountRecord): number {
  if (acc.plan_type === 'vitalicio') return 9999;
  const diff = new Date(acc.expires_at).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

function isExpired(acc: AccountRecord): boolean {
  if (acc.plan_type === 'vitalicio') return false;
  return new Date(acc.expires_at).getTime() < Date.now();
}

const DEMO_ACCOUNTS: AccountRecord[] = [
  {
    id: 'demo-1',
    email: 'estamparia.norte@gmail.com',
    client_name: 'Estamparia Norte Fardamentos',
    phone: '(87) 99911-2233',
    plan_type: 'mensal',
    status: 'active',
    expires_at: addDaysISO(new Date(), 24),
    max_pcs: 2,
    notes: 'Cliente mensal recorrente',
    created_at: addDaysISO(new Date(), -35),
    updated_at: new Date().toISOString(),
    account_devices: [
      {
        id: 'dev-1',
        account_id: 'demo-1',
        machine_id: 'A4F91C882E10B774D3209E11',
        pc_name: 'DESKTOP-ARTE-01',
        os_info: 'Windows 11 (AMD64)',
        app_version: '7.1.0',
        first_seen_at: addDaysISO(new Date(), -30),
        last_seen_at: new Date().toISOString(),
        login_count: 42,
      },
      {
        id: 'dev-2',
        account_id: 'demo-1',
        machine_id: '9C201B7E4F812AA0312C5D08',
        pc_name: 'PC-SUBLIMACAO-02',
        os_info: 'Windows 10 (AMD64)',
        app_version: '7.1.0',
        first_seen_at: addDaysISO(new Date(), -12),
        last_seen_at: addDaysISO(new Date(), -1),
        login_count: 11,
      },
    ],
  },
  {
    id: 'demo-2',
    email: 'sportwear.pe@hotmail.com',
    client_name: 'SportWear PE (Teste)',
    phone: '(81) 98822-4455',
    plan_type: 'trial_7d',
    status: 'active',
    expires_at: addDaysISO(new Date(), 5),
    max_pcs: 1,
    notes: 'Teste grátis gerado pelo WhatsApp',
    created_at: addDaysISO(new Date(), -2),
    updated_at: new Date().toISOString(),
    account_devices: [
      {
        id: 'dev-3',
        account_id: 'demo-2',
        machine_id: '7B112D4409EF1120CC89A310',
        pc_name: 'NOTEBOOK-DESIGNER',
        os_info: 'Windows 11 (AMD64)',
        app_version: '7.1.0',
        first_seen_at: addDaysISO(new Date(), -2),
        last_seen_at: new Date().toISOString(),
        login_count: 4,
      },
    ],
  },
  {
    id: 'demo-3',
    email: 'grafica.silva@gmail.com',
    client_name: 'Gráfica Silva',
    phone: '(87) 99100-3344',
    plan_type: 'trial_7d',
    status: 'active',
    expires_at: addDaysISO(new Date(), -3),
    max_pcs: 1,
    notes: 'Teste expirado aguardando fechamento',
    created_at: addDaysISO(new Date(), -10),
    updated_at: new Date().toISOString(),
    account_devices: [],
  },
];

const DEMO_RELEASES: AppRelease[] = [
  {
    id: 'rel-1',
    version: '7.1.0',
    download_url: 'https://exemplo.com/downloads/FitCorel_v7_1_0.zip',
    release_notes: 'Sistema de login com log de PCs, verificação de atualização ao iniciar e tela de Visão Geral.',
    mandatory: false,
    active: true,
    published_at: new Date().toISOString(),
  },
];

export default function App() {
  const [demoMode, setDemoMode] = useState(!isSupabaseConfigured);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'contas' | 'atualizacoes'>('contas');
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [releases, setReleases] = useState<AppRelease[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'trial' | 'expired' | 'blocked'>('all');

  // Modais
  const [showCreateModal, setShowCreateModal] = useState<'trial' | 'full' | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    client_name: string;
    email: string;
    password: string;
    expires_at: string;
    plan_type: PlanType;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const [devicesModalAcc, setDevicesModalAcc] = useState<AccountRecord | null>(null);
  const [editModalAcc, setEditModalAcc] = useState<AccountRecord | null>(null);
  const [showReleaseModal, setShowReleaseModal] = useState(false);

  // Form criar conta / teste
  const [fName, setFName] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fPassword, setFPassword] = useState('');
  const [fPlan, setFPlan] = useState<PlanType>('trial_7d');
  const [fExpiresDate, setFExpiresDate] = useState('');
  const [fMaxPcs, setFMaxPcs] = useState(1);
  const [fNotes, setFNotes] = useState('');

  // Form editar conta
  const [ePlan, setEPlan] = useState<PlanType>('mensal');
  const [eExpiresDate, setEExpiresDate] = useState('');
  const [eMaxPcs, setEMaxPcs] = useState(2);
  const [eStatus, setEStatus] = useState<'active' | 'blocked'>('active');
  const [eNewPassword, setENewPassword] = useState('');
  const [eNotes, setENotes] = useState('');

  // Form nova versao
  const [rVersion, setRVersion] = useState('');
  const [rUrl, setRUrl] = useState('');
  const [rNotes, setRNotes] = useState('');
  const [rMandatory, setRMandatory] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!supabase) {
      setAccounts(DEMO_ACCOUNTS);
      setReleases(DEMO_RELEASES);
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user?.email ?? null);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSessionEmail(sess?.user?.email ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const loadData = async () => {
    if (demoMode || !supabase) return;
    setLoadingData(true);
    try {
      const [{ data: accData, error: accErr }, { data: relData, error: relErr }] = await Promise.all([
        supabase
          .from('accounts')
          .select('*, account_devices(*)')
          .order('created_at', { ascending: false }),
        supabase
          .from('app_releases')
          .select('*')
          .order('published_at', { ascending: false }),
      ]);
      if (accErr) throw accErr;
      if (relErr) throw relErr;
      setAccounts((accData as AccountRecord[]) || []);
      setReleases((relData as AppRelease[]) || []);
    } catch (err: any) {
      showToast(`Erro ao carregar dados: ${err.message || err}`);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (sessionEmail && !demoMode) {
      loadData();
    }
  }, [sessionEmail, demoMode]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!supabase) {
      setDemoMode(true);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    if (error) {
      setLoginError('E-mail ou senha de administrador inválidos.');
    }
  };

  const handleLogout = async () => {
    if (supabase && !demoMode) {
      await supabase.auth.signOut();
    }
    setSessionEmail(null);
    if (!isSupabaseConfigured) setDemoMode(false);
  };

  const openCreateModal = (mode: 'trial' | 'full') => {
    setCreatedCredentials(null);
    setCopiedCreds(false);
    setFName('');
    setFEmail('');
    setFPhone('');
    setFPassword(generatePassword(8));
    setFNotes('');
    if (mode === 'trial') {
      setFPlan('trial_7d');
      setFExpiresDate(toDateInputValue(addDaysISO(new Date(), 7)));
      setFMaxPcs(1);
    } else {
      setFPlan('mensal');
      setFExpiresDate(toDateInputValue(addDaysISO(new Date(), 30)));
      setFMaxPcs(2);
    }
    setShowCreateModal(mode);
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const expIso = fExpiresDate
      ? new Date(`${fExpiresDate}T23:59:59`).toISOString()
      : addDaysISO(new Date(), fPlan === 'trial_7d' ? 7 : 30);

    if (demoMode || !supabase) {
      const novo: AccountRecord = {
        id: `demo-${Date.now()}`,
        email: fEmail.trim().toLowerCase(),
        client_name: fName.trim(),
        phone: fPhone.trim(),
        plan_type: fPlan,
        status: 'active',
        expires_at: expIso,
        max_pcs: Math.max(1, Number(fMaxPcs) || 1),
        notes: fNotes.trim(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        account_devices: [],
      };
      setAccounts((prev) => [novo, ...prev]);
      setCreatedCredentials({
        client_name: novo.client_name,
        email: novo.email,
        password: fPassword,
        expires_at: novo.expires_at,
        plan_type: novo.plan_type,
      });
      showToast('Conta criada com sucesso (modo demonstração).');
      return;
    }

    try {
      const { error } = await supabase.rpc('admin_create_account', {
        p_email: fEmail.trim().toLowerCase(),
        p_password: fPassword.trim(),
        p_client_name: fName.trim(),
        p_phone: fPhone.trim(),
        p_plan_type: fPlan,
        p_expires_at: expIso,
        p_max_pcs: Math.max(1, Number(fMaxPcs) || 1),
        p_notes: fNotes.trim(),
      });
      if (error) throw error;
      setCreatedCredentials({
        client_name: fName.trim(),
        email: fEmail.trim().toLowerCase(),
        password: fPassword.trim(),
        expires_at: expIso,
        plan_type: fPlan,
      });
      await loadData();
      showToast('Conta criada com sucesso!');
    } catch (err: any) {
      alert(`Erro ao criar conta: ${err.message || err}`);
    }
  };

  const handleQuickRenew = async (acc: AccountRecord, days: number, newPlan?: PlanType) => {
    const base = isExpired(acc) ? new Date() : new Date(acc.expires_at);
    const nextIso = addDaysISO(base, days);
    const planToSet = newPlan || (acc.plan_type === 'trial_7d' && days >= 30 ? 'mensal' : acc.plan_type);

    if (demoMode || !supabase) {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === acc.id
            ? { ...a, expires_at: nextIso, plan_type: planToSet, status: 'active', updated_at: new Date().toISOString() }
            : a,
        ),
      );
      showToast(`Plano de ${acc.client_name} renovado por +${days} dias!`);
      return;
    }

    const { error } = await supabase
      .from('accounts')
      .update({ expires_at: nextIso, plan_type: planToSet, status: 'active' })
      .eq('id', acc.id);
    if (error) {
      alert(`Erro ao renovar: ${error.message}`);
      return;
    }
    await loadData();
    showToast(`Plano de ${acc.client_name} renovado (+${days} dias)!`);
  };

  const openEditModal = (acc: AccountRecord) => {
    setEditModalAcc(acc);
    setEPlan(acc.plan_type);
    setEExpiresDate(toDateInputValue(acc.expires_at));
    setEMaxPcs(acc.max_pcs);
    setEStatus(acc.status);
    setENewPassword('');
    setENotes(acc.notes || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalAcc) return;
    const expIso = eExpiresDate
      ? new Date(`${eExpiresDate}T23:59:59`).toISOString()
      : editModalAcc.expires_at;

    if (demoMode || !supabase) {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === editModalAcc.id
            ? { ...a, plan_type: ePlan, expires_at: expIso, max_pcs: eMaxPcs, status: eStatus, notes: eNotes }
            : a,
        ),
      );
      setEditModalAcc(null);
      showToast('Conta atualizada!');
      return;
    }

    const { error } = await supabase
      .from('accounts')
      .update({
        plan_type: ePlan,
        expires_at: expIso,
        max_pcs: Math.max(1, Number(eMaxPcs) || 1),
        status: eStatus,
        notes: eNotes.trim(),
      })
      .eq('id', editModalAcc.id);
    if (error) {
      alert(`Erro ao salvar alterações: ${error.message}`);
      return;
    }
    if (eNewPassword.trim().length >= 4) {
      const { error: pwErr } = await supabase.rpc('admin_update_account_password', {
        p_account_id: editModalAcc.id,
        p_new_password: eNewPassword.trim(),
      });
      if (pwErr) alert(`Conta salva, mas houve erro ao alterar a senha: ${pwErr.message}`);
    }
    setEditModalAcc(null);
    await loadData();
    showToast('Conta atualizada com sucesso!');
  };

  const handleToggleBlock = async (acc: AccountRecord) => {
    const nextStatus = acc.status === 'active' ? 'blocked' : 'active';
    if (demoMode || !supabase) {
      setAccounts((prev) => prev.map((a) => (a.id === acc.id ? { ...a, status: nextStatus } : a)));
      showToast(nextStatus === 'blocked' ? 'Conta bloqueada.' : 'Conta reativada.');
      return;
    }
    const { error } = await supabase.from('accounts').update({ status: nextStatus }).eq('id', acc.id);
    if (error) {
      alert(error.message);
      return;
    }
    await loadData();
    showToast(nextStatus === 'blocked' ? 'Conta bloqueada.' : 'Conta reativada.');
  };

  const handleDeleteAccount = async (acc: AccountRecord) => {
    if (!confirm(`Deseja excluir permanentemente a conta de "${acc.client_name}"?`)) return;
    if (demoMode || !supabase) {
      setAccounts((prev) => prev.filter((a) => a.id !== acc.id));
      showToast('Conta excluída.');
      return;
    }
    const { error } = await supabase.from('accounts').delete().eq('id', acc.id);
    if (error) {
      alert(error.message);
      return;
    }
    await loadData();
    showToast('Conta excluída.');
  };

  const handleRemoveDevice = async (acc: AccountRecord, dev: AccountDevice) => {
    if (!confirm(`Remover o PC "${dev.pc_name}" do log desta conta?`)) return;
    if (demoMode || !supabase) {
      const updated = accounts.map((a) =>
        a.id === acc.id
          ? { ...a, account_devices: (a.account_devices || []).filter((d) => d.id !== dev.id) }
          : a,
      );
      setAccounts(updated);
      setDevicesModalAcc(updated.find((a) => a.id === acc.id) || null);
      showToast('PC removido do log.');
      return;
    }
    const { error } = await supabase.from('account_devices').delete().eq('id', dev.id);
    if (error) {
      alert(error.message);
      return;
    }
    await loadData();
    setDevicesModalAcc((prev) =>
      prev ? { ...prev, account_devices: (prev.account_devices || []).filter((d) => d.id !== dev.id) } : null,
    );
    showToast('PC removido e vaga liberada!');
  };

  const handlePublishRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rVersion.trim()) return;
    if (demoMode || !supabase) {
      const nova: AppRelease = {
        id: `rel-${Date.now()}`,
        version: rVersion.trim(),
        download_url: rUrl.trim(),
        release_notes: rNotes.trim(),
        mandatory: rMandatory,
        active: true,
        published_at: new Date().toISOString(),
      };
      setReleases((prev) => [nova, ...prev]);
      setShowReleaseModal(false);
      setRVersion('');
      setRUrl('');
      setRNotes('');
      setRMandatory(false);
      showToast(`Versão v${nova.version} publicada!`);
      return;
    }
    const { error } = await supabase.from('app_releases').insert({
      version: rVersion.trim(),
      download_url: rUrl.trim(),
      release_notes: rNotes.trim(),
      mandatory: rMandatory,
      active: true,
    });
    if (error) {
      alert(`Erro ao publicar versão: ${error.message}`);
      return;
    }
    setShowReleaseModal(false);
    setRVersion('');
    setRUrl('');
    setRNotes('');
    setRMandatory(false);
    await loadData();
    showToast('Nova versão publicada!');
  };

  const handleToggleReleaseActive = async (rel: AppRelease) => {
    if (demoMode || !supabase) {
      setReleases((prev) => prev.map((r) => (r.id === rel.id ? { ...r, active: !r.active } : r)));
      return;
    }
    await supabase.from('app_releases').update({ active: !rel.active }).eq('id', rel.id);
    await loadData();
  };

  const handleDeleteRelease = async (rel: AppRelease) => {
    if (!confirm(`Excluir a versão v${rel.version}?`)) return;
    if (demoMode || !supabase) {
      setReleases((prev) => prev.filter((r) => r.id !== rel.id));
      return;
    }
    await supabase.from('app_releases').delete().eq('id', rel.id);
    await loadData();
  };

  const copyWhatsAppMessage = () => {
    if (!createdCredentials) return;
    const msg = [
      `Olá, ${createdCredentials.client_name}!`,
      `Seu acesso ao *FitCorel* (${PLAN_LABELS[createdCredentials.plan_type]}) está liberado:`,
      ``,
      `E-mail: ${createdCredentials.email}`,
      `Senha: ${createdCredentials.password}`,
      `Válido até: ${formatDateBR(createdCredentials.expires_at)}`,
    ].join('\n');
    navigator.clipboard.writeText(msg);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2500);
  };

  const kpis = useMemo(() => {
    let ativas = 0;
    let testes = 0;
    let vencidasOuBloq = 0;
    let totalPcs = 0;
    for (const a of accounts) {
      const devs = a.account_devices?.length || 0;
      totalPcs += devs;
      if (a.status === 'blocked' || isExpired(a)) {
        vencidasOuBloq += 1;
      } else {
        ativas += 1;
        if (a.plan_type === 'trial_7d') testes += 1;
      }
    }
    return { total: accounts.length, ativas, testes, vencidasOuBloq, totalPcs };
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((a) => {
      if (q) {
        const hay = `${a.client_name} ${a.email} ${a.phone} ${a.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const exp = isExpired(a);
      if (statusFilter === 'active') return a.status === 'active' && !exp;
      if (statusFilter === 'trial') return a.plan_type === 'trial_7d' && a.status === 'active' && !exp;
      if (statusFilter === 'expired') return a.status === 'active' && exp;
      if (statusFilter === 'blocked') return a.status === 'blocked';
      return true;
    });
  }, [accounts, search, statusFilter]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1E3A2B] text-slate-200">
        Carregando painel...
      </div>
    );
  }

  // Tela de Login do Administrador
  if (!sessionEmail && !demoMode) {
    return (
      <div className="min-h-screen bg-[#1E3A2B] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FAF7F2] rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-[#1E3A2B] px-7 py-6 text-[#F4EFE6]">
            <FitCorelWordmark size="lg" />
            <p className="text-[#AFC0A0] text-xs mt-3">Peças que se encaixam. Processos que fluem.</p>
          </div>
          <form onSubmit={handleAdminLogin} className="p-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">E-mail do Administrador</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@seudominio.com"
                className="w-full px-3.5 py-2.5 border border-[#DDD0B8] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F7048]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Senha</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 border border-[#DDD0B8] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F7048]"
              />
            </div>
            {loginError && <p className="text-xs font-semibold text-red-600">{loginError}</p>}
            <button
              type="submit"
              className="w-full bg-[#4F7048] hover:bg-[#3E5A38] text-white font-semibold py-2.5 rounded-lg text-sm transition"
            >
              Entrar no Painel
            </button>
            <button
              type="button"
              onClick={() => {
                setAccounts(DEMO_ACCOUNTS);
                setReleases(DEMO_RELEASES);
                setDemoMode(true);
              }}
              className="w-full bg-slate-100 hover:bg-slate-200 text-[#1B1E1A] font-medium py-2 rounded-lg text-xs transition"
            >
              Visualizar em Modo Demonstração
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F4EFE6] text-[#1B1E1A]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1E3A2B] text-slate-200 flex flex-col shrink-0">
        <div className="px-5 py-6 border-b border-[#2D523E]">
          <FitCorelWordmark size="md" />
        </div>

        <nav className="p-3 space-y-1 flex-1">
          <button
            onClick={() => setActiveTab('contas')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
              activeTab === 'contas' ? 'bg-[#4F7048] text-[#F4EFE6]' : 'text-slate-300 hover:bg-[#284B38]'
            }`}
          >
            <Users className="w-4 h-4" /> Contas & Log de PCs
          </button>
          <button
            onClick={() => setActiveTab('atualizacoes')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
              activeTab === 'atualizacoes' ? 'bg-[#4F7048] text-[#F4EFE6]' : 'text-slate-300 hover:bg-[#284B38]'
            }`}
          >
            <Rocket className="w-4 h-4" /> Atualizações do App
          </button>
        </nav>

        <div className="p-4 border-t border-[#2D523E] space-y-2">
          {demoMode ? (
            <div className="text-xs bg-amber-500/20 text-amber-300 px-3 py-2 rounded-lg border border-amber-500/30">
              Modo Demonstração ativo (conecte ao Supabase para salvar em nuvem).
            </div>
          ) : (
            <div className="text-xs text-[#7A8476] truncate px-1">{sessionEmail}</div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-[#284B38] hover:bg-[#335C45] text-slate-200 text-xs font-semibold py-2 rounded-lg transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#FAF7F2] border-b border-[#DDD0B8] px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1B1E1A]">
              {activeTab === 'contas' ? 'Gerenciamento de Contas e Licenças' : 'Atualizações do Aplicativo Desktop'}
            </h2>
            <p className="text-xs text-[#5C6459] mt-0.5">
              {activeTab === 'contas'
                ? 'Gere testes gratuitos de 7 dias, renove planos, defina datas de vencimento e acompanhe quantos PCs usam cada conta.'
                : 'Publique novas versões do FitCorel para notificar os usuários automaticamente ao abrir o sistema.'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {activeTab === 'contas' ? (
              <>
                <button
                  onClick={() => openCreateModal('trial')}
                  className="flex items-center gap-2 bg-[#B4643C] hover:bg-[#995330] text-[#F4EFE6] px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition"
                >
                  <Sparkles className="w-4 h-4" /> Gerar Teste Grátis (7 dias)
                </button>
                <button
                  onClick={() => openCreateModal('full')}
                  className="flex items-center gap-2 bg-[#4F7048] hover:bg-[#3E5A38] text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition"
                >
                  <Plus className="w-4 h-4" /> Nova Conta
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowReleaseModal(true)}
                className="flex items-center gap-2 bg-[#4F7048] hover:bg-[#3E5A38] text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition"
              >
                <Plus className="w-4 h-4" /> Publicar Nova Versão
              </button>
            )}
            {!demoMode && (
              <button
                onClick={loadData}
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-[#1B1E1A] rounded-lg transition"
                title="Atualizar dados"
              >
                <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#1E3A2B] text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {toast}
          </div>
        )}

        <div className="p-8 space-y-6 overflow-y-auto">
          {activeTab === 'contas' ? (
            <>
              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] p-4">
                  <div className="text-xs font-semibold text-[#5C6459] uppercase">Total de Contas</div>
                  <div className="text-2xl font-bold text-[#1B1E1A] mt-1">{kpis.total}</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] p-4 border-t-4 border-t-[#4F7048]">
                  <div className="text-xs font-semibold text-[#5C6459] uppercase">Contas Ativas</div>
                  <div className="text-2xl font-bold text-[#4F7048] mt-1">{kpis.ativas}</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] p-4 border-t-4 border-t-[#B4643C]">
                  <div className="text-xs font-semibold text-[#5C6459] uppercase">Testes 7 Dias Ativos</div>
                  <div className="text-2xl font-bold text-[#1E3A2B] mt-1">{kpis.testes}</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] p-4 border-t-4 border-t-red-500">
                  <div className="text-xs font-semibold text-[#5C6459] uppercase">Vencidas / Bloqueadas</div>
                  <div className="text-2xl font-bold text-red-600 mt-1">{kpis.vencidasOuBloq}</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] p-4 border-t-4 border-t-[#1E3A2B]">
                  <div className="text-xs font-semibold text-[#5C6459] uppercase">PCs Registrados</div>
                  <div className="text-2xl font-bold text-[#1E3A2B] mt-1">{kpis.totalPcs}</div>
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="w-4 h-4 text-[#7A8476] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por cliente, e-mail ou telefone..."
                    className="w-full pl-9 pr-3 py-2 border border-[#DDD0B8] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4F7048]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ['all', 'Todas'],
                    ['active', 'Ativas'],
                    ['trial', 'Teste 7d'],
                    ['expired', 'Vencidas'],
                    ['blocked', 'Bloqueadas'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setStatusFilter(key as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        statusFilter === key
                          ? 'bg-[#4F7048] text-[#F4EFE6]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabela de Contas */}
              <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F4EFE6] border-b border-[#DDD0B8] text-xs font-semibold text-[#5C6459] uppercase">
                        <th className="px-4 py-3">Cliente / E-mail</th>
                        <th className="px-4 py-3">Plano</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Vencimento</th>
                        <th className="px-4 py-3">PCs Usados (Log)</th>
                        <th className="px-4 py-3 text-right">Renovar / Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE3D5] text-sm">
                      {filteredAccounts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-[#7A8476]">
                            Nenhuma conta encontrada com os filtros atuais.
                          </td>
                        </tr>
                      ) : (
                        filteredAccounts.map((acc) => {
                          const exp = isExpired(acc);
                          const days = daysRemaining(acc);
                          const pcsCount = acc.account_devices?.length || 0;
                          const pcsAlert = pcsCount >= acc.max_pcs && acc.max_pcs > 0;

                          return (
                            <tr key={acc.id} className="hover:bg-[#F4EFE6]/70">
                              <td className="px-4 py-3.5">
                                <div className="font-semibold text-[#1B1E1A]">{acc.client_name}</div>
                                <div className="text-xs text-[#5C6459]">{acc.email}</div>
                                {acc.phone && <div className="text-xs text-[#7A8476]">{acc.phone}</div>}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-[#1B1E1A]">
                                  {PLAN_LABELS[acc.plan_type]}
                                </span>
                              </td>
                              <td className="px-4 py-3.5">
                                {acc.status === 'blocked' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                    <ShieldAlert className="w-3.5 h-3.5" /> Bloqueada
                                  </span>
                                ) : exp ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                                    <Clock className="w-3.5 h-3.5" /> Expirada
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                    <ShieldCheck className="w-3.5 h-3.5" /> Ativa
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                {acc.plan_type === 'vitalicio' ? (
                                  <span className="text-xs font-semibold text-indigo-600">Sem vencimento</span>
                                ) : (
                                  <>
                                    <div className="font-medium text-[#1B1E1A]">{formatDateBR(acc.expires_at)}</div>
                                    <div className={`text-xs ${exp ? 'text-red-600 font-semibold' : days <= 3 ? 'text-amber-600 font-semibold' : 'text-[#7A8476]'}`}>
                                      {exp ? `Venceu há ${Math.abs(days)} dia(s)` : `${days} dia(s) restante(s)`}
                                    </div>
                                  </>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  onClick={() => setDevicesModalAcc(acc)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                                    pcsAlert
                                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                      : 'bg-[#E8EFE4] text-[#1E3A2B] border-[#AFC0A0] hover:bg-[#DCE7D6]'
                                  }`}
                                >
                                  <Monitor className="w-3.5 h-3.5" />
                                  {pcsCount} / {acc.max_pcs} PC(s)
                                </button>
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleQuickRenew(acc, 7)}
                                    className="px-2 py-1 text-xs font-semibold rounded bg-[#EAE3D5] text-[#1E3A2B] hover:bg-[#DDD0B8] border border-[#DDD0B8]"
                                    title="Adicionar +7 dias"
                                  >
                                    +7d
                                  </button>
                                  <button
                                    onClick={() => handleQuickRenew(acc, 30, 'mensal')}
                                    className="px-2 py-1 text-xs font-semibold rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                    title="Renovar +30 dias"
                                  >
                                    +30d
                                  </button>
                                  <button
                                    onClick={() => handleQuickRenew(acc, 365, 'anual')}
                                    className="px-2 py-1 text-xs font-semibold rounded bg-[#E8EFE4] text-[#1E3A2B] hover:bg-[#DCE7D6] border border-[#AFC0A0]"
                                    title="Renovar +1 ano"
                                  >
                                    +1 ano
                                  </button>
                                  <button
                                    onClick={() => openEditModal(acc)}
                                    className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[#1B1E1A]"
                                    title="Definir vencimento / editar conta"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleToggleBlock(acc)}
                                    className={`p-1.5 rounded ${
                                      acc.status === 'active'
                                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                    }`}
                                    title={acc.status === 'active' ? 'Bloquear conta' : 'Reativar conta'}
                                  >
                                    {acc.status === 'active' ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAccount(acc)}
                                    className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600"
                                    title="Excluir conta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* Aba Atualizacoes do App */
            <div className="bg-[#FAF7F2] rounded-xl border border-[#DDD0B8] overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-[#DDD0B8] flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#1B1E1A]">Versões Publicadas</h3>
                  <p className="text-xs text-[#5C6459]">
                    A versão ativa mais recente é exibida automaticamente quando o cliente inicia o aplicativo FitCorel.
                  </p>
                </div>
              </div>
              <div className="divide-y divide-[#EAE3D5]">
                {releases.length === 0 ? (
                  <div className="p-8 text-center text-[#7A8476] text-sm">Nenhuma versão cadastrada ainda.</div>
                ) : (
                  releases.map((rel) => (
                    <div key={rel.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-[#1B1E1A]">v{rel.version}</span>
                          {rel.active ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                              Ativa
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-[#5C6459]">
                              Inativa
                            </span>
                          )}
                          {rel.mandatory && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                              Obrigatória
                            </span>
                          )}
                          <span className="text-xs text-[#7A8476]">• {formatDateTimeBR(rel.published_at)}</span>
                        </div>
                        <p className="text-sm text-slate-600 whitespace-pre-line">{rel.release_notes}</p>
                        {rel.download_url && (
                          <a
                            href={rel.download_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-xs text-[#1E3A2B] hover:underline break-all"
                          >
                            {rel.download_url}
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleReleaseActive(rel)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#1B1E1A]"
                        >
                          {rel.active ? 'Desativar' : 'Ativar'}
                        </button>
                        <button
                          onClick={() => handleDeleteRelease(rel)}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL CRIAR CONTA / TESTE 7 DIAS */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#1E3A2B]/60 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-[#1E3A2B] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {showCreateModal === 'trial' ? '⚡ Gerar Teste Gratuito de 7 Dias' : '➕ Criar Nova Conta'}
              </h3>
              <button onClick={() => setShowCreateModal(null)} className="text-[#7A8476] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdCredentials ? (
              <div className="p-6 space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-900 space-y-1">
                  <div className="font-bold text-emerald-700">Acesso criado com sucesso!</div>
                  <div><strong>Cliente:</strong> {createdCredentials.client_name}</div>
                  <div><strong>E-mail:</strong> {createdCredentials.email}</div>
                  <div><strong>Senha:</strong> {createdCredentials.password}</div>
                  <div><strong>Vencimento:</strong> {formatDateBR(createdCredentials.expires_at)}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={copyWhatsAppMessage}
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg text-sm"
                  >
                    {copiedCreds ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedCreds ? 'Copiado para WhatsApp!' : 'Copiar Mensagem para WhatsApp'}
                  </button>
                  <button
                    onClick={() => setShowCreateModal(null)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#1B1E1A] font-semibold rounded-lg text-sm"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateAccount} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Nome do Cliente *</label>
                    <input
                      required
                      value={fName}
                      onChange={(e) => setFName(e.target.value)}
                      placeholder="Ex: Estamparia Central"
                      className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">WhatsApp / Telefone</label>
                    <input
                      value={fPhone}
                      onChange={(e) => setFPhone(e.target.value)}
                      placeholder="(87) 99999-0000"
                      className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">E-mail de Login *</label>
                    <input
                      type="email"
                      required
                      value={fEmail}
                      onChange={(e) => setFEmail(e.target.value)}
                      placeholder="cliente@email.com"
                      className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Senha *</label>
                    <div className="flex gap-1.5">
                      <input
                        required
                        value={fPassword}
                        onChange={(e) => setFPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setFPassword(generatePassword(8))}
                        className="px-2.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold"
                        title="Gerar outra senha"
                      >
                        🎲
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Plano</label>
                    <select
                      value={fPlan}
                      onChange={(e) => {
                        const p = e.target.value as PlanType;
                        setFPlan(p);
                        if (p === 'trial_7d') setFExpiresDate(toDateInputValue(addDaysISO(new Date(), 7)));
                        if (p === 'mensal') setFExpiresDate(toDateInputValue(addDaysISO(new Date(), 30)));
                        if (p === 'trimestral') setFExpiresDate(toDateInputValue(addDaysISO(new Date(), 90)));
                        if (p === 'anual') setFExpiresDate(toDateInputValue(addDaysISO(new Date(), 365)));
                      }}
                      className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                    >
                      <option value="trial_7d">Teste 7 Dias</option>
                      <option value="mensal">Mensal</option>
                      <option value="trimestral">Trimestral</option>
                      <option value="anual">Anual</option>
                      <option value="vitalicio">Vitalício</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Vencimento</label>
                    <input
                      type="date"
                      value={fExpiresDate}
                      onChange={(e) => setFExpiresDate(e.target.value)}
                      className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Limite de PCs</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={fMaxPcs}
                      onChange={(e) => setFMaxPcs(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Observações</label>
                  <input
                    value={fNotes}
                    onChange={(e) => setFNotes(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#1B1E1A] font-semibold rounded-lg text-sm"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#4F7048] hover:bg-[#3E5A38] text-white font-semibold rounded-lg text-sm"
                  >
                    {showCreateModal === 'trial' ? 'Gerar Teste de 7 Dias' : 'Criar Conta'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL LOG DE PCS USADOS PELA CONTA */}
      {devicesModalAcc && (
        <div className="fixed inset-0 z-50 bg-[#1E3A2B]/60 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden">
            <div className="bg-[#1E3A2B] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-[#AFC0A0]" />
                  Log de PCs — {devicesModalAcc.client_name}
                </h3>
                <p className="text-xs text-[#7A8476] mt-0.5">
                  {devicesModalAcc.email} • {(devicesModalAcc.account_devices || []).length} de {devicesModalAcc.max_pcs} PC(s) utilizados
                </p>
              </div>
              <button onClick={() => setDevicesModalAcc(null)} className="text-[#7A8476] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {(devicesModalAcc.account_devices || []).length === 0 ? (
                <div className="text-center py-10 text-[#7A8476] text-sm">
                  Esta conta ainda não foi utilizada em nenhum computador.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F4EFE6] border-b border-[#DDD0B8] text-xs font-semibold text-[#5C6459] uppercase">
                      <th className="px-3 py-2.5">Computador / ID</th>
                      <th className="px-3 py-2.5">Sistema / App</th>
                      <th className="px-3 py-2.5">Primeiro Acesso</th>
                      <th className="px-3 py-2.5">Último Acesso</th>
                      <th className="px-3 py-2.5 text-center">Logins</th>
                      <th className="px-3 py-2.5 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE3D5]">
                    {(devicesModalAcc.account_devices || []).map((dev) => (
                      <tr key={dev.id}>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-[#1B1E1A]">{dev.pc_name}</div>
                          <div className="text-xs font-mono text-[#7A8476]">{dev.machine_id}</div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="text-xs text-[#1B1E1A]">{dev.os_info || '-'}</div>
                          <div className="text-xs text-[#1E3A2B] font-semibold">v{dev.app_version || '-'}</div>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-600">{formatDateTimeBR(dev.first_seen_at)}</td>
                        <td className="px-3 py-3 text-xs text-slate-600">{formatDateTimeBR(dev.last_seen_at)}</td>
                        <td className="px-3 py-3 text-center font-bold text-[#1B1E1A]">{dev.login_count}</td>
                        <td className="px-3 py-3 text-right">
                          <button
                            onClick={() => handleRemoveDevice(devicesModalAcc, dev)}
                            className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                          >
                            Liberar PC
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CONTA / DEFINIR VENCIMENTO */}
      {editModalAcc && (
        <div className="fixed inset-0 z-50 bg-[#1E3A2B]/60 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#1E3A2B] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#AFC0A0]" />
                Editar Conta & Vencimento
              </h3>
              <button onClick={() => setEditModalAcc(null)} className="text-[#7A8476] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="text-xs bg-[#F4EFE6] border border-[#DDD0B8] rounded-lg p-3">
                <div className="font-bold text-[#1B1E1A]">{editModalAcc.client_name}</div>
                <div className="text-[#5C6459]">{editModalAcc.email}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Plano</label>
                  <select
                    value={ePlan}
                    onChange={(e) => setEPlan(e.target.value as PlanType)}
                    className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                  >
                    <option value="trial_7d">Teste 7 Dias</option>
                    <option value="mensal">Mensal</option>
                    <option value="trimestral">Trimestral</option>
                    <option value="anual">Anual</option>
                    <option value="vitalicio">Vitalício</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Data de Vencimento</label>
                  <input
                    type="date"
                    value={eExpiresDate}
                    onChange={(e) => setEExpiresDate(e.target.value)}
                    className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Limite de PCs</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={eMaxPcs}
                    onChange={(e) => setEMaxPcs(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Status</label>
                  <select
                    value={eStatus}
                    onChange={(e) => setEStatus(e.target.value as 'active' | 'blocked')}
                    className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                  >
                    <option value="active">Ativa</option>
                    <option value="blocked">Bloqueada</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B1E1A] mb-1 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5" /> Redefinir Senha (deixe em branco para manter)
                </label>
                <input
                  value={eNewPassword}
                  onChange={(e) => setENewPassword(e.target.value)}
                  placeholder="Nova senha (opcional)"
                  className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Observações</label>
                <input
                  value={eNotes}
                  onChange={(e) => setENotes(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalAcc(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#1B1E1A] font-semibold rounded-lg text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#4F7048] hover:bg-[#3E5A38] text-white font-semibold rounded-lg text-sm"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PUBLICAR NOVA VERSAO */}
      {showReleaseModal && (
        <div className="fixed inset-0 z-50 bg-[#1E3A2B]/60 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#1E3A2B] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">🚀 Publicar Nova Versão</h3>
              <button onClick={() => setShowReleaseModal(false)} className="text-[#7A8476] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePublishRelease} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Número da Versão *</label>
                <input
                  required
                  value={rVersion}
                  onChange={(e) => setRVersion(e.target.value)}
                  placeholder="Ex: 7.2.0"
                  className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Link de Download *</label>
                <input
                  type="url"
                  required
                  value={rUrl}
                  onChange={(e) => setRUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1B1E1A] mb-1">Notas da Atualização</label>
                <textarea
                  rows={4}
                  value={rNotes}
                  onChange={(e) => setRNotes(e.target.value)}
                  placeholder="Descreva as novidades e correções..."
                  className="w-full px-3 py-2 border border-[#DDD0B8] rounded-lg text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#1B1E1A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rMandatory}
                  onChange={(e) => setRMandatory(e.target.checked)}
                />
                Atualização obrigatória (bloqueia uso até atualizar)
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReleaseModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#1B1E1A] font-semibold rounded-lg text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#4F7048] hover:bg-[#3E5A38] text-white font-semibold rounded-lg text-sm"
                >
                  Publicar Versão
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
