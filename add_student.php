
<?php

require_once "db.php";

$isJsonRequest = (
    str_contains($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") ||
    ($_SERVER["HTTP_X_REQUESTED_WITH"] ?? "") === "XMLHttpRequest"
);

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $name = trim($_POST["name"] ?? "");
    $roll_no = trim($_POST["roll_no"] ?? "");
    $email = trim($_POST["email"] ?? "");
    $department = trim($_POST["department"] ?? "");
    $semester = filter_var(
        $_POST["semester"] ?? "",
        FILTER_VALIDATE_INT
    );

    if (
        $name === "" ||
        $roll_no === "" ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) ||
        $department === "" ||
        $semester === false ||
        $semester < 1 ||
        $semester > 8
    ) {
        if ($isJsonRequest) {
            http_response_code(422);
            header("Content-Type: application/json");
            echo json_encode(["error" => "Please enter valid student details."]);
        } else {
            header("Location: index.html?status=invalid");
        }
        exit;
    }

    try {

        $sql = "INSERT INTO students
                (name, roll_no, email, department, semester)
                VALUES
                (:name, :roll_no, :email, :department, :semester)";

        $stmt = $conn->prepare($sql);

        $stmt->execute([
            ":name" => $name,
            ":roll_no" => $roll_no,
            ":email" => $email,
            ":department" => $department,
            ":semester" => $semester
        ]);

        if ($isJsonRequest) {
            header("Content-Type: application/json");
            echo json_encode(["success" => true]);
        } else {
            header("Location: index.html?status=success");
        }
        exit;

    } catch (PDOException $e) {

        if ($e->getCode() === "23000") {
            if ($isJsonRequest) {
                http_response_code(409);
                header("Content-Type: application/json");
                echo json_encode(["error" => "Roll number or email already exists."]);
            } else {
                header("Location: index.html?status=duplicate");
            }
            exit;
        }

        error_log($e->getMessage());
        if ($isJsonRequest) {
            http_response_code(500);
            header("Content-Type: application/json");
            echo json_encode(["error" => "Something went wrong. Please try again."]);
        } else {
            header("Location: index.html?status=error");
        }
        exit;
    }

}

if ($isJsonRequest) {
    http_response_code(405);
    header("Content-Type: application/json");
    echo json_encode(["error" => "Method not allowed."]);
} else {
    header("Location: index.html");
}
exit;

?>
