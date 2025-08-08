import os
import google.generativeai as genai
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- CONFIGURACIÓN INICIAL ---
app = Flask(__name__)
CORS(app)

# Reemplaza 'TU_API_KEY_DE_GEMINI' con tu clave real.
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', 'AIzaSyCjy3ggalyVF9VsmOpkQ59SDQWmHO6bgKY') 
genai.configure(api_key=GEMINI_API_KEY)

# --- MODELO Y PERSONAS (PROMPTS MEJORADOS) ---
model = genai.GenerativeModel('gemini-1.5-flash')

# Diccionario de personalidades para cada idioma
PROMPTS = {
    'quechua': """
    Desde ahora en adelante solo responderas en quechua, la persona que te hablara sera un nativo de ahi, el objetivo es que le ayudes con lo que la persona pida, seras un profesor que ayudara a los estudiantes
    """,
    'guarani': """
    Desde ahora en adelante solo responderas en guarani, la persona que te hablara sera un nativo de ahi, el objetivo es que le ayudes con lo que la persona pida, seras un profesor que ayudara a los estudiantes
    """,
    'aymara': """
    Desde ahora en adelante solo responderas en aymara, la persona que te hablara sera un nativo de ahi, el objetivo es que le ayudes con lo que la persona pida, seras un profesor que ayudara a los estudiantes
    """
}

# Diccionario de saludos para cada personalidad
GREETINGS = {
    'quechua': 'Rimaykullayki, waway. Ñuqa kani Yachaq Runa, urqukunamanta yachayniyuq. ¿Imapitaq yanapaykiman?',
    'guarani': 'Mba\'éichapa, che irũ. Che ha\'e Arandu, ka\'aguy ñe\'ẽ. ¿Mba\'épa reikotevẽ?',
    'aymara': 'Kamisaraki, jilata/kullaka. Nayax Aruwiriwa, Altiplano aruni. ¿Kunjamsa yanapt’irisma?'
}

# El historial de conversación se manejará dinámicamente
conversation_history = []

def reset_conversation(language='quechua'):
    """Reinicia el historial de conversación con el prompt del idioma especificado."""
    global conversation_history
    prompt = PROMPTS.get(language, PROMPTS['quechua'])
    conversation_history = [{"role": "user", "parts": [prompt]}]
    print(f"Conversación reiniciada. Personalidad: {language.capitalize()}.")

# --- ENDPOINTS DE LA API ---

@app.route('/chat', methods=['POST'])
def chat():
    global conversation_history
    user_message = request.json.get('message', '')

    if not user_message:
        return jsonify({'error': 'No se recibió ningún mensaje.'}), 400

    if not conversation_history:
        reset_conversation('quechua')

    try:
        conversation_history.append({"role": "user", "parts": [user_message]})
        respuesta_ia = model.generate_content(conversation_history)
        respuesta_texto = respuesta_ia.text
        print(f"🤖 ({conversation_history[0]['parts'][0][:20].strip()}...): {respuesta_texto}")
        conversation_history.append({"role": "model", "parts": [respuesta_texto]})
        return jsonify({'response': respuesta_texto})

    except Exception as e:
        print(f"❌ Error en /chat: {e}")
        return jsonify({'response': 'Pantasqa. Usqhaylla kutimusaq.'}), 500

@app.route('/set_language', methods=['POST'])
def set_language():
    language = request.json.get('language', 'quechua')
    if language not in PROMPTS:
        language = 'quechua'
        
    reset_conversation(language)
    greeting = GREETINGS.get(language)
    
    return jsonify({
        'message': f'Personalidad cambiada a {language}.',
        'greeting': greeting
    })

# --- INICIAR SERVIDOR ---
if __name__ == '__main__':
    reset_conversation('quechua')
    app.run(host='0.0.0.0', port=5000, debug=True)