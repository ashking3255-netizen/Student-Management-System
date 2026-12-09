const STORAGE_KEY = "student-management-records";

const addStudentBtn = document.getElementById("addStudentBtn");
const clearStudentsBtn = document.getElementById("clearStudentsBtn");
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const formMessage = document.getElementById("formMessage");
const searchInput = document.getElementById("searchInput");

function getStudents() {
    const savedStudents = localStorage.getItem(STORAGE_KEY);
    return savedStudents ? JSON.parse(savedStudents) : [];
}

function showError(message) {
    formMessage.textContent = message;
    formMessage.className = "error";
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
            <td></td>
        `;
        const actionsCell = row.lastElementChild;
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.studentId = String(student.id);
        deleteButton.setAttribute("aria-label", "Delete " + student.name);
        actionsCell.appendChild(deleteButton);
        studentTable.appendChild(row);
    });
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value == null ? "" : value;
    return element.innerHTML;
}

function refreshStudents() {
    try {
        const students = getStudents();
        const query = searchInput.value.trim().toLowerCase();
        renderStudents(students.filter(function(student) {
            return Object.values(student).some(function(value) {
                return String(value).toLowerCase().includes(query);
            });
        }));
    } catch (error) {
        showError("Unable to read saved student records in this browser.");
    }
}

function deleteStudent(studentId) {
    if (!window.confirm("Delete this student record? This cannot be undone.")) {
        return;
    }

    function clearAllStudents() {
        try {
            if (!getStudents().length) {
                showError("There are no student records to delete.");
                return;
            }

            if (!window.confirm("Delete all student records? This cannot be undone.")) {
                return;
            }

            localStorage.removeItem(STORAGE_KEY);
            formMessage.textContent = "All student records deleted successfully.";
            formMessage.className = "success";
            refreshStudents();
        } catch (error) {
            showError("Unable to delete student records in this browser.");
        }
    }

    try {
        const students = getStudents();
        const remainingStudents = students.filter(function(student) {
            return String(student.id) !== studentId;
        });

        if (remainingStudents.length === students.length) {
            showError("That student record could not be found.");
            return;
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(remainingStudents));
        formMessage.textContent = "Student deleted successfully.";
        formMessage.className = "success";
        refreshStudents();
    } catch (error) {
        showError("Unable to delete the student record in this browser.");
    }
}

if (addStudentBtn && studentForm) {
    addStudentBtn.addEventListener("click", function() {
        studentForm.hidden = !studentForm.hidden;
        if (!studentForm.hidden) {
            studentForm.querySelector("input").focus();
        }
    });
}

if (studentForm) {
    studentForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const submitButton = studentForm.querySelector("button[type='submit']");
        const formData = new FormData(studentForm);
        const student = {
            name: formData.get("name").trim(),
            roll_no: formData.get("roll_no").trim(),
            email: formData.get("email").trim(),
            department: formData.get("department").trim(),
            semester: Number(formData.get("semester"))
        };

        submitButton.disabled = true;
        formMessage.textContent = "";
        formMessage.className = "";

        try {
            const students = getStudents();
            const duplicate = students.some(function(existingStudent) {
                return existingStudent.roll_no.toLowerCase() === student.roll_no.toLowerCase() ||
                    existingStudent.email.toLowerCase() === student.email.toLowerCase();
            });

            if (duplicate) {
                showError("A student with that roll number or email already exists.");
                return;
            }

            student.id = students.reduce(function(maxId, existingStudent) {
                return Math.max(maxId, Number(existingStudent.id) || 0);
            }, 0) + 1;
            students.push(student);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(students));

            formMessage.textContent = "Student added successfully!";
            formMessage.className = "success";
            studentForm.reset();
            studentForm.hidden = true;
            refreshStudents();
        } catch (error) {
            showError("Unable to save student records in this browser.");
        } finally {
            submitButton.disabled = false;
        }
    });
}

if (searchInput) {
    searchInput.addEventListener("input", refreshStudents);
}

if (clearStudentsBtn) {
    clearStudentsBtn.addEventListener("click", clearAllStudents);
}

if (studentTable) {
    studentTable.addEventListener("click", function(event) {
        const deleteButton = event.target.closest("button[data-student-id]");
        if (deleteButton && studentTable.contains(deleteButton)) {
            deleteStudent(deleteButton.dataset.studentId);
        }
    });
}

if (studentTable && formMessage && searchInput) {
    refreshStudents();
}
