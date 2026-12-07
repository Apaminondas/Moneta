import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  applyBffSecretHeader,
  checkSlidingWindowRateLimit,
  getDemoMode,
  resolveClientKey,
} from "@/lib/server/demo-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_DIAGNOSTICS_TOKEN_LENGTH = 16;
const PROBE_TIMEOUT_MS = 10_000;

function jsonNoStore(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      ...extraHeaders,
    },
  });
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a, "utf8").digest();
  const hashB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(hashA, hashB);
}

function hasEdgeWhitespace(value: string | undefined): boolean {
  if (!value) return false;
  return value !== value.trim();
}

function hasLineBreak(value: string | undefined): boolean {
  if (!value) return false;
  return /[\r\n]/.test(value);
}

function maskEmail(email: string | undefined): string | null {
  const trimmed = email?.trim();
  if (!trimmed) return null;
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return "***";
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  return `${local[0]}***@${domain}`;
}

function extractSafeBackendError(
  parsed: unknown
): Record<string, string | number> | null {
  if (!parsed || typeof parsed !== "object") return null;
  const obj = parsed as Record<string, unknown>;
  const safe: Record<string, string | number> = {};

  for (const key of ["status", "error", "code", "message", "path"] as const) {
    const val = obj[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      safe[key] = val;
    } else if (typeof val === "string" && val.length > 0) {
      safe[key] = val.slice(0, 160);
    }
  }

  return Object.keys(safe).length > 0 ? safe : null;
}

function safeRedirectTarget(locationHeader: string | null): string | null {
  if (!locationHeader) return null;
  try {
    const u = new URL(locationHeader, "https://placeholder.invalid");
    if (u.origin === "https://placeholder.invalid") {
      return u.pathname;
    }
    return `${u.origin}${u.pathname}`;
  } catch {
    return "unparseable";
  }
}

function classifyLoginFailure(
  status: number,
  backendError: Record<string, string | number> | null
): string {
  if (status >= 300 && status < 400) {
    return "UNEXPECTED_REDIRECT_ON_LOGIN";
  }
  if (status === 403) {
    const msg =
      typeof backendError?.message === "string"
        ? backendError.message.toLowerCase()
        : "";
    if (msg.includes("acesso direto")) {
      return "BFF_SHARED_SECRET_MISMATCH_OR_MISSING";
    }
    return "BACKEND_FORBIDDEN";
  }
  if (status === 401) {
    return "INVALID_DEMO_CREDENTIALS_OR_BCRYPT_MISMATCH";
  }
  if (status === 400) {
    return "LOGIN_PAYLOAD_VALIDATION_ERROR";
  }
  if (status === 404) {
    return "LOGIN_ENDPOINT_NOT_FOUND";
  }
  if (status >= 500) {
    return "BACKEND_INTERNAL_OR_GATEWAY_ERROR";
  }
  return `UNEXPECTED_HTTP_${status}`;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const secFetchSite = request.headers
    .get("sec-fetch-site")
    ?.trim()
    .toLowerCase();
  if (secFetchSite === "cross-site") {
    return jsonNoStore({ message: "Acesso cross-site não permitido" }, 403);
  }

  const enabled =
    process.env.DEMO_DIAGNOSTICS_ENABLED?.trim().toLowerCase() === "true";
  const expectedToken = process.env.DEMO_DIAGNOSTICS_TOKEN?.trim() ?? "";

  if (!enabled || expectedToken.length < MIN_DIAGNOSTICS_TOKEN_LENGTH) {
    return jsonNoStore({ message: "Não encontrado" }, 404);
  }

  const providedToken = request.headers.get("x-diagnostics-token")?.trim() ?? "";
  if (!providedToken || !constantTimeEquals(providedToken, expectedToken)) {
    return jsonNoStore({ message: "Não autorizado" }, 403);
  }

  const rate = checkSlidingWindowRateLimit({
    clientKey: resolveClientKey(request.headers),
    isHeavyEndpoint: true,
    isWriteOperation: false,
  });
  if (!rate.allowed) {
    return jsonNoStore(
      { message: "Limite de requisições excedido. Tente novamente em instantes." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  const rawBackendUrl = process.env.BACKEND_URL;
  const rawDemoEmail = process.env.DEMO_EMAIL;
  const rawDemoPassword = process.env.DEMO_PASSWORD;
  const rawBffSecret = process.env.BFF_SHARED_SECRET;

  let backendOrigin: string | null = null;
  if (rawBackendUrl?.trim()) {
    try {
      backendOrigin = new URL(rawBackendUrl.trim()).origin;
    } catch {
      backendOrigin = null;
    }
  }

  const trimmedBffSecret = rawBffSecret?.trim() ?? "";
  const envReport = {
    nodeEnv: process.env.NODE_ENV ?? "unknown",
    demoMode: getDemoMode(),
    backendUrl: {
      configured: Boolean(rawBackendUrl?.trim()),
      validOrigin: Boolean(backendOrigin),
      origin: backendOrigin,
      hasLeadingOrTrailingWhitespace: hasEdgeWhitespace(rawBackendUrl),
    },
    demoEmail: {
      configured: Boolean(rawDemoEmail?.trim()),
      masked: maskEmail(rawDemoEmail),
      length: rawDemoEmail?.trim().length ?? 0,
      hasLeadingOrTrailingWhitespace: hasEdgeWhitespace(rawDemoEmail),
    },
    demoPassword: {
      configured: Boolean(rawDemoPassword && rawDemoPassword.length > 0),
      length: rawDemoPassword?.length ?? 0,
      hasLeadingOrTrailingWhitespace: hasEdgeWhitespace(rawDemoPassword),
      hasLineBreak: hasLineBreak(rawDemoPassword),
    },
    bffSharedSecret: {
      configured: trimmedBffSecret.length > 0,
      length: trimmedBffSecret.length,
      meetsMinLength32: trimmedBffSecret.length >= 32,
      hasLeadingOrTrailingWhitespace: hasEdgeWhitespace(rawBffSecret),
      hasLineBreak: hasLineBreak(rawBffSecret),
    },
  };

  if (!backendOrigin) {
    return jsonNoStore(
      {
        timestamp: new Date().toISOString(),
        env: envReport,
        steps: {
          health: { executed: false },
          login: { executed: false },
          authenticatedRequest: { executed: false },
        },
        summary: {
          failedAt: "env",
          likelyCause: "BACKEND_URL_MISSING_OR_INVALID",
        },
      },
      200
    );
  }

  // Step 1: GET /actuator/health
  const healthStart = Date.now();
  let healthStep: Record<string, unknown>;
  try {
    const healthHeaders = new Headers({ Accept: "application/json" });
    applyBffSecretHeader(healthHeaders);
    const healthRes = await fetch(
      new URL("/actuator/health", backendOrigin).toString(),
      {
        method: "GET",
        headers: healthHeaders,
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      }
    );
    healthStep = {
      executed: true,
      ok: healthRes.ok,
      status: healthRes.status,
      durationMs: Date.now() - healthStart,
      redirectTarget: safeRedirectTarget(healthRes.headers.get("location")),
    };
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    healthStep = {
      executed: true,
      ok: false,
      status: null,
      durationMs: Date.now() - healthStart,
      errorName: err instanceof Error ? err.name : "UnknownError",
      likelyCause: isTimeout ? "HEALTH_TIMEOUT" : "HEALTH_NETWORK_ERROR",
    };
  }

  // Step 2: POST /api/auth/login (espelha performServiceLogin em demo-session.ts)
  const email = rawDemoEmail?.trim();
  const password = rawDemoPassword;

  if (!email || !password) {
    return jsonNoStore(
      {
        timestamp: new Date().toISOString(),
        env: envReport,
        steps: {
          health: healthStep,
          login: {
            executed: false,
            likelyCause: "DEMO_EMAIL_OR_PASSWORD_MISSING",
          },
          authenticatedRequest: { executed: false },
        },
        summary: {
          failedAt: "env",
          likelyCause: "DEMO_EMAIL_OR_PASSWORD_MISSING",
        },
      },
      200
    );
  }

  const loginStart = Date.now();
  let loginStep: Record<string, unknown>;
  let obtainedToken: string | null = null;
  let failedAt: string | null = null;
  let summaryCause = "OK";

  try {
    const loginHeaders = new Headers({
      "Content-Type": "application/json",
      Accept: "application/json",
    });
    applyBffSecretHeader(loginHeaders);

    const loginRes = await fetch(
      new URL("/api/auth/login", backendOrigin).toString(),
      {
        method: "POST",
        headers: loginHeaders,
        body: JSON.stringify({ email, password }),
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      }
    );

    const contentType = loginRes.headers.get("content-type");
    let parsedBody: unknown = null;
    let jsonParseOk = false;
    try {
      parsedBody = await loginRes.json();
      jsonParseOk = true;
    } catch {
      jsonParseOk = false;
    }

    if (!loginRes.ok) {
      const backendError = extractSafeBackendError(parsedBody);
      const cause = classifyLoginFailure(loginRes.status, backendError);
      failedAt = "login";
      summaryCause = cause;
      loginStep = {
        executed: true,
        ok: false,
        status: loginRes.status,
        durationMs: Date.now() - loginStart,
        contentType,
        redirectTarget: safeRedirectTarget(loginRes.headers.get("location")),
        jsonParseOk,
        backendError,
        likelyCause: cause,
      };
    } else {
      const tokenObj = (parsedBody ?? {}) as Record<string, unknown>;
      const accessToken =
        typeof tokenObj.accessToken === "string" && tokenObj.accessToken.length > 0
          ? tokenObj.accessToken
          : null;

      if (!accessToken) {
        failedAt = "login";
        summaryCause = jsonParseOk
          ? "LOGIN_OK_BUT_MISSING_ACCESS_TOKEN"
          : "LOGIN_OK_BUT_NON_JSON_BODY";
      } else {
        obtainedToken = accessToken;
      }

      loginStep = {
        executed: true,
        ok: Boolean(accessToken),
        status: loginRes.status,
        durationMs: Date.now() - loginStart,
        contentType,
        jsonParseOk,
        hasAccessToken: Boolean(accessToken),
        tokenType:
          typeof tokenObj.tokenType === "string" ? tokenObj.tokenType : null,
        expiresInSeconds:
          typeof tokenObj.expiresInSeconds === "number"
            ? tokenObj.expiresInSeconds
            : typeof tokenObj.expiresIn === "number"
              ? tokenObj.expiresIn
              : null,
        likelyCause: accessToken ? "OK" : summaryCause,
      };
    }
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    failedAt = "login";
    summaryCause = isTimeout ? "LOGIN_TIMEOUT" : "LOGIN_NETWORK_ERROR";
    loginStep = {
      executed: true,
      ok: false,
      status: null,
      durationMs: Date.now() - loginStart,
      errorName: err instanceof Error ? err.name : "UnknownError",
      likelyCause: summaryCause,
    };
  }

  // Step 3: GET /api/users/me com o JWT obtido
  let authReqStep: Record<string, unknown> = { executed: false };

  if (obtainedToken) {
    const meStart = Date.now();
    try {
      const meHeaders = new Headers({
        Authorization: `Bearer ${obtainedToken}`,
        Accept: "application/json",
      });
      applyBffSecretHeader(meHeaders);

      const meRes = await fetch(
        new URL("/api/users/me", backendOrigin).toString(),
        {
          method: "GET",
          headers: meHeaders,
          cache: "no-store",
          redirect: "manual",
          signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
        }
      );

      let backendError: Record<string, string | number> | null = null;
      if (!meRes.ok) {
        try {
          backendError = extractSafeBackendError(await meRes.json());
        } catch {
          backendError = null;
        }
        failedAt = "authenticatedRequest";
        summaryCause =
          meRes.status === 401
            ? "JWT_REJECTED_ON_AUTHENTICATED_REQUEST"
            : meRes.status === 403
              ? "FORBIDDEN_ON_AUTHENTICATED_REQUEST"
              : `AUTHENTICATED_REQUEST_HTTP_${meRes.status}`;
      }

      authReqStep = {
        executed: true,
        ok: meRes.ok,
        status: meRes.status,
        durationMs: Date.now() - meStart,
        redirectTarget: safeRedirectTarget(meRes.headers.get("location")),
        backendError,
        likelyCause: meRes.ok ? "OK" : summaryCause,
      };
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");
      failedAt = "authenticatedRequest";
      summaryCause = isTimeout
        ? "AUTHENTICATED_REQUEST_TIMEOUT"
        : "AUTHENTICATED_REQUEST_NETWORK_ERROR";
      authReqStep = {
        executed: true,
        ok: false,
        status: null,
        durationMs: Date.now() - meStart,
        errorName: err instanceof Error ? err.name : "UnknownError",
        likelyCause: summaryCause,
      };
    }
  }

  return jsonNoStore(
    {
      timestamp: new Date().toISOString(),
      env: envReport,
      steps: {
        health: healthStep,
        login: loginStep,
        authenticatedRequest: authReqStep,
      },
      summary: {
        failedAt,
        likelyCause: summaryCause,
      },
    },
    200
  );
}
