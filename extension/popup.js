function updateUI(email) {
    if (email) {
        document.getElementById("login-view").style.display = "none";
        document.getElementById("dashboard").style.display = "block";
        document.getElementById("user-email").innerText = email;
    }
}

document.addEventListener("DOMContentLoaded", function () {
  // Check if already connected
  chrome.identity.getAuthToken({ interactive: false }, function (token) {
    if (token) {
      fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
        headers: { Authorization: "Bearer " + token }
      })
      .then(res => res.json())
      .then(data => updateUI(data.emailAddress));
    }
  });

  const button = document.getElementById("login");
  button.addEventListener("click", function () {
    chrome.identity.getAuthToken({ interactive: true }, function (token) {
      if (chrome.runtime.lastError) {
        const errorMsg = chrome.runtime.lastError.message;
        console.error("Auth Error:", errorMsg);
        document.getElementById("status").innerText = "Auth Error: " + errorMsg;
        return;
      }

      fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
        headers: {
          Authorization: "Bearer " + token
        }
      })
      .then(res => res.json())
      .then(data => {
        updateUI(data.emailAddress);
      })
      .catch(err => {
        console.error("Fetch Error:", err);
        document.getElementById("status").innerText = "Fetch Error: " + err.message;
      });
    });
  });
});