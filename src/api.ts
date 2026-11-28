import type { Cliente, ClienteForm, Endereco } from './types';

const API_BASE =
  import.meta.env.VITE_API_URL ||
  'https://api-busca-dados-anderson-gianotti-dev.apps.rm1.0a51.p1.openshiftapps.com';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (response.status === 204) {
    return null as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = (data as { message?: string })?.message || `Erro ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

function toPayload(form: ClienteForm) {
  const payload: Record<string, unknown> = {
    name: form.name,
    email: form.email,
    phone: form.phone.replace(/\D/g, ''),
    cep: form.cep,
    logradouro: form.logradouro,
    complemento: form.complemento,
    bairro: form.bairro,
    localidade: form.localidade,
    uf: form.uf,
  };
  if (form.password) {
    payload.password = form.password;
  }
  return payload;
}

export const api = {
  listarClientes: () => request<Cliente[]>('/api/v1/usuarios'),

  criarCliente: (form: ClienteForm) =>
    request<Cliente>('/api/v1/usuarios', {
      method: 'POST',
      body: JSON.stringify(toPayload(form)),
    }),

  atualizarCliente: (id: string, form: ClienteForm) =>
    request<Cliente>(`/api/v1/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(toPayload(form)),
    }),

  excluirCliente: (id: string) =>
    request<void>(`/api/v1/usuarios/${id}`, { method: 'DELETE' }),

  buscarCep: (cep: string) => request<Endereco>(`/api/v1/cep/${cep}`),
};
