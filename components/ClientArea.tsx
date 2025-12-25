
import React, { useState, useEffect } from 'react';
import { 
  User, 
  Settings, 
  LogOut, 
  Tv, 
  ShieldCheck, 
  ExternalLink, 
  Key,
  Hash,
  X,
  CreditCard,
  LifeBuoy,
  Users,
  Calendar,
  Bell,
  AlertTriangle,
  Info,
  Gift,
  Loader2,
  RefreshCcw,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { ContentItem, Notification } from '../types';
import { supabase, isProduction } from '../supabaseClient';

interface ClientAreaProps {
  user: {
    id: string;
    name: string;
    email: string;
    plan: string;
    expiry: string;
    renewal_link?: string;
  };
  releases?: ContentItem[];
  onLogout: () => void;
  onClose: () => void;
}

const ClientArea: React.FC<ClientAreaProps> = ({ user, releases = [], onLogout, onClose }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'notifications' | 'settings'>('home');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    fetchUserNotifications();
  }, []);

  useEffect(() => {
    if (activeTab === 'notifications') {
      setHasUnread(false);
    }
  }, [activeTab]);

  const fetchUserNotifications = async () => {
    setLoadingNotifications(true);
    try {
      if (!isProduction) {
        const mockData: Notification[] = [
          { 
            id: '1', 
            title: '🎉 Bem-vindo ao Guito Plus!', 
            message: 'Sua assinatura VIP está ativa. Explore o catálogo 4K e aproveite a melhor estabilidade do Brasil.', 
            type: 'info', 
            created_at: new Date().toISOString() 
          },
          { 
            id: '2', 
            title: '⚠️ Manutenção Programada', 
            message: 'Teremos uma breve manutenção preventiva no servidor VIP 2 nesta madrugada às 03:00.', 
            type: 'alert', 
            created_at: new Date().toISOString() 
          }
        ];
        setNotifications(mockData);
        setHasUnread(true);
        setLoadingNotifications(false);
        return;
      }
      
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or(`target_user_id.is.null,target_user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      if (data && data.length > 0) {
        setNotifications(data);
        setHasUnread(true);
      }
    } catch (err) {
      console.error("Erro ao carregar notificações:", err);
    } finally {
      setLoadingNotifications(false);
    }
  };
  
  const handleReferral = () => {
    const siteUrl = window.location.origin;
    const referralNumber = "5598982804577";
    const message = `Olá! Conheça o Guito Plus, a melhor plataforma de streaming. O ${user.name} me indicou e estou adorando! Teste agora em: ${siteUrl}`;
    const whatsappUrl = `https://wa.me/${referralNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Se o admin cadastrou um link específico (WhatsApp ou Checkout), usa ele. Caso contrário usa o padrão.
  const renewalUrl = user.renewal_link || `https://wa.me/5598982804577?text=Olá! Gostaria de renovar meu acesso Guito Plus (ID: ${user.id}).`;

  // Pegar apenas o aviso mais recente para o Mural na Home
  const latestNotification = notifications.length > 0 ? notifications[0] : null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 sm:p-4 md:p-8">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative w-full max-w-6xl h-full sm:h-[90vh] bg-[#0d0d0d] sm:glass rounded-none sm:rounded-[2.5rem] border-0 sm:border border-white/10 overflow-hidden flex flex-col lg:flex-row animate-in fade-in zoom-in duration-500 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
        
        {/* Sidebar Lateral */}
        <div className="w-full lg:w-72 bg-black/40 border-b lg:border-b-0 lg:border-r border-white/5 p-4 sm:p-8 flex flex-row lg:flex-col items-center lg:items-start justify-between lg:justify-start shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-600 to-red-800 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.4)]">
              <User className="text-white w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="hidden sm:block text-left">
              <h2 className="font-black text-sm leading-none truncate max-w-[140px] uppercase tracking-tighter">{user.name}</h2>
              <span className="text-[9px] text-red-500 uppercase tracking-widest font-black mt-1 flex items-center gap-1">
                <Hash size={9} /> {user.id}
              </span>
            </div>
          </div>

          <nav className="hidden lg:block space-y-2 mt-12 w-full">
            <button 
              onClick={() => setActiveTab('home')}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'home' ? 'bg-red-600 text-white shadow-2xl shadow-red-600/30' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
            >
              <Tv size={18} /> Painel Geral
            </button>
            <button 
              onClick={() => setActiveTab('notifications')}
              className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'notifications' ? 'bg-red-600 text-white shadow-2xl shadow-red-600/30' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-3">
                <Bell size={18} /> Notificações
              </div>
              {hasUnread && <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse shadow-[0_0_10px_white]" />}
            </button>
          </nav>

          <div className="lg:mt-auto flex items-center gap-2">
             <button onClick={onLogout} className="flex items-center gap-2 text-red-500 font-black uppercase text-[10px] tracking-widest hover:text-red-400 transition-all p-2 group">
               <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" /> <span className="hidden sm:inline">Encerrar Sessão</span>
             </button>
          </div>
        </div>

        {/* Conteúdo Principal */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 md:p-14 custom-scrollbar bg-[#050505]">
          <header className="flex justify-between items-start mb-10 md:mb-14">
            <div className="text-left">
              <h1 className="text-3xl sm:text-5xl font-black mb-2 text-white tracking-tighter uppercase leading-none">
                {activeTab === 'home' ? `PAINEL DO CLIENTE` : 'MURAL DE AVISOS'}
              </h1>
              <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-gray-500 flex items-center gap-2">
                <ShieldCheck size={12} className="text-red-600" /> Acesso Seguro VIP
              </p>
            </div>
            <button onClick={onClose} className="p-3 bg-white/5 hover:bg-red-600 rounded-2xl transition-all text-gray-500 hover:text-white shadow-xl group">
              <X size={24} className="group-hover:rotate-90 transition-transform" />
            </button>
          </header>

          {activeTab === 'home' ? (
            <div className="space-y-12 animate-in fade-in duration-700">
              
              {/* Mural de Avisos Em Destaque */}
              {latestNotification && (
                <div className="relative overflow-hidden bg-gradient-to-r from-red-900/40 to-black/60 border border-red-600/30 rounded-[2.5rem] p-8 group hover:border-red-600 transition-all cursor-pointer shadow-2xl" onClick={() => setActiveTab('notifications')}>
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 group-hover:opacity-20 transition-all">
                    <Bell size={80} />
                  </div>
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 text-left">
                    <div className={`p-4 rounded-2xl shadow-2xl shrink-0 ${latestNotification.type === 'alert' ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white'}`}>
                      {latestNotification.type === 'alert' ? <AlertTriangle size={32} /> : <MessageSquare size={32} />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-black uppercase bg-white/10 px-2 py-0.5 rounded tracking-widest text-red-400">Aviso Administrativo</span>
                        <span className="text-[10px] text-gray-500 font-bold">{new Date(latestNotification.created_at!).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <h4 className="text-xl sm:text-2xl font-black text-white mb-2 uppercase tracking-tight">{latestNotification.title}</h4>
                      <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed">{latestNotification.message}</p>
                    </div>
                    <ChevronRight className="hidden md:block text-red-600 group-hover:translate-x-2 transition-transform" size={32} />
                  </div>
                </div>
              )}

              {/* Status Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                <div className="bg-gradient-to-br from-red-600/20 to-black/40 p-8 rounded-[2.5rem] border border-red-600/20 shadow-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 bg-red-600 rounded-2xl text-white"><ShieldCheck size={24} /></div>
                    <span className="bg-red-600 text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.2em] text-white">Ativo</span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Status: {user.plan}</p>
                  <h3 className="text-xl sm:text-2xl font-black mb-6 text-white tracking-tight">Expira em: <span className="text-red-600">{user.expiry}</span></h3>
                  <a href={renewalUrl} target="_blank" className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg shadow-red-600/20">
                    <CreditCard size={18} /> Renovar Agora
                  </a>
                </div>

                <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 bg-blue-600/20 rounded-2xl text-blue-500"><Users size={24} /></div>
                    <span className="text-blue-500 text-[9px] font-black uppercase tracking-widest">+1 Mês Grátis</span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Convite VIP</p>
                  <h3 className="text-xl sm:text-2xl font-black mb-6 text-white tracking-tight">Indique Amigos</h3>
                  <button onClick={handleReferral} className="w-full bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 border border-blue-500/20 active:scale-95 transition-all">
                    Gerar Indicação <ExternalLink size={16} />
                  </button>
                </div>

                <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 shadow-2xl sm:col-span-2 lg:col-span-1">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 bg-green-600/20 rounded-2xl text-green-500"><LifeBuoy size={24} /></div>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Atendimento VIP</p>
                  <h3 className="text-xl sm:text-2xl font-black mb-6 text-white tracking-tight">Precisa de Ajuda?</h3>
                  <a href="https://wa.me/5598982804577" target="_blank" className="w-full bg-green-600/10 hover:bg-green-600/20 text-green-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 border border-green-600/20 text-center transition-all active:scale-95">
                    WhatsApp Suporte
                  </a>
                </div>
              </div>

              {/* Dados de Acesso */}
              <div className="bg-black/40 rounded-[3rem] p-10 border border-white/5 shadow-inner text-left">
                <h2 className="text-xl font-black mb-8 flex items-center gap-3 text-white uppercase tracking-tighter">
                  <Key className="text-red-600" size={24} /> Suas Credenciais
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: 'Login (ID)', value: user.id, icon: Hash },
                    { label: 'Servidor', value: 'plus.guitoserve.tv', icon: Tv },
                    { label: 'Vencimento', value: user.expiry, icon: Calendar },
                  ].map((data, idx) => (
                    <div key={idx} className="bg-white/5 p-6 rounded-3xl border border-white/5 hover:border-white/10 transition-all flex flex-col gap-3 group">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform"><data.icon size={20} /></div>
                      <div>
                        <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">{data.label}</p>
                        <p className="font-mono text-xs font-bold text-white break-all">{data.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* ABA DE TODAS AS NOTIFICAÇÕES */
            <div className="space-y-6 animate-in fade-in duration-700 text-left">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="text-xl font-black uppercase tracking-tighter text-white">Todas as Mensagens</h3>
                 <button onClick={fetchUserNotifications} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-gray-500 active:rotate-180">
                   <RefreshCcw size={18} className={loadingNotifications ? 'animate-spin' : ''} />
                 </button>
              </div>

              {loadingNotifications ? (
                <div className="flex flex-col items-center justify-center py-24 gap-6">
                   <Loader2 className="animate-spin text-red-600" size={40} />
                   <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Sincronizando...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="bg-white/5 rounded-[3rem] p-20 text-center border border-white/5">
                   <Bell size={40} className="text-gray-700 mx-auto mb-6" />
                   <h4 className="text-xl font-black text-white mb-2 uppercase tracking-tighter text-center">Caixa Vazia</h4>
                   <p className="text-gray-500 text-sm text-center">Não há avisos novos para sua conta.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {notifications.map((n) => (
                    <div key={n.id} className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 hover:bg-white/[0.08] transition-all relative overflow-hidden group">
                       <div className="flex items-start gap-8 relative z-10">
                          <div className={`p-5 rounded-[1.5rem] shrink-0 shadow-2xl ${
                            n.type === 'alert' ? 'bg-yellow-500/10 text-yellow-500' :
                            n.type === 'info' ? 'bg-blue-500/10 text-blue-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                             {n.type === 'alert' && <AlertTriangle size={28} />}
                             {n.type === 'info' && <Info size={28} />}
                             {n.type === 'promo' && <Gift size={28} />}
                          </div>
                          <div className="flex-1 pt-1">
                             <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 mb-3">
                                <h4 className="text-2xl font-black text-white tracking-tight">{n.title}</h4>
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 bg-white/5 px-3 py-1.5 rounded-full">
                                   <Calendar size={12} className="inline mr-1" /> {new Date(n.created_at!).toLocaleDateString('pt-BR')}
                                </span>
                             </div>
                             <p className="text-gray-400 leading-relaxed text-sm sm:text-base">{n.message}</p>
                          </div>
                       </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="pt-8">
                <button 
                  onClick={() => setActiveTab('home')}
                  className="w-full py-5 rounded-2xl bg-white/5 border border-white/5 text-gray-500 font-black text-[10px] uppercase tracking-widest hover:text-white transition-all active:scale-95"
                >
                  Voltar para o Painel Geral
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientArea;
