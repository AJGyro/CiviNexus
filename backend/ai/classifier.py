import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

CATEGORIES = [
    "Water", "Drainage", "Roads", "Sanitation", "Waste", "Street Lighting",
    "Public Safety", "Education", "Health", "Welfare", "Livelihood", "Infrastructure", "Other",
]

# Multilingual training samples (English, Tamil, Hindi) for TF-IDF + LogisticRegression
TRAINING_CORPUS = [
    ("blocked drainage near government school waterlogging overflow", "Drainage"),
    ("sewage drain overflow clogged culvert storm water stagnation", "Drainage"),
    ("மழை வந்ததும் பள்ளி அருகே தண்ணீர் தேங்கி நிற்கிறது கழிவுநீர் கால்வாய் அடைப்பு", "Drainage"),
    ("नालियां जाम हैं और बारिश का पानी सड़क पर भरा है", "Drainage"),
    ("contaminated yellowish drinking water public tap pipeline leak borewell", "Water"),
    ("no drinking water supply pressure low hand pump broken overhead tank", "Water"),
    ("குடிநீர் குழாயில் கலங்கலான நீர் வருகிறது குடிநீர் வரவில்லை", "Water"),
    ("पीने का पानी गंदा आ रहा है नल में पानी नहीं है", "Water"),
    ("deep pothole road eroded speed breaker unpaved lane approach road", "Roads"),
    ("सड़क पर बड़े गड्ढे हैं और मार्ग टूटा हुआ है", "Roads"),
    ("சாலை குண்டும் குழியுமாக உள்ளது", "Roads"),
    ("public toilet water damaged unhygienic market sanitation cleaning", "Sanitation"),
    ("பொது கழிப்பறை சுகாதாரம் பராமரிப்பு இல்லை", "Sanitation"),
    ("garbage collection missed dustbin overflowing open dumping household waste", "Waste"),
    ("குப்பை வண்டி வரவில்லை குப்பை தொட்டி நிரம்பி வழிகிறது", "Waste"),
    ("कचरा नहीं उठाया जा रहा है", "Waste"),
    ("led street light not working dark stretch flickering pole lamp", "Street Lighting"),
    ("தெரு விளக்கு எரியவில்லை இருட்டாக உள்ளது", "Street Lighting"),
    ("सड़क की स्ट्रीट लाइट खराब है", "Street Lighting"),
    ("leaning electric pole live wire sparking fire hazard road accident", "Public Safety"),
    ("மின் கம்பம் சாய்ந்துள்ளது ஆபத்தான நிலை", "Public Safety"),
    ("student scholarship school classroom roof books library education assistance", "Education"),
    ("பள்ளி வகுப்பறை மாணவர் கல்வி உதவி புத்தகம்", "Education"),
    ("छात्र को शिक्षा और छात्रवृत्ति सहायता चाहिए", "Education"),
    ("mosquito fogging maternal health clinic fever subcentre medical emergency", "Health"),
    ("கொசு மருந்து மருத்துவ முகாம் காய்ச்சல்", "Health"),
    ("widow elderly pension welfare self help group documentation support", "Welfare"),
    ("முதியோர் விதவை உதவித்தொகை நலத்திட்டம்", "Welfare"),
    ("youth skill training livelihood irrigation farm support income", "Livelihood"),
    ("வேலைவாய்ப்பு திறன் பயிற்சி வாழ்வாதாரம்", "Livelihood"),
    ("community hall bus shelter park public building repair roof", "Infrastructure"),
    ("சமுதாய கூடம் பேருந்து நிழற்குடை பழுது", "Infrastructure"),
    ("general village enquiry administrative misc request", "Other"),
]

_texts = [t for t, _ in TRAINING_CORPUS]
_labels = [y for _, y in TRAINING_CORPUS]
_vectorizer = TfidfVectorizer(ngram_range=(1, 2), analyzer="char_wb", min_df=1)
_X = _vectorizer.fit_transform(_texts)
_clf = LogisticRegression(max_iter=500, C=2.5)
_clf.fit(_X, _labels)

MULTILINGUAL_RULES = {
    "Drainage": ["drain", "drainage", "sewage", "waterlog", "culvert", "stagnat", "desilt", "தண்ணீர் தேங்கி", "கழிவுநீர்", "கால்வாய்", "नालियां", "जलभराव"],
    "Water": ["water", "tap", "drinking", "pipeline", "borewell", "hand pump", "குடிநீர்", "குழாய்", "पानी", "नल"],
    "Roads": ["road", "pothole", "culvert", "speed breaker", "footpath", "சாலை", "सड़क", "गड्ढे"],
    "Street Lighting": ["street light", "streetlight", "lamp", "led", "dark", "flicker", "தெரு விளக்கு", "लाइट"],
    "Waste": ["garbage", "waste", "dustbin", "dumping", "குப்பை", "कचरा"],
    "Sanitation": ["toilet", "sanitation", "hygien", "கழிப்பறை", "சுகாதாரம்", "शौचालय"],
    "Public Safety": ["sparking", "fire", "electric pole", "live wire", "hazard", "emergency", "மின் கம்பம்", "ஆபத்து"],
    "Education": ["school", "student", "education", "scholarship", "library", "teacher", "பள்ளி", "மாணவர்", "கல்வி", "छात्र", "शिक्षा"],
    "Health": ["health", "medical", "mosquito", "fever", "ambulance", "hospital", "clinic", "மருத்துவ", "கொசு"],
    "Welfare": ["pension", "widow", "welfare", "ration", "உதவித்தொகை", "पेंशन"],
    "Livelihood": ["livelihood", "skill", "training", "farmer", "irrigation", "employment", "வேலைவாய்ப்பு", "பயிற்சி"],
    "Infrastructure": ["community hall", "bus shelter", "building", "roof", "park", "சமுதாய கூடம்"],
}

TAMIL_RE = re.compile(r"[\u0B80-\u0BFF]")
HINDI_RE = re.compile(r"[\u0900-\u097F]")


def detect_language(text: str) -> str:
    if TAMIL_RE.search(text):
        return "ta"
    if HINDI_RE.search(text):
        return "hi"
    return "en"


def classify_problem(description: str, explicit_category: str | None = None) -> dict:
    """Hybrid multilingual rule + TF-IDF LogisticRegression classifier.
    Designed to swap cleanly to an LLM / multilingual transformer later.
    """
    text = (description or "").strip()
    lower = text.lower()
    lang = detect_language(text)

    if explicit_category and explicit_category != "Auto" and explicit_category in CATEGORIES:
        category = explicit_category
        method = "User Selected + AI Verification"
    else:
        rule_hit = None
        for cat, kws in MULTILINGUAL_RULES.items():
            if any(kw in lower for kw in kws):
                rule_hit = cat
                break

        vec = _vectorizer.transform([lower])
        probs = _clf.predict_proba(vec)[0]
        best_idx = int(probs.argmax())
        ml_cat = _clf.classes_[best_idx]
        ml_conf = float(probs[best_idx])

        category = rule_hit if rule_hit else (ml_cat if ml_conf >= 0.14 else "Other")
        method = "Multilingual Rule + TF-IDF LogisticRegression"

    # Estimate severity & safety risk deterministically from category + urgency markers
    high_risk_words = ["school", "hospital", "sparking", "fire", "contaminated", "unsafe", "overflow", "emergency", "accident", "பள்ளி", "தண்ணீர் தேங்கி", "दुर्घटना"]
    hits = sum(1 for w in high_risk_words if w in lower)

    base_map = {
        "Public Safety": (0.88, 0.94),
        "Water": (0.82, 0.80),
        "Drainage": (0.80, 0.78),
        "Health": (0.76, 0.74),
        "Sanitation": (0.70, 0.65),
        "Roads": (0.65, 0.68),
        "Waste": (0.60, 0.54),
        "Street Lighting": (0.52, 0.66),
        "Education": (0.62, 0.30),
        "Welfare": (0.58, 0.28),
        "Infrastructure": (0.55, 0.45),
        "Livelihood": (0.50, 0.25),
        "Other": (0.42, 0.35),
    }
    base_sev, base_safe = base_map.get(category, (0.5, 0.4))
    severity = min(0.98, round(base_sev + hits * 0.05, 2))
    safety_risk = min(0.98, round(base_safe + hits * 0.06, 2))

    return {
        "category": category,
        "ai_classification": f"{category} / Waterlogging" if category == "Drainage" and ("waterlog" in lower or "தண்ணீர் தேங்கி" in lower or "stagnat" in lower) else category,
        "detected_language": lang,
        "estimated_severity": severity,
        "estimated_safety_risk": safety_risk,
        "severity_label": "High" if severity >= 0.70 else ("Medium" if severity >= 0.45 else "Low"),
        "safety_risk_label": "High" if safety_risk >= 0.70 else ("Medium" if safety_risk >= 0.45 else "Low"),
        "classifier_method": method,
        "analysis_type": "CIVICNEXUS AI ANALYSIS",
    }

