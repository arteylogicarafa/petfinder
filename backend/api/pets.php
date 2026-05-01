<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: access, Content-Type");
header("Access-Control-Allow-Methods: GET, POST, PUT");
header("Content-Type: application/json; charset=UTF-8");

require_once '../db.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Obtener todos los reportes de mascotas usando MySQLi
        try {
            $result = $mysqli->query('SELECT * FROM pets ORDER BY created_at DESC');
            $pets = $result->fetch_all(MYSQLI_ASSOC);
            echo json_encode(["success" => true, "data" => $pets]);
        } catch(mysqli_sql_exception $e) {
            echo json_encode(["success" => false, "message" => $e->getMessage()]);
        }
        break;
        
    case 'POST':
        // Detectar si la petición es JSON pura o usa FormData para la imagen
        if (isset($_SERVER["CONTENT_TYPE"]) && strpos($_SERVER["CONTENT_TYPE"], "application/json") !== false) {
            $data = json_decode(file_get_contents("php://input"));
        } else {
            // Convierte el $_POST a objeto por practicidad
            $data = (object) $_POST; 
        }
        
        $image_url = $data->image_url ?? null;

        // MANEJO DE UPLOAD DE FOTOS REAL:
        if(isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            $filename = uniqid() . '.' . $ext;
            $upload_dir = '../uploads/';
            
            // Crea directorio si no existe (backend/uploads)
            if(!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);
            
            // Guarda la imagen y anexa la ruta pública
            if(move_uploaded_file($_FILES['image']['tmp_name'], $upload_dir . $filename)) {
                $image_url = 'backend/uploads/' . $filename;
            }
        }
        
        $user_id = $data->user_id ?? null;
        
        if(isset($data->type) && isset($data->status)) {
            $sql = "INSERT INTO pets (user_id, name, type, status, description, phone, address, lat, lng, image_url) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                    
            try {
                $stmt = $mysqli->prepare($sql);
                
                $name = $data->name ?? null;
                $type = $data->type;
                $status = $data->status;
                $description = $data->description ?? null;
                $phone = $data->phone ?? null;
                $address = $data->address ?? null;
                $lat = $data->lat ?? null;
                $lng = $data->lng ?? null;
                
                // Tipos: i (int), s (string), d (double)
                $stmt->bind_param("issssssdds", $user_id, $name, $type, $status, $description, $phone, $address, $lat, $lng, $image_url);
                
                if($stmt->execute()) {
                    echo json_encode(["success" => true, "message" => "Reporte creado exitosamente", "image" => $image_url]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error al crear el reporte: " . $stmt->error]);
                }
                
                $stmt->close();
            } catch(mysqli_sql_exception $e) {
                echo json_encode(["success" => false, "message" => $e->getMessage()]);
            }
        } else {
            echo json_encode(["success" => false, "message" => "Faltan datos requeridos (type, status)"]);
        }
        break;

    case 'PUT':
        // Lógica de "Marcar como Encontrado/Resuelto" en la app
        $data = json_decode(file_get_contents("php://input"));
        if(isset($data->id) && isset($data->status)) {
            $sql = "UPDATE pets SET status = ? WHERE id = ?";
            try {
                $stmt = $mysqli->prepare($sql);
                $stmt->bind_param("si", $data->status, $data->id);
                if($stmt->execute()) {
                    echo json_encode(["success" => true, "message" => "Estado actualizado a $data->status"]);
                } else {
                    echo json_encode(["success" => false, "message" => "Error actualizando estado"]);
                }
                $stmt->close();
            } catch(mysqli_sql_exception $e) {
                echo json_encode(["success" => false, "message" => $e->getMessage()]);
            }
        }
        break;
        
    default:
        echo json_encode(["success" => false, "message" => "Método no soportado $method"]);
        break;
}

$mysqli->close();
?>
