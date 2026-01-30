const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

const API_ENDPOINT = '/api/chat';
const THINKING_MESSAGE = 'Thinking...';
const ERROR_MESSAGE = 'Sorry, no response received.';

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat
  appendMessage('user', userMessage);
  input.value = '';

  // Add temporary "Thinking..." message
  const thinkingElement = appendMessage('bot', THINKING_MESSAGE);

  try {
    // Prepare the request payload matching backend spec
    const payload = {
      conversation: [
        {
          role: 'user',
          text: userMessage
        }
      ]
    };

    // Make POST request to backend
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    // Check if response is OK
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    // Parse the JSON response
    const data = await response.json();

    // Validate that result property exists
    if (!data.result) {
      throw new Error('No result in response');
    }

    // Replace "Thinking..." with actual bot response
    thinkingElement.textContent = data.result;

  } catch (error) {
    // Log error for debugging
    console.error('Chat error:', error);

    // Replace "Thinking..." with error message
    thinkingElement.textContent = ERROR_MESSAGE;
  }
});

/**
 * Appends a message to the chat box
 * @param {string} sender - 'user' or 'bot'
 * @param {string} text - Message content
 * @returns {HTMLElement} - The created message element
 */
function appendMessage(sender, text) {
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', sender);
  messageDiv.textContent = text;
  chatBox.appendChild(messageDiv);
  
  // Auto-scroll to bottom to show latest message
  chatBox.scrollTop = chatBox.scrollHeight;

  return messageDiv;
}
