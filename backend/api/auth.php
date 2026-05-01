<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: access, Content-Type");
header("Access-Control-Allow-Methods: GET, POST");
header("Content-Type: application/json; charset=UTF-8");

require_once '../db.php';

$data = json_decode(file_get_contents("php://input"));
$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!$data || !isset($data->username) || !isset($data->password)) {
        echo json_encode(["success" => false, "message" => "Faltan credenciales."]);
        exit;
    }

    $user = trim($data->username);
    $pass = trim($data->password);

    if ($action === 'register') {
        // Encriptar clave real
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        
        // El esquema tiene 'email' como UNIQUE. Almacenaremos el nombre/usuario ahí para validación fácil
        $stmt = $mysqli->prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $user, $user, $hash);
        
        try {
            if($stmt->execute()){
                $id = $stmt->insert_id;
                echo json_encode(["success" => true, "user" => ["id"=>$id, "name"=>$user]]);
            } else {
                echo json_encode(["success" => false, "message" => "Error guardando usuario."]);
            }
        } catch (mysqli_sql_exception $e) {
            // Error 1062 es Duplicate entry
            if ($e->getCode() == 1062) {
                echo json_encode(["success" => false, "message" => "Este usuario ya existe. Intenta iniciar sesión."]);
            } else {
                echo json_encode(["success" => false, "message" => $e->getMessage()]);
            }
        }
        $stmt->close();
        
    } elseif ($action === 'login') {
        $stmt = $mysqli->prepare("SELECT id, name, password_hash FROM users WHERE email = ?");
        $stmt->bind_param("s", $user);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if($row = $result->fetch_assoc()){
            // Verificar hash de BCrypt
            if(password_verify($pass, $row['password_hash'])) {
                echo json_encode(["success" => true, "user" => ["id"=>$row['id'], "name"=>$row['name']]]);
            } else {
                echo json_encode(["success" => false, "message" => "Contraseña incorrecta."]);
            }
        } else {
            echo json_encode(["success" => false, "message" => "El usuario no existe."]);
        }
        $stmt->close();
    }
}
$mysqli->close();
?>
