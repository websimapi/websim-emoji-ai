const userInput = document.getElementById('userInput');
const submitBtn = document.getElementById('submitBtn');
const responseContainer = document.getElementById('responseContainer');
const responseEl = document.getElementById('response');
const copyHint = document.querySelector('.copy-hint');

const conversationHistory = [{
    role: "system",
    content: "You are an emoji bot. Your task is to respond to the user's message using ONLY emojis. Do not use any words, letters, or numbers. Your response should be a sequence of emojis that creatively and accurately represents the user's text. Keep the emoji sequence concise but expressive."
}];

async function getEmojiResponse() {
    const text = userInput.value.trim();
    if (!text) return;

    responseEl.textContent = '🤔...';
    responseEl.classList.add('placeholder');
    copyHint.classList.remove('visible');
    submitBtn.disabled = true;

    try {
        const userMessage = { role: "user", content: text };
        
        // Use a limited history to keep context but not grow indefinitely
        const messages = [...conversationHistory.slice(-5), userMessage];

        const completion = await websim.chat.completions.create({
            messages: messages,
        });
        
        const emojiResponse = completion.content;
        responseEl.textContent = emojiResponse;
        responseEl.classList.remove('placeholder');
        copyHint.classList.add('visible');
        
        // Add the latest interaction to history
        conversationHistory.push(userMessage);
        conversationHistory.push(completion);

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

