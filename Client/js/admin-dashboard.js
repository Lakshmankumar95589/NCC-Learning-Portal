const token = localStorage.getItem("token");
const student = JSON.parse(localStorage.getItem("student") || "{}");

// Check Admin Login
if (!token || student.role !== "Admin") {
    window.location.href = "login.html";
}

// Logout
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    window.location.href = "login.html";
}

// Load Admin Dashboard
async function loadAdminDashboard() {
    try {
        const headers = {
            "Authorization": "Bearer " + token
        };

        // Load Statistics and Students
        const [overviewResponse, studentsResponse] =
            await Promise.all([
                fetch("/api/admin/overview", { headers }),
                fetch("/api/admin/students", { headers })
            ]);

        if (overviewResponse.status === 403 ||
            studentsResponse.status === 403 ||
            overviewResponse.status === 401 ||
            studentsResponse.status === 401) {
            alert("Admin access required!");
            localStorage.removeItem("token");
            localStorage.removeItem("student");
            window.location.href = "login.html";
            return;
        }

        const overview = await overviewResponse.json();
        const studentData = await studentsResponse.json();

        if (!overviewResponse.ok || !overview.success ||
            !studentsResponse.ok || !studentData.success) {
            throw new Error("Unable to load admin data");
        }

        const students = overview.students;
        const tests = overview.tests;

        // Student Statistics
        document.getElementById("totalStudents").textContent =
            students.total_students || 0;

        document.getElementById("aStudents").textContent =
            students.a_students || 0;

        document.getElementById("bStudents").textContent =
            students.b_students || 0;

        document.getElementById("cStudents").textContent =
            students.c_students || 0;

        // Mock Test Statistics
        document.getElementById("testStudents").textContent =
            tests.test_students || 0;

        // Study Tracking Not Yet Implemented
        document.getElementById("studiedStudents").textContent =
            "Coming Soon";

        // Student Table
        const table = document.getElementById("studentTable");
        table.innerHTML = "";

        if (studentData.students.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">No Students Registered Yet</td>
                </tr>
            `;
            return;
        }

        studentData.students.forEach(student => {

            const row = document.createElement("tr");

            const values = [
                student.id,
                student.full_name,
                student.email,
                student.mobile || "N/A",
                student.certificate_type,
                student.created_at
                    ? new Date(student.created_at).toLocaleDateString("en-IN")
                    : "N/A"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error);

        alert("Unable to load Admin Dashboard. Please try again.");
    }
}

// Start Dashboard
if (token && student.role === "Admin") {
    loadAdminDashboard();
}