import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import type { Cliente } from '../types';
import ClienteModal from './ClienteModal';

const PAGE_SIZES = [10, 25, 50, 100];

type SortKey = 'name' | 'email' | 'phone' | 'uf' | 'localidade' | 'bairro';

interface SortState {
  key: SortKey | null;
  dir: 'asc' | 'desc';
}

function IconLupa() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
    </svg>
  );
}

function IconOlho() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/>
    </svg>
  );
}

function IconLapis() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
    </svg>
  );
}

function IconLixeira() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
      <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
    </svg>
  );
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [filtroUf, setFiltroUf] = useState('');
  const [filtroMunicipio, setFiltroMunicipio] = useState('');
  const [filtroBairro, setFiltroBairro] = useState('');
  const [sort, setSort] = useState<SortState>({ key: null, dir: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modal, setModal] = useState<{ open: boolean; modo: 'novo' | 'editar' | 'ver'; cliente: Cliente | null }>({
    open: false, modo: 'novo', cliente: null,
  });
  const [toast, setToast] = useState<{ type: string; message: string } | null>(null);

  const carregar = useCallback(() => {
    api.listarClientes()
      .then(setClientes)
      .catch((err) => setErro(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const opcoes = useMemo(() => {
    const uniq = (vals: (string | null)[]) =>
      Array.from(new Set(vals.filter((v): v is string => !!v))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const base = filtroUf ? clientes.filter(c => c.uf === filtroUf) : clientes;
    return {
      ufs: uniq(clientes.map(c => c.uf)),
      municipios: uniq(base.map(c => c.localidade)),
      bairros: uniq(base.filter(c => !filtroMunicipio || c.localidade === filtroMunicipio).map(c => c.bairro)),
    };
  }, [clientes, filtroUf, filtroMunicipio]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    let lista = clientes.filter(c => {
      if (termo && ![c.name, c.email, c.phone, c.localidade, c.bairro]
        .some(v => v?.toLowerCase().includes(termo))) return false;
      if (filtroUf && c.uf !== filtroUf) return false;
      if (filtroMunicipio && c.localidade !== filtroMunicipio) return false;
      if (filtroBairro && c.bairro !== filtroBairro) return false;
      return true;
    });

    if (sort.key) {
      const dir = sort.dir === 'asc' ? 1 : -1;
      lista = [...lista].sort((a, b) => {
        const va = (a[sort.key!] ?? '') as string;
        const vb = (b[sort.key!] ?? '') as string;
        return va.localeCompare(vb, 'pt-BR') * dir;
      });
    }
    return lista;
  }, [clientes, busca, filtroUf, filtroMunicipio, filtroBairro, sort]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / pageSize));
  const paginaAtual = Math.min(page, totalPaginas);
  const inicio = (paginaAtual - 1) * pageSize;
  const paginados = filtrados.slice(inicio, inicio + pageSize);

  useEffect(() => {
    setPage(1);
  }, [busca, filtroUf, filtroMunicipio, filtroBairro, pageSize]);

  const toggleSort = (key: SortKey) => {
    setSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'asc' });
  };

  const thSort = (key: SortKey, label: string) => (
    <th onClick={() => toggleSort(key)} className="sortable">
      {label}
      <span className="sort-indicator">
        {sort.key === key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ' ⇅'}
      </span>
    </th>
  );

  const filtrosAtivos = [
    filtroUf && { label: filtroUf, clear: () => setFiltroUf('') },
    filtroMunicipio && { label: filtroMunicipio, clear: () => setFiltroMunicipio('') },
    filtroBairro && { label: filtroBairro, clear: () => setFiltroBairro('') },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const handleExcuir = async (cliente: Cliente) => {
    if (!window.confirm(`Excluir o cliente ${cliente.name}?`)) return;
    try {
      await api.excluirCliente(cliente.id);
      setToast({ type: 'success', message: 'Cliente excluído com sucesso!' });
      carregar();
    } catch (err) {
      setToast({ type: 'danger', message: (err as Error).message });
    }
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | '...')[] = [];
    const maxVisible = 5;
    if (totalPaginas <= maxVisible + 2) {
      for (let i = 1; i <= totalPaginas; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, paginaAtual - 1);
      let end = Math.min(totalPaginas - 1, paginaAtual + 1);
      if (paginaAtual <= 3) { start = 2; end = 4; }
      if (paginaAtual >= totalPaginas - 2) { start = totalPaginas - 3; end = totalPaginas - 1; }
      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPaginas - 1) pages.push('...');
      pages.push(totalPaginas);
    }
    return pages;
  }, [totalPaginas, paginaAtual]);

  return (
    <div className="page">
      <div className="page-card">
        <div className="page-header">
          <h1 className="page-title">Clientes</h1>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <span className="search-icon"><IconLupa /></span>
            <input
              type="text"
              placeholder="Buscar"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <select value={filtroUf} onChange={(e) => { setFiltroUf(e.target.value); setFiltroMunicipio(''); setFiltroBairro(''); }}>
            <option value="">Estado</option>
            {opcoes.ufs.map(uf => <option key={uf} value={uf}>{uf}</option>)}
          </select>

          <select value={filtroMunicipio} onChange={(e) => { setFiltroMunicipio(e.target.value); setFiltroBairro(''); }}>
            <option value="">Município</option>
            {opcoes.municipios.map(m => <option key={m} value={m}>{m}</option>)}
          </select>

          <select value={filtroBairro} onChange={(e) => setFiltroBairro(e.target.value)}>
            <option value="">Bairro</option>
            {opcoes.bairros.map(b => <option key={b} value={b}>{b}</option>)}
          </select>

          <button className="btn-novo" onClick={() => setModal({ open: true, modo: 'novo', cliente: null })}>
            + Novo Cliente
          </button>
        </div>

        {filtrosAtivos.length > 0 && (
          <div className="active-filters">
            {filtrosAtivos.map(f => (
              <span key={f.label} className="filter-tag">
                {f.label}
                <button onClick={f.clear} title="Remover filtro">×</button>
              </span>
            ))}
            <button className="clear-filters" onClick={() => { setFiltroUf(''); setFiltroMunicipio(''); setFiltroBairro(''); }}>
              Limpar filtros
            </button>
          </div>
        )}

        <div className="table-wrapper">
          <table className="clients-table">
            <thead>
              <tr>
                {thSort('name', 'Nome')}
                {thSort('email', 'Email')}
                {thSort('phone', 'Telefone')}
                {thSort('uf', 'UF')}
                {thSort('localidade', 'Município')}
                {thSort('bairro', 'Bairro')}
                <th className="col-actions">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="empty">Carregando...</td></tr>
              ) : erro ? (
                <tr><td colSpan={7} className="empty">Erro: {erro}</td></tr>
              ) : paginados.length === 0 ? (
                <tr><td colSpan={7} className="empty">Nenhum cliente encontrado</td></tr>
              ) : (
                paginados.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td><span className="uf-badge">{c.uf || '—'}</span></td>
                    <td>{c.localidade || '—'}</td>
                    <td>{c.bairro || '—'}</td>
                    <td className="col-actions">
                      <button className="icon-btn" title="Visualizar cliente" onClick={() => setModal({ open: true, modo: 'ver', cliente: c })}>
                        <IconOlho />
                      </button>
                      <button className="icon-btn" title="Editar cliente" onClick={() => setModal({ open: true, modo: 'editar', cliente: c })}>
                        <IconLapis />
                      </button>
                      <button className="icon-btn danger" title="Excluir cliente" onClick={() => handleExcuir(c)}>
                        <IconLixeira />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <div className="page-size">
            <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
              {PAGE_SIZES.map(s => <option key={s} value={s}>{s} por página</option>)}
            </select>
          </div>
          <div className="page-numbers">
            <button disabled={paginaAtual === 1} onClick={() => setPage(paginaAtual - 1)}>‹ Anterior</button>
            {pageNumbers.map((p, i) => p === '...' ? (
              <span key={`e${i}`} className="page-ellipsis">…</span>
            ) : (
              <button
                key={p}
                className={p === paginaAtual ? 'active' : ''}
                onClick={() => setPage(p as number)}
              >
                {p}
              </button>
            ))}
            <button disabled={paginaAtual === totalPaginas} onClick={() => setPage(paginaAtual + 1)}>Próximo ›</button>
          </div>
          <div className="page-counter">
            Exibindo {filtrados.length === 0 ? 0 : inicio + 1}-{Math.min(inicio + pageSize, filtrados.length)} de {filtrados.length} registros
          </div>
        </div>
      </div>

      {modal.open && (
        <ClienteModal
          modo={modal.modo}
          cliente={modal.cliente}
          onClose={() => setModal({ open: false, modo: 'novo', cliente: null })}
          onSaved={(msg) => {
            setToast({ type: 'success', message: msg });
            setModal({ open: false, modo: 'novo', cliente: null });
            carregar();
          }}
        />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
          <button onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
}
