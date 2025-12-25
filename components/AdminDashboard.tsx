import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Film, 
  Users, 
  User,
  Hash,
  ArrowLeft, 
  Plus, 
  Trash2, 
  Edit2, 
  MessageSquare, 
  X, 
  Loader2, 
  Save, 
  Zap,
  ShieldCheck,
  CreditCard,
  Bell, 
  Send,
  Info,
  AlertTriangle,
  Gift,
  Image as ImageIcon,
  ShoppingBag,
  Globe,
  Link as LinkIcon,
  Mail,
  ExternalLink
} from 'lucide-react';
import { supabase, isProduction } from '../supabaseClient';
import { ContentItem, Plan, Notification } from '../types';
import { RELEASES, CARTOONS, PLANS } from '../constants';

interface AdminDashboardProps {
  onClose: () => void;
}

interface ClientData {
  id: string;
  name: string;
  email: string;
  renewal_link: string;
  expiry: string;
  registration_date: string;
  server: string;
  app_name: string;
  created_at?: string;
}

const initialClientForm: ClientData = {
  id: '',
  name: '',
  email: '',
  renewal_link: '',
  expiry: '',
  registration_date: new Date().toLocaleDateString('pt-BR'),
  server: 'plus.guitoserve.tv',
  app_name: 'Guito Plus VIP'
};

const initialContentForm: Omit<ContentItem, 'id'> = {
  title: '',
  category: 'movie',
  image_url: '',
  rating: 9.0,
  year: new Date().getFullYear().toString(),
  is_new: true,
  synopsis: '',
  movie_cast: []
};

const initialPlanForm: Omit<Plan, 'id'> = {
  name: '',
  price: '',
  features: [],
  is_recommended: false,
  checkout_url: '',
  renewal_url: ''
};

const initialNotificationForm: Omit<Notification, 'id'> = {
  title: '',
  message: '',
  type: 'info',
  target_user_id: ''
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'clients' | 'content' | 'plans' | 'notifications' | 'leads'>('overview');
  const [content, setContent] = useState<ContentItem[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modais
  const [showClientModal, setShowClientModal] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Forms
  const [clientForm, setClientForm] = useState<ClientData>(initialClientForm);
  const [contentForm, setContentForm] = useState<any>(initialContentForm);
  const [planForm, setPlanForm] = useState<any>(initialPlanForm);
  const [notificationForm, setNotificationForm] = useState<Omit<Notification, 'id'>>(initialNotificationForm);
  
  const [itemToDelete, setItemToDelete] = useState<{ id: string, type: 'client' | 'content' | 'lead' | 'plan' | 'notification' } | null>(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      if (!isProduction) {
        setClients([
          { id: '882941', name: 'Ricardo Oliveira', email: 'ricardo@email.com', renewal_link: 'https://wa.me/5598982804577', expiry: '25/12/2025', registration_date: '01/01/2024', server: 'plus.guitoserve.tv', app_name: 'Guito Plus VIP' },
          { id: '1234', name: 'Usuário Teste', email: 'teste@guitoplus.com', renewal_link: '', expiry: '30/06/2025', registration_date: '10/02/2024', server: 'plus.guitoserve.tv', app_name: 'Premium 4K' }
        ]);
        setContent([...RELEASES, ...CARTOONS]);
        setPlans(PLANS);
        setNotifications([
          { id: '1', title: 'Boas-vindas', message: 'Seja bem-vindo ao novo painel.', type: 'info', created_at: new Date().toISOString() }
        ]);
        setLoading(false);
        return;
      }

      const [contentRes, leadsRes, clientsRes, plansRes, notifyRes] = await Promise.all([
        supabase.from('content').select().order('created_at', { ascending: false }),
        supabase.from('leads').select().order('created_at', { ascending: false }),
        supabase.from('clients').select().order('created_at', { ascending: false }),
        supabase.from('plans').select().order('created_at', { ascending: true }),
        supabase.from('notifications').select().order('created_at', { ascending: false })
      ]);
      
      setContent((contentRes.data as ContentItem[]) || []);
      setLeads(leadsRes.data || []);
      setClients((clientsRes.data as ClientData[]) || []);
      setPlans((plansRes.data as Plan[]) || PLANS);
      setNotifications((notifyRes.data as Notification[]) || []);
    } catch (error) {
      console.error("Erro ao carregar dados admin:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateId = () => {
    const randomId = Math.floor(100000 + Math.random() * 900000).toString();
    setClientForm(prev => ({ ...prev, id: randomId }));
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    if (!isProduction) {
      setTimeout(() => {
        setClients(prev => isEditing ? prev.map(c => c.id === clientForm.id ? clientForm : c) : [clientForm, ...prev]);
        setIsSubmitting(false); setShowClientModal(false);
      }, 500);
      return;
    }
    try {
      const { created_at, ...cleanData } = clientForm as any;
      const { error } = isEditing 
        ? await supabase.from('clients').update(cleanData).eq('id', clientForm.id)
        : await supabase.from('clients').insert([cleanData]);
      if (error) throw error;
      await fetchAdminData();
      setShowClientModal(false);
    } catch (err: any) { alert(err.message); } finally { setIsSubmitting(false); }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const finalData = { ...contentForm };
    if (typeof finalData.movie_cast === 'string') {
      finalData.movie_cast = finalData.movie_cast.split(',').map((i: string) => i.trim());
    }
    if (!isProduction) {
      setTimeout(() => {
        const newItem = { ...finalData, id: isEditing ? finalData.id : Math.random().toString(36).substr(2, 9) };
        setContent(prev => isEditing ? prev.map(c => c.id === newItem.id ? newItem : c) : [newItem, ...prev]);
        setIsSubmitting(false); setShowContentModal(false);
      }, 500);
      return;
    }
    try {
      const { created_at, ...cleanData } = finalData;
      const { error } = isEditing 
        ? await supabase.from('content').update(cleanData).eq('id', finalData.id)
        : await supabase.from('content').insert([cleanData]);
      if (error) throw error;
      await fetchAdminData();
      setShowContentModal(false);
    } catch (err: any) { alert(err.message); } finally { setIsSubmitting(false); }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const finalData = { ...planForm };
    if (typeof finalData.features === 'string') {
      finalData.features = finalData.features.split(',').map((i: string) => i.trim());
    }
    if (!isProduction) {
      setTimeout(() => {
        const newItem = { ...finalData, id: isEditing ? finalData.id : 'p' + Math.random().toString(36).substr(2, 5) };
        setPlans(prev => isEditing ? prev.map(p => p.id === newItem.id ? newItem : p) : [...prev, newItem]);
        setIsSubmitting(false); setShowPlanModal(false);
      }, 500);
      return;
    }
    try {
      const { created_at, ...cleanData } = finalData;
      const { error } = isEditing 
        ? await supabase.from('plans').update(cleanData).eq('id', finalData.id)
        : await supabase.from('plans').insert([cleanData]);
      if (error) throw error;
      await fetchAdminData();
      setShowPlanModal(false);
    } catch (err: any) { alert(err.message); } finally { setIsSubmitting(false); }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const finalData = { ...notificationForm, created_at: new Date().toISOString() };
    if (!isProduction) {
      setTimeout(() => {
        setNotifications(prev => [{ ...finalData, id: Math.random().toString() }, ...prev]);
        setIsSubmitting(false); setShowNotificationModal(false);
      }, 800);
      return;
    }
    try {
      const { error } = await supabase.from('notifications').insert([finalData]);
      if (error) throw error;
      await fetchAdminData();
      setShowNotificationModal(false);
    } catch (err: any) { alert(err.message); } finally { setIsSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsSubmitting(true);
    if (!isProduction) {
      if (itemToDelete.type === 'client') setClients(prev => prev.filter(c => c.id !== itemToDelete.id));
      if (itemToDelete.type === 'content') setContent(prev => prev.filter(c => c.id !== itemToDelete.id));
      if (itemToDelete.type === 'plan') setPlans(prev => prev.filter(p => p.id !== itemToDelete.id));
      if (itemToDelete.type === 'notification') setNotifications(prev => prev.filter(n => n.id !== itemToDelete.id));
      setItemToDelete(null); setIsSubmitting(false); return;
    }
    try {
      const tableMap: any = { client: 'clients', content: 'content', plan: 'plans', notification: 'notifications', lead: 'leads' };
      await supabase.from(tableMap[itemToDelete.type]).delete().eq('id', itemToDelete.id);
      await fetchAdminData();
      setItemToDelete(null);
    } catch (err: any) { alert(err.message); } finally { setIsSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col lg:flex-row font-sans">
      <aside className="w-full lg:w-80 bg-black/40 backdrop-blur-3xl border-r border-white/5 flex flex-col p-8 shrink-0 relative z-50">
        <div className="flex items-center gap-4 mb-16">
          <div className="relative">
             <div className="absolute inset-0 bg-red-600 blur-xl opacity-30 animate-pulse" />
             <div className="relative bg-gradient-to-br from-red-600 to-red-800 p-2.5 rounded-2xl shadow-2xl">
                <ShieldCheck size={28} />
             </div>
          </div>
          <div className="text-left">
            <h1 className="font-black text-2xl leading-none tracking-tighter">GUITO <span className="text-red-600">HUB</span></h1>
            <span className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em] mt-1 block">Master Admin v4.5</span>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          {[
            { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'clients', label: 'Assinantes', icon: Users },
            { id: 'content', label: 'Catálogo', icon: Film },
            { id: 'plans', label: 'Planos', icon: CreditCard },
            { id: 'notifications', label: 'Notificações', icon: Bell },
            { id: 'leads', label: 'Contatos', icon: MessageSquare },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-sm group ${
                activeTab === item.id 
                  ? 'bg-red-600 text-white shadow-[0_10px_30px_rgba(229,9,20,0.3)]' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <button onClick={onClose} className="mt-8 w-full flex items-center justify-center gap-3 px-5 py-4 rounded-2xl text-gray-400 hover:text-white transition-all font-bold text-sm bg-white/5 border border-white/10">
          <ArrowLeft size={18} /> Sair do Painel
        </button>
      </aside>

      <main className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-14 custom-scrollbar bg-gradient-to-br from-[#050505] to-[#0a0a0a]">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
          <div className="text-left space-y-1">
            <h2 className="text-5xl font-black uppercase tracking-tighter">
              {activeTab === 'overview' ? 'Sumário' : 
               activeTab === 'clients' ? 'Assinantes' : 
               activeTab === 'content' ? 'Catálogo' : 
               activeTab === 'plans' ? 'Ofertas' : 
               activeTab === 'notifications' ? 'Mensagens' : 'Leads'}
            </h2>
            <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
               <Zap size={12} className="text-red-600" /> Controle Central Guito Plus
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            {activeTab === 'clients' && (
              <button onClick={() => { setIsEditing(false); setClientForm(initialClientForm); setShowClientModal(true); }} className="bg-white text-black px-8 py-4 rounded-2xl font-black text-xs uppercase flex items-center gap-2 hover:bg-red-600 hover:text-white shadow-2xl transition-all"><Plus size={20} /> Novo Cliente</button>
            )}
            {activeTab === 'content' && (
              <button onClick={() => { setIsEditing(false); setContentForm(initialContentForm); setShowContentModal(true); }} className="bg-white text-black px-8 py-4 rounded-2xl font-black text-xs uppercase flex items-center gap-2 hover:bg-red-600 hover:text-white shadow-2xl transition-all"><Plus size={20} /> Novo Conteúdo</button>
            )}
            {activeTab === 'plans' && (
              <button onClick={() => { setIsEditing(false); setPlanForm(initialPlanForm); setShowPlanModal(true); }} className="bg-white text-black px-8 py-4 rounded-2xl font-black text-xs uppercase flex items-center gap-2 hover:bg-red-600 hover:text-white shadow-2xl transition-all"><Plus size={20} /> Novo Plano</button>
            )}
            {activeTab === 'notifications' && (
              <button onClick={() => { setNotificationForm(initialNotificationForm); setShowNotificationModal(true); }} className="bg-red-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase flex items-center gap-2 hover:bg-red-700 shadow-2xl transition-all"><Plus size={20} /> Nova Notificação</button>
            )}
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-[40vh] gap-6">
            <Loader2 className="animate-spin text-red-600" size={40} />
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 text-left">
                <div className="bg-white/5 border border-white/5 p-10 rounded-[3rem]"><Users className="text-red-500 mb-6" size={32} /><p className="text-gray-500 text-[10px] font-black uppercase mb-1 tracking-widest">Assinantes</p><h3 className="text-5xl font-black">{clients.length}</h3></div>
                <div className="bg-white/5 border border-white/5 p-10 rounded-[3rem]"><Film className="text-blue-500 mb-6" size={32} /><p className="text-gray-500 text-[10px] font-black uppercase mb-1 tracking-widest">Catálogo</p><h3 className="text-5xl font-black">{content.length}</h3></div>
                <div className="bg-white/5 border border-white/5 p-10 rounded-[3rem]"><Bell className="text-yellow-500 mb-6" size={32} /><p className="text-gray-500 text-[10px] font-black uppercase mb-1 tracking-widest">Notificações</p><h3 className="text-5xl font-black">{notifications.length}</h3></div>
              </div>
            )}

            {activeTab === 'clients' && (
              <div className="bg-black/40 backdrop-blur-md rounded-[3rem] border border-white/5 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/[0.02] border-b border-white/5 font-black uppercase text-[10px] text-gray-500">
                      <th className="px-10 py-6">Assinante</th>
                      <th className="px-10 py-6">Plano</th>
                      <th className="px-10 py-6">Vencimento</th>
                      <th className="px-10 py-6 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {clients.map(client => (
                      <tr key={client.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-10 py-6 font-bold">
                          {client.name} 
                          <span className="block text-[10px] text-gray-500 font-mono">ID: {client.id}</span>
                        </td>
                        <td className="px-10 py-6">
                           <span className="text-[10px] font-black uppercase px-3 py-1 bg-white/5 rounded-full border border-white/10 text-gray-400">{client.app_name}</span>
                        </td>
                        <td className="px-10 py-6 font-mono text-red-500">{client.expiry}</td>
                        <td className="px-10 py-6 text-right">
                          <button onClick={() => { setClientForm(client); setIsEditing(true); setShowClientModal(true); }} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={18} /></button>
                          <button onClick={() => setItemToDelete({ id: client.id, type: 'client' })} className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={18} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'content' && (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {content.map(item => (
                  <div key={item.id} className="group relative bg-white/5 rounded-3xl overflow-hidden border border-white/5 hover:border-red-600 transition-all">
                    <img src={item.image_url} className="aspect-[2/3] object-cover w-full opacity-60 group-hover:opacity-100 transition-opacity" alt={item.title} />
                    <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setContentForm(item); setIsEditing(true); setShowContentModal(true); }} className="p-2 bg-black/80 rounded-xl text-blue-500 hover:text-white"><Edit2 size={16} /></button>
                      <button onClick={() => setItemToDelete({ id: item.id, type: 'content' })} className="p-2 bg-black/80 rounded-xl text-red-500 hover:text-white"><Trash2 size={16} /></button>
                    </div>
                    <div className="p-3"><h4 className="font-bold text-xs truncate uppercase tracking-tighter">{item.title}</h4></div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'plans' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map(plan => (
                  <div key={plan.id} className={`p-8 rounded-[2.5rem] bg-white/5 border ${plan.is_recommended ? 'border-red-600 shadow-2xl shadow-red-600/10' : 'border-white/5'}`}>
                    <div className="flex justify-between mb-4">
                       <ShoppingBag className="text-red-500" size={24} />
                       <div className="flex gap-2">
                         <button onClick={() => { setPlanForm(plan); setIsEditing(true); setShowPlanModal(true); }} className="p-2 text-blue-500"><Edit2 size={18} /></button>
                         <button onClick={() => setItemToDelete({ id: plan.id, type: 'plan' })} className="p-2 text-red-500"><Trash2 size={18} /></button>
                       </div>
                    </div>
                    <h4 className="text-xl font-black mb-1 text-left">{plan.name}</h4>
                    <p className="text-3xl font-black text-white text-left mb-6">R$ {plan.price}</p>
                    <ul className="text-left space-y-2 mb-8">
                      {plan.features.slice(0, 3).map((f, i) => <li key={i} className="text-[10px] text-gray-500 font-bold uppercase">• {f}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="bg-black/40 backdrop-blur-md rounded-[3rem] border border-white/5 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/[0.02] border-b border-white/5 font-black uppercase text-[10px] text-gray-500">
                      <th className="px-10 py-6">Data</th>
                      <th className="px-10 py-6">Título do Alerta</th>
                      <th className="px-10 py-6">Destinatário</th>
                      <th className="px-10 py-6 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {notifications.map(n => (
                      <tr key={n.id} className="hover:bg-white/[0.02]">
                        <td className="px-10 py-6 text-xs text-gray-500">{new Date(n.created_at!).toLocaleDateString('pt-BR')}</td>
                        <td className="px-10 py-6">
                           <div className="flex items-center gap-2">
                             {n.type === 'alert' ? <AlertTriangle size={14} className="text-yellow-500" /> : <Info size={14} className="text-blue-500" />}
                             <span className="font-bold">{n.title}</span>
                           </div>
                        </td>
                        <td className="px-10 py-6 text-[10px] font-black uppercase text-gray-500">{n.target_user_id ? `ID: ${n.target_user_id}` : 'TODOS'}</td>
                        <td className="px-10 py-6 text-right">
                          <button onClick={() => setItemToDelete({ id: n.id, type: 'notification' })} className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={18} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL CLIENTE */}
      {showClientModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => setShowClientModal(false)} />
          <div className="relative w-full max-w-2xl bg-[#0d0d0d] border border-white/10 rounded-[3rem] p-10 shadow-4xl text-left animate-in zoom-in duration-200 custom-scrollbar overflow-y-auto max-h-[90vh]">
            <header className="flex items-center gap-4 mb-8">
               <div className="p-4 bg-red-600/20 rounded-2xl text-red-600"><Users size={32} /></div>
               <div>
                  <h3 className="text-3xl font-black uppercase tracking-tighter">{isEditing ? 'Editar' : 'Registrar'} Assinante</h3>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Preencha todos os dados de acesso</p>
               </div>
            </header>

            <form onSubmit={handleSaveClient} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2"><Hash size={12} /> ID Usuário (Login)</label>
                  <div className="flex gap-2">
                    <input required disabled={isEditing} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-5 py-4 font-mono font-bold text-white outline-none focus:border-red-600 transition-all" value={clientForm.id} onChange={(e) => setClientForm({...clientForm, id: e.target.value.replace(/\D/g, '')})} />
                    {!isEditing && <button type="button" onClick={handleGenerateId} className="bg-red-600 text-white p-4 rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"><Zap size={20} /></button>}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2"><User size={12} /> Nome do Assinante</label>
                  <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 font-bold text-white outline-none focus:border-red-600 transition-all" value={clientForm.name} onChange={(e) => setClientForm({...clientForm, name: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2"><Mail size={12} /> E-mail (Opcional)</label>
                  <input type="email" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white outline-none focus:border-red-600 transition-all" value={clientForm.email} onChange={(e) => setClientForm({...clientForm, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2"><Globe size={12} /> Servidor DNS</label>
                   <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 font-mono text-xs text-white outline-none focus:border-red-600 transition-all" value={clientForm.server} onChange={(e) => setClientForm({...clientForm, server: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2"><CreditCard size={12} /> Vencimento (DD/MM/AAAA)</label>
                  <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-red-600 transition-all" value={clientForm.expiry} onChange={(e) => setClientForm({...clientForm, expiry: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2"><ShoppingBag size={12} /> Plano Ativo</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white outline-none focus:border-red-600 transition-all" value={clientForm.app_name} onChange={(e) => setClientForm({...clientForm, app_name: e.target.value})}>
                    <option value="Guito Plus VIP">Guito Plus VIP</option>
                    <option value="Premium 4K Ultra">Premium 4K Ultra</option>
                    <option value="Kids Family">Kids Family</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2 text-red-500">
                  <LinkIcon size={12} /> Link Direto para Renovação (WhatsApp ou Checkout)
                </label>
                <div className="relative group">
                  <input 
                    placeholder="https://wa.me/5598982804577?text=Olá..." 
                    className="w-full bg-white/5 border border-red-600/20 rounded-xl px-5 py-4 text-xs font-mono text-white outline-none focus:border-red-600 transition-all" 
                    value={clientForm.renewal_link} 
                    onChange={(e) => setClientForm({...clientForm, renewal_link: e.target.value})} 
                  />
                </div>
                <p className="text-[9px] text-gray-600 font-bold">DICA: Se deixar vazio, o sistema usará o WhatsApp padrão configurado na landing page.</p>
              </div>

              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setShowClientModal(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-500 font-black text-xs uppercase hover:bg-white/10 transition-all">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 rounded-2xl bg-red-600 text-white font-black text-xs uppercase flex items-center justify-center gap-3 shadow-xl shadow-red-600/20 active:scale-95 transition-all">
                   {isSubmitting ? <Loader2 className="animate-spin" /> : <Save size={18} />} Salvar Cadastro Master
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CATÁLOGO */}
      {showContentModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => setShowContentModal(false)} />
          <div className="relative w-full max-w-4xl bg-[#0d0d0d] border border-white/10 rounded-[3rem] p-10 shadow-4xl text-left animate-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">Gerenciar Catálogo</h3>
            <form onSubmit={handleSaveContent} className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="md:col-span-1">
                 <div className="aspect-[2/3] bg-white/5 rounded-3xl overflow-hidden border border-white/10 flex items-center justify-center relative group">
                    {contentForm.image_url ? <img src={contentForm.image_url} className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-800" size={48} />}
                 </div>
                 <input required className="w-full mt-4 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs outline-none focus:border-red-600 transition-all" placeholder="URL da Capa (TMDB)" value={contentForm.image_url} onChange={(e) => setContentForm({...contentForm, image_url: e.target.value})} />
              </div>
              <div className="md:col-span-2 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <input required placeholder="Título" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-red-600 transition-all" value={contentForm.title} onChange={(e) => setContentForm({...contentForm, title: e.target.value})} />
                  <select className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none" value={contentForm.category} onChange={(e) => setContentForm({...contentForm, category: e.target.value})}>
                       <option value="movie">Filme</option>
                       <option value="series">Série</option>
                       <option value="cartoon">Desenho</option>
                  </select>
                </div>
                <textarea placeholder="Sinopse detalhada..." className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 h-24 resize-none outline-none focus:border-red-600 transition-all" value={contentForm.synopsis} onChange={(e) => setContentForm({...contentForm, synopsis: e.target.value})} />
                <div className="pt-6 flex gap-4">
                  <button type="button" onClick={() => setShowContentModal(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-500 font-black text-xs uppercase hover:bg-white/10 transition-all">Cancelar</button>
                  <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 rounded-2xl bg-red-600 text-white font-black text-xs uppercase flex items-center justify-center gap-3 active:scale-95 transition-all">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Save size={18} />} Publicar no App
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PLANOS */}
      {showPlanModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => setShowPlanModal(false)} />
          <div className="relative w-full max-w-xl bg-[#0d0d0d] border border-white/10 rounded-[3rem] p-10 shadow-4xl text-left animate-in zoom-in duration-200">
            <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">Novo Plano / Oferta</h3>
            <form onSubmit={handleSavePlan} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Nome (Ex: VIP 4K)" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-red-600 transition-all" value={planForm.name} onChange={(e) => setPlanForm({...planForm, name: e.target.value})} />
                <input required placeholder="Preço (Ex: 29.90)" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-red-600 transition-all" value={planForm.price} onChange={(e) => setPlanForm({...planForm, price: e.target.value})} />
              </div>
              <textarea placeholder="Benefícios (separados por vírgula)" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 h-24 outline-none focus:border-red-600 transition-all" value={Array.isArray(planForm.features) ? planForm.features.join(', ') : planForm.features} onChange={(e) => setPlanForm({...planForm, features: e.target.value})} />
              
              {/* CAMPO DE LINK NO PLANO */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest flex items-center gap-2 text-red-500">
                  <LinkIcon size={12} /> Link de Checkout / Venda
                </label>
                <input 
                  placeholder="https://pay.hotmart.com/..." 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-xs font-mono text-white outline-none focus:border-red-600 transition-all" 
                  value={planForm.checkout_url} 
                  onChange={(e) => setPlanForm({...planForm, checkout_url: e.target.value})} 
                />
              </div>

              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="is_recommended" 
                  className="w-4 h-4 accent-red-600" 
                  checked={planForm.is_recommended} 
                  onChange={(e) => setPlanForm({...planForm, is_recommended: e.target.checked})} 
                />
                <label htmlFor="is_recommended" className="text-xs font-bold text-gray-400 uppercase tracking-widest cursor-pointer">Plano Recomendado</label>
              </div>

              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setShowPlanModal(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-500 font-black text-xs uppercase hover:bg-white/10 transition-all">Cancelar</button>
                <button type="submit" className="flex-[2] py-4 rounded-2xl bg-red-600 text-white font-black text-xs uppercase shadow-xl shadow-red-600/20 active:scale-95 transition-all">Salvar Plano</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NOTIFICAÇÃO */}
      {showNotificationModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => setShowNotificationModal(false)} />
          <div className="relative w-full max-w-xl bg-[#0d0d0d] border border-white/10 rounded-[3rem] p-10 shadow-4xl text-left animate-in zoom-in duration-200">
            <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">Disparar Mural de Avisos</h3>
            <form onSubmit={handleSendNotification} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <select className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white outline-none focus:border-red-600 transition-all" value={notificationForm.type} onChange={(e) => setNotificationForm({...notificationForm, type: e.target.value as any})}>
                   <option value="info">Informação</option>
                   <option value="alert">Aviso Urgente</option>
                   <option value="promo">Promoção / Bônus</option>
                </select>
                <input placeholder="Para ID Específico (Vazio = TODOS)" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-red-600 transition-all" value={notificationForm.target_user_id} onChange={(e) => setNotificationForm({...notificationForm, target_user_id: e.target.value})} />
              </div>
              <input required placeholder="Título do Mural" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-red-600 transition-all" value={notificationForm.title} onChange={(e) => setNotificationForm({...notificationForm, title: e.target.value})} />
              <textarea required placeholder="Conteúdo da mensagem..." className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 h-24 resize-none outline-none focus:border-red-600 transition-all" value={notificationForm.message} onChange={(e) => setNotificationForm({...notificationForm, message: e.target.value})} />
              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setShowNotificationModal(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-500 font-black text-xs uppercase hover:bg-white/10 transition-all">Cancelar</button>
                <button type="submit" className="flex-[2] py-4 rounded-2xl bg-red-600 text-white font-black text-xs uppercase flex items-center justify-center gap-3 shadow-xl shadow-red-600/20 active:scale-95 transition-all"><Send size={18} /> Publicar Aviso</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMAÇÃO DE EXCLUSÃO */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm">
          <div className="bg-[#111] p-10 rounded-[2.5rem] border border-white/10 max-w-sm w-full text-center shadow-4xl animate-in zoom-in duration-200">
            <Trash2 size={48} className="text-red-600 mx-auto mb-6" />
            <h4 className="text-2xl font-black mb-2 uppercase tracking-tighter">Confirmar Exclusão?</h4>
            <p className="text-gray-500 text-sm mb-8 font-bold leading-relaxed">Esta ação é irreversível e removerá o item permanentemente do banco de dados.</p>
            <div className="flex gap-4">
              <button onClick={() => setItemToDelete(null)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-400 font-black text-xs uppercase hover:bg-white/10 transition-all">Manter</button>
              <button onClick={handleDelete} className="flex-1 py-4 rounded-2xl bg-red-600 text-white font-black text-xs uppercase shadow-xl shadow-red-600/30 transition-all">Excluir Registro</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;