/**
 * Datos legales del responsable del tratamiento.
 * Completa los marcadores entre corchetes antes de publicar el sitio en producción.
 * Mientras sigan así, las páginas /privacidad y /terminos los mostrarán tal cual.
 */
export const legalConfig = {
  LEGAL_NAME: "[RAZÓN SOCIAL]",
  NIT: "[NIT]",
  ADDRESS: "Calle 5B5 # 36-94, Cali, Valle del Cauca, Colombia",
  PHONE: "+57 300 601 2736",
  DATA_EMAIL: "[CORREO DE DATOS]",
  POLICY_VERSION: "1.0",
  EFFECTIVE_DATE: "2026-12-30",
} as const;

export function legalPlaceholdersRemain() {
  return [legalConfig.LEGAL_NAME, legalConfig.NIT, legalConfig.DATA_EMAIL].some((value) => value.includes("["));
}
