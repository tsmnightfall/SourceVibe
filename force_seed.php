<?php
try {
    $pdo = new PDO("mysql:host=127.0.0.1;port=3306;dbname=sourcevibe", "root", "root");
    $password = password_hash("Admin@123", PASSWORD_BCRYPT);
    
    // Xóa user cũ nếu có (để tránh lỗi trùng email)
    $pdo->exec("DELETE FROM users WHERE email = 'admin@sourcevibe.com'");
    
    // Chèn user admin mới
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password, roleId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())");
    $stmt->execute(['Admin', 'admin@sourcevibe.com', $password, 1]);
    
    echo "Seed Admin thành công! Hãy F5 lại trình duyệt.";
} catch (Exception $e) {
    echo "Lỗi: " . $e->getMessage();
}
?>