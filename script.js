document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    
    const pdfButtons = [
        document.getElementById('pdf-btn-1'),
        document.getElementById('pdf-btn-2'),
        document.getElementById('pdf-btn-3'),
        document.getElementById('pdf-btn-4'),
        document.getElementById('pdf-btn-5'),
        document.getElementById('pdf-btn-6')
    ];
    
    const apiBaseUrl = 'http://127.0.0.1:5000';

    // Objeto con los textos para cada botón en cada idioma
    
    const PDF_BUTTON_TEXTS = {
        'quechua': ['ñawrayupa 1', 'lteratura', 'ñawrayupa 2', 'Tiyana Yachay', 'ñawrayupa 3', 'musikumanta willakuy'],
        'guarani': ['tekovekuaaty 1', 'ñe ẽ', 'tekovekuaaty 2', 'embiaporo i ñe ẽ rehegua 1', '', 'embiaporo i ñe ẽ rehegua 2'],
        'aymara': ['yatichäw 1', '', 'yatichäw 2', '', 'yatichäw 3', '']
    };

    // 👈 AQUÍ: Objeto con las RUTAS de los PDF para cada botón y cada idioma
    const PDF_BUTTON_PATHS = {
        'quechua': [
            'PDF/Quechua/mate1quechua.pdf',
            'PDF/Quechua/literatura.pdf',
            'PDF/Quechua/mate2quechua.pdf',
            'PDF/Quechua/tablaperiodica.pdf',
            'PDF/Quechua/mate3quechua.pdf',
            'PDF/Quechua/historiamusical.pdf'
        ],
        'guarani': [
            'PDF/Guarani/bio1.pdf',
            'PDF/Guarani/leng.pdf',
            'PDF/Guarani/bio2.pdf',
            'PDF/Guarani/ejleng1.pdf',
            'documentos/guarani_ayuda5.pdf',
            'PDF/Guarani/ejleng2.pdf'
        ],
        'aymara': [
            'PDF/Aymara/1.pdf',
            'documentos/aymara_ayuda2.pdf',
            'PDF/Aymara/2.pdf',
            'documentos/aymara_ayuda4.pdf',
            'PDF/Aymara/3.pdf',
            'documentos/aymara_ayuda6.pdf'
        ]
    };
    
    function addMessage(sender, message) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
        messageDiv.textContent = message;
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function sendMessage() {
        const message = userInput.value.trim();
        if (!message) return;

        addMessage('user', message);
        userInput.value = '';
        userInput.disabled = true;
        sendButton.disabled = true;

        try {
            const response = await fetch(`${apiBaseUrl}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: message })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            addMessage('bot', data.response);

        } catch (error) {
            console.error('❌ Error al conectar con el servidor:', error);
            addMessage('bot', 'Pantasqa. Puririchu atinichu kunan. Usqhaylla kutimusaq.');
        } finally {
            userInput.disabled = false;
            sendButton.disabled = false;
            userInput.focus();
        }
    }

    window.changeLanguage = async function(language) {
        
        console.log(`Cambiando idioma a: ${language}`);
        
        chatBox.innerHTML = '';
        addMessage('bot', 'Aguarde un momento, estoy cambiando de idioma...');

        try {
            const response = await fetch(`${apiBaseUrl}/set_language`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language: language })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Respuesta del servidor:", data.message);

            chatBox.innerHTML = '';
            addMessage('bot', data.greeting);
            
            const texts = PDF_BUTTON_TEXTS[language];
            const paths = PDF_BUTTON_PATHS[language]; // 👈 Obtenemos las rutas del idioma
            
            pdfButtons.forEach((button, index) => {
                if (button) {
                    button.textContent = texts[index]; // Actualizamos el texto
                    button.href = paths[index];         // 👈 Actualizamos el enlace (href)
                }
            });
        
        } catch (error) {
            console.error('❌ Error al cambiar de idioma:', error);
            chatBox.innerHTML = '';
            addMessage('bot', 'Pantasqa. Manam atinichu wakmanta rimayta.');
        }
    }
    
    sendButton.addEventListener('click', sendMessage);
    userInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            sendMessage();
        }
    });

    changeLanguage('quechua');
});