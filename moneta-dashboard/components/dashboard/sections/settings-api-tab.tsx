"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2Icon,
  DatabaseIcon,
  FileTextIcon,
  LockIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";
import { useLanguage } from "@/providers/language-provider";

const API_HIGHLIGHTS = [
  {
    value: "12",
    labelPt: "Controllers REST",
    labelEn: "REST Controllers",
    detailPt: "Domínios financeiros completos via /api/*",
    detailEn: "Complete financial domains via /api/*",
  },
  {
    value: "90",
    labelPt: "Testes Automatizados",
    labelEn: "Automated Tests",
    detailPt: "17 suítes com PostgreSQL 16 em Testcontainers",
    detailEn: "17 suites with PostgreSQL 16 in Testcontainers",
  },
  {
    value: "11",
    labelPt: "Migrations Flyway",
    labelEn: "Flyway Migrations",
    detailPt: "Schema versionado (V1–V11) e índices INCLUDE",
    detailEn: "Versioned schema (V1–V11) and INCLUDE indexes",
  },
  {
    value: "0",
    labelPt: "Tokens no Navegador",
    labelEn: "Browser Tokens",
    detailPt: "JWT mantido exclusivamente na RAM do BFF",
    detailEn: "JWT held exclusively in BFF server memory",
  },
] as const;

const SOLUTION_PILLARS = [
  {
    icon: DatabaseIcon,
    titlePt: "Precisão Monetária & Regras Contábeis no Domínio",
    titleEn: "Monetary Precision & Domain Accounting Rules",
    descriptionPt:
      "Valores tratados em BigDecimal e persistidos em NUMERIC(19,2) com CHECK (amount > 0) no PostgreSQL. Regras sensíveis a data usam Clock injetável para bloquear despesas futuras (422) com determinismo e impedir exclusão de categorias em uso (409).",
    descriptionEn:
      "Monetary values are handled in BigDecimal and stored as NUMERIC(19,2) with CHECK (amount > 0) in PostgreSQL. Date-sensitive rules use an injectable Clock to deterministically block future expenses (422) and prevent deleting in-use categories (409).",
    tag: "BigDecimal · Rule Engine",
  },
  {
    icon: ZapIcon,
    titlePt: "Desempenho Previsível sem N+1",
    titleEn: "Predictable Performance Without N+1",
    descriptionPt:
      "Consultas protegidas por @EntityGraph e índices compostos INCLUDE (V11) para agregações mensais rápidas, mantendo spring.jpa.open-in-view=false, paginação com X-Total-Count e compressão HTTP Gzip em JSON e PDF.",
    descriptionEn:
      "Queries guarded by @EntityGraph and composite INCLUDE indexes (V11) for fast monthly aggregations, keeping spring.jpa.open-in-view=false, pagination with X-Total-Count, and HTTP Gzip compression for JSON and PDF.",
    tag: "@EntityGraph · O(log n)",
  },
  {
    icon: FileTextIcon,
    titlePt: "Emissão Executiva de PDF no Servidor",
    titleEn: "Server-Side Executive PDF Generation",
    descriptionPt:
      "Demonstrativos mensais compilados no back-end com Thymeleaf e OpenHTMLtoPDF em application/pdf, evitando renderização frágil no navegador e validando upload de logotipo (PNG/JPG até 1 MB; SVG bloqueado contra XSS).",
    descriptionEn:
      "Monthly statements compiled on the backend with Thymeleaf and OpenHTMLtoPDF as application/pdf, avoiding fragile browser rendering and validating logo uploads (PNG/JPG up to 1 MB; SVG blocked against XSS).",
    tag: "OpenHTMLtoPDF · 1 MB max",
  },
] as const;

const SECURITY_CONTROLS = [
  {
    titlePt: "BFF Zero-Token no Navegador",
    titleEn: "Zero-Token Browser BFF",
    layerPt: "Next.js BFF",
    layerEn: "Next.js BFF",
    badgePt: "Sem JWT/Cookie",
    badgeEn: "No JWT/Cookie",
    detailPt:
      "O cliente envia requisições apenas para /bff/* na mesma origem. O servidor gerencia o accessToken apenas em memória RAM com single-flight, renovação antecipada (60s) e nunca expõe BACKEND_URL ao navegador.",
    detailEn:
      "The client sends requests only to same-origin /bff/* routes. The server manages the accessToken solely in RAM with single-flight, proactive refresh (60s), and never exposes BACKEND_URL to the browser.",
  },
  {
    titlePt: "Autenticação Interna BFF → API",
    titleEn: "Internal BFF → API Authentication",
    layerPt: "BffSecretFilter",
    layerEn: "BffSecretFilter",
    badgePt: "X-BFF-Secret",
    badgeEn: "X-BFF-Secret",
    detailPt:
      "No perfil prod, toda chamada às rotas /api/** exige o header X-BFF-Secret (>= 32 caracteres) comparado em tempo constante via MessageDigest.isEqual, recusando chamadas externas diretas com 403.",
    detailEn:
      "In the prod profile, every call to /api/** routes requires the X-BFF-Secret header (>= 32 chars) verified in constant time via MessageDigest.isEqual, rejecting direct external calls with 403.",
  },
  {
    titlePt: "Isolamento Multi-Tenant Anti-Enumeração",
    titleEn: "Anti-Enumeration Multi-Tenant Isolation",
    layerPt: "Repositórios JPA",
    layerEn: "JPA Repositories",
    badgePt: "404 Not Found",
    badgeEn: "404 Not Found",
    detailPt:
      "Todas as queries filtram estritamente pelo userId do principal autenticado (findByIdAndUserId). Tentativas de acessar recursos de terceiros respondem 404 em vez de 403 para não vazar IDs válidos.",
    detailEn:
      "All queries filter strictly by the authenticated principal's userId (findByIdAndUserId). Attempts to access another user's resources return 404 instead of 403 to avoid leaking valid IDs.",
  },
  {
    titlePt: "Modo Readonly em Duas Camadas & Cadastro Fechado",
    titleEn: "Two-Layer Read-Only Mode & Closed Registration",
    layerPt: "DemoReadOnlyFilter",
    layerEn: "DemoReadOnlyFilter",
    badgePt: "403 DEMO_READ_ONLY",
    badgeEn: "403 DEMO_READ_ONLY",
    detailPt:
      "Além do bloqueio no BFF, em produção a API ativa DemoReadOnlyFilter na camada Servlet para mutações da conta demo e desabilita POST /api/auth/register (403 Forbidden), impedindo contorno direto.",
    detailEn:
      "Beyond the BFF guard, in production the API enables DemoReadOnlyFilter at the Servlet layer for demo account mutations and disables POST /api/auth/register (403 Forbidden), preventing direct bypass.",
  },
  {
    titlePt: "Endurecimento de Borda & Superfície Mínima",
    titleEn: "Edge Hardening & Minimal Attack Surface",
    layerPt: "SecurityConfig + Next",
    layerEn: "SecurityConfig + Next",
    badgePt: "CSP · CSRF · CORS",
    badgeEn: "CSP · CSRF · CORS",
    detailPt:
      "Swagger/OpenAPI desativados em prod, Actuator restrito a /actuator/health (show-details: never), CORS sem wildcard (*), allowlist estrita de 11 recursos no BFF, proteção anti-traversal/SSRF, verificação Origin/Sec-Fetch-Site, CSP e HSTS.",
    detailEn:
      "Swagger/OpenAPI disabled in prod, Actuator restricted to /actuator/health (show-details: never), wildcard-free CORS (*), strict 11-resource BFF allowlist, anti-traversal/SSRF protection, Origin/Sec-Fetch-Site checks, CSP, and HSTS.",
  },
] as const;

interface SettingsApiTabProps {
  isApiHealthy?: boolean;
}

export function SettingsApiTab({ isApiHealthy }: SettingsApiTabProps) {
  const { tx } = useLanguage();

  return (
    <div className="space-y-6">
      {/* Proposta de valor da API como solução corporativa */}
      <Card className="border-border bg-card rounded-2xl">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base font-semibold text-foreground">
                  {tx(
                    "Moneta API REST — Núcleo Financeiro Corporativo",
                    "Moneta REST API — Corporate Financial Core"
                  )}
                </CardTitle>
                <Badge className="bg-secondary text-foreground border border-border text-xs rounded-lg font-mono">
                  Java 17 · Spring Boot 3.5
                </Badge>
              </div>
              <CardDescription className="text-xs text-muted-foreground max-w-[56ch] leading-relaxed">
                {tx(
                  "Engine financeira stateless construída para confiabilidade contábil, isolamento entre contas e operação segura com PostgreSQL 16.",
                  "Stateless financial engine built for accounting reliability, account isolation, and secure operation with PostgreSQL 16."
                )}
              </CardDescription>
            </div>

            <Badge
              className={
                isApiHealthy
                  ? "bg-success/15 text-success border-success/35 text-xs rounded-lg shrink-0"
                  : "bg-secondary text-muted-foreground border-border text-xs rounded-lg shrink-0"
              }
            >
              <CheckCircle2Icon className="w-3.5 h-3.5 mr-1" strokeWidth={1.5} />
              {isApiHealthy
                ? tx("Perfil ativo · API saudável", "Active profile · Healthy API")
                : tx("Arquitetura pronta para prod", "Production-ready architecture")}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Métricas verificáveis sem caixas aninhadas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-2 pb-5 border-b border-border">
            {API_HIGHLIGHTS.map((item) => (
              <div key={item.labelPt} className="space-y-1">
                <p className="text-2xl font-semibold tracking-tight text-accent tabular-nums">
                  {item.value}
                </p>
                <p className="text-xs font-medium text-foreground">{tx(item.labelPt, item.labelEn)}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{tx(item.detailPt, item.detailEn)}</p>
              </div>
            ))}
          </div>

          {/* Diferenciais técnicos como solução */}
          <div className="divide-y divide-border">
            {SOLUTION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.titlePt}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-accent" strokeWidth={1.5} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-foreground">{tx(pillar.titlePt, pillar.titleEn)}</h3>
                      <p className="text-xs text-muted-foreground max-w-[54ch] leading-relaxed">
                        {tx(pillar.descriptionPt, pillar.descriptionEn)}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground shrink-0 sm:pt-0.5">
                    {pillar.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Arquitetura e Controles de Segurança */}
      <Card className="border-border bg-card rounded-2xl">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-secondary border border-border flex items-center justify-center shrink-0">
                <ShieldCheckIcon className="w-4 h-4 text-success" strokeWidth={1.5} />
              </div>
              <div>
                <CardTitle className="text-base font-semibold text-foreground">
                  {tx(
                    "Segurança em Camadas & Blindagem de Produção",
                    "Layered Security & Production Hardening"
                  )}
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground max-w-[65ch]">
                  {tx(
                    "Defesa em profundidade cobrindo navegador, proxy BFF, filtros Spring Security e persistência relacional",
                    "Defense in depth covering browser, BFF proxy, Spring Security filters, and relational persistence"
                  )}
                </CardDescription>
              </div>
            </div>
            <Badge className="bg-success/15 text-success border-success/35 text-xs rounded-lg font-mono w-fit">
              <LockIcon className="w-3 h-3 mr-1" strokeWidth={1.5} />
              JWT HS256 + X-BFF-Secret
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="divide-y divide-border">
            {SECURITY_CONTROLS.map((control, index) => (
              <div
                key={control.titlePt}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-accent tabular-nums">
                      0{index + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-foreground">{tx(control.titlePt, control.titleEn)}</h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      · {tx(control.layerPt, control.layerEn)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground max-w-[54ch] leading-relaxed">
                    {tx(control.detailPt, control.detailEn)}
                  </p>
                </div>

                <Badge className="bg-secondary text-foreground border border-border text-xs rounded-lg font-mono w-fit shrink-0">
                  {tx(control.badgePt, control.badgeEn)}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
