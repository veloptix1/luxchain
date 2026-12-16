// Textes traduits. Ajoute une clé ici, puis utilise t("clé") dans les pages.
import type { Locale } from "./locales";

type Dict = Record<string, string>;

const FR: Dict = {
  "dash.activity": "Activité récente",
  "dash.activity_empty": "Vos opérations apparaîtront ici.",
  "dash.referral_text": "Partagez ce lien pour inviter votre réseau et faire grandir vos gains.",
  "nav.home": "Accueil",
  "nav.network": "Réseau",
  "nav.upgrades": "Mises à niveau",
  "nav.profile": "Profil",
  "nav.activate": "Activer",
  "nav.withdraw": "Retrait",
  "nav.invite": "Inviter",
  "nav.history": "Historique",
  "nav.logout": "Se déconnecter",
  "nav.language": "Langue",
  "dash.hello": "Bonjour",
  "dash.dashboard": "Votre tableau de bord",
  "dash.balance": "Solde disponible",
  "dash.direct": "Réseau direct",
  "dash.status": "Statut",
  "dash.active": "Actif",
  "dash.inactive": "Inactif",
  "dash.referral": "Mon lien de parrainage",
  "dash.copy": "Copier le lien",
  "dash.share": "Partager",
  "dash.copied": "Lien copié ✓",
};

const EN: Dict = {
  "dash.activity": "Recent activity",
  "dash.activity_empty": "Your transactions will appear here.",
  "dash.referral_text": "Share this link to invite your network and grow your earnings.",
  "nav.home": "Home",
  "nav.network": "Network",
  "nav.upgrades": "Upgrades",
  "nav.profile": "Profile",
  "nav.activate": "Activate",
  "nav.withdraw": "Withdraw",
  "nav.invite": "Invite",
  "nav.history": "History",
  "nav.logout": "Log out",
  "nav.language": "Language",
  "dash.hello": "Hello",
  "dash.dashboard": "Your dashboard",
  "dash.balance": "Available balance",
  "dash.direct": "Direct network",
  "dash.status": "Status",
  "dash.active": "Active",
  "dash.inactive": "Inactive",
  "dash.referral": "My referral link",
  "dash.copy": "Copy link",
  "dash.share": "Share",
  "dash.copied": "Link copied ✓",
};

const AR: Dict = {
  "dash.activity": "النشاط الأخير",
  "dash.activity_empty": "ستظهر عملياتك هنا.",
  "dash.referral_text": "شارك هذا الرابط لدعوة شبكتك وزيادة أرباحك.",
  "nav.home": "الرئيسية",
  "nav.network": "الشبكة",
  "nav.upgrades": "الترقيات",
  "nav.profile": "الملف الشخصي",
  "nav.activate": "تفعيل",
  "nav.withdraw": "سحب",
  "nav.invite": "دعوة",
  "nav.history": "السجل",
  "nav.logout": "تسجيل الخروج",
  "nav.language": "اللغة",
  "dash.hello": "مرحبًا",
  "dash.dashboard": "لوحة التحكم",
  "dash.balance": "الرصيد المتاح",
  "dash.direct": "الشبكة المباشرة",
  "dash.status": "الحالة",
  "dash.active": "نشط",
  "dash.inactive": "غير نشط",
  "dash.referral": "رابط الإحالة الخاص بي",
  "dash.copy": "نسخ الرابط",
  "dash.share": "مشاركة",
  "dash.copied": "تم نسخ الرابط ✓",
};

const ES: Dict = {
  "dash.activity": "Actividad reciente",
  "dash.activity_empty": "Tus operaciones aparecerán aquí.",
  "dash.referral_text": "Comparte este enlace para invitar a tu red y aumentar tus ganancias.",
  "nav.home": "Inicio",
  "nav.network": "Red",
  "nav.upgrades": "Mejoras",
  "nav.profile": "Perfil",
  "nav.activate": "Activar",
  "nav.withdraw": "Retirar",
  "nav.invite": "Invitar",
  "nav.history": "Historial",
  "nav.logout": "Cerrar sesión",
  "nav.language": "Idioma",
  "dash.hello": "Hola",
  "dash.dashboard": "Tu panel",
  "dash.balance": "Saldo disponible",
  "dash.direct": "Red directa",
  "dash.status": "Estado",
  "dash.active": "Activo",
  "dash.inactive": "Inactivo",
  "dash.referral": "Mi enlace de referido",
  "dash.copy": "Copiar enlace",
  "dash.share": "Compartir",
  "dash.copied": "Enlace copiado ✓",
};

export const DICT: Record<Locale, Dict> = { fr: FR, en: EN, ar: AR, es: ES };

// Retourne le texte dans la langue donnée, ou le français si la clé manque
export function translate(locale: Locale, key: string): string {
  return DICT[locale][key] ?? FR[key] ?? key;
}
