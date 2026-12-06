// Masque les coordonnées dans les messages publics (Q&R produit) pour garder les
// échanges sur la plateforme : téléphones, e-mails, liens et noms de messageries.
// Imparfait par nature (on peut contourner), mais décourage la grande majorité.

export function stripContact(input: string): string {
  let s = input;

  // Liens / URLs
  s = s.replace(/\b((https?:\/\/)|(www\.))[^\s]+/gi, "•••");

  // E-mails
  s = s.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "•••");

  // Messageries & réseaux (latin)
  s = s.replace(/\b(whats?app|wa|telegram|telgram|insta(gram)?|facebook|fb|messenger|viber|snap(chat)?|imo|tiktok|tik\s*tok|signal|gmail|outlook)\b/gi, "•••");

  // Messageries & réseaux (arabe)
  s = s.replace(/واتساب|واتس|تيليجرام|تيليغرام|تلغرام|انستغرام|انستقرام|إنستا|فيسبوك|فيس بوك|ماسنجر|سناب|سناب شات|تيك ?توك|فايبر|ايمو|إيمو|جيميل/g, "•••");

  // Numéros de téléphone : séquences de 6+ chiffres (latins), même espacés/séparés
  s = s.replace(/[+(]?\d[\d\s().\-]{5,}\d/g, (m) => (m.replace(/\D/g, "").length >= 6 ? "•••" : m));

  // Chiffres arabo-indiens
  s = s.replace(/[٠-٩][٠-٩\s().\-]{4,}[٠-٩]/g, "•••");

  return s;
}

// Vrai si le filtre a masqué quelque chose (pour avertir l'utilisateur).
export function hadContact(original: string): boolean {
  return stripContact(original) !== original;
}
