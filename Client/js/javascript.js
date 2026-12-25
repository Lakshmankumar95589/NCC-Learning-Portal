
// NCC Learning Portal - Student Registration

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const full_name = document.getElementById("full_name").value.trim();
        const email = document.getElementById("email").value.trim();
        const mobile = document.getElementById("mobile").value.trim();
        const certificate_type = document.getElementById("certificate_type").value;
        const password = document.getElementById("password").value;
        const confirm_password = document.getElementById("confirm_password").value;

        if (password !== confirm_password) {
            alert("Passwords do not match!");
            return;
        }

        const studentData = {
            full_name,
            email,
            mobile,
            certificate_type,
            password
        };

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

            const result = await response.json();

            if (result.success) {
                alert("Registration Successful!");

                registerForm.reset();

                window.location.href = "login.html";
            } else {
                alert(result.message || "Registration Failed!");
            }

        } catch (error) {
            console.error("Registration Error:", error);
            alert("Server connection failed. Please try again.");
        }
    });
}



// ===================================
// STUDENT LOGIN
// ===================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {

            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const result = await response.json();

            if (result.success) {

                // Save login information
                localStorage.setItem("token", result.token);

                localStorage.setItem(
                    "student",
                    JSON.stringify(result.student)
                );

                alert("Login Successful! Welcome " + result.student.full_name);

                // Role-based dashboard redirect
                if (result.student.role === "Admin") {
                    window.location.href = "admin-dashboard.html";
                } else {
                    window.location.href = "dashboard.html";
                }

            } else {

                alert(result.message || "Login Failed!");

            }

        } catch (error) {

            console.error("Login Error:", error);

            alert("Server connection failed!");

        }

    });

}
