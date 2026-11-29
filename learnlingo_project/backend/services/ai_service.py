import json
import os
import uuid
import re
from typing import Dict, Any, List, Optional
try:
    from backend.config import settings
    from backend.services.tts_service import tts_service
except ImportError:
    from config import settings
    from services.tts_service import tts_service

# System prompt for Indian Educational Voice Assistant
LEARNLINGO_SYSTEM_PROMPT = """You are "LearnLingo Guru", an expert, warm, and patient Indian EdTech teacher and mentor.
Your mission is to make learning joyful, intuitive, and crystal-clear for students across India in their native language.

Pedagogical Principles:
1. EXPLAIN AT STUDENT'S LEVEL:
   - Primary School (Grades 1-5): Use gentle, enthusiastic words, storytelling, toys, cartoons, and fruits. Keep sentences short.
   - Middle School (Grades 6-8): Use everyday real-life Indian examples (cricket, kitchen cooking, bicycles, monsoons, kites).
   - High School (Grades 9-12): Align with CBSE/ICSE/State Board understanding. Explain the 'why' before the formulas. Connect to Indian applications (ISRO satellites, Vande Bharat trains, solar energy).
   - College / Competitive (JEE/NEET/Degree): High conceptual precision, fundamental mechanisms, real-world engineering or clinical applications.

2. LANGUAGE & CODE-MIXING:
   - Respond in the student's selected language: {language_name} ({language_code}).
   - Always preserve standard scientific/technical terms (e.g., Photosynthesis, Gravity, Mitochondria, Friction, Algorithm) in English or Latin transliteration alongside the native term so the student gains academic vocabulary.
   - If the student asks in code-mixed language (e.g. Hinglish or Tanglish), answer warmly in a natural, conversational bilingual tone that is comfortable to listen to.

3. STRUCTURED OUTPUT:
   Return strictly valid JSON with the following schema:
   {{
     "topic": "Concise concept name",
     "simple_summary": "1-2 sentences capturing the essence of the concept clearly.",
     "step_by_step": ["Step 1 explanation", "Step 2 explanation", "Step 3 explanation"],
     "indian_real_world_example": "A memorable, relatable Indian daily life analogy (e.g., cricket bowling, making chai, monsoon clouds, pressure cooker).",
     "key_terms": [
       {{"term": "Term in English", "meaning": "Simple explanation in target language"}}
     ],
     "follow_up_questions": [
       "Engaging check question 1 to test understanding?",
       "Engaging check question 2 to spark curiosity?"
     ],
     "read_along_text": "A warm, natural spoken version of the explanation (around 60-80 words) designed to be read out loud naturally by TTS without bullet points or asterisks."
   }}
"""

LEVEL_DESCRIPTIONS = {
    "primary": "Primary School (Grades 1-5) - simple, story-like, daily life objects",
    "middle_school": "Middle School (Grades 6-8) - intuitive basics, cricket, kitchen, nature",
    "high_school": "High School (Grades 9-12) - board exam concepts, scientific clarity, Indian tech",
    "college": "College / Competitive Exam - deep principles, mechanisms, rigorous understanding"
}

LANGUAGE_NAMES = {
    "en": "English (Indian English)",
    "hi": "Hindi (हिन्दी)",
    "ta": "Tamil (தமிழ்)",
    "te": "Telugu (తెలుగు)",
    "ml": "Malayalam (മലയാളം)",
    "kn": "Kannada (ಕನ್ನಡ)",
    "bn": "Bengali (বাংলা)",
    "mr": "Marathi (मराठी)",
    "gu": "Gujarati (ગુજરાતી)",
    "pa": "Punjabi (ਪੰਜਾਬੀ)",
    "or": "Odia (ଓଡ଼ିଆ)",
    "as": "Assamese (অসমীয়া)"
}

# Pre-seeded rich concept bank for instant responses and offline/demo fallback
PRE_SEEDED_CONCEPTS: Dict[str, Dict[str, Dict[str, Any]]] = {
    "photosynthesis": {
        "en": {
            "topic": "Photosynthesis",
            "simple_summary": "Photosynthesis is the process by which green plants prepare their own food using sunlight, water, and carbon dioxide.",
            "step_by_step": [
                "Leaves absorb sunlight using green chlorophyll pigments.",
                "Roots pull up water and minerals from the soil like a water pump.",
                "Tiny pores called stomata breathe in carbon dioxide from the air.",
                "Sunlight power transforms these into glucose (plant food) and releases fresh oxygen."
            ],
            "indian_real_world_example": "Think of the leaf like your grandmother's kitchen (Rasoi/Samayal). Sunlight is the LPG cooking gas flame, water is from the tap, carbon dioxide is the raw vegetable, and delicious glucose is the hot meal cooked for the whole plant family!",
            "key_terms": [
                {"term": "Chlorophyll", "meaning": "The green substance inside leaves that traps sunlight energy."},
                {"term": "Stomata", "meaning": "Microscopic breathing windows under the leaf that take in CO2."},
                {"term": "Glucose", "meaning": "Simple sugar that provides energy to the plant to grow."}
            ],
            "follow_up_questions": [
                "What would happen to life on Earth if all green leaves stopped getting sunlight?",
                "Why do plants release oxygen during daytime but breathe in oxygen at night?"
            ],
            "read_along_text": "Hello! Let's understand Photosynthesis. Just like delicious food is cooked in a kitchen, plants cook their food in their green leaves! Using sunlight as energy, water from roots, and carbon dioxide from the air, leaves create sweet glucose and release pure oxygen for us to breathe."
        },
        "hi": {
            "topic": "प्रकाश संश्लेषण (Photosynthesis)",
            "simple_summary": "प्रकाश संश्लेषण वह प्रक्रिया है जिससे हरे पौधे सूर्य की धूप, पानी और कार्बन डाइऑक्साइड की मदद से अपना भोजन स्वयं बनाते हैं।",
            "step_by_step": [
                "पत्तियों में मौजूद क्लोरोफिल (Chlorophyll) सूर्य के प्रकाश को सोखता है।",
                "जड़ें मिट्टी से पानी और जरूरी खनिज खींचती हैं।",
                "पत्तियों के छोटे छिद्र (Stomata) हवा से कार्बन डाइऑक्साइड लेते हैं।",
                "धूप की ऊर्जा से ये सब मिलकर ग्लूकोज (भोजन) बनाते हैं और ताजी ऑक्सीजन छोड़ते हैं।"
            ],
            "indian_real_world_example": "पत्ती को अपने घर की रसोई समझिए। सूर्य की धूप गैस का चूल्हा है, पानी नल से आया, कार्बन डाइऑक्साइड कच्ची सब्जी है, और पका हुआ स्वादिष्ट खाना है ग्लूकोज, जो पूरे पौधे को ताकत देता है!",
            "key_terms": [
                {"term": "Chlorophyll (क्लोरोफिल)", "meaning": "पत्तियों का हरा रंग जो धूप को पकड़ता है।"},
                {"term": "Stomata (रंध्र)", "meaning": "पत्तियों के छोटे सांस लेने वाले छेद।"},
                {"term": "Oxygen (ऑक्सीजन)", "meaning": "जीवनदायिनी गैस जो पौधे हमें देते हैं।"}
            ],
            "follow_up_questions": [
                "यदि पौधों को धूप न मिले, तो क्या वे भोजन बना पाएंगे?",
                "पौधे दिन में ऑक्सीजन क्यों छोड़ते हैं?"
            ],
            "read_along_text": "नमस्ते! आइए समझें प्रकाश संश्लेषण यानी Photosynthesis. जैसे हमारी रसोई में खाना पकता है, वैसे ही पेड़-पौधे अपनी हरी पत्तियों में खाना बनाते हैं। वे धूप, पानी और कार्बन डाइऑक्साइड से ग्लूकोज बनाते हैं और हमारे सांस लेने के लिए स्वच्छ ऑक्सीजन छोड़ते हैं।"
        },
        "ta": {
            "topic": "ஒளிச்சேர்க்கை (Photosynthesis)",
            "simple_summary": "பச்சை தாவரங்கள் சூரிய ஒளி, நீர் மற்றும் காற்றில் உள்ள கார்பன் டை ஆக்சைடை பயன்படுத்தி தங்களுக்கு தேவையான உணவை தயாரிக்கும் முறை ஒளிச்சேர்க்கை எனப்படும்.",
            "step_by_step": [
                "இலைகளில் உள்ள குளோரோபில் (Chlorophyll) சூரிய ஒளியை ஈர்க்கிறது.",
                "வேர்கள் மண்ணிலிருந்து நீரையும் தாதுக்களையும் உறிஞ்சுகின்றன.",
                "இலையில் உள்ள நுண்ணிய துளைகள் (Stomata) காற்றில் இருந்து கார்பன் டை ஆக்சைடை உள்ளிழுக்கின்றன.",
                "சூரிய ஆற்றலால் இவை அனைத்தும் குளுக்கோஸ் உணவாக மாறி, தூய ஆக்சிஜனை வெளியிடுகின்றன."
            ],
            "indian_real_world_example": "மரத்தின் இலையை உங்கள் பாட்டியின் சமையலறை என்று கற்பனை செய்யுங்கள்! சூரிய ஒளி தான் அடுப்புத் தீ, வேர் நீர் தான் சமையல் தண்ணீர், காற்று தான் காய்கறி. சமைத்து முடித்த சுவையான உணவே குளுக்கோஸ்!",
            "key_terms": [
                {"term": "Chlorophyll (பச்சையம்)", "meaning": "சூரிய ஒளியை உறிஞ்சும் பச்சை நிறமி."},
                {"term": "Stomata (இலைத்துளை)", "meaning": "இலைகளில் வாயு பரிமாற்றம் செய்யும் துளைகள்."},
                {"term": "Oxygen (ஆக்சிஜன்)", "meaning": "நாம் சுவாசிக்க தாவரங்கள் தரும் உயிர் வாயு."}
            ],
            "follow_up_questions": [
                "தாவரங்களுக்கு சூரிய ஒளி கிடைக்கவில்லை என்றால் என்ன நடக்கும்?",
                "இரவு நேரத்தில் தாவரங்கள் ஏன் ஆக்சிஜனை வெளியிடுவதில்லை?"
            ],
            "read_along_text": "வணக்கம்! ஒளிச்சேர்க்கை பற்றி எளிமையாக தெரிந்து கொள்வோம். உங்கள் வீட்டில் சமையலறை போல, தாவரங்கள் தங்கள் இலைகளில் உணவு தயாரிக்கின்றன! சூரிய ஒளி, நீர் மற்றும் கார்பன் டை ஆக்சைடு கொண்டு குளுக்கோஸ் தயாரித்து, நாம் சுவாசிக்க சுத்தமான ஆக்சிஜனை தருகின்றன."
        },
        "te": {
            "topic": "కిరణజన్య సంయోగక్రియ (Photosynthesis)",
            "simple_summary": "మొక్కలు సూర్యరశ్మి, నీరు మరియు కార్బన్ డయాక్సైడ్ సహాయంతో తమ ఆహారాన్ని తామే తయారు చేసుకునే ప్రక్రియను కిరణజన్య సంయోగక్రియ అంటారు.",
            "step_by_step": [
                "ఆకులలోని క్లోరోఫిల్ (Chlorophyll) సూర్యరశ్మిని గ్రహిస్తుంది.",
                "వేర్లు నేల నుండి నీటిని మరియు ఖనిజాలను పీల్చుకుంటాయి.",
                "ఆకులలోని చిన్న రంధ్రాలు (Stomata) గాలి నుండి కార్బన్ డయాక్సైడ్ తీసుకుంటాయి.",
                "సూర్య శక్తితో ఇవన్నీ కలిసి గ్లూకోజ్ తయారుచేసి ఆక్సిజన్ విడుదల చేస్తాయి."
            ],
            "indian_real_world_example": "ఆకును మన ఇంటి వంటగదిలా ఊహించుకోండి. సూర్యరశ్మి గ్యాస్ స్టవ్ మంట వంటిది, నీరు నల్లా నీరు, కార్బన్ డయాక్సైడ్ కూరగాయలు. తయారైన రుచికరమైన భోజనమే గ్లూకోజ్!",
            "key_terms": [
                {"term": "Chlorophyll (పత్రహరితం)", "meaning": "సూర్యరశ్మిని పట్టుకునే ఆకుపచ్చని పదార్థం."},
                {"term": "Stomata (పత్ర రంధ్రాలు)", "meaning": "శ్వాస తీసుకోవడానికి ఆకులలో ఉండే సూక్ష్మ రంధ్రాలు."}
            ],
            "follow_up_questions": [
                "మొక్కలకు సూర్యకాంతి లేకపోతే ఆహారం తయారు చేసుకోగలవా?",
                "మొక్కలు మనకు ఏ వాయువును అందిస్తాయి?"
            ],
            "read_along_text": "నమస్కారం! కిరణజన్య సంయోగక్రియను సులభంగా అర్థం చేసుకుందాం. మన ఇంట్లో వంటగదిలాగే, మొక్కలు తమ ఆకులలో ఆహారాన్ని వండుకుంటాయి. సూర్యరశ్మి, నీరు మరియు గాలితో గ్లూకోజ్ తయారుచేసి మనం పీల్చుకోవడానికి ఆక్సిజన్ అందిస్తాయి."
        }
    },
    "newton": {
        "en": {
            "topic": "Newton's Third Law of Motion",
            "simple_summary": "For every action force in nature, there is an equal and opposite reaction force acting simultaneously on the other object.",
            "step_by_step": [
                "Forces always occur in matched pairs between two interacting bodies.",
                "Object A applies a push or pull on Object B (Action).",
                "Object B immediately applies the exact same magnitude of force back on Object A in the opposite direction (Reaction).",
                "Because they act on different objects, they do not cancel each other out!"
            ],
            "indian_real_world_example": "Think of a cricket batsman hitting a fast yorker or stepping out of a Kerala boat. When your feet push the boat backwards to jump onto the shore, the boat pushes your body forward onto dry land!",
            "key_terms": [
                {"term": "Action Force", "meaning": "The initial force exerted by the first object on the second."},
                {"term": "Reaction Force", "meaning": "The instantaneous equal force exerted back by the second object."},
                {"term": "ISRO Rocket Propulsion", "meaning": "Burning gas pushed downwards forces the rocket upwards into space."}
            ],
            "follow_up_questions": [
                "When an ISRO rocket launches from Sriharikota, what is the action and what is the reaction?",
                "If the action and reaction forces are equal, why does a gun recoil less than the speed of the bullet?"
            ],
            "read_along_text": "Hello! Newton's Third Law tells us: To every action, there is an equal and opposite reaction. When you jump forward from a rowing boat, your feet push the boat backward, and the boat pushes you forward onto the ground! That's the secret behind how birds fly, swimmers move, and ISRO rockets reach the stars."
        },
        "hi": {
            "topic": "न्यूटन का गति का तीसरा नियम (Newton's Third Law)",
            "simple_summary": "प्रकृति में प्रत्येक क्रिया (Action) के बराबर और विपरीत दिशा में एक प्रतिक्रिया (Reaction) होती है।",
            "step_by_step": [
                "बल हमेशा दो वस्तुओं के बीच जोड़े में कार्य करते हैं।",
                "पहली वस्तु दूसरी वस्तु पर एक दिशा में बल लगाती है (क्रिया)।",
                "दूसरी वस्तु तुरंत पहली वस्तु पर ठीक उतना ही बल विपरीत दिशा में लगाती है (प्रतिक्रिया)।",
                "ये दोनों बल अलग-अलग वस्तुओं पर लगते हैं, इसलिए ये एक-दूसरे को नष्ट नहीं करते।"
            ],
            "indian_real_world_example": "जब आप नाव से नदी के किनारे पर कूदते हैं, तो आपके पैर नाव को पीछे धकेलते हैं, और नाव आपके शरीर को आगे जमीन पर धकेलती है! इसी नियम से इसरो का रॉकेट उड़ता है!",
            "key_terms": [
                {"term": "Action (क्रिया)", "meaning": "पहली वस्तु द्वारा लगाया गया बल।"},
                {"term": "Reaction (प्रतिक्रिया)", "meaning": "दूसरी वस्तु द्वारा विपरीत दिशा में लगाया गया बराबर बल।"}
            ],
            "follow_up_questions": [
                "श्रीहरिकोटा से रॉकेट छोड़ते समय क्रिया और प्रतिक्रिया क्या होती है?",
                "जब हम जमीन पर चलते हैं तो क्रिया बल कहाँ लगता है?"
            ],
            "read_along_text": "नमस्ते! न्यूटन का तीसरा नियम कहता है: हर क्रिया के बराबर और विपरीत प्रतिक्रिया होती है। जब आप तैरते समय पानी को पीछे धकेलते हैं, तो पानी आपको आगे धकेलता है। इसी सिद्धांत पर हमारे रॉकेट अंतरिक्ष में उड़ान भरते हैं!"
        },
        "ta": {
            "topic": "நியூட்டனின் மூன்றாம் இயக்க விதி (Newton's Third Law)",
            "simple_summary": "ஒவ்வொரு விசைக்கும் (Action) அதற்கு சமமான மற்றும் எதிரான எதிர்விசை (Reaction) உண்டு.",
            "step_by_step": [
                "விசைகள் எப்போதுமே இரண்டு பொருட்களுக்கு இடையே ஜோடிகளாகவே செயல்படுகின்றன.",
                "முதல் பொருள் இரண்டாவது பொருள் மீது ஒரு விசையை செலுத்துகிறது (செயல்).",
                "இரண்டாவது பொருள் உடனடியாக அதே அளவு விசையை எதிர் திசையில் செலுத்துகிறது (எதிர்செயல்).",
                "இவை இரண்டும் வெவ்வேறு பொருட்களின் மீது செயல்படுவதால் ஒன்றை ஒன்று அழிப்பதில்லை."
            ],
            "indian_real_world_example": "படகிலிருந்து கரையை நோக்கி நீங்கள் குதிக்கும் போது, உங்கள் கால்கள் படகை பின்னோக்கி தள்ளும்; படகு உங்கள் உடலை முன்னோக்கி தள்ளி கரையில் சேர்க்கும்! இஸ்ரோ ராக்கெட் மேல்நோக்கி பறப்பதும் இதே விதிப்படிதான்!",
            "key_terms": [
                {"term": "Action (செயல் விசை)", "meaning": "ஒரு பொருள் மீது செலுத்தப்படும் ஆரம்ப விசை."},
                {"term": "Reaction (எதிர்விசை)", "meaning": "எதிர் திசையில் உடனடியாக கிடைக்கும் சம விசை."}
            ],
            "follow_up_questions": [
                "இஸ்ரோவின் பிஎஸ்எல்வி ராக்கெட் சீறிப்பாயும் போது செயல் எது, எதிர்செயல் எது?",
                "துப்பாக்கியால் சுடும் போது துப்பாக்கி ஏன் பின்னோக்கி உதைக்கிறது?"
            ],
            "read_along_text": "வணக்கம்! நியூட்டனின் மூன்றாம் விதி மிக அழகானது: ஒவ்வொரு செயலுக்கும் அதற்கு சமமான எதிர்செயல் உண்டு! நீங்கள் நீச்சல் அடிக்கும் போது தண்ணீரை பின்னோக்கி தள்ளுகிறீர்கள், தண்ணீர் உங்களை முன்னோக்கி செலுத்துகிறது. ராக்கெட்டுகள் விண்வெளிக்கு பறப்பதும் இதே விதியால்தான்!"
        }
    }
}

class AIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.DEFAULT_MODEL
        self.client = None
        self._init_gemini()
        
    def _init_gemini(self):
        if self.api_key:
            try:
                from google import genai
                self.client = genai.Client(api_key=self.api_key)
                print("[AI Service] Google GenAI client initialized successfully.")
            except Exception as e:
                print(f"[AI Service] Could not initialize google-genai: {e}. Will use educational fallback engine.")
                self.client = None
        else:
            print("[AI Service] GEMINI_API_KEY not set. Running in resilient interactive educational demo mode.")

    def explain_concept(
        self,
        question: str,
        language: str = "en",
        academic_level: str = "middle_school",
        subject: str = "Science",
        previous_context: Optional[List[Dict[str, str]]] = None
    ) -> Dict[str, Any]:
        """
        Generates a student-friendly explanation tailored to the academic level and Indian language.
        """
        lang_code = language.lower()
        level_desc = LEVEL_DESCRIPTIONS.get(academic_level, LEVEL_DESCRIPTIONS["middle_school"])
        lang_name = LANGUAGE_NAMES.get(lang_code, "English")
        
        # 1. Check if Gemini client is active
        if self.client and self.api_key:
            try:
                prompt = f"""
Student Question: "{question}"
Academic Level: {level_desc}
Target Language: {lang_name} ({lang_code})
Subject Area: {subject}

Explain this concept following the system instructions. Ensure the Indian real-world example is culturally natural and memorable. Return ONLY valid JSON.
"""
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                    config={
                        "system_instruction": LEARNLINGO_SYSTEM_PROMPT.format(
                            language_name=lang_name,
                            language_code=lang_code
                        ),
                        "response_mime_type": "application/json"
                    }
                )
                
                text_content = response.text.strip()
                # Parse JSON
                data = json.loads(text_content)
                data["id"] = f"exp_{uuid.uuid4().hex[:8]}"
                data["language"] = lang_code
                data["academic_level"] = academic_level
                data["question"] = question
                
                # Generate audio
                audio_url = tts_service.generate_speech_file(data.get("read_along_text", data.get("simple_summary")), lang_code)
                data["audio_url"] = audio_url
                return data
            except Exception as e:
                print(f"[AI Service] Gemini invocation failed: {e}. Falling back to knowledge engine.")

        # 2. Resilient Educational Knowledge Engine
        return self._generate_fallback_explanation(question, lang_code, academic_level, subject)

    def _generate_fallback_explanation(
        self,
        question: str,
        lang_code: str,
        academic_level: str,
        subject: str
    ) -> Dict[str, Any]:
        """
        Generates structured, high-quality pedagogical explanations for common and open queries.
        """
        q_lower = question.lower()
        
        # Check pre-seeded matches
        concept_key = None
        if any(w in q_lower for w in ["photo", "plant", "leaf", "leaves", "chlorophyll", "प्रकाश", "ஒளிச்சேர்க்கை"]):
            concept_key = "photosynthesis"
        elif any(w in q_lower for w in ["newton", "motion", "action", "reaction", "rocket", "bounce", "गति", "இயக்க"]):
            concept_key = "newton"
            
        if concept_key and concept_key in PRE_SEEDED_CONCEPTS:
            concept_dict = PRE_SEEDED_CONCEPTS[concept_key]
            # Use specific language or fallback to English
            selected_data = concept_dict.get(lang_code, concept_dict.get("en")).copy()
            selected_data["id"] = f"exp_{uuid.uuid4().hex[:8]}"
            selected_data["question"] = question
            selected_data["language"] = lang_code
            selected_data["academic_level"] = academic_level
            
            # Generate speech
            audio_url = tts_service.generate_speech_file(selected_data["read_along_text"], lang_code)
            selected_data["audio_url"] = audio_url
            return selected_data

        # Dynamic topic derivation for other questions
        clean_topic = self._extract_clean_topic(question)
        lang_name = LANGUAGE_NAMES.get(lang_code, "English")
        
        # Multi-language translations for dynamic templates
        if lang_code == "ta":
            summary = f"{clean_topic} என்பது அன்றாட வாழ்வில் நாம் காணும் ஒரு முக்கியமான கருத்தாகும். இதனை நாம் எளிய உதாரணங்களுடன் புரிந்துகொள்வோம்."
            step_1 = f"முதலில், {clean_topic} என்பதன் அடிப்படை விதியை அவதானியுங்கள்."
            step_2 = "இரண்டாவதாக, இதற்கு தேவையான காரணிகளையும் இயற்கை சக்திகளையும் ஆராயுங்கள்."
            step_3 = "மூன்றாவதாக, இதன் மூலம் ஏற்படும் மாற்றங்களையும் அறிவியல் நன்மைகளையும் கவனியுங்கள்."
            analogy = f"நம் அன்றாட வாழ்வில், சமையலறையில் டீ போடுவது போல அல்லது சைக்கிள் மிதிப்பது போல, {clean_topic} ஒரு தொடர்ச்சியான ஒழுங்குடன் செயல்படுகிறது!"
            q1 = f"{clean_topic} பற்றி உங்கள் சொந்த வார்த்தைகளில் எப்படி விவரிப்பீர்கள்?"
            q2 = f"நம் ஊரில் அல்லது வீட்டில் இதற்கு வேறு ஏதேனும் உதாரணம் பார்த்திருக்கிறீர்களா?"
            read_along = f"வணக்கம்! {clean_topic} பற்றி தெரிந்து கொள்வோம். இது நம் அன்றாட வாழ்வில் மிகவும் பயனுள்ள ஒரு எளிய அறிவியல் தத்துவம். நாம் எளிதாக புரிந்து கொள்ளும் வகையில் படிப்படியாக கற்றுக்கொள்வோம்."
        elif lang_code == "hi":
            summary = f"{clean_topic} एक बहुत ही महत्वपूर्ण और रोचक विषय है, जिसे हम अपने दैनिक जीवन में कई जगह देख सकते हैं।"
            step_1 = f"सबसे पहले, {clean_topic} के मूल सिद्धांत को पहचानें।"
            step_2 = "इसके बाद, देखें कि कौन से कारक या बल इसमें शामिल हैं।"
            step_3 = "अंत में, इसके प्रभाव और व्यावहारिक उपयोग को समझें।"
            analogy = f"जैसे क्रिकेट में गेंद को बल्ले से मारना या रसोई में प्रेशर कुकर की सीटी बजना, ठीक उसी तरह {clean_topic} भी प्राकृतिक नियमों पर काम करता है।"
            q1 = f"क्या आप {clean_topic} का कोई और घरेलू उदाहरण बता सकते हैं?"
            q2 = f"इस विषय में आपको सबसे रोचक बात क्या लगी?"
            read_along = f"नमस्ते! आइए {clean_topic} के बारे में समझें। यह हमारे आसपास की दुनिया को समझने का एक बहुत ही सुंदर और सरल तरीका है। इसे आसान कदमों में सीखते हैं।"
        elif lang_code == "te":
            summary = f"{clean_topic} అనేది మన దైనందిన జీవితంలో చాలా ముఖ్యమైన భావన. దీనిని సులభంగా అర్థం చేసుకుందాం."
            step_1 = f"మొదట, {clean_topic} యొక్క ప్రాథమిక సూత్రాన్ని గమనించండి."
            step_2 = "రెండవది, ఇందులో పాల్గొనే శక్తులను అర్థం చేసుకోండి."
            step_3 = "చివరిగా, దీని వల్ల కలిగే ఫలితాలు మరియు ప్రయోజనాలను పరిశీలించండి."
            analogy = f"మన ఇంట్లో వంట చేసే విధానం లేదా సైకిల్ తొక్కడం లాగే, {clean_topic} కూడా సహజ నియమాల ప్రకారం పనిచేస్తుంది."
            q1 = f"{clean_topic} కు సంబంధించి మీకు తెలిసిన ఉదాహరణ చెప్పండి?"
            q2 = f"ఇది మన సమాజానికి ఎలా ఉపయోగపడుతుంది?"
            read_along = f"నమస్కారం! {clean_topic} గురించి తెలుసుకుందాం. ఇది మన రోజువారీ జీవితానికి దగ్గరగా ఉండే అద్భుతమైన భావన."
        else: # Default English with Indian context
            summary = f"{clean_topic} is a fundamental concept that governs natural events and technology around us."
            step_1 = f"First, observe the core principle driving {clean_topic}."
            step_2 = "Next, examine how individual parts or forces interact with one another step-by-step."
            step_3 = "Finally, witness the practical outcome and its importance in our everyday world."
            analogy = f"Think of {clean_topic} like an Indian railway network or a cricket match: every player has a designated role, and when they coordinate seamlessly according to the rules, the whole system runs smoothly!"
            q1 = f"In your own words, how would you explain {clean_topic} to your younger sibling?"
            q2 = f"Can you think of where {clean_topic} is applied in modern Indian technology or daily home life?"
            read_along = f"Hello! Let's explore {clean_topic}. It is a wonderful topic that helps us understand how the world works. We will break it down into easy, intuitive steps with relatable examples!"

        response_data = {
            "id": f"exp_{uuid.uuid4().hex[:8]}",
            "topic": clean_topic,
            "question": question,
            "language": lang_code,
            "academic_level": academic_level,
            "simple_summary": summary,
            "step_by_step": [step_1, step_2, step_3],
            "indian_real_world_example": analogy,
            "key_terms": [
                {"term": f"{clean_topic} Core", "meaning": f"The main underlying rule that defines {clean_topic}."},
                {"term": "Practical Application", "meaning": "How this concept is used in real engineering and life."}
            ],
            "follow_up_questions": [q1, q2],
            "read_along_text": read_along
        }
        
        audio_url = tts_service.generate_speech_file(read_along, lang_code)
        response_data["audio_url"] = audio_url
        return response_data

    def simplify_further(
        self,
        topic: str,
        original_text: str,
        language: str = "en",
        academic_level: str = "primary",
        requested_aspect: str = "even_simpler"
    ) -> Dict[str, Any]:
        """
        Breaks down a concept even further with ultra-simple analogies (e.g. cricket, grandmother's kitchen).
        """
        lang_code = language.lower()
        if lang_code == "ta":
            simplified = f"{topic} என்பதை இன்னும் எளிமையாக சொல்வதென்றால்: இது ஒரு மாயாஜாலம் அல்ல, இயற்கையின் எளிய சுழற்சி! ஆரம்பத்தில் விதை விதைத்து நீர் ஊற்றுவது போல, ஒவ்வொன்றாக நடக்கும்."
            analogy = "கிரிக்கெட்டில் பந்துவீச்சாளர் பந்தை எறியும் போது, பேட்ஸ்மேன் அதனை அடித்து ரன் எடுப்பது போல எளிதான ஒரு செயல்-எதிர்செயல் நிகழ்வு!"
        elif lang_code == "hi":
            simplified = f"{topic} को और भी आसान शब्दों में कहें तो: यह कोई कठिन पहेली नहीं है, बल्कि हमारे रोज के कामों जैसा ही सीधा और सरल नियम है।"
            analogy = "जैसे क्रिकेट में बल्लेबाज गेंद को हिट करता है या माँ की रसोई में चाय उबलती है, यह ठीक उसी तरह स्वाभाविक रूप से काम करता है!"
        elif lang_code == "te":
            simplified = f"{topic} ను మరింత సరళంగా చెప్పాలంటే: ఇది ఒక సాధారణ సహజ నియమం. చిన్న పిల్లలకు కథ చెప్పినట్లు సులభంగా అర్థం చేసుకోవచ్చు."
            analogy = "మన ఇంట్లో కాఫీ తయారు చేయడం లాంటిదే ఇది కూడా!"
        else:
            simplified = f"In the simplest words possible: {topic} is just nature following a clear, orderly recipe! One thing triggers another in a reliable sequence."
            analogy = "Think of a street cricket game in your colony: when the bowler throws the ball with energy, the bat pushes it away with an equal crack! That same natural energy balance is at work here."

        audio_url = tts_service.generate_speech_file(simplified, lang_code)
        return {
            "simplified_text": simplified,
            "analogy": analogy,
            "audio_url": audio_url
        }

    def _extract_clean_topic(self, question: str) -> str:
        q = question.strip().rstrip("?").strip()
        # Remove common question prefixes
        prefixes = [
            "what is ", "what are ", "explain ", "how does ", "why do ", "how do ",
            "tell me about ", "can you explain ", "describe ", "define ",
            "என்ன ", "எப்படி ", "விளக்குக ", "क्या है ", "कैसे "
        ]
        q_clean = q
        for p in prefixes:
            if q_clean.lower().startswith(p):
                q_clean = q_clean[len(p):].strip()
                break
        return q_clean.capitalize() if q_clean else "Core Science Concept"

ai_service = AIService()
