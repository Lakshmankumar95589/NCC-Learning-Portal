
const token = localStorage.getItem("token");

// Check Login
if (!token) {
    alert("Please login first!");
    window.location.href = "login.html";
}

// Load Mock Test History
async function loadMockHistory() {
    const table = document.getElementById("historyTable");

    try {
        const response = await fetch("/api/mock/history", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load history");
        }

        const history = data.history || [];

        // Load Chapter Names
        const chapterResponse = await fetch("/api/mock/chapters", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const chapterData = await chapterResponse.json();

        if (!chapterResponse.ok || !chapterData.success) {
            throw new Error("Unable to load chapter details");
        }

        const chapterMap = {};

        (chapterData.chapters || []).forEach(chapter => {
            chapterMap[chapter.chapter_id] = chapter.chapter_title;
        });

        // Total Tests
        document.getElementById("totalTests").textContent =
            history.length;

        // Average Percentage
        const average = history.length
            ? history.reduce(
                (sum, item) => sum + Number(item.percentage || 0), 0
              ) / history.length
            : 0;

        document.getElementById("averagePercentage").textContent =
            average.toFixed(2) + "%";

        // Best Score
        const best = history.length
            ? Math.max(...history.map(item => Number(item.percentage || 0)))
            : 0;

        document.getElementById("bestScore").textContent =
            best.toFixed(2) + "%";

        // Display History
        table.innerHTML = "";

        if (history.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="8" class="empty">
                        No Mock Test History Found
                    </td>
                </tr>
            `;
            return;
        }

        history.forEach(item => {
            const date = item.created_at
                ? new Date(item.created_at).toLocaleString("en-IN")
                : "N/A";

            const chapterName =
                chapterMap[item.chapter_id] || "Chapter " + item.chapter_id;

            const row = document.createElement("tr");

            const values = [
                date,
                item.certificate_type,
                chapterName,
                item.attempted_questions,
                item.correct_answers,
                item.wrong_answers,
                item.score + "/" + item.total_questions,
                Number(item.percentage).toFixed(2) + "%"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "N/A";
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch (error) {
        console.error("History Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    Unable to load test history. Please refresh the page.
                </td>
            </tr>
        `;
    }
}

// Start
if (token) {
    loadMockHistory();
}
