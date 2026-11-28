import { useState } from 'react';
import { api } from '../api';
import type { Cliente, ClienteForm } from '../types';

interface Props {
  modo: 'novo' | 'editar' | 'ver';
  cliente: Cliente | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const formVazio: ClienteForm = {
  name: '', email: '', password: '', confirmPassword: '', phone: '',
  cep: '', logradouro: '', complemento: '', bairro: '', localidade: '', uf: '',
};

const mascaraCep = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

const mascaraTelefone = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length > 10) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length > 6) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  if (d.length > 2) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return d;
};

const formFromCliente = (c: Cliente): ClienteForm => ({
  name: c.name || '',
  email: c.email || '',
  password: '',
  confirmPassword: '',
  phone: c.phone || '',
  cep: c.cep || '',
  logradouro: c.logradouro || '',
  complemento: c.complemento || '',
  bairro: c.bairro || '',
  localidade: c.localidade || '',
  uf: c.uf || '',
});

export default function ClienteModal({ modo, cliente, onClose, onSaved }: Props) {
  const [form, setForm] = useState<ClienteForm>(() =>
    modo === 'novo' ? formVazio : formFromCliente(cliente as Cliente));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const readonly = modo === 'ver';
  const editando = modo === 'editar';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let v = value;
    if (name === 'cep') v = mascaraCep(value);
    if (name === 'phone') v = mascaraTelefone(value);
    setForm({ ...form, [name]: v });
  };

  const buscarEndereco = async () => {
    const cep = form.cep.replace(/\D/g, '');
    if (cep.length !== 8) {
      setErrors({ ...errors, cep: 'CEP deve ter 8 dígitos' });
      return;
    }
    setBuscandoCep(true);
    try {
      const data = await api.buscarCep(cep);
      setForm({
        ...form,
        cep,
        logradouro: data.logradouro || '',
        complemento: data.complemento || '',
        bairro: data.bairro || '',
        localidade: data.localidade || '',
        uf: data.uf || '',
      });
      setErrors({ ...errors, cep: '' });
    } catch {
      setErrors({ ...errors, cep: 'CEP não encontrado' });
    } finally {
      setBuscandoCep(false);
    }
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Nome é obrigatório';
    if (!form.email.trim()) e.email = 'Email é obrigatório';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email inválido';
    if (!editando && !form.password) e.password = 'Senha é obrigatória';
    else if (form.password && form.password.length < 6) e.password = 'Senha deve ter ao menos 6 caracteres';
    if (form.password && form.password !== form.confirmPassword) e.confirmPassword = 'Senhas não conferem';
    if (!form.phone.trim()) e.phone = 'Telefone é obrigatório';
    if (form.cep.replace(/\D/g, '').length !== 8) e.cep = 'CEP inválido';
    if (!form.logradouro.trim()) e.logradouro = 'Rua é obrigatória';
    if (!form.localidade.trim()) e.localidade = 'Cidade é obrigatória';
    if (!form.uf.trim()) e.uf = 'UF é obrigatória';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setErro('');
    try {
      if (editando && cliente) {
        await api.atualizarCliente(cliente.id, form);
        onSaved('Cliente atualizado com sucesso!');
      } else {
        await api.criarCliente(form);
        onSaved('Cliente cadastrado com sucesso!');
      }
    } catch (err) {
      setErro((err as Error).message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const titulo = modo === 'novo' ? 'Novo Cliente' : modo === 'editar' ? `Editar: ${cliente?.name}` : `Cliente: ${cliente?.name}`;

  const field = (name: keyof ClienteForm, label: string, opts: { type?: string; placeholder?: string; half?: boolean; required?: boolean } = {}) => (
    <div className={opts.half ? 'field half' : 'field'}>
      <label htmlFor={name}>{label}{opts.required && <span className="req"> *</span>}</label>
      <input
        id={name}
        name={name}
        type={opts.type || 'text'}
        value={form[name]}
        onChange={handleChange}
        placeholder={opts.placeholder}
        readOnly={readonly}
        className={errors[name] ? 'invalid' : ''}
        maxLength={name === 'uf' ? 2 : undefined}
      />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{titulo}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {readonly ? (
          <div className="view-details">
            <dl>
              <dt>Nome</dt><dd>{cliente?.name}</dd>
              <dt>Email</dt><dd>{cliente?.email}</dd>
              <dt>Telefone</dt><dd>{cliente?.phone}</dd>
              <dt>CEP</dt><dd>{cliente?.cep}</dd>
              <dt>Endereço</dt><dd>{cliente?.endereco || '—'}</dd>
              <dt>Bairro</dt><dd>{cliente?.bairro || '—'}</dd>
              <dt>Cidade/UF</dt><dd>{cliente?.localidade}/{cliente?.uf}</dd>
              <dt>Cadastrado em</dt><dd>{cliente?.createdAt ? new Date(cliente.createdAt).toLocaleString('pt-BR') : '—'}</dd>
            </dl>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form">
            {erro && <div className="form-error">{erro}</div>}

            <div className="field-row">
              {field('name', 'Nome Completo', { required: true, half: true })}
              {field('email', 'Email', { type: 'email', required: true, half: true })}
            </div>

            <div className="field-row">
              {field('password', editando ? 'Nova Senha' : 'Senha', { type: 'password', placeholder: editando ? 'Em branco mantém a atual' : '' })}
              {field('confirmPassword', 'Confirmar Senha', { type: 'password' })}
            </div>

            {field('phone', 'Telefone', { placeholder: '(00) 00000-0000', required: true })}

            <h3 className="form-section">Endereço</h3>

            <div className="field-row">
              <div className="field half">
                <label htmlFor="cep">CEP{errors.cep ? ' *' : ''}</label>
                <div className="cep-group">
                  <input
                    id="cep"
                    name="cep"
                    value={form.cep}
                    onChange={handleChange}
                    placeholder="00000-000"
                    className={errors.cep ? 'invalid' : ''}
                  />
                  <button type="button" className="btn-buscar-cep" onClick={buscarEndereco} disabled={buscandoCep}>
                    {buscandoCep ? '...' : 'Buscar'}
                  </button>
                </div>
                {errors.cep && <span className="field-error">{errors.cep}</span>}
              </div>
              {field('logradouro', 'Rua / Logradouro', { required: true })}
            </div>

            <div className="field-row">
              {field('complemento', 'Complemento')}
              {field('bairro', 'Bairro')}
            </div>

            <div className="field-row">
              {field('localidade', 'Cidade', { required: true })}
              {field('uf', 'UF', { required: true })}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn-save" disabled={saving}>
                {saving ? 'Salvando...' : editando ? 'Salvar Alterações' : 'Cadastrar'}
              </button>
            </div>
          </form>
        )}

        {readonly && (
          <div className="modal-actions">
            <button className="btn-cancel" onClick={onClose}>Fechar</button>
          </div>
        )}
      </div>
    </div>
  );
}
