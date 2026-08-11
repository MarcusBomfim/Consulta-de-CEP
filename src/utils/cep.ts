import type { CepAddress } from "../types/cep";

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 8);
}

export function formatCep(value: string) {
  const digits = onlyDigits(value);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function formatAddress(address: CepAddress) {
  const street = [address.logradouro, address.complemento].filter(Boolean).join(", ");
  const location = [address.bairro, address.localidade, address.uf].filter(Boolean).join(" — ");
  return [street, location, `CEP ${address.cep}`].filter(Boolean).join("\n");
}
