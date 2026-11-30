export const options = {
  occasion: [
    "Compleanno",
    "Anniversario",
    "Una festa speciale",
    "Solo per golosità",
  ],
  portions: ["6–8 persone", "10–12 persone", "16–20 persone"],
  base: ["Vaniglia", "Cacao", "Mandorla"],
  filling: ["Crema alla vaniglia", "Cioccolato", "Lampone", "Pistacchio"],
  color: ["Avorio", "Rosa lampone", "Verde pistacchio", "Cacao"],
  decoration: ["Ciliegie", "Fiocchi di cioccolato", "Fiori di zucchero"],
};
export const colors: Record<string, string> = {
  Avorio: "#f1dfbf",
  "Rosa lampone": "#dba0aa",
  "Verde pistacchio": "#b8c392",
  Cacao: "#643d30",
};
export type CakeRequest = {
  occasion: string;
  portions: string;
  base: string;
  filling: string;
  color: string;
  decoration: string;
  writing: string;
  date: string;
  notes: string;
};
export const initialCake: CakeRequest = {
  occasion: "",
  portions: "10–12 persone",
  base: "Vaniglia",
  filling: "Lampone",
  color: "Avorio",
  decoration: "Ciliegie",
  writing: "",
  date: "",
  notes: "",
};
export function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function validateStep(
  c: CakeRequest,
  step: number,
  now = localDate(),
): string {
  if (
    step === 0 &&
    (!options.occasion.includes(c.occasion) ||
      !options.portions.includes(c.portions))
  )
    return "Scegli l’occasione e il numero indicativo di persone.";
  if (
    step === 1 &&
    (!options.base.includes(c.base) || !options.filling.includes(c.filling))
  )
    return "Scegli una base e una farcitura.";
  if (
    step === 2 &&
    (!options.color.includes(c.color) ||
      !options.decoration.includes(c.decoration))
  )
    return "Scegli un colore e una decorazione.";
  if (step === 3) {
    if (c.writing.length > 40)
      return "La scritta può contenere al massimo 40 caratteri.";
    if (c.notes.length > 600)
      return "Le note possono contenere al massimo 600 caratteri.";
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(c.date) ||
      Number.isNaN(Date.parse(c.date)) ||
      new Date(c.date + "T12:00:00Z").toISOString().slice(0, 10) !== c.date ||
      c.date < now
    )
      return "Scegli una data valida, da oggi in avanti.";
  }
  return "";
}
export function validatePhoto(
  file: { type: string; size: number },
  count: number,
) {
  if (count >= 3) return "Puoi aggiungere al massimo 3 immagini.";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return "Scegli immagini JPG, PNG o WebP.";
  if (file.size <= 0 || file.size > 8 * 1024 * 1024)
    return "Ogni immagine deve essere leggibile e inferiore a 8 MB.";
  return "";
}
export function requestMessage(c: CakeRequest, photos: number) {
  return `Ciao Mangiami Shop! Vorrei un preventivo per una torta personalizzata.\n\nOccasione: ${c.occasion}\nPersone (indicative): ${c.portions}\nBase: ${c.base}\nFarcitura: ${c.filling}\nColore: ${c.color}\nDecorazione: ${c.decoration}\nScritta: ${c.writing || "Nessuna"}\nData desiderata: ${c.date}\nNote: ${c.notes || "Nessuna"}\nImmagini di riferimento: ${photos} (da allegare manualmente in chat).\n\nConfigurazione illustrativa: gusti, porzioni, decorazioni, prezzo e disponibilità sono da confermare con il laboratorio. Questa richiesta non conferma un ordine.`;
}
export function whatsappLink(c: CakeRequest, photos: number) {
  return (
    "https://wa.me/393886297737?text=" +
    encodeURIComponent(requestMessage(c, photos))
  );
}
