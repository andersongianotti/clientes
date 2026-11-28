import { useState } from 'react';
import Sidebar from './components/Sidebar';
import ClientesPage from './components/ClientesPage';
import './styles.css';

export default function App() {
  const [page, setPage] = useState<'clientes' | 'produtos' | 'pedidos'>('clientes');

  return (
    <div className="app-layout">
      <Sidebar active={page} onNavigate={setPage} />
      <main className="app-main">
        {page === 'clientes' ? (
          <ClientesPage />
        ) : (
          <div className="page">
            <div className="page-card">
              <h1 className="page-title" style={{ fontSize: '24px' }}>Em breve</h1>
              <p style={{ color: '#6B7280' }}>Módulo de {page} será implementado em breve.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
