import type { CepAddress, ViaCepResponse } from "../types/cep";

export class CepNotFoundError extends Error {
  constructor() {
    super("CEP não encontrado. Confira os números e tente novamente.");
    this.name = "CepNotFoundError";
  }
}

export async function fetchAddressByCep(cep: string, signal?: AbortSignal): Promise<CepAddress> {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal });
  if (!response.ok) throw new Error("Não foi possível consultar o CEP agora.");

  const data = await response.json() as ViaCepResponse;
  if (data.erro) throw new CepNotFoundError();
  return data;
}
