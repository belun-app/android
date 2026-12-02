// JWT decoder on the engine of https://belun.app/dev/jwt-decoder/. It only decodes: verifying the
// signature needs the issuer's secret or public key, which this app does not have, and the
// screen says so before anything else. Times are shown in the phone's locale and time zone.
import { decodeJwt, type JwtClaim } from "@belun-app/tool-engines/dev/jwt-decoder";
import { relativeParts } from "@belun-app/tool-engines/dev/timestamp-converter";
import { formatDate, relativeTime, t } from "../i18n";
import { jwtClaimName, jwtErrorKey } from "../i18n/engine";
import { el } from "../lib/ui";
import { debounce, privacyNote, resultRow, siteLink, textField } from "../lib/widgets";

function when(ms: number): string {
  const { value, unit } = relativeParts(ms);
  return relativeTime(value, unit, formatDate(new Date(ms)));
}

function claimRow(c: JwtClaim): HTMLElement {
  const name = jwtClaimName(c.key, c.label);
  // time claims: the local date first, the raw number in brackets
  const value = c.date ? `${formatDate(new Date(Number(c.value) * 1000))} (${c.value})` : c.value;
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
      status.textContent = t(jwtErrorKey(r.error));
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
