console.log("JavaScript is connected!");

const addStudentBtn = document.getElementById("addStudentBtn");
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const formMessage = document.getElementById("formMessage");
const searchInput = document.getElementById("searchInput");

if (addStudentBtn) {
    addStudentBtn.addEventListener("click", function() {
        if (!studentForm) return;
        studentForm.hidden = !studentForm.hidden;
        if (!studentForm.hidden) {
            studentForm.querySelector("input").focus();
        }
    });
}

async function loadStudents() {
    if (!studentTable) return;

    try {
        const response = await fetch("index.php", {
            headers: { "Accept": "application/json" }
        });
        if (!response.ok) throw new Error("Unable to load students.");

        const students = await response.json();
        renderStudents(students);
    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.className = "error";
    }
}

function renderStudents(students) {
    studentTable.innerHTML = "";

    students.forEach(function(student) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${escapeHtml(student.id)}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.roll_no)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.department)}</td>
            <td>${escapeHtml(student.semester)}</td>
            <td>-</td>
        `;
        studentTable.appendChild(row);
    });
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value == null ? "" : value;
    return element.innerHTML;
}

if (studentForm) {
    studentForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const submitButton = studentForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        formMessage.textContent = "";
        formMessage.className = "";

        try {
            const response = await fetch("add_student.php", {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "X-Requested-With": "XMLHttpRequest"
                },
                body: new FormData(studentForm)
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || "Unable to add student.");
            }

            formMessage.textContent = "Student added successfully!";
            formMessage.className = "success";
            studentForm.reset();
            studentForm.hidden = true;
            await loadStudents();
        } catch (error) {
            formMessage.textContent = error.message;
            formMessage.className = "error";
        } finally {
            submitButton.disabled = false;
        }
    });
}

if (searchInput) {
    searchInput.addEventListener("input", async function() {
        const response = await fetch("index.php", {
            headers: { "Accept": "application/json" }
        });
        if (!response.ok) return;

        const students = await response.json();
        const query = searchInput.value.toLowerCase();
        renderStudents(students.filter(function(student) {
            return Object.values(student).some(function(value) {
                return String(value).toLowerCase().includes(query);
            });
        }));
    });
}

loadStudents();