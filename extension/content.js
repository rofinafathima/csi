function getEmailData() {
    let emailBody = document.querySelector(".a3s");
    let attachments = [];
    
    // Gmail attachment names usually are in elements with class 'aYw' (for icons) or inside 'div' with 'aria-label'
    let attachmentElements = document.querySelectorAll(".aYw span, .a6U [download], [aria-label*='Attachment:']");
    attachmentElements.forEach(el => {
        let name = el.innerText || el.getAttribute("aria-label") || el.getAttribute("download");
        if (name && !attachments.includes(name)) {
            attachments.push(name);
        }
    });

    return {
        text: emailBody ? emailBody.innerText : "",
        attachments: attachments
    };
}

setInterval(() => {
    let data = getEmailData();

    if (data.text || data.attachments.length > 0) {
        fetch("http://localhost:5000/scan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(data => {
            // Remove previous alerts
            let existingAlert = document.getElementById("threat-detector-alert");
            if (existingAlert) existingAlert.remove();

            let isMalicious = data.result === "malicious";
            let color = isMalicious ? "#ff4d4d" : "#28a745";
            let border = isMalicious ? "#800000" : "#1e7e34";
            let icon = isMalicious ? "⚠️" : "✔️";
            let title = isMalicious ? "Suspicious Email Detected!" : "Email Verified Safe";

            let alertDiv = document.createElement("div");
            alertDiv.id = "threat-detector-alert";
            alertDiv.innerHTML = `
                <div style="position: fixed; top: 20px; right: 20px; z-index: 9999; background: ${color}; color: white; padding: 15px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); font-family: sans-serif; display: flex; align-items: center; border-left: 5px solid ${border}; max-width: 350px;">
                    <span style="font-size: 20px; margin-right: 15px;">${icon}</span>
                    <div style="flex: 1;">
                        <strong style="display: block; font-size: 14px;">${title}</strong>
                        <p style="margin: 5px 0 0; font-size: 12px; opacity: 0.9; line-height: 1.4;">
                            <strong>Summary:</strong> ${data.summary}
                        </p>
                    </div>
                    <span style="margin-left: 15px; cursor: pointer; font-weight: bold; font-size: 18px;" onclick="this.parentElement.parentElement.remove()">×</span>
                </div>
            `;
            document.body.appendChild(alertDiv);
            
            // Auto-remove after 8 seconds
            setTimeout(() => {
                if (alertDiv.parentElement) alertDiv.remove();
            }, 8000);
        })
        .catch(err => console.error("Detection Error:", err));
    }
}, 5000);