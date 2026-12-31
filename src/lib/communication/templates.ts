export const ALLOWED_PLACEHOLDERS = [
  "customerName",
  "businessName",
  "product",
  "quotationRef",
  "quotationValidity",
  "contactNumber",
  "staffName",
] as const;

export type PlaceholderKey = (typeof ALLOWED_PLACEHOLDERS)[number];

export function renderTemplateText(
  template: string,
  values: Partial<Record<PlaceholderKey, string>>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    if ((ALLOWED_PLACEHOLDERS as readonly string[]).includes(key)) {
      return values[key as PlaceholderKey] ?? "";
    }
    return match;
  });
}

export const DEFAULT_TEMPLATES = [
  {
    name: "New Enquiry Response",
    category: "enquiry_response",
    channel: "WHATSAPP" as const,
    subjectEn: "Thank you for contacting Uday Dairy Equipments",
    bodyEn:
      "Hello {{customerName}}, thank you for your enquiry with Uday Dairy Equipments (Est. 1975), Ahmedabad. Our team ({{staffName}}) will assist you regarding {{product}}. Call us at +91 9974396581.",
    subjectGu: "ઉદય ડેરી ઇક્વિપમેન્ટ્સનો સંપર્ક કરવા બદલ આભાર",
    bodyGu:
      "નમસ્તે {{customerName}}, ઉદય ડેરી ઇક્વિપમેન્ટ્સ (સ્થાપના 1975), અમદાવાદમાં તમારી પૂછપરછ બદલ આભાર. અમારી ટીમ ({{staffName}}) {{product}} વિશે તમને મદદ કરશે. સંપર્ક: +91 9974396581.",
  },
  {
    name: "Quotation Sharing",
    category: "quotation_sharing",
    channel: "WHATSAPP" as const,
    subjectEn: "Quotation {{quotationRef}} — Uday Dairy Equipments",
    bodyEn:
      "Hello {{customerName}}, please find your quotation {{quotationRef}} from Uday Dairy Equipments. Kindly review the attached PDF and let us know if you need any clarification.",
    subjectGu: "ક્વોટેશન {{quotationRef}} — ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
    bodyGu:
      "નમસ્તે {{customerName}}, ઉદય ડેરી ઇક્વિપમેન્ટ્સ તરફથી તમારું ક્વોટેશન {{quotationRef}} મોકલ્યું છે. કૃપા કરીને જોડેલ PDF જુઓ અને કોઈ પ્રશ્ન હોય તો જણાવો.",
  },
  {
    name: "Quotation Follow-up",
    category: "quotation_followup",
    channel: "PHONE" as const,
    subjectEn: "Follow-up on Quotation {{quotationRef}}",
    bodyEn:
      "Hello {{customerName}}, following up regarding quotation {{quotationRef}} for {{product}}. Please let us know your feedback.",
    subjectGu: "ક્વોટેશન {{quotationRef}} અંગે ફોલો-અપ",
    bodyGu:
      "નમસ્તે {{customerName}}, {{product}} માટેના ક્વોટેશન {{quotationRef}} અંગે ફોલો-અપ કરી રહ્યા છીએ. કૃપા કરીને તમારો પ્રતિભાવ જણાવો.",
  },
  {
    name: "Service Assistance",
    category: "service_assistance",
    channel: "WHATSAPP" as const,
    subjectEn: "Service Support — Uday Dairy Equipments",
    bodyEn:
      "Hello {{customerName}}, our service team has received your request for {{product}}. We will contact you shortly on {{contactNumber}}.",
    subjectGu: "સર્વિસ સહાય — ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
    bodyGu:
      "નમસ્તે {{customerName}}, {{product}} માટેની તમારી સર્વિસ વિનંતી અમને મળી છે. અમારી ટીમ ટૂંક સમયમાં {{contactNumber}} પર સંપર્ક કરશે.",
  },
];
