
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HeritageSite, User, SiteFilter, TripPlan } from './types';
import { HERITAGE_SITES, MASK_PHONE } from './constants';
import { SecurePassport } from './components/SecurePassport';
import { WeatherWidget } from './components/WeatherWidgets';
import { LiveAssistant } from './components/LiveAssistant';
import { MapView } from './components/MapView';
import { HeritageChatbot } from './components/HeritageChatbot';
import { LocalExperienceHub } from './components/LocalExperienceHub';
import { SiteVisuals } from './components/SiteVisuals';
import { SmartPulse } from './components/SmartPulse';
import { CellularCompass } from './components/CellularCompass';
import { SiteGridSkeleton } from './components/SiteSkleton';
import { SiteRepository } from './Services/SiteRepository';
import { getOfflineSites, saveSiteOffline, getOfflinePlans } from './Services/Storage';
import { SyncEngine } from './Services/SyncEngine';
import { ReviewSystem } from './components/ReviewSystem';
import { StorageManager } from './components/StorageManner';
import { TripPlanner } from './components/TripPlanner';
import { CinematicTripPlan } from './components/CinematicTripPlan';
import { HeritageWisdom } from './components/HeritageWisdom';
import { SiteLocationMap } from './components/SiteLocationMap';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('heritage_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [offlineSites, setOfflineSites] = useState<HeritageSite[]>([]);
  const [cachedPlans, setCachedPlans] = useState<TripPlan[]>([]);
  const [visitedIds, setVisitedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('visited_sites');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedSite, setSelectedSite] = useState<HeritageSite | null>(null);
  
  const [selectedPlan, setSelectedPlan] = useState<TripPlan | null>(null);
  const [activeTab, setActiveTab] = useState<'explore' | 'plan' | 'map' | 'profile' | 'chat'>('explore');
  
  const [sites, setSites] = useState<HeritageSite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState('All Categories');
  const [query, setQuery] = useState('');

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLocked, setGpsLocked] = useState(false);

  const visibleSites = useMemo(() => {
    return sites.filter((s: HeritageSite) => {
      const catMatch = category === 'All Categories' || s.category === category;
      const queryMatch = s.name.toLowerCase().includes(query.toLowerCase()) || 
                         s.location.toLowerCase().includes(query.toLowerCase());
      return catMatch && queryMatch;
    });
  }, [sites, category, query]);

  useEffect(() => {
    console.log('App mounted - starting initialization');
    let isMounted = true;
    
    // Initialize in a non-blocking way
    const initializeApp = async () => {
      try {
        if (navigator.geolocation) {
          navigator.geolocation.watchPosition(
            (pos) => {
              if (isMounted) {
                setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setGpsLocked(true);
              }
            },
            (err) => console.log('Geolocation error:', err),
            { enableHighAccuracy: true, maximumAge: 10000 }
          );
        }

        // Load sites first
        await loadSites();

        // Then handle other initializations
        const handleConnectionChange = () => {
          const online = navigator.onLine;
          if (isMounted) setIsOnline(online);
        };
        
        window.addEventListener('online', handleConnectionChange);
        window.addEventListener('offline', handleConnectionChange);

        // Hydrate cache in background
        if (navigator.onLine) {
          SiteRepository.hydrateLocalCache().catch(err => console.error('Hydration error:', err));
        }

        SyncEngine.start(
          () => { if (isMounted) setIsSyncing(true); },
          () => {
            if (isMounted) {
              setIsSyncing(false);
              refreshOfflineMeta().catch(err => console.error('Refresh meta error:', err));
            }
          }
        );

        if (isMounted) {
          refreshOfflineMeta().catch(err => console.error('Initial refresh meta error:', err));
        }

        console.log('App initialization complete');

        return () => {
          isMounted = false;
          window.removeEventListener('online', handleConnectionChange);
          window.removeEventListener('offline', handleConnectionChange);
        };
      } catch (err) {
        console.error('App initialization error:', err);
      }
    };

    const cleanup = initializeApp();
    cleanup?.then(fn => { if (fn) return fn; });

    return () => {
      isMounted = false;
    };
  }, []);

  const loadSites = async () => {
    setIsLoading(true);
    try {
      console.log('Loading sites...');
      const result = await SiteRepository.fetchSites({ offset: 0, limit: 100 });
      console.log('Sites loaded:', result.items.length);
      setSites(result.items);
    } catch (err) {
      console.error('Error loading sites:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshOfflineMeta = async () => {
    try {
      const sData = await getOfflineSites();
      setOfflineSites(sData.filter(s => s.isDownloaded));
      const pData = await getOfflinePlans();
      setCachedPlans(pData);
    } catch (err) {
      console.error('Error refreshing offline metadata:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('heritage_user');
    setUser(null);
  };

  const handleSiteSelect = async (siteId: string) => {
    const fullSite = await SiteRepository.getSiteById(siteId);
    setSelectedSite(fullSite);
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownload = async (site: HeritageSite) => {
    setIsSyncing(true);
    await saveSiteOffline(site);
    await refreshOfflineMeta();
    setIsSyncing(false);
  };

  const toggleVisited = (id: string) => {
    setVisitedIds((prev: string[]) => {
      const next = prev.includes(id) ? prev.filter((i: string) => i !== id) : [...prev, id];
      localStorage.setItem('visited_sites', JSON.stringify(next));
      return next;
    });
  };

  if (!user) {
    console.log('No user found, showing SecurePassport');
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
        <SecurePassport onAuthorize={(n: string, p: string, e?: string) => {
          const newUser = { id: Date.now().toString(), name: n, phone: p, email: e, isAuthenticated: true, passportKey: 'HP-' + Math.random().toString(36).substr(2, 9).toUpperCase() };
          localStorage.setItem('heritage_user', JSON.stringify(newUser));
          setUser(newUser);
          if (import.meta.env.DEV) {
            void import('@reticlehq/react').then(({ reticle }) => {
              reticle.signal(p === 'GUEST_000' ? 'guest:authorized' : 'user:authorized', { name: n });
            });
          }
        }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 font-['Outfit'] selection:bg-orange-500 overscroll-none text-slate-900">
      
      {(!isOnline || isSyncing) && (
        <div className={`text-white text-[10px] font-black py-2.5 text-center sticky top-0 z-[100] uppercase tracking-[0.3em] transition-colors duration-500 shadow-lg ${isSyncing ? 'bg-orange-600' : 'bg-slate-900 border-b border-white/10'}`}>
          <div className="flex items-center justify-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-white animate-ping' : 'bg-red-500 animate-pulse'}`}></div>
            {isSyncing ? 'Reconciling Data Nodes...' : 'Offline Strategy Active'}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setActiveTab('explore'); setSelectedSite(null); }}>
            <span className="text-2xl">🇮🇳</span>
            <h1 data-testid="app-title" className="text-xl font-black bg-gradient-to-r from-orange-600 to-slate-900 bg-clip-text text-transparent uppercase tracking-tighter">
              Bharat Hybrid
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest ${gpsLocked ? 'bg-slate-100 text-slate-900' : 'bg-slate-50 text-slate-400'}`}>
               <div className={`w-1 h-1 rounded-full ${gpsLocked ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`}></div>
               GPS: {gpsLocked ? 'SAT-LINK' : 'SCANNING'}
            </div>
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'explore' && (
          <div className="space-y-12">
            {!selectedSite ? (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2"><SmartPulse userCoords={userCoords} /></div>
                  <div className="lg:col-span-1"><CellularCompass userCoords={userCoords} sites={HERITAGE_SITES} onSelectSite={(s: HeritageSite) => handleSiteSelect(s.id)} /></div>
                </div>

                <section>
                  <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                      {['All Categories', 'Religious', 'Science Fiction', 'Historical Places and Monuments'].map(cat => (
                        <button 
                          key={cat} 
                          onClick={() => setCategory(cat)}
                          className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${category === cat ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white text-slate-500 border-slate-100 hover:border-slate-200'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div className="relative w-full md:w-80">
                      <input 
                        data-testid="search-registry"
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search Registry..."
                        className="w-full pl-12 pr-6 py-4 bg-white border-2 border-slate-100 rounded-[1.5rem] text-xs font-black outline-none focus:border-slate-900 transition-all"
                      />
                      <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                  </div>

                  {isLoading ? (
                    <SiteGridSkeleton count={8} />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                      {visibleSites.map(site => (
                        <div key={site.id} onClick={() => handleSiteSelect(site.id)} className="group bg-white rounded-[3rem] overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 cursor-pointer border border-slate-100 flex flex-col h-full animate-in fade-in zoom-in">
                          <div className="relative h-64 overflow-hidden bg-slate-100">
                            <img src={site.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" loading="lazy" />
                            <div className="absolute top-6 left-6 flex flex-col gap-2">
                              {offlineSites.some(os => os.id === site.id) && (
                                <div className="px-4 py-1.5 bg-emerald-600 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg border border-white/20">Synced</div>
                              )}
                              {visitedIds.includes(site.id) && (
                                <div className="px-4 py-1.5 bg-orange-500 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg border border-white/20">Visited</div>
                              )}
                            </div>
                          </div>
                          <div className="p-8 flex-1 flex flex-col justify-between">
                            <div>
                              <h3 className="font-black text-xl text-slate-900 group-hover:text-orange-600 transition-colors leading-tight tracking-tight">{site.name}</h3>
                              <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">{site.location}</p>
                            </div>
                            <div className="mt-8 pt-6 border-t border-slate-50 flex justify-between items-center">
                              <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Open Manifest →</span>
                              <div className="text-xs font-bold text-slate-700">★ {site.rating}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            ) : (
              <div className="animate-in fade-in duration-700 space-y-16">
                 <button onClick={() => setSelectedSite(null)} className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-orange-600 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                    Return to Registry
                 </button>
                 
                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                   <div className="lg:col-span-2 space-y-12">
                      <div className="bg-white rounded-[4rem] p-12 md:p-16 border border-slate-100 shadow-sm relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                           <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">{selectedSite.name}</h2>
                           <button 
                             onClick={() => toggleVisited(selectedSite.id)}
                             className={`p-4 rounded-3xl transition-all border ${visitedIds.includes(selectedSite.id) ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-50 text-slate-400 border-slate-200'}`}
                           >
                             <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z" /></svg>
                           </button>
                        </div>
                        <p className="text-slate-600 text-2xl font-light italic leading-relaxed border-l-8 border-orange-500 pl-8">"{selectedSite.description}"</p>
                      </div>
                      <HeritageWisdom site={selectedSite} />
                      <SiteVisuals site={selectedSite} />
                      <LocalExperienceHub site={selectedSite} isOnline={isOnline} />
                      <ReviewSystem siteId={selectedSite.id} user={user} />
                   </div>
                   <div className="space-y-8">
                      <SiteLocationMap site={selectedSite} />
                      <WeatherWidget location={selectedSite.location} />
                      <div className="bg-slate-900 text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden">
                         <h4 className="font-black text-xl mb-6 tracking-tight uppercase">Site Intelligence</h4>
                         <div className="space-y-4">
                           {selectedSite.tags.map(tag => (
                             <div key={tag} className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                               <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                               <span className="text-[9px] font-black uppercase tracking-widest">{tag}</span>
                             </div>
                           ))}
                         </div>
                         {!offlineSites.some(os => os.id === selectedSite.id) && (
                           <button onClick={() => handleDownload(selectedSite)} className="w-full mt-10 py-5 bg-orange-600 text-white rounded-3xl font-black text-[10px] uppercase tracking-widest hover:bg-orange-500 transition-all shadow-xl">
                              Sync Manifest Locally
                           </button>
                         )}
                      </div>
                   </div>
                 </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'plan' && <TripPlanner />}
        {activeTab === 'map' && (
          <MapView 
            sites={HERITAGE_SITES} 
            offlineSiteIds={offlineSites.map(s => s.id)} 
            onSiteClick={(s) => handleSiteSelect(s.id)}
            
          />
        )}
        {activeTab === 'chat' && <div className="h-[700px]"><HeritageChatbot /></div>}
        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto pt-10 space-y-12 pb-24">
            <div className="bg-white rounded-[4rem] p-16 text-center border border-slate-100 shadow-2xl">
              <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center text-white text-4xl font-black mx-auto mb-6 shadow-xl">{user.name[0]}</div>
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">{user.name}</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mt-2 mb-6">PASSPORT ID: {user.passportKey}</p>
              <div className="flex justify-center gap-2 mb-12">
                <div className="px-4 py-1.5 bg-orange-50 rounded-full text-[9px] font-black text-orange-600 uppercase border border-orange-100">
                  {visitedIds.length} SITES VISITED
                </div>
                <div className="px-4 py-1.5 bg-blue-50 rounded-full text-[9px] font-black text-blue-600 uppercase border border-blue-100">
                  {cachedPlans.length} PLANS VAULTED
                </div>
              </div>
              <button onClick={handleLogout} className="w-full max-w-xs py-5 bg-red-50 text-red-600 border border-red-100 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all mx-auto">Deauthorize Passport</button>
            </div>

            {/* My Journey Section */}
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
              <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6">Heritage Journey</h3>
              {visitedIds.length === 0 ? (
                <p className="text-slate-400 text-xs italic">Your chronicle is empty. Begin exploring the registry.</p>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {visitedIds.map(id => {
                    const s = HERITAGE_SITES.find(site => site.id === id);
                    return s ? (
                      <div key={id} onClick={() => handleSiteSelect(id)} className="p-4 bg-slate-50 rounded-2xl flex items-center gap-3 border border-slate-100 hover:border-orange-500 transition-all cursor-pointer">
                        <img src={s.imageUrl} className="w-10 h-10 rounded-xl object-cover" />
                        <span className="text-[10px] font-black uppercase tracking-widest truncate">{s.name}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              )}
            </div>

            {/* Cached Itineraries Section */}
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
              <h3 className="text-xl font-black tracking-tight mb-6">Vaulted Itineraries</h3>
              {cachedPlans.length === 0 ? (
                <p className="text-slate-500 text-xs italic">No manifests currently cached in the vault.</p>
              ) : (
                <div className="space-y-4">
                  {cachedPlans.map(plan => (
                    <div key={plan.id} className="p-6 bg-white/5 border border-white/10 rounded-3xl flex justify-between items-center group">
                      <div>
                        <h4 className="font-black text-sm uppercase tracking-widest">{plan.destination}</h4>
                        <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">{plan.duration} IMMERSION • {plan.theme}</p>
                      </div>
                      <button 
                        onClick={() => setSelectedPlan(plan)}
                        className="px-6 py-2 bg-white text-slate-900 rounded-xl text-[9px] font-black uppercase hover:bg-orange-600 hover:text-white transition-all"
                      >
                        Launch
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <StorageManager />
          </div>
        )}
      </main>

      <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[95%] max-w-2xl bg-slate-900/95 backdrop-blur-3xl rounded-[4rem] px-12 py-6 flex justify-between items-center shadow-2xl z-[60] border border-white/10">
        {[
          { id: 'explore', icon: <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />, label: 'Discover' },
          { id: 'plan', icon: <path d="M9 20l-5.447-2.724A2 2 0 013 15.486V5.514a2 2 0 011.553-1.943L9 2l5.447 2.724A2 2 0 0116 6.669V16.5a2 2 0 01-1.553 1.943L9 20z" />, label: 'Planning' },
          { id: 'map', icon: <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />, label: 'Radar' },
          { id: 'chat', icon: <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />, label: 'Guide' },
          { id: 'profile', icon: <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />, label: 'Passport' }
        ].map(nav => (
          <button 
            key={nav.id}
            data-testid={`nav-${nav.id}`}
            onClick={() => { setActiveTab(nav.id as any); setSelectedSite(null); }} 
            className={`flex flex-col items-center gap-2 transition-all ${activeTab === nav.id ? 'text-orange-500 scale-110' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>{nav.icon}</svg>
            <span className="text-[8px] font-black uppercase tracking-widest">{nav.label}</span>
          </button>
        ))}
      </nav>

      {selectedPlan && <CinematicTripPlan plan={selectedPlan} onClose={() => setSelectedPlan(null)} />}
      
      <LiveAssistant />
    </div>
  );
};

export default App;
