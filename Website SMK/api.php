<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$dbFile = 'data.json';
$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($action === 'check') {
    echo json_encode(['status' => 'ok']);
    exit;
}

if ($action === 'get_data') {
    $key = isset($_GET['key']) ? $_GET['key'] : '';
    if (!$key) {
        echo json_encode(['status' => 'error', 'message' => 'Missing key']);
        exit;
    }
    
    if (!file_exists($dbFile)) {
        echo json_encode(['status' => 'error', 'message' => 'No database file']);
        exit;
    }
    
    $raw = file_get_contents($dbFile);
    $db = json_decode($raw, true);
    
    if (isset($db[$key])) {
        echo json_encode(['status' => 'success', 'data' => $db[$key]]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Key not found']);
    }
    exit;
}

if ($action === 'save_data') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['status' => 'error', 'message' => 'POST method required']);
        exit;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $key = isset($input['key']) ? $input['key'] : '';
    $data = isset($input['data']) ? $input['data'] : null;
    
    if (!$key || $data === null) {
        echo json_encode(['status' => 'error', 'message' => 'Missing key or data']);
        exit;
    }
    
    $db = [];
    if (file_exists($dbFile)) {
        $raw = file_get_contents($dbFile);
        $db = json_decode($raw, true);
        if (!is_array($db)) {
            $db = [];
        }
    }
    
    $db[$key] = $data;
    
    if (file_put_contents($dbFile, json_encode($db, JSON_PRETTY_PRINT))) {
        echo json_encode(['status' => 'success']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to write to file']);
    }
    exit;
}

if ($action === 'delete_folder') {
    $folder = isset($_GET['folder']) ? $_GET['folder'] : '';
    if (!$folder) {
        echo json_encode(['status' => 'error', 'message' => 'Missing folder parameter']);
        exit;
    }
    
    // Sanitize and validate that the folder is strictly inside uploads/berita/
    $segments = explode('/', $folder);
    $cleanSegments = [];
    foreach ($segments as $segment) {
        $clean = preg_replace('/[^a-zA-Z0-9_\-]/', '', $segment);
        if (!empty($clean) && $clean !== '..' && $clean !== '.') {
            $cleanSegments[] = $clean;
        }
    }
    
    $cleanFolder = implode('/', $cleanSegments);
    
    // We only allow deleting folders under 'uploads/berita/' or 'uploads/galeri/'
    $isBerita = (strpos($cleanFolder, 'uploads/berita/') === 0 && strlen($cleanFolder) > strlen('uploads/berita/'));
    $isGaleri = (strpos($cleanFolder, 'uploads/galeri/') === 0 && strlen($cleanFolder) > strlen('uploads/galeri/'));
    
    if (!$isBerita && !$isGaleri) {
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized or invalid directory path']);
        exit;
    }
    
    if (!file_exists($cleanFolder)) {
        echo json_encode(['status' => 'success', 'message' => 'Directory does not exist']);
        exit;
    }
    
    if (!is_dir($cleanFolder)) {
        echo json_encode(['status' => 'error', 'message' => 'Target path is not a directory']);
        exit;
    }
    
    // Recursive delete function
    function deleteDir($dirPath) {
        if (!is_dir($dirPath)) {
            return false;
        }
        if (substr($dirPath, strlen($dirPath) - 1, 1) != '/') {
            $dirPath .= '/';
        }
        $files = glob($dirPath . '*', GLOB_MARK);
        foreach ($files as $file) {
            if (is_dir($file)) {
                deleteDir($file);
            } else {
                unlink($file);
            }
        }
        rmdir($dirPath);
        return true;
    }
    
    if (deleteDir($cleanFolder)) {
        echo json_encode(['status' => 'success']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to delete directory']);
    }
    exit;
}

echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
?>
