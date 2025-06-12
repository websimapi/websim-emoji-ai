const userInput = document.getElementById('userInput');
const submitBtn = document.getElementById('submitBtn');
const responseContainer = document.getElementById('responseContainer');
const responseEl = document.getElementById('response');
const copyHint = document.querySelector('.copy-hint');

const systemPrompt = `You are an emoji bot. Your task is to respond to the user's message using ONLY emojis.
Respond directly with JSON, following this JSON schema, and no other text.
{
  "emojis": "string"
}

The "emojis" field should be a sequence of emojis that creatively and accurately represents the user's text. Keep the emoji sequence concise but expressive.
Do not use any words, letters, or numbers in the "emojis" field. Only emojis.
If the user's input is unclear or cannot be represented by emojis, return an appropriate thinking or questioning emoji like 🤔 or ❓ in the "emojis" field.`;

async function getEmojiResponse() {
    const text = userInput.value.trim();
    if (!text) return;

    responseEl.textContent = '🤔...';
    responseEl.classList.add('placeholder');
    copyHint.classList.remove('visible');
    submitBtn.disabled = true;

    try {
        const userMessage = { role: "user", content: text };

        const completion = await websim.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                userMessage
            ],
            json: true,
        });
        
        const result = JSON.parse(completion.content);
        const emojiResponse = result.emojis;
        
        responseEl.textContent = emojiResponse;
        responseEl.classList.remove('placeholder');
        copyHint.classList.add('visible');

    } catch (error) {
        console.error("Error fetching emoji response:", error);
        responseEl.textContent = '😢 Oops! Something went wrong.';
        responseEl.classList.add('placeholder');
    } finally {
        submitBtn.disabled = false;
        userInput.value = '';
    }
}

function copyToClipboard() {
    if (responseEl.classList.contains('placeholder') || !responseEl.textContent) {
        return;
    }

    const originalText = responseEl.textContent;
    navigator.clipboard.writeText(originalText).then(() => {
        responseEl.textContent = 'Copied!';
        responseEl.style.transform = 'scale(1.1)';
        setTimeout(() => {
            responseEl.textContent = originalText;
            responseEl.style.transform = 'scale(1)';
        }, 1200);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        alert('Failed to copy emojis.');
    });
}

submitBtn.addEventListener('click', getEmojiResponse);
userInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        getEmojiResponse();
    }
});
responseContainer.addEventListener('click', copyToClipboard);