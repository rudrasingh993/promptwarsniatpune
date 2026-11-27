import type { EntityType, RedactionMode } from "../engine/types/entities";
import type { GeminiExplanation, GeminiLocale } from "../schemas/gemini.schema";

interface EntityRuleContent {
  en: Omit<GeminiExplanation, "privacyRecommendation">;
  hi: Omit<GeminiExplanation, "privacyRecommendation">;
}

const ENTITY_BASE_EXPLANATIONS: Record<EntityType, EntityRuleContent> = {
  EMAIL: {
    en: {
      title: "Email Address Detection & Sanitization",
      explanation:
        "Email addresses uniquely identify users across digital services, support logs, and corporate directories. PrivacyShield locates RFC-style local-part and domain sequences directly inside your browser.",
      detectionMethod:
        "Case-insensitive regular expression matching local-part characters, '@', and valid multi-label domain names while stripping trailing sentence punctuation.",
      limitations:
        "Format detection identifies email-like strings without verifying mailbox existence or active ownership. Unusual quoted local-parts may not match.",
    },
    hi: {
      title: "ईमेल पता पहचान और सैनिटाइज़ेशन",
      explanation:
        "ईमेल पते डिजिटल सेवाओं और लॉग में उपयोगकर्ताओं की विशिष्ट पहचान करते हैं। PrivacyShield आपके ब्राउज़र के भीतर ही ईमेल प्रारूप की पहचान करता है।",
      detectionMethod:
        "लोकल-पार्ट, '@' और मान्य डोमेन संरचना का मिलान करने वाला पैटर्न, जो वाक्य के अंत के विराम चिह्नों को बाहर रखता है।",
      limitations:
        "प्रारूप पहचान यह सत्यापित नहीं करती कि ईमेल खाता सक्रिय है या किसी विशेष व्यक्ति का है।",
    },
  },
  PHONE: {
    en: {
      title: "Indian Mobile Number Detection",
      explanation:
        "Indian mobile numbers are 10-digit identifiers starting with digits 6 through 9, often preceded by +91, 91, or a leading 0 with optional spaces or hyphens.",
      detectionMethod:
        "Boundary-aware pattern matching supporting +91, 91, and 0 prefixes alongside space/hyphen separators while rejecting substrings inside longer numeric sequences.",
      limitations:
        "A format match does not prove that a mobile number is active, assigned, or linked to an individual. Landline STD formats and international non-Indian numbers are excluded.",
    },
    hi: {
      title: "भारतीय मोबाइल नंबर पहचान",
      explanation:
        "भारतीय मोबाइल नंबर 6 से 9 के अंक से शुरू होने वाले 10 अंकों के नंबर होते हैं, जिनके आगे +91, 91 या 0 हो सकता है।",
      detectionMethod:
        "सीमा-जांच के साथ पैटर्न मिलान जो रिक्त स्थान या हाइफ़न को स्वीकार करता है और लंबी संख्याओं के बीच गलत मिलान को रोकता है।",
      limitations:
        "प्रारूप मिलान यह प्रमाणित नहीं करता कि नंबर सक्रिय है या किसी व्यक्ति को आवंटित है।",
    },
  },
  IPV4: {
    en: {
      title: "IPv4 Address Detection & Octet Validation",
      explanation:
        "IPv4 addresses identify network endpoints and devices in server logs, incident reports, and telemetry. Each of the four dotted octets must lie strictly between 0 and 255.",
      detectionMethod:
        "Dotted-quad boundary scan combined with local ipaddr.js parsing so impossible addresses such as 999.999.999.999 are rejected.",
      limitations:
        "Version numbers (e.g., 1.2.3.4) share the same dotted-quad syntax as IPv4 addresses and may be flagged unless manually reviewed.",
    },
    hi: {
      title: "IPv4 पता पहचान और ऑक्टेट सत्यापन",
      explanation:
        "IPv4 पते नेटवर्क डिवाइस और सर्वर लॉग की पहचान करते हैं। चारों भाग (ऑक्टेट) 0 से 255 के बीच होने चाहिए।",
      detectionMethod:
        "ipaddr.js पार्सर के साथ ऑक्टेट सत्यापन, जिससे 999.999.999.999 जैसे अमान्य पते अस्वीकार हो जाते हैं।",
      limitations:
        "सॉफ़्टवेयर संस्करण संख्याएं (जैसे 1.2.3.4) IPv4 जैसी दिख सकती हैं, इसलिए निर्यात से पहले समीक्षा करें।",
    },
  },
  IPV6: {
    en: {
      title: "IPv6 Address Parsing & Validation",
      explanation:
        "IPv6 addresses use 128-bit hexadecimal notation and often employ zero-compression (::), such as 2001:db8::1 or ::1.",
      detectionMethod:
        "Candidate token extraction followed by strict ipaddr.js IPv6 parsing rather than a fragile standalone regular expression.",
      limitations:
        "Timestamps or colon-delimited identifiers can resemble short hex tokens; ipaddr.js filters out invalid syntax, though embedded zone indices may vary.",
    },
    hi: {
      title: "IPv6 पता पार्सिंग और सत्यापन",
      explanation:
        "IPv6 पते 128-बिट हेक्साडेसिमल प्रारूप और शून्य-संपीड़न (::) का उपयोग करते हैं, जैसे 2001:db8::1।",
      detectionMethod:
        "कैंडिडेट टोकन निकालकर ipaddr.js द्वारा सख्त IPv6 सिंटैक्स सत्यापन।",
      limitations:
        "यह केवल मान्य IPv6 सिंटैक्स की जांच करता है, नेटवर्क स्वामित्व या सक्रिय रूटिंग की नहीं।",
    },
  },
  PAN: {
    en: {
      title: "Indian PAN Format Detection",
      explanation:
        "The Permanent Account Number (PAN) is a 10-character alphanumeric tax identifier following five letters, four digits, and one trailing check letter.",
      detectionMethod:
        "Pattern matching [A-Z]{5}[0-9]{4}[A-Z] (with case normalization) bounded against adjacent alphanumeric characters.",
      limitations:
        "Detecting a PAN-like string confirms structural format only. It never verifies official Income Tax Department registration or cardholder identity.",
    },
    hi: {
      title: "भारतीय PAN प्रारूप पहचान",
      explanation:
        "पैन (PAN) 10 अक्षरों और अंकों का एक पहचान कोड है जिसमें पहले 5 अक्षर, फिर 4 अंक और अंत में 1 अक्षर होता है।",
      detectionMethod:
        "सीमा-जांच के साथ [A-Z]{5}[0-9]{4}[A-Z] पैटर्न मिलान।",
      limitations:
        "प्रारूप मिलान केवल संरचना की जांच करता है; यह आधिकारिक आयकर विभाग सत्यापन नहीं है।",
    },
  },
  AADHAAR: {
    en: {
      title: "Aadhaar-Format 12-Digit Detection",
      explanation:
        "Aadhaar-format numbers consist of 12 digits, commonly written continuously or grouped in blocks of four separated by spaces or hyphens.",
      detectionMethod:
        "12-digit grouped pattern detection with separator normalization and rejection of trivial repeated-digit sequences (e.g., 0000 0000 0000).",
      limitations:
        "Format detection is strictly structural and is NOT UIDAI verification. Never use pattern detection to confirm identity or Aadhaar validity, and note that non-Aadhaar 12-digit IDs may match.",
    },
    hi: {
      title: "आधार-प्रारूप 12-अंकीय पहचान",
      explanation:
        "आधार-प्रारूप संख्याएं 12 अंकों की होती हैं, जिन्हें अक्सर 4-4 अंकों के समूह में स्पेस या हाइफ़न के साथ लिखा जाता है।",
      detectionMethod:
        "12-अंकीय पैटर्न मिलान और एक ही अंक की पुनरावृत्ति वाले गलत मिलान को अस्वीकार करना।",
      limitations:
        "यह केवल प्रारूप पहचान है, UIDAI द्वारा आधिकारिक सत्यापन नहीं है।",
    },
  },
  CREDIT_CARD: {
    en: {
      title: "Credit Card Detection with Luhn Checksum",
      explanation:
        "Payment card numbers contain 13 to 19 digits and incorporate a Mod-10 Luhn check digit to catch transcription errors. Invalid candidates failing Luhn are left untouched.",
      detectionMethod:
        "Digit-group extraction (13–19 digits with optional spaces/hyphens) followed by the right-to-left Luhn doubling and modulo-10 checksum algorithm.",
      limitations:
        "Passing the Luhn check confirms mathematical checksum validity only—it does not prove a card is issued, funded, or active. Higher priority prevents card spans from double-matching as phone numbers.",
    },
    hi: {
      title: "लुहन (Luhn) सत्यापन के साथ क्रेडिट कार्ड पहचान",
      explanation:
        "पेमेंट कार्ड नंबर 13 से 19 अंकों के होते हैं और इनमें त्रुटि जांच के लिए लुहन चेकसम होता है। लुहन जांच में विफल संख्याओं को कार्ड नहीं माना जाता।",
      detectionMethod:
        "13–19 अंकों का निष्कर्षण और दाएं से बाएं मॉड-10 लुहन एल्गोरिदम द्वारा सत्यापन।",
      limitations:
        "लुहन जांच केवल गणितीय चेकसम सत्यापित करती है, यह कार्ड के सक्रिय या वैध होने का प्रमाण नहीं है।",
    },
  },
};

const MODE_RECOMMENDATIONS: Record<RedactionMode, { en: string; hi: string }> = {
  FULL: {
    en: "Full Masking replaces the entire identifier with a uniform label such as [REDACTED], providing maximum confidentiality when downstream systems do not need format hints or entity correlation.",
    hi: "फुल मास्किंग पूरे संवेदनशील मान को [REDACTED] जैसे लेबल से बदल देती है, जो अधिकतम गोपनीयता प्रदान करती है।",
  },
  PARTIAL: {
    en: "Partial Masking preserves minimal trailing digits or domain context for human verification (e.g., support tickets) while obscuring core identifying characters. Keep visible character counts as small as practical.",
    hi: "आंशिक मास्किंग सत्यापन के लिए केवल अंतिम कुछ अंक या डोमेन दिखाती है और मुख्य भाग को छुपाती है।",
  },
  PSEUDONYMIZATION: {
    en: "Consistent Pseudonymization assigns deterministic per-category tokens (like EMAIL_001) across repeated occurrences in a session, preserving analytical structure. Note that pseudonymization is not irreversible anonymization.",
    hi: "स्यूडोनिमाइजेशन एक ही पहचान के बार-बार आने पर एक जैसा टोकन (जैसे EMAIL_001) देता है। ध्यान दें कि यह अपरिवर्तनीय गुमनामीकरण नहीं है।",
  },
};

export function getLocalFallbackExplanation(
  entityType: EntityType,
  redactionMode: RedactionMode,
  locale: GeminiLocale = "en"
): GeminiExplanation {
  const base = ENTITY_BASE_EXPLANATIONS[entityType][locale];
  const privacyRecommendation = MODE_RECOMMENDATIONS[redactionMode][locale];

  return {
    title: base.title,
    explanation: base.explanation,
    detectionMethod: base.detectionMethod,
    privacyRecommendation,
    limitations: base.limitations,
  };
}
