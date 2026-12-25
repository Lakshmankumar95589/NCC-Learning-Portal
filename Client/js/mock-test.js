
// NCC Learning Portal - Dynamic Chapter-wise Mock Test

let questions = [];
let currentQuestion = 0;
let answers = {};

const token = localStorage.getItem("token");

// Get Chapter ID from URL
const urlParams = new URLSearchParams(window.location.search);
const chapterId = Number(urlParams.get("chapterId"));

// Check Login
if (!token) {
    alert("Please login first!");
    window.location.href = "login.html";
}

// Validate Chapter ID
if (!Number.isInteger(chapterId) || chapterId <= 0) {
    alert("Invalid Chapter Selection!");
    window.location.href = "mock-chapters.html";
}

// Load Questions
async function loadQuestions() {

    try {

        const response = await fetch(
            `/api/mock/questions/${chapterId}`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load questions");
        }

        questions = data.questions;

        if (questions.length === 0) {
            document.getElementById("questionText").textContent =
                "No questions available for this chapter.";

            document.getElementById("questionNumber").textContent = "";
            document.querySelector(".buttons").style.display = "none";
            return;
        }

        // Randomize question order
        questions.sort(() => Math.random() - 0.5);

        // Display total questions
        document.querySelector(".header p").textContent =
            `${data.total_questions} Questions | All Questions Included`;

        showQuestion();

    } catch (error) {

        console.error("Mock Test Error:", error);

        document.getElementById("questionText").textContent =
            "Unable to load questions. Please try again.";

    }
}


// Display Question
function showQuestion() {

    const question = questions[currentQuestion];

    document.getElementById("questionNumber").textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    document.getElementById("questionText").textContent =
        question.question;

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";

    ["A", "B", "C", "D"].forEach(option => {

        const label = document.createElement("label");
        label.className = "option";

        const radio = document.createElement("input");

        radio.type = "radio";
        radio.name = "answer";
        radio.value = option;

        radio.checked = answers[question.id] === option;

        radio.addEventListener("change", () => {
            answers[question.id] = option;
        });

        label.appendChild(radio);

        label.appendChild(
            document.createTextNode(
                " " + question["option_" + option.toLowerCase()]
            )
        );

        optionsDiv.appendChild(label);

    });

    document.getElementById("previousBtn").disabled =
        currentQuestion === 0;

    document.getElementById("nextBtn").hidden =
        currentQuestion === questions.length - 1;

    document.getElementById("submitBtn").hidden =
        currentQuestion !== questions.length - 1;

    const progress =
        ((currentQuestion + 1) / questions.length) * 100;

    document.getElementById("progressBar").style.width =
        progress + "%";
}


// Previous Question
function previousQuestion() {

    if (currentQuestion > 0) {
        currentQuestion--;
        showQuestion();
    }

}


// Next Question
function nextQuestion() {

    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        showQuestion();
    }

}


// Submit Mock Test
async function submitTest() {

    const confirmSubmit = confirm(
        "Are you sure you want to submit the test?"
    );

    if (!confirmSubmit) {
        return;
    }

    try {

        const response = await fetch("/api/mock/submit", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                chapter_id: chapterId,
                answers: answers
            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || "Submission failed");
            return;
        }

        document.getElementById("testArea").style.display = "none";

        const resultDiv = document.getElementById("result");
        resultDiv.style.display = "block";

        document.getElementById("score").textContent =
            `${data.score} / ${data.total_questions}`;

        document.getElementById("percentage").textContent =
            `Percentage: ${data.percentage}%`;

        resultDiv.innerHTML += `
            <p>Attempted: ${data.attempted_questions}</p>
            <p>Correct: ${data.correct_answers}</p>
            <p>Wrong: ${data.wrong_answers}</p>
            <p>Unattempted: ${data.unattempted_questions}</p>
            <br>
            <a href="mock-chapters.html"
               style="display:inline-block;padding:12px 20px;background:#304b2b;color:white;text-decoration:none;border-radius:7px;">
               Back to Chapters
            </a>
            <a href="mock-history.html"
               style="display:inline-block;padding:12px 20px;background:#d6ae42;color:#263322;text-decoration:none;border-radius:7px;margin-left:8px;">
               View History
            </a>
        `;

    } catch (error) {

        console.error("Submit Error:", error);
        alert("Connection Failed. Please try again.");

    }

}


// Start Mock Test
if (token && Number.isInteger(chapterId) && chapterId > 0) {
    loadQuestions();
}
