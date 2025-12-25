
import React, { useState, useEffect, useLayoutEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContentCard from './components/ContentCard';
import PricingSection from './components/PricingSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ClientArea from './components/ClientArea';
import ContentDetailModal from './components/ContentDetailModal';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import { supabase, isProduction } from './supabaseClient';
import { ContentItem, Plan } from './types';
import { RELEASES, CARTOONS, PLANS } from './constants';
import { Loader2, Tv, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);
  
  // Estados persistidos no localStorage
  const [user, setUser] = useState<any>(() => {
    const savedUser = localStorage.getItem('guito_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [isClientAreaOpen, setIsClientAreaOpen] = useState(() => {
    return localStorage.getItem('guito_client_area_active') === 'true';
  });
  
  const [isAdminView, setIsAdminView] = useState(() => {
    return localStorage.getItem('guito_admin_view_active') === 'true';
  });
  
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return localStorage.getItem('guito_admin_auth') === 'true';
  });

  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);

  // Sincronizar estados com localStorage
  useEffect(() => {
    if (user) localStorage.setItem('guito_user', JSON.stringify(user));
    else localStorage.removeItem('guito_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('guito_client_area_active', String(isClientAreaOpen));
  }, [isClientAreaOpen]);

  useEffect(() => {
    localStorage.setItem('guito_admin_view_active', String(isAdminView));
  }, [isAdminView]);

  useEffect(() => {
    localStorage.setItem('guito_admin_auth', String(isAdminAuthenticated));
  }, [isAdminAuthenticated]);

  // Bloquear renderização da Home até que os estados persistidos sejam carregados
  useLayoutEffect(() => {
    // Pequeno delay para garantir que o DOM não pisque antes do estado ser aplicado
    const timer = setTimeout(() => setIsInitializing(false), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        if (!isProduction) {
          setContent([...RELEASES, ...CARTOONS]);
          setPlans(PLANS);
          setLoading(false);
          return;
        }

        const [contentRes, plansRes] = await Promise.all([
          supabase.from('content').select('*').order('created_at', { ascending: false }),
          supabase.from('plans').select('*').order('price', { ascending: true })
        ]);

        const finalContent = (contentRes.data && contentRes.data.length > 0) ? contentRes.data : [...RELEASES, ...CARTOONS];
        const finalPlans = (plansRes.data && plansRes.data.length > 0) ? plansRes.data : PLANS;

        setContent(finalContent);
        setPlans(finalPlans);
      } catch (err) {
        setContent([...RELEASES, ...CARTOONS]);
        setPlans(PLANS);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleLogout = () => {
    setUser(null);
    setIsClientAreaOpen(false);
    localStorage.removeItem('guito_user');
    localStorage.removeItem('guito_client_area_active');
  };

  const handleAdminLogout = () => {
    setIsAdminView(false);
    setIsAdminAuthenticated(false);
    localStorage.removeItem('guito_admin_view_active');
    localStorage.removeItem('guito_admin_auth');
  };

  if (isInitializing) {
    return (
      <div className="fixed inset-0 bg-[#050505] flex items-center justify-center">
        <Loader2 className="animate-spin text-red-600" size={40} />
      </div>
    );
  }

  const releases = content.filter(item => item.category !== 'cartoon');
  const cartoons = content.filter(item => item.category === 'cartoon');

  if (isAdminView) {
    if (!isAdminAuthenticated) {
      return (
        <AdminLogin 
          onLoginSuccess={() => setIsAdminAuthenticated(true)} 
          onCancel={() => setIsAdminView(false)} 
        />
      );
    }
    return <AdminDashboard onClose={handleAdminLogout} />;
  }

  return (
    <div className="min-h-screen bg-[#050505] selection:bg-red-600 selection:text-white">
      <Navbar 
        isLoggedIn={!!user} 
        onOpenClientArea={() => setIsClientAreaOpen(true)}
        onLogin={(userData) => { 
          setUser(userData); 
          setIsClientAreaOpen(true); 
        }}
      />
      
      <main>
        <Hero />

        <section id="releases" className="py-24 relative overflow-hidden">
          <div className="container mx-auto px-6 text-left">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-red-500 font-bold uppercase tracking-[0.2em] text-xs">
                  <Sparkles size={14} /> Cinema em Casa
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">Lançamentos <span className="text-red-600">Premium</span></h2>
              </div>
            </div>

            {loading ? (
              <div className="flex gap-6 overflow-hidden">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-72 h-[400px] bg-white/5 rounded-3xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="flex overflow-x-auto gap-6 pb-12 snap-x hide-scrollbar">
                {releases.map((item) => (
                  <div key={item.id} className="snap-start">
                    <ContentCard item={item} onClick={setSelectedContent} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="cartoons" className="py-24 bg-gradient-to-b from-transparent via-blue-900/10 to-transparent">
          <div className="container mx-auto px-6 text-left">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-blue-500 font-bold uppercase tracking-[0.2em] text-xs">
                  <Tv size={14} /> Espaço Infantil
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">Mundo <span className="text-blue-500">Kids</span></h2>
              </div>
            </div>

            <div className="flex overflow-x-auto gap-6 pb-12 snap-x hide-scrollbar">
              {cartoons.map((cartoon) => (
                <div key={cartoon.id} className="snap-start">
                  <ContentCard item={cartoon} onClick={setSelectedContent} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <PricingSection plans={plans} loading={loading} />
        <ContactSection />
      </main>

      <Footer onAdminClick={() => setIsAdminView(true)} />

      {isClientAreaOpen && user && (
        <ClientArea 
          user={user} 
          releases={releases} 
          onLogout={handleLogout} 
          onClose={() => setIsClientAreaOpen(false)} 
        />
      )}

      {selectedContent && (
        <ContentDetailModal item={selectedContent} onClose={() => setSelectedContent(null)} />
      )}
      
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
