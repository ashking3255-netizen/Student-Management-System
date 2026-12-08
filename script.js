console.log("JavaScript is connected!");

const addStudentBtn = document.getElementById("addStudentBtn");

if (addStudentBtn) {
    addStudentBtn.addEventListener("click", function() {
        alert("Add Student button clicked!");
    });
} else {
    console.error("Add Student button not found!");
}