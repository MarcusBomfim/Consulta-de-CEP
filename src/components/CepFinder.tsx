"use client";

import { useRef, useState, type FormEvent } from "react";
import { useCepHistory } from "../hooks/useCepHistory";
import { CepNotFoundError, fetchAddressByCep } from "../services/viacep";
import type { CepAddress } from "../types/cep";
import { formatAddress, formatCep, onlyDigits } from "../utils/cep";

type SearchStatus = "idle" | "loading" | "success" | "error";

export function CepFinder() {
  const [input, setInput] = useState("");
  const [address, setAddress] = useState<CepAddress | null>(null);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const requestController = useRef<AbortController | null>(null);
  const { history, addToHistory, clearHistory } = useCepHistory();

  const search = async (event?: FormEvent) => {
    event?.preventDefault();
    const cep = onlyDigits(input);
    setCopied(false);

    if (cep.length !== 8) {
      setAddress(null);
      setStatus("error");
      setMessage("Digite os 8 números do CEP para continuar.");
      return;
    }

    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setStatus("loading");
    setMessage("");

    try {
      const result = await fetchAddressByCep(cep, controller.signal);
      setAddress(result);
      setInput(result.cep);
      setStatus("success");
      addToHistory(result);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setAddress(null);
      setStatus("error");
      setMessage(error instanceof CepNotFoundError ? error.message : "Não foi possível concluir a consulta. Verifique sua conexão e tente novamente.");
    }
  };

  const selectHistory = (item: CepAddress) => {
    requestController.current?.abort();
    setInput(item.cep);
    setAddress(item);
    setStatus("success");
    setMessage("");
    setCopied(false);
  };

  const copyAddress = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(formatAddress(address));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="CEP Certo — início"><span>CC</span><strong>CEP.CERTO</strong></a>
        <div className="service-status"><i /> Serviço disponível</div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow">CONSULTA NACIONAL DE ENDEREÇOS</span>
          <h1>Encontre qualquer endereço do Brasil.</h1>
          <p>Digite um CEP para consultar rua, bairro, cidade e informações oficiais de localização em poucos segundos.</p>

          <form className="search-form" onSubmit={search} noValidate>
            <label htmlFor="cep">CEP</label>
            <div className={`search-control ${status === "error" ? "has-error" : ""}`}>
              <span aria-hidden="true">BR</span>
              <input id="cep" name="cep" inputMode="numeric" autoComplete="postal-code" value={input} onChange={(event) => { setInput(formatCep(event.target.value)); if (status === "error") { setStatus("idle"); setMessage(""); } }} placeholder="00000-000" aria-describedby="cep-help" aria-invalid={status === "error"} />
              <button type="submit" disabled={status === "loading"}>{status === "loading" ? <><i className="spinner" /> Consultando</> : "Consultar CEP"}</button>
            </div>
            <div className="search-feedback" id="cep-help" aria-live="polite">{status === "error" ? <span className="error-message">{message}</span> : <span>Use somente números. A formatação é automática.</span>}</div>
          </form>

          <div className="trust-row"><span><i>✓</i> Consulta gratuita</span><span><i>✓</i> Dados atualizados</span><span><i>✓</i> Sem cadastro</span></div>
        </div>

        <aside className={`result-panel result-${status}`} aria-live="polite" aria-busy={status === "loading"}>
          {status === "loading" && <div className="loading-state"><span className="large-spinner" /><strong>Buscando endereço</strong><p>Consultando a base nacional de CEPs…</p></div>}

          {(status === "idle" || status === "error") && <div className="empty-state"><div className="pin-illustration"><span /></div><span>RESULTADO DA CONSULTA</span><h2>{status === "error" ? "Não encontramos esse endereço" : "Seu endereço aparecerá aqui"}</h2><p>{status === "error" ? "Revise o CEP informado ou faça uma nova tentativa." : "Informe os oito números do CEP no campo ao lado para começar."}</p></div>}

          {status === "success" && address && <div className="address-result">
            <header><div><span>ENDEREÇO ENCONTRADO</span><h2>{address.cep}</h2></div><div className="verified-badge"><i>✓</i> Verificado</div></header>
            <div className="primary-address"><span>Logradouro</span><strong>{address.logradouro || "Não informado"}</strong><p>{[address.complemento, address.unidade].filter(Boolean).join(" · ")}</p></div>
            <dl className="address-grid"><div><dt>Bairro</dt><dd>{address.bairro || "Não informado"}</dd></div><div><dt>Cidade</dt><dd>{address.localidade}</dd></div><div><dt>Estado</dt><dd>{address.estado || address.uf}<small>{address.uf}</small></dd></div><div><dt>Região</dt><dd>{address.regiao || "Não informada"}</dd></div><div><dt>DDD</dt><dd>{address.ddd || "—"}</dd></div><div><dt>Código IBGE</dt><dd>{address.ibge || "—"}</dd></div></dl>
            <button className="copy-button" type="button" onClick={copyAddress}>{copied ? "Endereço copiado!" : "Copiar endereço completo"}</button>
          </div>}
        </aside>
      </section>

      <section className="history-section" aria-labelledby="history-title">
        <div className="history-heading"><div><span>CONSULTAS RECENTES</span><h2 id="history-title">Seu histórico neste dispositivo</h2></div>{history.length > 0 && <button type="button" onClick={clearHistory}>Limpar histórico</button>}</div>
        {history.length === 0 ? <div className="history-empty"><span>—</span><p>Os últimos CEPs consultados serão exibidos aqui.</p></div> : <div className="history-list">{history.map((item) => <button key={item.cep} type="button" onClick={() => selectHistory(item)}><span className="history-cep">{item.cep}</span><span><strong>{item.logradouro || "Logradouro não informado"}</strong><small>{item.bairro} · {item.localidade}/{item.uf}</small></span><i aria-hidden="true">→</i></button>)}</div>}
      </section>

      <footer className="site-footer"><span>CEP.CERTO</span><p>Consulta pública de endereços brasileiros.</p><a href="https://viacep.com.br/" target="_blank" rel="noreferrer">Dados fornecidos pela ViaCEP</a></footer>
    </main>
  );
}
