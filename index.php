<?php

require_once "db.php";

header("Content-Type: application/json");

try {
    $stmt = $conn->query("SELECT id, name, roll_no, email, department, semester FROM students ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Unable to load students."]);
}