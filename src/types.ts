export interface Endereco {
  cep: string;
  logradouro: string | null;
  complemento: string | null;
  bairro: string | null;
  localidade: string | null;
  uf: string | null;
}

export interface Cliente {
  id: string;
  name: string;
  email: string;
  phone: string;
  cep: string | null;
  logradouro: string | null;
  complemento: string | null;
  bairro: string | null;
  localidade: string | null;
  uf: string | null;
  endereco: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface ClienteForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
}
