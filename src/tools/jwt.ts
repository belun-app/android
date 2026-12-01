// JWT decoder on the engine of https://belun.app/dev/jwt-decoder/. It only decodes: verifying the
// signature needs the issuer's secret or public key, which this app does not have, and the
// screen says so before anything else. Times are shown in the phone's locale and time zone.
import { decodeJwt, type JwtClaim } from "@belun-app/tool-engines/dev/jwt-decoder";
import { relativeParts } from "@belun-app/tool-engines/dev/timestamp-converter";
import { el, type Key, lang, locale, t } from "../lib/ui";
import { debounce, privacyNote, resultRow, siteLink, textField } from "../lib/widgets";

const RU_CLAIMS: Record<string, string> = {
  iss: "Издатель (iss)",
  sub: "Субъект (sub)",
  aud: "Получатель (aud)",
  exp: "Истекает (exp)",
  nbf: "Действует с (nbf)",
  iat: "Выпущен (iat)",
  jti: "ID токена (jti)",
};

/** The engine's errors are English sentences; this maps the known ones to app strings. */
function errorKey(message: string): Key {
  if (message.includes("three parts")) return "jwt.errParts";
  if (message.includes("header")) return "jwt.errHeader";
  if (message.includes("payload")) return "jwt.errPayload";
  return "jwt.errOther";
}

function when(ms: number): string {
  const { value, unit } = relativeParts(ms);
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(value, unit);
  } catch {
    return new Date(ms).toLocaleString(locale);
  }
}

function claimRow(c: JwtClaim): HTMLElement {
  const name = lang === "ru" ? (RU_CLAIMS[c.key] ?? c.label) : c.label;
  // time claims: the local date first, the raw number in brackets
  const value = c.date ? `${new Date(Number(c.value) * 1000).toLocaleString(locale)} (${c.value})` : c.value;
  return resultRow(name, value);
}

export function renderJwt(root: HTMLElement): void {
  const input = textField(t("jwt.placeholder"), 6, "jwt-input");
  const status = el("p", { class: "verdict", "aria-live": "polite" });
  const rows = el("div", { class: "rows" });

  function update(): void {
    // a pasted "Authorization: Bearer eyJ…" header value still decodes
    const token = input.value.replace(/^\s*(authorization:\s*)?bearer\s+/i, "");
    const r = decodeJwt(token);
    status.classList.remove("ok", "bad");
    rows.replaceChildren();
    if (!token.trim()) {
      status.textContent = "";
      return;
    }
    if (r.error) {
      status.textContent = t(errorKey(r.error));
      status.classList.add("bad");
      return;
    }
    const exp = r.claims.find((c) => c.key === "exp");
    if (r.expiryStatus === "none" || !exp) {
      status.textContent = t("jwt.noExp");
    } else {
      const expired = r.expiryStatus === "expired";
      status.textContent = t(expired ? "jwt.expired" : "jwt.valid", { when: when(Number(exp.value) * 1000) });
      status.classList.add(expired ? "bad" : "ok");
    }
    const head: HTMLElement[] = [];
    if (r.algorithm) head.push(resultRow(t("jwt.alg"), r.algorithm));
    if (r.tokenType) head.push(resultRow(t("jwt.typ"), r.tokenType));
    rows.replaceChildren(
      ...head,
      ...r.claims.map(claimRow),
      resultRow(t("jwt.header"), r.header, true),
      resultRow(t("jwt.payload"), r.payload, true),
      ...(r.signature ? [resultRow(t("jwt.signature"), r.signature)] : []),
    );
  }

  input.addEventListener("input", debounce(update));

  root.append(
    el("p", { class: "warn", role: "note" }, t("jwt.unverified")),
    el("label", { class: "label", for: "jwt-input" }, t("jwt.input")),
    input,
    status,
    rows,
    privacyNote(t("jwt.note")),
    siteLink("dev/jwt-decoder"),
  );
  update();
}
