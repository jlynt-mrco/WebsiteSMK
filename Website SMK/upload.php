<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'POST method required']);
    exit;
}

if (!isset($_FILES['image'])) {
    echo json_encode(['status' => 'error', 'message' => 'No image uploaded']);
    exit;
}

$file = $_FILES['image'];
$uploadDir = 'uploads/';

if (isset($_POST['folder']) && !empty($_POST['folder'])) {
    // Split folder by slashes to sanitize each segment and prevent directory traversal
    $segments = explode('/', $_POST['folder']);
    $cleanSegments = [];
    foreach ($segments as $segment) {
        $clean = preg_replace('/[^a-zA-Z0-9_\-]/', '', $segment);
        if (!empty($clean) && $clean !== '..' && $clean !== '.') {
            $cleanSegments[] = $clean;
        }
    }
    if (!empty($cleanSegments)) {
        $uploadDir .= implode('/', $cleanSegments) . '/';
    }
}

if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$fileName = basename($file['name']);
$fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

// Validate extension
$allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];
if (!in_array($fileExt, $allowedExts)) {
    echo json_encode(['status' => 'error', 'message' => 'Only images (JPG, PNG, GIF, WEBP) and PDF files are allowed']);
    exit;
}

// Validate mimetype
$mimeType = mime_content_type($file['tmp_name']);
if (strpos($mimeType, 'image/') !== 0 && $mimeType !== 'application/pdf') {
    echo json_encode(['status' => 'error', 'message' => 'Uploaded file is not a valid image or PDF document']);
    exit;
}

// Clean filename: remove special characters and add timestamp
$cleanName = preg_replace('/[^a-z0-9]/i', '_', pathinfo($fileName, PATHINFO_FILENAME));
$newFileName = $cleanName . '_' . time() . '.' . $fileExt;
$targetFilePath = $uploadDir . $newFileName;

if (move_uploaded_file($file['tmp_name'], $targetFilePath)) {
    echo json_encode([
        'status' => 'success',
        'url' => $targetFilePath
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to save uploaded file']);
}
?>
