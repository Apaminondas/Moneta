<div align="center">

# Moneta

**Gestão financeira corporativa fullstack com API REST Spring Boot 3, proxy BFF zero-token em Next.js 16 e PostgreSQL 16.**

Português · [English](README.en.md)

[Guia de Deploy](DEPLOY.md) · [Arquitetura & Segurança](SECURITY.md) · [Documentação Técnica](docs/README.md) · [Licença MIT](LICENSE)

![Java 17](https://img.shields.io/badge/Java-17-orange)
![Spring Boot 3.5](https://img.shields.io/badge/Spring_Boot-3.5-brightgreen)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-blue)

![Preview do Dashboard Moneta](docs/assets/preview-moneta.png)

</div>

---

## Por que este projeto existe

Sistemas financeiros corporativos exigem aritmética monetária exata, isolamento estrito entre contas e zero exposição de credenciais no cliente. O **Moneta** conecta uma **API REST em Java 17 / Spring Boot 3.5** a um **dashboard em Next.js 16** operando em modo de demonstração sem login no navegador: nenhum JWT, cookie de sessão ou URL interna do back-end chega ao cliente.

---

## Arquitetura

```mermaid
graph LR
  Browser["Navegador (Zero JWT / Zero Cookie)"] -->|"Mesma origem /bff/*"| BFF["Next.js 16 App + BFF"]
  BFF -->|"HTTPS ou rede Docker + X-BFF-Secret + Bearer JWT"| API["Spring Boot 3.5 API"]
  API -->|"JPA + Flyway (V1–V11)"| DB[("PostgreSQL 16")]
```

Mais detalhes sobre modelo de ameaça, cabeçalhos e endurecimento de produção estão em [`SECURITY.md`](SECURITY.md) e [`docs/`](docs/README.md).

---

## Principais módulos e entregas

### Back-end (`moneta-api`)

Projetado em camadas (`Controller` → `Service` → `Repository`), com **12 controllers de domínio** e persistência validada contra PostgreSQL real:

- **Precisão monetária e imutabilidade:** cálculos em `BigDecimal` com colunas `NUMERIC(19,2)`, `CHECK (amount > 0)` e DTOs em Java `record`.
- **Regras de domínio determinísticas:**
  - Bloqueio de valor zero ou negativo (`400 Bad Request`).
  - Bloqueio de despesa com data futura via `java.time.Clock` injetável (`422 Unprocessable Entity`).
  - Cálculo de saldo condicionado a histórico existente (`422 Unprocessable Entity`).
  - Proteção de integridade referencial ao excluir categorias em uso (`409 Conflict`).
- **Isolamento multi-tenant anti-enumeração:** todas as consultas filtram por `userId` (`findByIdAndUserId`); tentativas de acesso a registros de terceiros retornam `404 Not Found` em vez de `403`, evitando enumeração de IDs.
- **Performance e PDF server-side:** 11 migrations Flyway determinísticas com índices compostos `INCLUDE` (`V11`), `@EntityGraph` contra N+1, `spring.jpa.open-in-view=false`, paginação com `X-Total-Count`, compressão Gzip e emissão de PDF executivo com Thymeleaf + OpenHTMLtoPDF (upload de logotipo restrito a PNG/JPG até 1 MB; SVG bloqueado).
- **Blindagem no perfil `prod`:** `BffSecretFilter` exigindo `X-BFF-Secret` (>= 32 chars, comparação em tempo constante via `MessageDigest.isEqual`), `DemoReadOnlyFilter` bloqueando escritas da conta demo direto na API (`403 DEMO_READ_ONLY`), cadastro `/api/auth/register` e Swagger/OpenAPI desabilitados, CORS estrito e Actuator limitado a `/actuator/health`.

### Front-end + BFF (`moneta-dashboard`)

Interface em **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4**, seguindo tipografia **Inter** (SemiBold em cabeçalhos e indicadores) e **IBM Plex Mono** em valores tabulares e rotas:

- **8 visões operacionais integradas:** Visão Geral (KPIs, série de 12 meses e maiores categorias), Categorias (Kanban com busca instantânea, índice rápido clicável, paginação no topo e colunas contidas), Lançamentos (filtros, ordenação e paginação), Contas & Parceiros, Orçamentos, Previsões & Riscos, Relatórios PDF e Ajustes (incluindo aba dedicada **API & Segurança**).
- **Proxy BFF zero-token:** [`demo-session.ts`](moneta-dashboard/lib/server/demo-session.ts) mantém o JWT somente na memória do servidor com `single-flight`, renovação antecipada (60s antes de expirar) e retry automático em `401`.
- **Proteções de borda:** allowlist estrita de 11 recursos `/api/*`, proteção anti-traversal/SSRF, validação CSRF (`Origin` e `Sec-Fetch-Site`), rate limit em janela deslizante, limite de corpo de 64 KB, CSP/HSTS e sincronia determinística de fuso horário SSR em `America/Sao_Paulo`.

---

## Decisões de engenharia

| Decisão | Motivação | Alternativa descartada |
|---|---|---|
| **BFF com JWT em RAM + `single-flight`** | Zero exposição de credenciais no navegador e prevenção de rajadas de login simultâneo. | JWT em `localStorage` ou cookie no cliente |
| **`404` em acesso entre contas** | Evita enumeração de IDs válidos de outros usuários. | Retornar `403 Forbidden` |
| **PostgreSQL 16 + Flyway (`V1–V11`)** | Integridade transacional, `NUMERIC(19,2)` e índices de cobertura `INCLUDE`. | `ddl-auto: update` ou banco em memória |
| **`Clock` injetável na API** | Regras sensíveis à data ficam 100% reproduzíveis nos testes automatizados. | `LocalDate.now()` direto nos serviços |
| **`next/dynamic` + container standalone** | Reduz bundle inicial e gera imagem Docker leve sem alterar compatibilidade com Vercel. | Importação estática / bundle único |

---

## Estrutura do repositório

```text
moneta-deploy/
├── .github/workflows/ci.yml        # Pipeline GitHub Actions (Maven verify + Lint/TSC/Build)
├── db/
│   ├── demo/                       # Seed e verificação de empresa demo realista (3.811 txs)
│   └── loadtest/                   # Scripts de massa para testes de carga
├── docs/                           # Documentação de arquitetura, design e planejamento
├── moneta-dashboard/               # Next.js 16 App Router + Proxy BFF + testes Playwright
│   ├── app/                        # Páginas, rotas /bff/* e boundaries de erro
│   ├── components/                 # Seções, modais, gráficos e UI shadcn/Luma
│   ├── e2e/                        # Suíte E2E Playwright (smoke + visual baselines)
│   └── Dockerfile                  # Build standalone multi-stage (Node 22 Alpine)
├── src/                            # API REST Spring Boot 3.5 + migrations + testes Java
├── DEPLOY.md                       # Guia completo de publicação (Vercel, Render, Railway e VPS)
├── SECURITY.md                     # Modelo de ameaça e controles de segurança
├── Dockerfile                      # Build multi-stage da moneta-api (Java 17)
├── docker-compose.yml              # PostgreSQL + API (+ perfil fullstack com Dashboard)
└── render.yaml                     # Blueprint Docker pronto para Render
```

---

## Como rodar e publicar

### Opção 1 — Full-stack com Docker Compose (API + PostgreSQL + Dashboard)

```bash
cp .env.example .env
# Preencha POSTGRES_PASSWORD, JWT_SECRET e DEMO_PASSWORD no .env
docker compose --profile fullstack up -d --build
```

Se quiser subir apenas **PostgreSQL + API** via Docker (e rodar o dashboard fora do container):

```bash
docker compose up -d --build
```

As portas ficam publicadas em loopback (`127.0.0.1:5433` para Postgres, `127.0.0.1:8081` para API e `127.0.0.1:3000` para Dashboard). Para popular a base demo com 12 meses históricos:

```bash
docker cp db/demo finance-db:/tmp/demo
docker exec finance-db psql -U finance -d finance -v ON_ERROR_STOP=1 -f /tmp/demo/01_seed_demo_company.sql
docker exec finance-db psql -U finance -d finance -v ON_ERROR_STOP=1 -f /tmp/demo/03_verify_demo_company.sql
```

### Opção 2 — Dashboard local com Node.js

```bash
cd moneta-dashboard
cp .env.example .env.local
npm install
npm run build
npm run start
```

Por padrão o BFF inicia em **`DEMO_MODE=readonly`** (`403 DEMO_READ_ONLY` nas escritas). Para testar criação/edição/exclusão localmente, altere `DEMO_MODE=sandbox` em `moneta-dashboard/.env.local`.

### Opção 3 — Deploy em nuvem (Vercel + Render / Railway ou VPS)

O passo a passo de variáveis, troca de hash da senha demo em produção, DNS e rollback está documentado em [`DEPLOY.md`](DEPLOY.md).

---

## Qualidade e testes

- **Back-end Java (`./mvnw -B verify`):** **90 testes em 17 suítes executáveis** (18 arquivos com `BaseIntegrationTest`; unitários e integração com **Testcontainers PostgreSQL 16**, incluindo blindagem do perfil `prod`).
- **Front-end (`moneta-dashboard`):** `npx tsc --noEmit`, `npm run lint` e `npm run build` sem erros.
- **Playwright E2E (`moneta-dashboard/e2e/`):** **32 testes** (**16 smoke** + **16 baselines visuais** em desktop `1440×900` e mobile `375×812`, executados com `--workers=1` para não acionar o rate limit de `120 req/min` do BFF).
- **CI (GitHub Actions):** configurado em [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

---

## Limitações conhecidas

- O rate limit do BFF opera em memória por processo Node.js (em múltiplas réplicas serverless, recomenda-se WAF ou Redis na borda).
- No modo `sandbox`, visitantes compartilham a mesma conta sintética de demonstração.

## Créditos e licença

- UI base: [shadcn/ui](https://ui.shadcn.com) e [Radix UI](https://www.radix-ui.com) (MIT) · Ícones: [Lucide](https://lucide.dev) (ISC).
- Fontes: **Inter** e **IBM Plex Mono** (OFL-1.1).
- Distribuído sob a licença **MIT** ([`LICENSE`](LICENSE)).
