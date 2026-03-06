# BadBit Solver

Aplicação web premium de estudo de poker com branding **BadBit Solver**, incluindo auth JWT, importação de hand histories, replay visual, dashboard estratégico, leak finder MVP, onboarding multilíngue e preferências regionais completas.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Testes: Vitest (frontend e backend)
- Persistência MVP: in-memory (estrutura pronta para banco)

## Funcionalidades entregues
- Login e cadastro com JWT
- Persistência de sessão
- Importação de hand history via upload `.txt` ou colar texto
- Parser com detecção GG Poker e fallback UNKNOWN com salvamento de raw
- Listagem de mãos com busca, paginação backend e dados localizados
- Replay visual premium com mesa, players, board, pot e timeline por street
- Dashboard com métricas e leak finder básico
- Settings com idioma, tema, moeda, timezone, formato de data/número
- Onboarding premium (5 passos) em 4 idiomas
- i18n completo via arquivos de locale (pt-BR, en, es, zh-CN)
- Formatação regional por locale/timezone/moeda via Intl
- Armazenamento de horários em UTC e renderização por timezone escolhido

## Estrutura
- `backend/` API e parser
- `frontend/` UI premium BadBit Solver
- `samples/ggpoker-hand.txt` arquivo de exemplo para importação

## Rodar localmente
```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000`

## Testes
```bash
npm test
```

## Build
```bash
npm run build
```

## Seed
Arquivo de seed MVP: `backend/src/seed.ts`.

## Credenciais de demonstração (após rodar seed manualmente)
- email: `demo@badbitsolver.app`
- senha: `BadBit123`

## Observações
- `preferredCurrency` é tratada como **display currency** sem conversão cambial real nesta versão.
- Arquitetura preparada para evolução com persistência SQL/NoSQL, jobs assíncronos de parser e integração futura com FX.
