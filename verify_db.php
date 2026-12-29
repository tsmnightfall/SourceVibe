<?php
try {
    $pdo = new PDO("mysql:host=127.0.0.1;port=3306;dbname=sourcevibe", "root", "root");
    $stmt = $pdo->query("SELECT id, email FROM users WHERE email = 'admin@sourcevibe.com'");
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    echo $user ? "Kết nối DB OK. User tồn tại: " . $user['email'] : "Kết nối DB OK nhưng chưa thấy user admin.";
} catch (Exception $e) {
    echo "Lỗi kết nối: " . $e->getMessage();
}
?>