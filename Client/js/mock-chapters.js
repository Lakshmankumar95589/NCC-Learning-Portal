
// NCC Learning Portal - Chapter-wise Mock Test Selection

const token = localStorage.getItem("token");

const chapterGrid = document.getElementById("chapterGrid");
const message = document.getElementById("message");
const certificateInfo = document.getElementById("certificateInfo");

// Check Student Login
if (!token) {
    window.location.href = "login.html";
}

// Load Available Chapters
async function loadChapters() {

    try {

        const response = await fetch("/api/mock/chapters", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load chapters");
        }

        certificateInfo.textContent =
            "NCC " + result.certificate_type + " Certificate";

        chapterGrid.innerHTML = "";

        if (result.chapters.length === 0) {
            message.textContent = "No chapters available.";
            return;
        }

        const availableChapters = result.chapters.filter(
            chapter => Number(chapter.total_questions) > 0
        );

        message.style.display = "none";

        if (availableChapters.length === 0) {
            message.style.display = "block";
            message.textContent =
                "Mock test questions are not available yet.";
            return;
        }

        availableChapters.forEach(chapter => {

            const card = document.createElement("div");
            card.className = "chapter-card";

            const number = document.createElement("div");
            number.className = "chapter-number";
            number.textContent = "CHAPTER " + chapter.chapter_number;

            const title = document.createElement("h3");
            title.textContent = chapter.chapter_title;

            const count = document.createElement("p");
            count.className = "question-count";
            count.textContent =
                chapter.total_questions + " Questions Available";

            const startButton = document.createElement("a");
            startButton.className = "start-btn";
            startButton.textContent = "Start Mock Test";

            startButton.href =
                "mock-test.html?chapterId=" + chapter.chapter_id;

            card.appendChild(number);
            card.appendChild(title);
            card.appendChild(count);
            card.appendChild(startButton);

            chapterGrid.appendChild(card);

        });

    } catch (error) {

        console.error("Chapter Loading Error:", error);

        message.style.display = "block";
        message.textContent =
            "Unable to load chapters. Please login again.";

        if (error.message.includes("token") ||
            error.message.includes("expired") ||
            error.message.includes("denied")) {

            localStorage.removeItem("token");
            localStorage.removeItem("student");

            window.location.href = "login.html";
        }
    }
}

loadChapters();
