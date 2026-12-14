"use client";

import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  FileTextIcon,
  UploadIcon,
  CheckIcon,
  AlertCircleIcon,
  Building2Icon,
  ImageIcon,
} from "lucide-react";
import {
  useCompanyProfile,
  useUpdateCompanyProfile,
  useUploadLogo,
  useGenerateReport,
} from "@/hooks/use-moneta-api";
import { useReferencePeriod } from "@/hooks/use-reference-period";
import { useLanguage } from "@/providers/language-provider";

interface GenerateReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GenerateReportModal({
  open,
  onOpenChange,
}: GenerateReportModalProps) {
  const { locale, tx } = useLanguage();
  const { data: profile } = useCompanyProfile();
  const updateProfileMutation = useUpdateCompanyProfile();
  const uploadLogoMutation = useUploadLogo();
  const generateReportMutation = useGenerateReport();

  const { year: refYear, month: refMonth } = useReferencePeriod();

  const defaultTitlePt = "Extrato Mensal Consolidado";
  const defaultTitleEn = "Consolidated Monthly Statement";

  // Form State - Report
  const [title, setTitle] = useState(() => (locale === "en" ? defaultTitleEn : defaultTitlePt));
  const [reportType, setReportType] = useState("MONTHLY_SUMMARY");
  const [year, setYear] = useState(refYear);
  const [month, setMonth] = useState(refMonth);
  const [reportSuccess, setReportSuccess] = useState(false);

  const [prevLocale, setPrevLocale] = useState(locale);
  if (locale !== prevLocale) {
    setPrevLocale(locale);
    if (title === defaultTitlePt || title === defaultTitleEn) {
      setTitle(locale === "en" ? defaultTitleEn : defaultTitlePt);
    }
  }

  const periodSyncKey = `${refYear}-${refMonth}`;
  const [prevPeriodSyncKey, setPrevPeriodSyncKey] = useState(periodSyncKey);
  if (periodSyncKey !== prevPeriodSyncKey) {
    setPrevPeriodSyncKey(periodSyncKey);
    setYear(refYear);
    setMonth(refMonth);
  }

  // Form State - Company Profile
  const [companyName, setCompanyName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [companyPhone, setCompanyPhone] = useState("");
  const [footerText, setFooterText] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Logo State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoSuccess, setLogoSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [prevProfile, setPrevProfile] = useState(profile);
  if (profile !== prevProfile) {
    setPrevProfile(profile);
    if (profile) {
      setCompanyName(profile.companyName || "");
      setCompanyEmail(profile.companyEmail || "");
      setCompanyPhone(profile.companyPhone || "");
      setFooterText(profile.footerText || "");
      if (profile.hasLogo && profile.logoBase64) {
        setPreviewUrl(profile.logoBase64);
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    setLogoSuccess(false);

    const file = e.target.files?.[0];
    if (!file) return;

    // Strict validation
    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (file.name.toLowerCase().endsWith(".svg") || !validTypes.includes(file.type)) {
      setLogoError(
        tx(
          "Formato inválido: apenas imagens PNG ou JPG são aceitas (SVG é rejeitado por segurança).",
          "Invalid format: only PNG or JPG images are accepted (SVG is blocked for security)."
        )
      );
      setSelectedFile(null);
      return;
    }

    if (file.size > 1024 * 1024) {
      setLogoError(
        tx(
          `Arquivo muito grande (${(file.size / (1024 * 1024)).toFixed(2)} MB). O limite máximo permitido é 1 MB.`,
          `File too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maximum allowed size is 1 MB.`
        )
      );
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleUploadLogo = async () => {
    if (!selectedFile) return;
    setLogoError(null);
    try {
      await uploadLogoMutation.mutateAsync(selectedFile);
      setLogoSuccess(true);
      setTimeout(() => setLogoSuccess(false), 3000);
    } catch {
      setLogoError(tx("Não foi possível enviar o logotipo.", "Could not upload logo."));
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfileMutation.mutateAsync({
        companyName: companyName.trim(),
        companyEmail: companyEmail.trim(),
        companyPhone: companyPhone.trim(),
        footerText: footerText.trim(),
      });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch {
      setProfileSuccess(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await generateReportMutation.mutateAsync({
        title: title.trim(),
        reportType,
        year,
        month,
      });
      setReportSuccess(true);
      setTimeout(() => {
        setReportSuccess(false);
        onOpenChange(false);
      }, 1200);
    } catch {
      setReportSuccess(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl bg-card border-input rounded-2xl shadow-xl text-foreground p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="border-accent text-accent text-xs rounded-lg">
              {tx("Motor de Relatórios", "Reporting Engine")}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {tx("Exportação & Identidade", "Export & Identity")}
            </span>
          </div>
          <DialogTitle className="text-base font-semibold text-foreground tracking-tight">
            {tx("Gerar Relatório Contábil", "Generate Financial Report")}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {tx(
              "Emita demonstrativos em PDF com validação e identidade visual corporativa.",
              "Generate validated PDF financial statements with corporate branding."
            )}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="generate" className="w-full mt-2">
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50 rounded-lg">
            <TabsTrigger value="generate" className="text-xs rounded-lg">
              <FileTextIcon data-icon="inline-start" strokeWidth={1.5} />
              {tx("Emitir Relatório", "Generate Report")}
            </TabsTrigger>
            <TabsTrigger value="profile" className="text-xs rounded-lg">
              <Building2Icon data-icon="inline-start" strokeWidth={1.5} />
              {tx("Identidade & Logotipo", "Identity & Logo")}
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: GENERATE REPORT */}
          <TabsContent value="generate" className="space-y-4 pt-3">
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="rep-title" className="text-xs font-medium text-muted-foreground">
                  {tx("Título do Relatório", "Report Title")}
                </Label>
                <Input
                  id="rep-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={tx("Ex: Extrato Mensal Consolidado", "e.g. Consolidated Monthly Statement")}
                  required
                  className="w-full h-11 sm:h-9 px-3 rounded-lg bg-secondary/40 border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors duration-150"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {tx("Tipo de Documento", "Document Type")}
                  </Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger>
                      <SelectValue placeholder={tx("Selecione o tipo", "Select type")} />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border rounded-lg text-foreground">
                      <SelectItem value="MONTHLY_SUMMARY" className="text-xs">
                        {tx("Extrato Mensal Consolidado (PDF)", "Consolidated Monthly Statement (PDF)")}
                      </SelectItem>
                      <SelectItem value="FINANCIAL_FLOW" className="text-xs">
                        {tx("Demonstrativo de Fluxo de Caixa (DRE)", "Cash Flow Statement (P&L)")}
                      </SelectItem>
                      <SelectItem value="COST_CENTER" className="text-xs">
                        {tx("Relatório por Centro de Custo", "Cost Center Report")}
                      </SelectItem>
                      <SelectItem value="BALANCE_SHEET" className="text-xs">
                        {tx("Balanço Patrimonial & Investimentos", "Balance Sheet & Investments")}
                      </SelectItem>
                      <SelectItem value="AUDIT" className="text-xs">
                        {tx("Auditoria de Lançamentos & Conciliação", "Transactions Audit & Reconciliation")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="rep-month" className="text-xs font-medium text-muted-foreground">
                      {tx("Mês", "Month")}
                    </Label>
                    <Select
                      value={month.toString()}
                      onValueChange={(val) => setMonth(parseInt(val, 10))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border rounded-lg text-foreground">
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                          <SelectItem key={m} value={m.toString()} className="text-xs">
                            {m.toString().padStart(2, "0")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rep-year" className="text-xs font-medium text-muted-foreground">
                      {tx("Ano", "Year")}
                    </Label>
                    <Input
                      id="rep-year"
                      type="number"
                      value={year}
                      onChange={(e) => setYear(parseInt(e.target.value, 10) || refYear)}
                      className="w-full h-11 sm:h-9 px-3 rounded-lg bg-secondary/40 border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-secondary/30 rounded-lg text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {tx("Cabeçalho da Empresa:", "Company Header:")}
                  </span>
                  <span className="font-semibold text-foreground">
                    {profile?.companyName || tx("Moneta Corporativo", "Moneta Corporate")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {tx("Logotipo Customizado:", "Custom Logo:")}
                  </span>
                  <Badge variant="outline" className={`rounded-lg text-xs ${profile?.hasLogo ? "text-success border-success/30" : "text-muted-foreground"}`}>
                    {profile?.hasLogo
                      ? tx("Ativo no PDF", "Active in PDF")
                      : tx("Padrão Textual", "Text Default")}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="min-h-11 sm:min-h-9 px-4 py-2 rounded-lg border border-input bg-secondary text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors duration-150 cursor-pointer"
                >
                  {tx("Cancelar", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={generateReportMutation.isPending || reportSuccess}
                  className="min-h-11 sm:min-h-9 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-xs font-semibold hover:bg-accent/90 transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  {generateReportMutation.isPending ? (
                    tx("Processando PDF...", "Processing PDF...")
                  ) : reportSuccess ? (
                    <span className="flex items-center gap-1.5">
                      <CheckIcon data-icon="inline-start" className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {tx("Gerado com Sucesso!", "Generated Successfully!")}
                    </span>
                  ) : (
                    tx("Gerar e Salvar no Histórico", "Generate & Save to History")
                  )}
                </button>
              </div>
            </form>
          </TabsContent>

          {/* TAB 2: COMPANY PROFILE & LOGO */}
          <TabsContent value="profile" className="space-y-4 pt-3">
            {/* Logo Upload Section */}
            <div className="p-3.5 bg-secondary/30 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-foreground">
                    {tx("Logotipo da Empresa", "Company Logo")}
                  </h3>
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx(
                      "PNG ou JPG até 1 MB. SVG é expressamente bloqueado por segurança.",
                      "PNG or JPG up to 1 MB. SVG is strictly blocked for security."
                    )}
                  </p>
                </div>
                <Badge variant="outline" className={`rounded-lg text-xs ${profile?.hasLogo ? "text-success border-success/30" : "text-muted-foreground"}`}>
                  {profile?.hasLogo
                    ? tx("Logotipo Salvo", "Logo Saved")
                    : tx("Sem Logotipo", "No Logo")}
                </Badge>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-card flex items-center justify-center overflow-hidden shrink-0">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={tx("Preview do Logo", "Logo Preview")}
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-muted-foreground" strokeWidth={1.5} />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-11 sm:min-h-8 rounded-lg text-xs"
                    >
                      <UploadIcon data-icon="inline-start" strokeWidth={1.5} />
                      {tx("Escolher Imagem", "Choose Image")}
                    </Button>
                    {selectedFile && (
                      <Button
                        type="button"
                        onClick={handleUploadLogo}
                        disabled={uploadLogoMutation.isPending}
                        className="min-h-11 sm:min-h-8 rounded-lg bg-accent text-accent-foreground text-xs font-semibold"
                      >
                        {uploadLogoMutation.isPending
                          ? tx("Validando...", "Validating...")
                          : tx("Salvar Logo", "Save Logo")}
                      </Button>
                    )}
                  </div>
                  {selectedFile && (
                    <p className="text-xs font-medium text-muted-foreground">
                      {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </p>
                  )}
                </div>
              </div>

              {logoError && (
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-destructive/15 text-destructive text-xs">
                  <AlertCircleIcon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{logoError}</span>
                </div>
              )}

              {logoSuccess && (
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-success/15 text-success text-xs">
                  <CheckIcon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>
                    {tx(
                      "Logotipo validado e atualizado nos relatórios!",
                      "Logo validated and updated for reports!"
                    )}
                  </span>
                </div>
              )}
            </div>

            {/* Profile Info Form */}
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cp-name" className="text-xs font-medium text-muted-foreground">
                    {tx("Nome da Empresa", "Company Name")}
                  </Label>
                  <Input
                    id="cp-name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={tx("Moneta Corporativo", "Moneta Corporate")}
                    className="w-full h-11 sm:h-9 px-3 rounded-lg bg-secondary/40 border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors duration-150"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cp-email" className="text-xs font-medium text-muted-foreground">
                    {tx("E-mail Institucional", "Corporate Email")}
                  </Label>
                  <Input
                    id="cp-email"
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    placeholder={tx("contato@moneta.corp", "contact@moneta.corp")}
                    className="w-full h-11 sm:h-9 px-3 rounded-lg bg-secondary/40 border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cp-phone" className="text-xs font-medium text-muted-foreground">
                    {tx("Telefone Comercial", "Business Phone")}
                  </Label>
                  <Input
                    id="cp-phone"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                    placeholder="+55 11 3456-7890"
                    className="w-full h-11 sm:h-9 px-3 rounded-lg bg-secondary/40 border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors duration-150"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cp-footer" className="text-xs font-medium text-muted-foreground">
                    {tx("Texto do Rodapé", "Footer Text")}
                  </Label>
                  <Input
                    id="cp-footer"
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                    placeholder={tx(
                      "Documento confidencial gerado via Moneta",
                      "Confidential document generated via Moneta"
                    )}
                    className="w-full h-11 sm:h-9 px-3 rounded-lg bg-secondary/40 border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                {profileSuccess ? (
                  <span className="flex items-center gap-1.5 text-xs text-success">
                    <CheckIcon data-icon="inline-start" className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {tx("Dados corporativos salvos com sucesso!", "Company details saved successfully!")}
                  </span>
                ) : (
                  <span />
                )}
                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="min-h-11 sm:min-h-9 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-foreground text-xs font-semibold"
                >
                  {updateProfileMutation.isPending
                    ? tx("Salvando...", "Saving...")
                    : tx("Atualizar Dados da Empresa", "Update Company Details")}
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
