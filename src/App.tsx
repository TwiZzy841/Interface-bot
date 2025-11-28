import React, { useState, useEffect, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import { Monitor, RefreshCw, Trash2, Sun, Moon, ExternalLink, Wifi } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-4">
          <div className="max-w-md text-center">
            <h1 className="text-2xl font-bold mb-4">Une erreur s'est produite</h1>
            <p className="text-gray-400 mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#00ff88] text-black font-medium rounded-xl hover:bg-[#00e67a] transition-all"
            >
              Recharger la page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface AppState {
  walletAddress: string;
  isDarkMode: boolean;
  lastRefresh: Date | null;
  autoRefresh: boolean;
  isEditingAddress: boolean;
}

function App() {
  const [state, setState] = useState<AppState>({
    walletAddress: '',
    isDarkMode: true,
    lastRefresh: null,
    autoRefresh: true,
    isEditingAddress: false
  });
  const [inputAddress, setInputAddress] = useState('');

  // Load saved data from localStorage
  useEffect(() => {
    const savedAddress = localStorage.getItem('solana-wallet-address');
    const savedTheme = localStorage.getItem('dark-mode');
    
    setState(prev => ({
      ...prev,
      walletAddress: savedAddress || '',
      isDarkMode: savedTheme ? JSON.parse(savedTheme) : true
    }));
    
    setInputAddress(savedAddress || '');
  }, []);

  // Auto-refresh every 30 seconds
  const refreshEmbed = useCallback(() => {
    setState(prev => ({ ...prev, lastRefresh: new Date() }));
  }, []);

  useEffect(() => {
    if (!state.walletAddress || !state.autoRefresh) return;

    const interval = setInterval(() => {
      refreshEmbed();
    }, 30000);

    return () => clearInterval(interval);
  }, [state.walletAddress, state.autoRefresh, refreshEmbed]);

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputAddress.trim()) return;

    localStorage.setItem('solana-wallet-address', inputAddress.trim());
    setState(prev => ({
      ...prev,
      walletAddress: inputAddress.trim(),
      lastRefresh: new Date()
    }));
  };

  const clearAddress = () => {
    localStorage.removeItem('solana-wallet-address');
    setState(prev => ({
      ...prev,
      walletAddress: '',
      lastRefresh: null,
      isEditingAddress: false
    }));
    setInputAddress('');
  };

  const startEditingAddress = () => {
    setInputAddress(state.walletAddress);
    setState(prev => ({ ...prev, isEditingAddress: true }));
  };

  const cancelEditingAddress = () => {
    setInputAddress(state.walletAddress);
    setState(prev => ({ ...prev, isEditingAddress: false }));
  };

  const toggleTheme = () => {
    const newTheme = !state.isDarkMode;
    localStorage.setItem('dark-mode', JSON.stringify(newTheme));
    setState(prev => ({ ...prev, isDarkMode: newTheme }));
  };

  const handleEmbedLoad = () => {
    // No longer needed - not using iframe
  };

  const solscanUrl = state.walletAddress ? `https://solscan.io/account/${state.walletAddress}` : '';
  const dexscreenerUrl = state.walletAddress ? `https://dexscreener.com/solana/${state.walletAddress}` : '';

  return (
    <div className={`min-h-screen transition-all duration-300 ${
      state.isDarkMode 
        ? 'bg-[#0a0a0a] text-white' 
        : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Header */}
      <header className={`border-b transition-colors ${
        state.isDarkMode ? 'border-gray-800' : 'border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Monitor className="w-6 h-6 text-[#00ff88]" />
              <h1 className="text-xl font-semibold tracking-tight">Solana Bot Monitor</h1>
              <div className={`w-2 h-2 rounded-full transition-colors ${
                state.walletAddress ? 'bg-[#00ff88]' : 'bg-orange-400'
              }`} />
            </div>
            
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                state.isDarkMode 
                  ? 'hover:bg-gray-800' 
                  : 'hover:bg-gray-100'
              }`}
            >
              {state.isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Address Input Form */}
        {!state.walletAddress && !state.isEditingAddress && (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">Configuration du Monitoring</h2>
              <p className={`text-sm ${state.isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Entrez l'adresse publique Solana de votre bot pour commencer le monitoring
              </p>
            </div>
            
            <form onSubmit={handleAddressSubmit} className="space-y-6">
              <div>
                <label htmlFor="wallet" className={`block text-sm font-medium mb-3 ${
                  state.isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Adresse Publique Solana
                </label>
                <input
                  id="wallet"
                  type="text"
                  value={inputAddress}
                  onChange={(e) => setInputAddress(e.target.value)}
                  placeholder="9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM"
                  className={`w-full px-4 py-3 rounded-xl font-mono text-sm border transition-all duration-200 focus:ring-2 focus:ring-[#00ff88] focus:border-transparent ${
                    state.isDarkMode
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>
              <button
                type="submit"
                disabled={!inputAddress.trim()}
                className="w-full py-3 px-6 bg-[#00ff88] text-black font-medium rounded-xl hover:bg-[#00e67a] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Démarrer le Monitoring
              </button>
            </form>
          </div>
        )}

        {/* Edit Address Form */}
        {state.isEditingAddress && (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">Modifier l'adresse</h2>
              <p className={`text-sm ${state.isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Entrez une nouvelle adresse Solana
              </p>
            </div>
            
            <form onSubmit={handleAddressSubmit} className="space-y-6">
              <div>
                <label htmlFor="wallet" className={`block text-sm font-medium mb-3 ${
                  state.isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Adresse Publique Solana
                </label>
                <input
                  id="wallet"
                  type="text"
                  value={inputAddress}
                  onChange={(e) => setInputAddress(e.target.value)}
                  placeholder="9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM"
                  className={`w-full px-4 py-3 rounded-xl font-mono text-sm border transition-all duration-200 focus:ring-2 focus:ring-[#00ff88] focus:border-transparent ${
                    state.isDarkMode
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={!inputAddress.trim()}
                  className="flex-1 py-3 px-6 bg-[#00ff88] text-black font-medium rounded-xl hover:bg-[#00e67a] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Confirmer
                </button>
                <button
                  type="button"
                  onClick={cancelEditingAddress}
                  className={`flex-1 py-3 px-6 font-medium rounded-xl transition-all duration-200 ${
                    state.isDarkMode
                      ? 'bg-gray-800 text-white hover:bg-gray-700'
                      : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                  }`}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Monitoring Dashboard */}
        {state.walletAddress && !state.isEditingAddress && (
          <div className="space-y-6">
            {/* Wallet Info & Controls */}
            <div className={`rounded-xl p-6 border ${
              state.isDarkMode 
                ? 'bg-gray-900 border-gray-800' 
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Wifi className="w-4 h-4 text-[#00ff88]" />
                    <span className="text-sm font-medium">Live</span>
                  </div>
                  <div className={`text-sm ${state.isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    <span className="font-mono text-[#00ff88]">
                      {state.walletAddress.slice(0, 8)}...{state.walletAddress.slice(-8)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setState(prev => ({ ...prev, autoRefresh: !prev.autoRefresh }))}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      state.autoRefresh 
                        ? 'bg-[#00ff88] text-black hover:bg-[#00e67a]' 
                        : state.isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Auto-refresh
                  </button>
                  
                  <button
                    onClick={startEditingAddress}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      state.isDarkMode 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    Modifier
                  </button>
                  
                  <button
                    onClick={refreshEmbed}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      state.isDarkMode 
                        ? 'hover:bg-gray-800 text-[#00ff88]' 
                        : 'hover:bg-gray-100 text-[#00ff88]'
                    }`}
                    title="Actualiser maintenant"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={clearAddress}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      state.isDarkMode 
                        ? 'hover:bg-red-900/20 text-red-400' 
                        : 'hover:bg-red-50 text-red-500'
                    }`}
                    title="Effacer l'adresse"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Monitoring Info Panel */}
            <div className={`rounded-xl p-8 border ${
              state.isDarkMode 
                ? 'bg-gray-900 border-gray-800' 
                : 'bg-white border-gray-200'
            }`}>
              <div className="text-center space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Adresse Solana</h2>
                  <div className="font-mono text-lg text-[#00ff88] bg-gray-800 rounded-lg p-4 break-all">
                    {state.walletAddress}
                  </div>
                </div>
                
                <div className={`text-sm ${state.isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  <p>Cliquez sur les liens ci-dessous pour consulter les détails du wallet</p>
                </div>
              </div>
            </div>

            {/* External Links */}
            <div className="flex flex-wrap gap-4 justify-center">
              <a
                href={solscanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 ${
                  state.isDarkMode
                    ? 'bg-[#00ff88]/10 text-[#00ff88] hover:bg-[#00ff88]/20'
                    : 'bg-[#00ff88]/10 text-[#00ff88] hover:bg-[#00ff88]/20'
                }`}
              >
                <ExternalLink className="w-4 h-4" />
                <span>Ouvrir dans Solscan</span>
              </a>
              <a
                href={dexscreenerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 ${
                  state.isDarkMode
                    ? 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'
                    : 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20'
                }`}
              >
                <ExternalLink className="w-4 h-4" />
                <span>Ouvrir dans Dexscreener</span>
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`mt-16 border-t py-6 px-6 ${
        state.isDarkMode 
          ? 'border-gray-800 text-gray-500' 
          : 'border-gray-200 text-gray-600'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center space-x-4">
            {state.lastRefresh && (
              <span>
                Dernier refresh : {state.lastRefresh.toLocaleTimeString('fr-FR')}
              </span>
            )}
            {state.lastRefresh && (
              <>
                <span>•</span>
                <span>Auto-refresh : {state.autoRefresh ? 'Activé' : 'Désactivé'}</span>
              </>
            )}
          </div>
          <div>
            <span className="font-medium">Solana Bot Monitor v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function AppWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}