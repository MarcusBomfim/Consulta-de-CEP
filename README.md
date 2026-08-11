# CEP.CERTO — Consulta de CEP

Aplicação web para consultar endereços brasileiros a partir de um CEP. O projeto consome a API pública ViaCEP e apresenta as informações de maneira rápida, organizada e responsiva.

## Funcionalidades

- Formatação automática do CEP.
- Validação dos oito dígitos antes da consulta.
- Consulta de endereço pela API ViaCEP.
- Exibição de rua, bairro, cidade, estado, região, DDD e código IBGE.
- Tratamento de CEP inexistente e falhas de conexão.
- Cancelamento automático de requisições anteriores.
- Cópia do endereço completo.
- Histórico das cinco consultas mais recentes no navegador.
- Layout responsivo e acessível.

## Tecnologias

- React
- TypeScript
- Vite
- CSS responsivo
- API ViaCEP
- Local Storage

## Estrutura principal

```text
src/
├── components/     # Interface e interações
├── hooks/          # Histórico local das consultas
├── services/       # Comunicação com a ViaCEP
├── types/          # Tipagens das respostas
├── utils/          # Formatação e tratamento do CEP
├── App.tsx         # Componente principal
├── main.tsx        # Inicialização do React
└── styles.css      # Estilos da aplicação
```

## Como executar

```powershell
npm.cmd install
npm.cmd run dev
```

Acesse o endereço mostrado pelo Vite no terminal, normalmente `http://localhost:5173`.

## Build de produção

```powershell
npm.cmd run build
npm.cmd run preview
```

## API utilizada

```text
https://viacep.com.br/ws/{cep}/json/
```

O histórico permanece somente no navegador do usuário e não é enviado para um banco de dados.
