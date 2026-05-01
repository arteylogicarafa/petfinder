<?php
// Configuración de la base de datos MySQL para PetFinder usando MySQLi
$host = 'localhost';
$db   = 'petfinder_db';
$user = 'root';
$pass = '';

// Habilitar excepciones de MySQLi para manejar errores de forma similar a PDO
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $mysqli = new mysqli($host, $user, $pass, $db);
    $mysqli->set_charset("utf8mb4");
} catch (mysqli_sql_exception $e) {
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["success" => false, "message" => "Connection failed: " . $e->getMessage()]);
    exit;
}
?>
