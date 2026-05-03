let prompt = document.querySelector("#promt");
let chatContainer = document.querySelector(".chat-container");
let imagebtn = document.querySelector("#image");
let imageinput = document.querySelector("#image input");
const Api_Url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyBe5NSneUVuWyn2vVAmpy6t0F1U_ygisuQ`;
let user = {
    message: null,
    file: {
        mime_type: null,
        data: null,
    },
};
async function generateResponse(aiChatBox) {
    let text = aiChatBox.querySelector(".ai-chat-area");
    let partsArray = [];
    if (user.message) {
        partsArray.push({
            text: user.message,
        });
    }
    if (user.file.data) {
        partsArray.push({
            inline_data: {
                mime_type: user.file.mime_type,
                data: user.file.data,
            },
        });
    }
    let RequestOption = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [
                {
                    parts: partsArray,
                },
            ],
        }),
    };
    try {
        let response = await fetch(Api_Url, RequestOption);
        let data = await response.json();

        if (data.error) {
            throw new Error(data.error.message);
        }

        let apiResponse = data.candidates[0].content.parts[0].text
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .trim();
        text.innerHTML = apiResponse;
    } catch (error) {
        console.log(error);
        text.innerHTML = "Error: " + (error.message || "Invalid API response");
    } finally {
        chatContainer.scrollTo({
            top: chatContainer.scrollHeight,
            behavior: "smooth",
        });
        // Clear the attached image so it is only used once
        user.file = { mime_type: null, data: null };
        imageinput.value = "";
        prompt.placeholder = "Message....";
        imagebtn.style.color = "";
    }
}
function createChatBox(html, classes) {
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}
function handlechatResponse(message) {
    user.message = message;
    let html = `
    <img src="user.png" id="userImage" width="50">
    <div class="user-chat-area">
    ${user.message}
    ${user.file.data
            ? `<br><img src="data:${user.file.mime_type};base64,${user.file.data}" width="150" style="border-radius:10px;">`
            : ""
        }
    </div>
`;
    prompt.value = "";
    let userChatBox = createChatBox(html, "user-chat-box");
    chatContainer.appendChild(userChatBox);
    chatContainer.scrollTo({
        top: chatContainer.scrollHeight,
        behavior: "smooth",
    });
    setTimeout(() => {
        let botHTML = `
    <img src="ai.png" id="aiImage" width="30">
    <div class="ai-chat-area">
        <img src="loading.webp" class="load" width="50px">
    </div>
    `;
        let aiChatBox = createChatBox(botHTML, "ai-chat-box");
        chatContainer.appendChild(aiChatBox);
        chatContainer.scrollTo({
            top: chatContainer.scrollHeight,
            behavior: "smooth",
        });
        generateResponse(aiChatBox);
    }, 600);
}
prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        handlechatResponse(prompt.value);
    }
});
imageinput.addEventListener("change", (e) => {
    const file = imageinput.files[0];
    if (!file) return;
    let reader = new FileReader();
    reader.onload = (event) => {
        let base64String = event.target.result.split(",")[1];
        user.file.mime_type = file.type;
        user.file.data = base64String;

        // Show visual indication that the image is attached
        prompt.placeholder = "Image attached. Type message...";
        imagebtn.style.color = "#00c6ff"; // Optional: changing color slightly to indicate attachment
    };
    reader.readAsDataURL(file);
});
imagebtn.addEventListener("click", () => {
    imagebtn.querySelector("input").click();
});
