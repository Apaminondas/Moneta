import type {
  Account,
  AccountSummary,
  Appointment,
  BudgetResponse,
  CategoryReportResponse,
  CategoryResponse,
  CompanyProfile,
  Contact,
  ForecastResponse,
  GeneratedReport,
  MitigationPlan,
  NotificationItem,
  NotificationPreferenceItem,
  ReportDashboard,
  SearchResponse,
  TransactionResponse,
} from "@/types/api";
import { translateKnownEnum, type Locale } from "@/lib/i18n";

const EXACT_EN_MAP: Record<string, string> = {
  // Company / User
  "Nexora Soluções Cloud & B2B": "Nexora Cloud & B2B Solutions",
  "Nexora Soluções Cloud & B2B Ltda": "Nexora Cloud & B2B Solutions Ltd.",
  "Nexora Soluções Cloud & B2B Ltda • CNPJ 42.108.990/0001-55 • Av. das Nações Unidas, 12901, Brooklin Paulista, São Paulo - SP":
    "Nexora Cloud & B2B Solutions Ltd. • Tax ID 42.108.990/0001-55 • 12901 Nações Unidas Ave, Brooklin Paulista, São Paulo - SP",
  "Minha Empresa": "My Company",
  "Finance API • Gestão Financeira Corporativa": "Moneta API • Corporate Financial Management",

  // Contacts (16)
  "Mariana Alencar (Dir. Financeira)": "Mariana Alencar (CFO)",
  "Carlos Eduardo Siqueira (Controlador)": "Carlos Eduardo Siqueira (Controller)",
  "Renata Junqueira (Head de TI & Cloud)": "Renata Junqueira (Head of IT & Cloud)",
  "Felipe Drummond (Gerente Comercial B2B)": "Felipe Drummond (B2B Sales Manager)",
  "Camila Borges (Recursos Humanos)": "Camila Borges (Human Resources)",
  "Lucas Hashimoto (Tech Lead)": "Lucas Hashimoto (Tech Lead)",
  "Guilherme Silveira (Sócio Tributário)": "Guilherme Silveira (Tax Partner)",
  "Patricia Valença (Gestão Predial)": "Patricia Valença (Facilities Management)",
  "Rodrigo Peixoto (Executivo CloudPulse)": "Rodrigo Peixoto (CloudPulse Account Exec.)",
  "Beatriz Nogueira (Auditora Fiscal)": "Beatriz Nogueira (Tax Auditor)",
  "Alexandre Meirelles (Diretor Compras)": "Alexandre Meirelles (Procurement Director)",
  "Juliana Zanetti (Gestora Suprimentos)": "Juliana Zanetti (Supply Chain Manager)",
  "Marcos Vinicius Basso (Alianças B2B)": "Marcos Vinicius Basso (B2B Alliances)",
  "Fernanda Paes (Inovação Varejo)": "Fernanda Paes (Retail Innovation)",
  "Thiago Mansur (Mesa Tesouraria)": "Thiago Mansur (Treasury Desk)",
  "Larissa Queiroz (Gerente Corporate)": "Larissa Queiroz (Corporate Relationship Mgr.)",
  "Diretoria Financeira": "Finance Leadership",

  // Categories / Cost Centers (11 demo + 6 default)
  "Faturamento de Contratos SaaS": "SaaS Contract Billing",
  "Projetos & Consultoria Técnica": "Projects & Technical Consulting",
  "Folha de Pagamento & Encargos": "Payroll & Employment Taxes",
  "Infraestrutura Cloud & Datacenter": "Cloud & Datacenter Infrastructure",
  "Locação Comercial & Facilities": "Commercial Lease & Facilities",
  "Marketing, Aquisição & Eventos": "Marketing, Acquisition & Events",
  "Softwares, Licenças & SaaS Interno": "Internal Software, Licenses & SaaS",
  "Consultorias, Jurídico & Compliance": "Consulting, Legal & Compliance",
  "Impostos & Tributos Corporativos": "Corporate Taxes & Levies",
  "Equipamentos, Periféricos & TI": "IT Hardware & Peripherals",
  "Viagens, Hospedagem & Relacionamento": "Travel, Lodging & Client Relations",
  "Folha de Pagamento": "Payroll",
  "Locação Comercial": "Commercial Lease",
  "Infraestrutura Cloud": "Cloud Infrastructure",
  "Marketing & Aquisição": "Marketing & Acquisition",
  "Consultorias & Jurídico": "Consulting & Legal",
  "Softwares & SaaS": "Software & SaaS",
  "Sem Categoria": "Uncategorized",
  Geral: "General",

  // Accounts (16 demo + 3 default)
  "Banco Meridional Corporativo (Conta Corrente)": "Meridional Corporate Bank (Checking)",
  "Banco Alvorada Empresarial Operacional": "Alvorada Business Bank (Operating)",
  "Cartão Corporativo Platinum Executive": "Platinum Executive Corporate Card",
  "InvestCapital Liquidez & Tesouraria": "InvestCapital Liquidity & Treasury",
  "Conta Folha & Salários Alvorada": "Alvorada Payroll & Salaries Account",
  "Conta Tributos & Guias Fiscais Meridional": "Meridional Tax & Fiscal Account",
  "Horizonte Renda Fixa CDB 110%": "Horizonte Fixed Income CD (110%)",
  "CloudPulse Infraestrutura & Datacenter": "CloudPulse Cloud & Datacenter",
  "Condomínio Edifício Mirante Corporate": "Mirante Corporate Building HOA",
  "SyncSuite Workspace & Colaboração": "SyncSuite Workspace & Collaboration",
  "Cliente Âncora: OmniCare Rede Hospitalar": "Anchor Client: OmniCare Hospital Network",
  "Cliente Âncora: Vértice Logística & Frotas": "Anchor Client: Vértice Logistics & Fleets",
  "Cliente B2B: Sinergia ERP & Softwares Integrados": "B2B Client: Sinergia ERP & Integrated Software",
  "Cliente B2B: Aura Cosméticos & Varejo": "B2B Client: Aura Cosmetics & Retail",
  "Cardoso, Fonseca & Associados Advocacia": "Cardoso, Fonseca & Associates Law Firm",
  "PrimeAudit Consultoria Contábil & Fiscal": "PrimeAudit Accounting & Tax Advisory",
  "Conta Corrente Principal": "Primary Checking Account",
  "Conta Reserva": "Reserve Account",
  "Cartão Corporativo": "Corporate Card",

  // Account Segments
  "Instituição Bancária": "Banking Institution",
  "Aplicações & Liquidez": "Treasury & Liquidity",
  "Tributos & Obrigações": "Taxes & Obligations",
  "Aplicações de Longo Prazo": "Long-Term Investments",
  "Saúde & Hospitais B2B": "B2B Healthcare & Hospitals",
  "Mobilidade & Logística": "Mobility & Logistics",
  "ERP & Software B2B": "B2B ERP & Software",
  "Cosméticos & Varejo": "Cosmetics & Retail",
  "Assessoria Jurídica": "Legal Advisory",
  "Auditoria Externa": "External Audit",
  Corporativo: "Corporate",

  // Payment Methods
  "Transferência TED": "Wire Transfer (TED)",
  "PIX Corporativo": "Corporate PIX",
  "Boleto Bancário": "Bank Slip (Boleto)",

  // Appointments (6 titles + 6 notes)
  "Alinhamento Trimestral de SLA & Expansão OmniCare": "OmniCare Quarterly SLA & Expansion Alignment",
  "Apresentação de métricas e renovação antecipada do contrato anual.":
    "Metrics presentation and early renewal of the annual contract.",
  "Revisão Técnica de Integração API Vértice Logística": "Vértice Logistics API Integration Technical Review",
  "Validação das rotinas de conciliação automática com o time de TI.":
    "Validation of automated reconciliation routines with the IT team.",
  "Revisão de Arquitetura CloudPulse & Instâncias Reservadas": "CloudPulse Architecture & Reserved Instances Review",
  "Identificação de oportunidades de economia com Savings Plans.":
    "Identification of cost-saving opportunities with Savings Plans.",
  "Renovação do Contrato de Locação Mirante Corporate": "Mirante Corporate Lease Agreement Renewal",
  "Negociação do reajuste anual com a administradora predial.":
    "Negotiation of annual rent adjustment with property management.",
  "Planejamento de Go-to-Market Conjunto Sinergia ERP": "Sinergia ERP Joint Go-to-Market Planning",
  "Estruturação da oferta conjunta para o primeiro trimestre de 2027.":
    "Structuring the joint offering for Q1 2027.",
  "Kickoff da Auditoria Contábil de Fechamento PrimeAudit": "PrimeAudit Year-End Accounting Audit Kickoff",
  "Reunião preparatória com os auditores para o balanço de 2026.":
    "Preparatory meeting with auditors for the 2026 financial statements.",

  // Risk Factors & Mitigation Plans
  "Flutuação Cambial (USD) em Contratos CloudPulse": "FX Fluctuation (USD) on CloudPulse Contracts",
  "Variação cambial de instâncias de datacenter contratadas com indexação cambial.":
    "Exchange-rate exposure on USD-indexed datacenter instances.",
  "Reajuste Anual de Locação Predial Mirante Corporate": "Mirante Corporate Annual Lease Escalation",
  "Índice de inflação acumulado prevê repasse de 5.2% no segundo semestre.":
    "Cumulative inflation index projects a 5.2% pass-through in H2.",
  "Dissídio Coletivo e Reajuste Salarial CLT 2026": "2026 Collective Bargaining & Payroll Adjustment",
  "Convenção coletiva da categoria com impacto estimado a partir de Jul/2026.":
    "Union bargaining agreement with estimated impact starting Jul 2026.",
  "Dependência de Fornecedor Único de Datacenter": "Single Datacenter Vendor Dependency",
  "Necessidade de contratação de link redundante secundário de conectividade.":
    "Need to contract a secondary redundant connectivity link.",
  "Contratos e Faturas a Vencer no Mês": "Upcoming Contracts & Open Invoices This Month",
  "Risco manual inserido pela gestão": "Manual risk logged by management",
  "Contratação de instâncias reservadas CloudPulse de 1 ano e migração de workloads batch.":
    "Commit to 1-year CloudPulse reserved instances and migrate batch workloads.",
  "Detectado automaticamente: Infraestrutura Cloud operando em 96% do teto mensal planejado.":
    "Auto-detected: Cloud Infrastructure operating at 96% of planned monthly ceiling.",
  "Negociar congelamento temporário do índice com a administração predial Mirante Corporate.":
    "Negotiate temporary index freeze with Mirante Corporate property management.",
  "Alerta preventivo: Locação Comercial atingiu 90% do limite orçamentário.":
    "Preventive alert: Commercial Lease reached 90% of budget limit.",
  "Detectado automaticamente por regra determinística: Centro de custo ultrapassou 80% do teto mensal estipulado.":
    "Auto-detected by deterministic rule: Cost center exceeded 80% of its monthly ceiling.",
  "Detectado automaticamente por regra determinística: Faturas de despesa em aberto com data de vencimento próxima.":
    "Auto-detected by deterministic rule: Open expense invoices with upcoming due dates.",
  "Fator de risco cadastrado manualmente pela liderança financeira.":
    "Risk factor manually registered by finance leadership.",
  "Regra Teto Alto: Negociar congelamento de índice com a imobiliária administradora.":
    "High Ceiling Rule: Negotiate an index freeze with the property management agency.",
  "Regra Contratual: Antecipar pagamento da fatura para obter desconto de pontualidade.":
    "Contract Rule: Prepay the invoice to secure an early-payment discount.",
  "Regra Cloud: Adotar instâncias reservadas (Reserved Instances) para redução de até 30% em custos AWS.":
    "Cloud Rule: Adopt Reserved Instances to cut cloud compute costs by up to 30%.",
  "Regra de Câmbio: Realizar trava de hedge cambial em faturas dolarizadas.":
    "FX Rule: Execute currency hedging locks on USD-denominated invoices.",
  "Regra de Budget: Realizar reunião de alinhamento com os responsáveis do centro para contenção de gastos.":
    "Budget Rule: Hold an alignment meeting with cost center owners for spend containment.",
  "Regra de Pagamento: Programar pagamentos com parcelamento sem juros junto ao fornecedor.":
    "Payment Rule: Schedule interest-free installment terms with the supplier.",

  // Forecast Methodology & Scenarios
  Conservador: "Conservative",
  "Caso Base": "Base Case",
  Otimista: "Optimistic",
  "Metodologia: Média mensal real dos lançamentos históricos do usuário nos até 3 meses encerrados no período de referência, confrontada com o teto mensal real dos centros de custo.":
    "Methodology: Actual monthly average of historical transactions across up to 3 months ending in the reference period, benchmarked against real cost center monthly ceilings.",

  // Notifications (5 seeded)
  "Novo Lançamento Compensado": "New Transaction Cleared",
  "Recebimento de fatura mensal OmniCare no valor de R$ 42.850,00 foi creditado no Banco Meridional.":
    "Monthly OmniCare invoice payment of R$ 42,850.00 was credited to Meridional Bank.",
  "Teto Orçamentário Atingido (96%)": "Budget Ceiling Reached (96%)",
  "O centro de custo Infraestrutura Cloud & Datacenter atingiu 96% do limite mensal planejado.":
    "Cost center Cloud & Datacenter Infrastructure reached 96% of its planned monthly limit.",
  "Vencimento Próximo": "Upcoming Due Date",
  "A fatura de condomínio e locação Mirante Corporate vence em 3 dias úteis (R$ 21.800,00).":
    "Mirante Corporate lease & HOA invoice is due in 3 business days (R$ 21,800.00).",
  "Risco Orçamentário Identificado": "Budget Risk Identified",
  "Risco cambial identificado para CloudPulse com plano de mitigação em andamento.":
    "FX risk identified for CloudPulse with an active mitigation plan underway.",
  "Fechamento Mensal Consolidado": "Monthly Close Consolidated",
  "O extrato contábil e a DRE gerencial do mês anterior já estão disponíveis para download.":
    "Last month's accounting statement and managerial P&L are now available for download.",

  // Notification Preferences (5)
  "Novos Lançamentos": "New Transactions",
  "Notificar ao registrar receitas ou despesas": "Notify when income or expenses are recorded",
  "Teto de Categoria": "Category Ceiling",
  "Alertas ao atingir 80% do limite orçamentário": "Alert upon reaching 80% of the budget ceiling",
  "Vencimento de Contas": "Bill Due Dates",
  "Lembretes de contas fixas com vencimento próximo": "Reminders for fixed bills approaching due date",
  "Fechamento Mensal": "Monthly Close",
  "Resumo executivo consolidado todo dia 1º": "Consolidated executive summary on the 1st of each month",
  "Saldo Mínimo de Segurança": "Minimum Safety Balance",
  "Alerta se o saldo líquido ficar abaixo da reserva": "Alert if net balance falls below reserve threshold",

  // Generated Reports (5 seeded)
  "Extrato Mensal Consolidado - 10/2026": "Consolidated Monthly Statement - 10/2026",
  "Demonstrativo de Fluxo de Caixa (DRE) - 09/2026": "Cash Flow & P&L Statement - 09/2026",
  "Relatório por Centro de Custo - 3T/2026": "Cost Center Breakdown Report - Q3/2026",
  "Balanço Patrimonial & Liquidez - 2T/2026": "Balance Sheet & Liquidity Report - Q2/2026",
  "Auditoria de Lançamentos & Conciliação - 2026": "Transaction Audit & Reconciliation - 2026",

  // Transaction Descriptions — Category 5001 (SaaS Billing, 16)
  "Mensalidade Contrato Enterprise OmniCare Saúde": "Enterprise SaaS Monthly Fee — OmniCare Health",
  "Assinatura Plataforma Nexora Core — Vértice Logística": "Nexora Core Platform Subscription — Vértice Logistics",
  "Licenciamento Anual Suíte B2B — Sinergia ERP": "Annual B2B Suite Licensing — Sinergia ERP",
  "Renovação Licenças Corporativas — Aura Cosméticos": "Corporate License Renewal — Aura Cosmetics",
  "Faturamento Recorrente Módulo Analytics Multi-Tenant": "Recurring Billing — Multi-Tenant Analytics Module",
  "Mensalidade Plano Enterprise — Rede Hospitalar Santa Clara": "Enterprise Plan Monthly Fee — Santa Clara Hospital Network",
  "Assinatura Suporte Missão Crítica 24x7 — Grupo Vértice": "24/7 Mission-Critical Support Subscription — Vértice Group",
  "Licenciamento Usuários Adicionais — Portal Sinergia": "Additional User Seats Licensing — Sinergia Portal",
  "Faturamento Mensal API Gateway & Webhooks Dedicados": "Monthly Billing — Dedicated API Gateway & Webhooks",
  "Renovação Contrato SaaS Gestão de Frotas & Rotas": "SaaS Contract Renewal — Fleet & Route Management",
  "Assinatura Módulo de Conciliação Financeira Automatizada": "Automated Financial Reconciliation Module Subscription",
  "Licenciamento Corporativo Painel Executivo BI": "Corporate Licensing — Executive BI Dashboard",
  "Mensalidade Conector Fiscal & Faturamento Eletrônico": "Monthly Fee — Tax & E-Invoicing Connector",
  "Assinatura Pacote Segurança SSO & Auditoria de Acessos": "SSO Security & Access Audit Add-on Subscription",
  "Faturamento Mensal Instância Dedicada Single-Tenant": "Monthly Billing — Dedicated Single-Tenant Instance",
  "Expansão de Assentos Licenciamento Enterprise B2B": "Enterprise B2B License Seat Expansion",

  // Category 5002 (Projects & Technical Consulting, 16)
  "Implantação e Setup de Integração — OmniCare Saúde": "Integration Onboarding & Setup — OmniCare Health",
  "Consultoria de Arquitetura e Migração de Dados B2B": "B2B Architecture & Data Migration Consulting",
  "Projeto de Customização de Relatórios Regulatórios": "Regulatory Reporting Customization Project",
  "Horas Técnicas de Engenharia — Conector Sinergia ERP": "Engineering Consulting Hours — Sinergia ERP Connector",
  "Treinamento Presencial e Certificação de Equipe Cliente": "On-Site Client Team Training & Certification",
  "Desenvolvimento de Conector Sob Medida — Aura Cosméticos": "Custom Connector Development — Aura Cosmetics",
  "Diagnóstico de Performance e Otimização de Consultas": "Performance Diagnostics & Query Optimization",
  "Homologação Assistida e Go-Live Operação Vértice": "Assisted UAT & Go-Live — Vértice Operations",
  "Workshop de Governança de Dados e Indicadores Executivos": "Data Governance & Executive KPI Workshop",
  "Escopo Fechado de Automação de Fluxo de Faturamento": "Fixed-Scope Billing Workflow Automation",
  "Assessoria Técnica em Integração via Mensageria Assíncrona": "Technical Advisory — Async Messaging Integration",
  "Pacote de Horas de Suporte Especializado Pós-Implantação": "Post-Go-Live Specialized Support Hours Package",
  "Auditoria de Segurança de APIs e Revisão de Integrações": "API Security Audit & Integration Review",
  "Projeto de Saneamento e Unificação de Cadastros Corporativos": "Master Data Cleansing & Unification Project",
  "Desenvolvimento de Painel Customizado de Telemetria": "Custom Telemetry Dashboard Development",
  "Consultoria de Adequação de Fluxos Financeiros Multi-Filial": "Multi-Branch Financial Workflow Advisory",

  // Category 5003 (Payroll & Benefits, 16)
  "Folha de Pagamento Mensal — Engenharia de Software CLT": "Monthly Payroll — Software Engineering (FTE)",
  "Folha de Pagamento Mensal — Operações, CS e Suporte": "Monthly Payroll — Operations, CS & Support",
  "Recolhimento de FGTS Mensal — Guia GFIP Consolidada": "Monthly FGTS Payroll Fund Deposit — Consolidated Filing",
  "Contribuição Previdenciária Patronal — GPS/DARF INSS": "Employer Social Security Contribution (INSS)",
  "Pró-Labore Diretoria Executiva e Conselho Gestor": "Executive Board & Managing Directors Compensation",
  "Crédito Mensal Vale-Refeição e Alimentação Corporativo": "Monthly Corporate Meal & Food Allowance",
  "Plano de Saúde e Odontológico Empresarial — Mensalidade": "Corporate Health & Dental Insurance — Monthly Premium",
  "Adiantamento Quinzenal de Salários — Quadro Permanente": "Biweekly Salary Advance — Permanent Staff",
  "Provisão e Quitação de Férias + Terço Constitucional": "Vacation Accrual & Statutory Leave Payout",
  "Bônus Trimestral por Metas de Retenção e Expansão": "Quarterly Retention & Expansion Performance Bonus",
  "Vale-Transporte e Auxílio Mobilidade — Equipe Híbrida": "Commuter & Mobility Allowance — Hybrid Team",
  "Seguro de Vida em Grupo e Assistência Corporativa": "Group Life Insurance & Employee Assistance Plan",
  "Programa de Capacitação Técnica e Idiomas — Reembolso": "Technical Training & Language Stipend Reimbursement",
  "Encargos Trabalhistas sobre Folha Complementar": "Payroll Taxes on Supplemental Compensation",
  "Auxílio Home Office e Conectividade — Time Remoto": "Home Office & Connectivity Stipend — Remote Team",
  "Serviço de Medicina Ocupacional PCMSO e Exames Periódicos": "Occupational Health Compliance & Periodic Exams",

  // Category 5004 (Cloud & Datacenter, 16)
  "Fatura Mensal Cluster Kubernetes Produção — CloudPulse": "Monthly Production Kubernetes Cluster Invoice — CloudPulse",
  "Banco de Dados Gerenciado Alta Disponibilidade — CloudPulse": "Managed High-Availability Database — CloudPulse",
  "Armazenamento Object Storage e Snapshots de Backup": "Object Storage & Automated Backup Snapshots",
  "Tráfego de Rede CDN e Balanceadores de Carga Globais": "Global CDN Bandwidth & Load Balancers",
  "Link Dedicado de Fibra Óptica Redundante — Matriz SP": "Redundant Dedicated Fiber Link — São Paulo HQ",
  "Serviço de Observabilidade, Logs e Métricas de Produção": "Production Observability, Logs & Metrics Suite",
  "Instâncias Reservadas de Computação para Filas de Jobs": "Reserved Compute Instances for Job Queues",
  "Certificados Digitais ICP-Brasil, SSL Wildcard e DNS": "Digital Certificates, Wildcard SSL & Managed DNS",
  "Proteção WAF, Mitigação DDoS e Firewall de Borda": "Edge WAF Protection, DDoS Mitigation & Firewall",
  "Ambiente de Homologação, Staging e Pipelines CI/CD": "Staging Environment & CI/CD Build Pipelines",
  "Replicação Geográfica de Contingência e Disaster Recovery": "Cross-Region Replication & Disaster Recovery",
  "Serviço de Mensageria Gerenciada e Cache Distribuído": "Managed Message Broker & Distributed Cache",
  "Cofre de Segredos Criptografados e Gestão de Chaves KMS": "Encrypted Secrets Vault & KMS Key Management",
  "Monitoramento Sintético de Uptime e Alertas de Plantão": "Synthetic Uptime Monitoring & On-Call Alerting",
  "Armazenamento Frio de Logs de Auditoria de Longo Prazo": "Cold Archival Storage for Long-Term Audit Logs",
  "Escalonamento Automático de Nós de Processamento em Pico": "Peak Auto-Scaling Compute Nodes",

  // Category 5005 (Commercial Lease & Facilities, 16)
  "Aluguel Mensal Conjunto Comercial — Ed. Mirante Corporate": "Monthly Office Suite Lease — Mirante Corporate Bldg",
  "Taxa Ordinária de Condomínio — Ed. Mirante Corporate": "Monthly Building HOA Fee — Mirante Corporate Bldg",
  "Fornecimento de Energia Elétrica — Escritório Matriz": "Electricity Utility Bill — HQ Office",
  "Contrato Mensal de Limpeza, Copa e Conservação Predial": "Monthly Janitorial, Pantry & Facility Maintenance",
  "Manutenção Preventiva de Ar-Condicionado Central VRF": "Preventive Maintenance — Central VRF HVAC System",
  "Seguro Empresarial Multirrisco — Cobertura Patrimonial": "Commercial Multi-Peril Property Insurance",
  "Serviço de Recepção Bilíngue e Controle de Acesso": "Bilingual Front Desk & Building Access Control",
  "Locação de Salas de Reunião e Auditório para Eventos": "Conference Room & Event Auditorium Rental",
  "Fornecimento de Água, Esgoto e Taxas Prediais": "Water, Sewage & Building Utility Charges",
  "Insumos de Copa, Café Corporativo e Suprimentos de Escritório": "Office Supplies, Coffee & Pantry Restock",
  "Manutenção de No-Breaks, Quadro Elétrico e Gerador": "UPS, Electrical Panel & Standby Generator Maintenance",
  "Serviço de Coleta Seletiva e Destinação de Resíduos": "Recycling & Commercial Waste Management Service",
  "Dedetização, Sanitização e Controle Integrado de Pragas": "Facility Sanitization & Integrated Pest Control",
  "Renovação de AVCB, Extintores e Brigada de Incêndio": "Fire Safety Inspection, Extinguishers & Compliance",
  "Locação de vagas de Estacionamento Corporativo Subsolo": "Underground Corporate Parking Spaces Lease",
  "Adequação Acústica e Reparos de Marcenaria nas Estações": "Acoustic Treatment & Workstation Carpentry Repairs",

  // Category 5006 (Marketing, Acquisition & Events, 16)
  "Mídia Paga de Performance e Geração de Demanda B2B": "Paid Performance Media & B2B Demand Generation",
  "Patrocínio Cota Ouro — Congresso Nacional de SaaS": "Gold Sponsorship — National SaaS Summit",
  "Produção de Estudos de Caso e Vídeos Institucionais": "Case Studies & Corporate Video Production",
  "Assessoria de Imprensa e Relações Públicas Corporativas": "PR Agency & Corporate Media Relations",
  "Organização de Café Executivo para Diretores Financeiros": "Executive CFO Roundtable Breakfast Event",
  "Ferramenta de Automação de Inbound Marketing e Nutrição": "Inbound Marketing Automation & Lead Nurturing Tool",
  "Criação de Identidade Visual e Materiais de Pré-Vendas": "Brand Collateral & Pre-Sales Enablement Assets",
  "Estande e Ativação de Marca em Feira de Tecnologia B2B": "Booth & Brand Activation — B2B Tech Expo",
  "Campanha de Retargeting para Contas Estratégicas (ABM)": "Account-Based Marketing (ABM) Retargeting Campaign",
  "Pesquisa de Mercado e Benchmarking Setorial Independente": "Independent Market Research & Industry Benchmarking",
  "Produção de Webinar Técnico sobre Governança Financeira": "Technical Webinar Production — Financial Governance",
  "Brindes Corporativos Premium para Onboarding de Clientes": "Premium Client Onboarding Welcome Kits",
  "Otimização Técnica de SEO e Conteúdo Editorial Especializado": "Technical SEO & Specialized Editorial Content",
  "Enriquecimento de Base de Contatos e Inteligência Comercial": "Contact Data Enrichment & Sales Intelligence",
  "Patrocínio de Newsletter Executiva de Finanças e Gestão": "Executive Finance & Management Newsletter Sponsorship",
  "Jantar de Relacionamento com Executivos de Contas Enterprise": "Enterprise Account Executive Relationship Dinner",

  // Category 5007 (Internal Software & SaaS, 16)
  "Licenciamento Anual Suíte Colaborativa SyncSuite Workspace": "Annual Collaboration Suite License — SyncSuite Workspace",
  "Assinatura Plataforma de CRM e Pipeline Comercial": "CRM & Sales Pipeline Platform Subscription",
  "Licenças de Ferramenta de Design de Interface e Prototipagem": "UI Design & Prototyping Tool Licenses",
  "Assinatura Repositórios Git Privados e Segurança de Código": "Private Git Repositories & Code Security Subscription",
  "Plataforma de Atendimento ao Cliente e Helpdesk Omnichannel": "Omnichannel Customer Support & Helpdesk Platform",
  "Software de Gestão de Projetos, Sprints e Documentação": "Project, Sprint & Knowledge Management Software",
  "Licenças de Ferramenta de Assinatura Eletrônica de Contratos": "Contract E-Signature Tool Licenses",
  "Plataforma de Videoconferência Corporativa e Salas Híbridas": "Enterprise Video Conferencing & Hybrid Rooms Platform",
  "Assinatura de Gerenciador Corporativo de Senhas e Acessos": "Enterprise Password & Access Manager Subscription",
  "Software de Conciliação Contábil e Fechamento Mensal": "Accounting Reconciliation & Monthly Close Software",
  "Licenças de IDE Profissional para Equipe de Engenharia": "Professional IDE Licenses — Engineering Team",
  "Plataforma de Pesquisa de Clima e Avaliação de Desempenho": "Employee Engagement & Performance Review Platform",
  "Ferramenta de Análise de Produto, Funis e Retenção": "Product Analytics, Funnels & Retention Platform",
  "Assinatura de Base Jurídica e Consulta de Certidões": "Legal Research & Compliance Certificates Subscription",
  "Software de Controle de Ponto Digital e Gestão de Escalas": "Digital Time-Tracking & Shift Management Software",
  "Licenciamento de Ferramenta de Testes Automatizados em Nuvem": "Cloud Automated Testing Suite Licensing",

  // Category 5008 (Consulting, Legal & Compliance, 16)
  "Honorários Mensais Assessoria Jurídica Cardoso & Fonseca": "Monthly Legal Retainer — Cardoso & Fonseca Law",
  "Auditoria Independente das Demonstrações Contábeis — PrimeAudit": "Independent Financial Statements Audit — PrimeAudit",
  "Consultoria de Adequação Contínua à LGPD e DPO as a Service": "Continuous Data Privacy (LGPD) & DPO-as-a-Service",
  "Assessoria Contábil, Fiscal e Apuração de Tributos Mensais": "Monthly Accounting, Tax & Fiscal Advisory",
  "Parecer Jurídico sobre Contratos Enterprise e SLAs": "Legal Opinion on Enterprise Contracts & SLAs",
  "Auditoria de Controles Internos e Conformidade SOC 2": "Internal Controls & SOC 2 Compliance Audit",
  "Consultoria Trabalhista Preventiva e Revisão de Políticas": "Preventive Labor Counsel & Policy Review",
  "Registro de Marca e Propriedade Intelectual de Software": "Trademark Filing & Software IP Registration",
  "Perícia Técnica e Revisão de Obrigações Acessórias": "Technical Tax Review & Ancillary Filings Audit",
  "Consultoria Especializada em Planejamento Tributário Legal": "Corporate Tax Planning Advisory",
  "Emissão de Laudos de Avaliação Patrimonial e Ativos": "Asset & Property Valuation Reports",
  "Assessoria em Governança Societária e Atas de Reunião": "Corporate Governance & Board Minutes Advisory",
  "Teste de Intrusão (Pentest) Externo e Relatório de Riscos": "External Penetration Test (Pentest) & Risk Report",
  "Consultoria para Certificação de Segurança da Informação": "Information Security Certification Consulting",
  "Revisão Contratual de Fornecedores Críticos de Tecnologia": "Critical Technology Vendor Contract Review",
  "Due Diligence Financeira e Compliance de Contrapartes": "Financial Due Diligence & Counterparty Compliance",

  // Category 5009 (Corporate Taxes & Levies, 16)
  "Recolhimento Mensal de ISSQN sobre Licenciamento de Software": "Monthly Municipal Service Tax (ISSQN) — Software Licensing",
  "DARF PIS — Apuração Mensal Regime Não-Cumulativo": "Federal PIS Tax Filing — Monthly Non-Cumulative",
  "DARF COFINS — Apuração Mensal sobre Receita Bruta": "Federal COFINS Tax Filing — Monthly Gross Revenue",
  "DARF IRPJ — Estimativa Mensal Lucro Real / Presumido": "Corporate Income Tax (IRPJ) — Monthly Estimate",
  "DARF CSLL — Contribuição Social sobre o Lucro Líquido": "Social Contribution on Net Profit (CSLL) Filing",
  "Retenções Federais na Fonte CSRF (PIS/COFINS/CSLL — 4,65%)": "Federal Withholding Taxes (CSRF — 4.65%)",
  "IRRF Retido sobre Serviços Tomados de Pessoa Jurídica": "Withholding Income Tax (IRRF) on Corporate Services",
  "Taxa de Fiscalização de Estabelecimento Municipal (TFE)": "Municipal Business Inspection License Fee (TFE)",
  "INSS Retido sobre Nota Fiscal de Serviços Terceirizados": "Withheld Social Security (INSS) on Outsourced Services",
  "ISSQN sobre Serviços de Consultoria e Implantação Técnica": "Municipal Tax (ISSQN) on Consulting & Implementation",
  "Parcelamento Ordinário de Tributos — Quota Mensal Consolidada": "Tax Installment Plan — Consolidated Monthly Payment",
  "IOF sobre Operações de Crédito e Câmbio Corporativo": "Financial Operations Tax (IOF) on Credit & FX",
  "IPTU Proporcional — Conjunto Comercial Sede Matriz": "Proportional Commercial Property Tax (IPTU) — HQ",
  "Contribuição Sindical Patronal Anual — Setor de Tecnologia": "Annual Tech Employers Association Dues",
  "Taxa de Emissão de Certidões e Averbações na Junta Comercial": "Commercial Registry Certificates & Filing Fees",
  "Complementação de Alíquota Tributária de Fechamento Trimestral": "Quarterly Close Tax Rate Reconciliation Payment",

  // Category 5010 (IT Hardware & Peripherals, 16)
  "Aquisição de Notebooks Profissionais 32GB RAM — Engenharia": "32GB RAM Professional Laptops — Engineering Team",
  "Lote de Monitores IPS 27 pol 4K USB-C para Estações": "Batch of 27\" 4K USB-C IPS Workstation Monitors",
  "Switches Gerenciáveis PoE+ 24 Portas para Rack de Rede": "24-Port Managed PoE+ Network Rack Switches",
  "Access Points Wi-Fi 6E Corporativos de Alta Densidade": "High-Density Enterprise Wi-Fi 6E Access Points",
  "Cadeiras Ergonômicas Certificadas NR-17 para Escritório": "Certified Ergonomic Office Chairs",
  "Headsets Profissionais com Cancelamento Ativo de Ruído": "Active Noise-Canceling Professional Headsets",
  "Docking Stations Thunderbolt e Adaptadores Multiporta": "Thunderbolt Docking Stations & Multiport Adapters",
  "Unidades SSD NVMe Enterprise para Servidores de Homologação": "Enterprise NVMe SSD Drives for Staging Servers",
  "No-Break Senoidal Online 3kVA para Rack de Telecom": "3kVA Online Sine-Wave UPS for Telecom Rack",
  "Câmeras 4K e Barra de Áudio para Sala de Videoconferência": "4K Cameras & Soundbar for Conference Room",
  "Teclados Mecânicos Silenciosos e Mouses Ergonômicos Sem Fio": "Silent Mechanical Keyboards & Wireless Ergonomic Mice",
  "Leitores Biométricos e Controladoras de Acesso por Cartão": "Biometric Readers & Badge Access Controllers",
  "Servidor de Backup Local NAS 8 Baias com Redundância RAID": "8-Bay Local NAS Backup Server with RAID Redundancy",
  "Projetor Laser Curta Distância e Tela Retrátil Auditório": "Short-Throw Laser Projector & Retractable Screen",
  "Patch Panels, Cabos Cat6A Blindados e Organização de Rack": "Patch Panels, Shielded Cat6A Cables & Rack Management",
  "Smartphones Corporativos para Plantão de Operações e Suporte": "Corporate On-Call Smartphones — Ops & Support",

  // Category 5011 (Travel, Lodging & Relations, 16)
  "Passagens Aéreas São Paulo ↔ Belo Horizonte — Visita Vértice": "Airfare São Paulo ↔ Belo Horizonte — Vértice Visit",
  "Hospedagem Executiva 3 Diárias — Implantação Cliente Curitiba": "Executive Lodging (3 Nights) — Curitiba Client Onboarding",
  "Almoço Executivo de Fechamento Comercial — Conta Enterprise": "Executive Deal-Closing Lunch — Enterprise Account",
  "Traslado Aeroporto ↔ Escritório Cliente em Viagem Técnica": "Airport ↔ Client Office Transfer — Technical Trip",
  "Passagens Aéreas São Paulo ↔ Rio de Janeiro — Comitê OmniCare": "Airfare São Paulo ↔ Rio de Janeiro — OmniCare Committee",
  "Diárias de Hotel e Alimentação — Workshop Presencial Sul": "Hotel & Meals — South Region On-Site Workshop",
  "Locação de Veículo Executivo para Roteiro de Visitas MG": "Executive Car Rental — Minas Gerais Client Tour",
  "Jantar Institucional com Diretoria de Operações de Cliente": "Institutional Dinner with Client Operations Leadership",
  "Reembolso de Quilometragem e Pedágios — Equipe de Campo": "Mileage & Toll Reimbursement — Field Team",
  "Passagens Aéreas para Conferência Anual de Finanças B2B": "Airfare — Annual B2B Finance Conference",
  "Hospedagem Equipe de Engenharia — Go-Live Assistido": "Engineering Team Lodging — Assisted Go-Live",
  "Café da Manhã de Alinhamento Trimestral (QBR) com Cliente": "Quarterly Business Review (QBR) Client Breakfast",
  "Seguro Viagem e Despesas de Embarque — Missão Comercial": "Travel Insurance & Boarding Expenses — Sales Mission",
  "Transporte por Aplicativo Corporativo — Reuniões Externas SP": "Corporate Ride-Hailing — São Paulo External Meetings",
  "Estacionamento em Aeroporto durante Viagem de Curta Duração": "Airport Parking — Short-Duration Business Trip",
  "Catering e Coffee Break para Recepção de Comitiva de Clientes": "Catering & Coffee Break — Client Delegation Reception",

  // Formulas
  "Total de Contas = contagem de contas ativas cadastradas; Saldo Acumulado = ∑(saldo_inicial + receitas - despesas); Índice de Regularidade = média arredondada da regularidade por conta (% dos últimos 6 meses encerrados no período de referência com ao menos 1 lançamento); Lançamentos Ativos = ∑(lançamentos vinculados às contas no período).":
    "Total Accounts = count of active registered accounts; Accumulated Balance = ∑(opening_balance + income - expenses); Regularity Index = rounded average of per-account regularity (% of last 6 months ending in the reference period with at least 1 transaction); Active Transactions = ∑(transactions linked to accounts in the period).",
  "Gasto Consolidado = ∑(despesas das categorias no período); Uso do Teto = (gasto_real / teto_mensal) * 100; Aderência Média = média(uso_do_teto das categorias com teto definido); Variação (%) = ((gasto_atual - gasto_anterior) / gasto_anterior) * 100.":
    "Consolidated Spend = ∑(category expenses in the period); Ceiling Usage = (actual_spend / monthly_ceiling) * 100; Average Adherence = avg(ceiling_usage across categories with a defined ceiling); Variance (%) = ((current_spend - prior_spend) / prior_spend) * 100.",
};

export function translateDemoText(text: string | null | undefined, locale: Locale): string {
  if (!text) return "";
  if (locale === "pt") return text;

  const exact = EXACT_EN_MAP[text];
  if (exact) return exact;

  // Dynamic patterns from seed & Java services
  let result = text;

  // Transaction note template: "Registro homologado Nexora Soluções - Operação ID #123"
  const noteMatch = result.match(/^Registro homologado Nexora Soluções - Operação ID #(\d+)$/);
  if (noteMatch) {
    return `Approved Nexora Solutions record — Operation ID #${noteMatch[1]}`;
  }

  // ForecastService auto category risk title: "Atenção ao Teto: <Category>"
  if (result.startsWith("Atenção ao Teto: ")) {
    const cat = result.slice("Atenção ao Teto: ".length);
    return `Ceiling Alert: ${translateDemoText(cat, locale)}`;
  }

  // ForecastService auto category risk description: "Consumo de 96% do budget mensal estipulado de R$ 26000.00"
  const budgetUsageMatch = result.match(/^Consumo de (\d+)% do budget mensal estipulado de R\$ (.+)$/);
  if (budgetUsageMatch) {
    const rawNum = Number(budgetUsageMatch[2].replace(/\./g, "").replace(",", "."));
    const formatted = Number.isFinite(rawNum)
      ? rawNum.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : budgetUsageMatch[2];
    return `${budgetUsageMatch[1]}% consumed of the planned R$ ${formatted} monthly budget`;
  }

  // ForecastService auto category related deal: "<Category> - Lançamentos Ativos"
  if (result.endsWith(" - Lançamentos Ativos")) {
    const cat = result.slice(0, -" - Lançamentos Ativos".length);
    return `${translateDemoText(cat, locale)} — Active Transactions`;
  }

  // ForecastService auto open expenses description: "12 despesas operacionais com vencimento ou liquidação pendente"
  const openExpMatch = result.match(/^(\d+) despesas operacionais com vencimento ou liquidação pendente$/);
  if (openExpMatch) {
    const n = Number(openExpMatch[1]);
    return `${n} operational expense${n === 1 ? "" : "s"} with pending due date or settlement`;
  }

  // Generated report dynamic titles
  result = result
    .replace(/^Extrato Mensal Consolidado\b/, "Consolidated Monthly Statement")
    .replace(/^Demonstrativo de Fluxo de Caixa \(DRE\)\b/, "Cash Flow & P&L Statement")
    .replace(/^Relatório por Centro de Custo\b/, "Cost Center Breakdown Report")
    .replace(/^Balanço Patrimonial & Liquidez\b/, "Balance Sheet & Liquidity Report")
    .replace(/^Auditoria de Lançamentos & Conciliação\b/, "Transaction Audit & Reconciliation")
    .replace(/\b([1-4])T\/(\d{4})\b/g, "Q$1/$2");

  if (result !== text) return result;

  return translateKnownEnum(text, locale);
}

export function translateRelativeTime(relative: string | null | undefined, locale: Locale): string {
  if (!relative || locale === "pt") return relative ?? "";
  if (relative === "recente") return "recent";
  if (relative === "agora") return "just now";
  if (relative === "ontem") return "yesterday";

  const minMatch = relative.match(/^há (\d+) min$/);
  if (minMatch) return `${minMatch[1]} min ago`;

  const hourMatch = relative.match(/^há (\d+) horas?$/);
  if (hourMatch) {
    const h = Number(hourMatch[1]);
    return `${h} hour${h === 1 ? "" : "s"} ago`;
  }

  const dayMatch = relative.match(/^há (\d+) dias?$/);
  if (dayMatch) {
    const d = Number(dayMatch[1]);
    return `${d} day${d === 1 ? "" : "s"} ago`;
  }

  const dateMatch = relative.match(/^em (\d{4})-(\d{2})-(\d{2})$/);
  if (dateMatch) {
    return `on ${dateMatch[2]}/${dateMatch[3]}/${dateMatch[1]}`;
  }

  return relative;
}

export function translateLastOperationDate(value: string | null | undefined, locale: Locale): string {
  if (!value || locale === "pt") return value ?? "";
  if (value === "Sem operações") return "No operations";
  const dmy = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) return `${dmy[2]}/${dmy[1]}/${dmy[3]}`;
  return value;
}

function translateContact(contact: Contact | null | undefined, locale: Locale): Contact | null | undefined {
  if (!contact || locale === "pt") return contact;
  return {
    ...contact,
    name: translateDemoText(contact.name, locale),
  };
}

export function localizeUserProfile<T extends { id: number; name: string; email: string }>(
  user: T,
  locale: Locale
): T {
  if (locale === "pt") return user;
  return { ...user, name: translateDemoText(user.name, locale) };
}

export function localizeCategories(items: CategoryResponse[], locale: Locale): CategoryResponse[] {
  if (locale === "pt") return items;
  return items.map((c) => ({ ...c, name: translateDemoText(c.name, locale) }));
}

export function localizeTransactions(items: TransactionResponse[], locale: Locale): TransactionResponse[] {
  if (locale === "pt") return items;
  return items.map((t) => ({
    ...t,
    description: translateDemoText(t.description, locale),
    categoryName: translateDemoText(t.categoryName, locale),
    paymentMethod: t.paymentMethod ? translateDemoText(t.paymentMethod, locale) : t.paymentMethod,
    notes: t.notes ? translateDemoText(t.notes, locale) : t.notes,
    accountName: t.accountName ? translateDemoText(t.accountName, locale) : t.accountName,
  }));
}

export function localizeCategoryReport(
  report: CategoryReportResponse,
  locale: Locale
): CategoryReportResponse {
  if (locale === "pt") return report;
  return {
    ...report,
    categories: report.categories.map((c) => ({
      ...c,
      categoryName: translateDemoText(c.categoryName, locale),
    })),
  };
}

export function localizeAccount(acc: Account, locale: Locale): Account {
  if (locale === "pt") return acc;
  return {
    ...acc,
    name: translateDemoText(acc.name, locale),
    segment: acc.segment ? translateDemoText(acc.segment, locale) : acc.segment,
    // Keep acc.tier raw ("Principal"/"Secundária"/"Reserva") for API filters & color maps; UI translates via translateKnownEnum
    contact: translateContact(acc.contact, locale),
    lastOperationDate: translateLastOperationDate(acc.lastOperationDate, locale),
  };
}

export function localizeAccounts(items: Account[], locale: Locale): Account[] {
  if (locale === "pt") return items;
  return items.map((a) => localizeAccount(a, locale));
}

export function localizeAccountsSummary(summary: AccountSummary, locale: Locale): AccountSummary {
  if (locale === "pt") return summary;
  return {
    ...summary,
    breakdown: summary.breakdown.map((b) => ({
      ...b,
      name: translateDemoText(b.name, locale),
    })),
    formula: translateDemoText(summary.formula, locale),
  };
}

export function localizeAppointments(items: Appointment[], locale: Locale): Appointment[] {
  if (locale === "pt") return items;
  return items.map((a) => ({
    ...a,
    title: translateDemoText(a.title, locale),
    note: a.note ? translateDemoText(a.note, locale) : a.note,
  }));
}

export function localizeBudget(budget: BudgetResponse, locale: Locale): BudgetResponse {
  if (locale === "pt") return budget;
  return {
    ...budget,
    formula: translateDemoText(budget.formula, locale),
    costCenters: budget.costCenters.map((cc) => ({
      ...cc,
      name: translateDemoText(cc.name, locale),
      contact: translateContact(cc.contact, locale),
    })),
  };
}

export function localizeForecast(forecast: ForecastResponse, locale: Locale): ForecastResponse {
  if (locale === "pt") return forecast;
  return {
    ...forecast,
    methodology: translateDemoText(forecast.methodology, locale),
    scenarios: forecast.scenarios.map((s) => ({
      ...s,
      name: translateDemoText(s.name, locale),
    })),
    riskFactors: forecast.riskFactors.map((r) => ({
      ...r,
      title: translateDemoText(r.title, locale),
      category: translateDemoText(r.category, locale),
      description: translateDemoText(r.description, locale),
      relatedDeals: (r.relatedDeals ?? []).map((d) => translateDemoText(d, locale)),
    })),
  };
}

export function localizeMitigationPlan(
  plan: MitigationPlan | null,
  locale: Locale
): MitigationPlan | null {
  if (!plan || locale === "pt") return plan;
  return {
    ...plan,
    actions: translateDemoText(plan.actions, locale),
    owner: translateDemoText(plan.owner, locale),
    ruleReason: translateDemoText(plan.ruleReason, locale),
    ruleSuggestions: (plan.ruleSuggestions ?? []).map((s) => translateDemoText(s, locale)),
  };
}

export function localizeCompanyProfile(profile: CompanyProfile, locale: Locale): CompanyProfile {
  if (locale === "pt") return profile;
  return {
    ...profile,
    companyName: translateDemoText(profile.companyName, locale),
    footerText: translateDemoText(profile.footerText, locale),
  };
}

export function localizeReportsDashboard(
  dashboard: ReportDashboard,
  locale: Locale
): ReportDashboard {
  if (locale === "pt") return dashboard;
  return {
    ...dashboard,
    revenueSources: dashboard.revenueSources.map((s) => ({
      ...s,
      name: translateDemoText(s.name, locale),
    })),
  };
}

export function localizeGeneratedReports(
  reports: GeneratedReport[],
  locale: Locale
): GeneratedReport[] {
  if (locale === "pt") return reports;
  return reports.map((r) => ({
    ...r,
    title: translateDemoText(r.title, locale),
  }));
}

export function localizeNotifications(
  items: NotificationItem[],
  locale: Locale
): NotificationItem[] {
  if (locale === "pt") return items;
  return items.map((n) => ({
    ...n,
    title: translateDemoText(n.title, locale),
    message: translateDemoText(n.message, locale),
    relativeTime: translateRelativeTime(n.relativeTime, locale),
  }));
}

export function localizeNotificationPreferences(
  items: NotificationPreferenceItem[],
  locale: Locale
): NotificationPreferenceItem[] {
  if (locale === "pt") return items;
  return items.map((p) => ({
    ...p,
    label: translateDemoText(p.label, locale),
    description: translateDemoText(p.description, locale),
  }));
}

function translateSearchSubtitle(subtitle: string, locale: Locale): string {
  if (locale === "pt") return subtitle;
  return subtitle
    .replace(/\bReceita\b/g, "Income")
    .replace(/\bDespesa\b/g, "Expense")
    .replace(/\bPrincipal\b/g, "Primary")
    .replace(/\bSecundária\b/g, "Secondary")
    .replace(/\bReserva\b/g, "Reserve")
    .replace(/\bTier Padrão\b/g, "Standard Tier")
    .replace(/\bSem teto definido\b/g, "No ceiling set")
    .replace(/\bTeto R\$/g, "Ceiling R$")
    .replace(/\bOperacional\b/g, "Operational")
    .replace(/\bFIXED\b/g, "Fixed")
    .replace(/\bVARIABLE\b/g, "Variable")
    .replace(/\bINVESTMENT\b/g, "Investment")
    .replace(/\bSERVICE\b/g, "Service")
    .replace(/\bSUBSCRIPTION\b/g, "Subscription")
    .replace(/\bINCOME\b/g, "Income");
}

export function localizeSearchResponse(res: SearchResponse, locale: Locale): SearchResponse {
  if (locale === "pt") return res;
  const typeMap: Record<string, string> = {
    Lançamento: "Transaction",
    Conta: "Account",
    "Centro de Custo": "Cost Center",
  };
  return {
    ...res,
    results: res.results.map((item) => ({
      ...item,
      title: translateDemoText(item.title, locale),
      subtitle: translateSearchSubtitle(item.subtitle, locale),
      category: translateDemoText(item.category, locale),
      type: typeMap[item.type] ?? item.type,
    })),
  };
}
