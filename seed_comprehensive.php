<?php
try {
    $pdo = new PDO('mysql:host=127.0.0.1;port=3306;dbname=sourcevibe', 'root', 'root');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
    $pdo->exec('TRUNCATE TABLE users');
    $pdo->exec('TRUNCATE TABLE projects');
    $pdo->exec('TRUNCATE TABLE tasks');
    $pdo->exec('TRUNCATE TABLE comments');
    $pdo->exec('TRUNCATE TABLE notifications');
    $pdo->exec('TRUNCATE TABLE files');
    $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');

    $password = password_hash('Admin@123', PASSWORD_BCRYPT);

    $pdo->exec('INSERT IGNORE INTO roles (id, name) VALUES (1, "admin"), (2, "manager"), (3, "client"), (4, "developer")');

    $stmt = $pdo->prepare('INSERT INTO users (name, email, password, roleId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())');
    
    $stmt->execute(['Admin', 'admin@sourcevibe.com', $password, 1]);
    
    for ($i=1; $i<=3; $i++) { $stmt->execute(['Manager ' . $i, 'manager' . $i . '@sourcevibe.com', $password, 2]); }
    for ($i=1; $i<=8; $i++) { $stmt->execute(['User ' . $i, 'user' . $i . '@sourcevibe.com', $password, 3]); }
    for ($i=1; $i<=8; $i++) { $stmt->execute(['Dev ' . $i, 'dev' . $i . '@sourcevibe.com', $password, 4]); }

    $pdo->exec("INSERT INTO projects (name, description, ownerId, completed, createdAt, updatedAt) VALUES ('Project Alpha', 'Web Development', 1, 0, NOW(), NOW()), ('Project Beta', 'Mobile App', 2, 0, NOW(), NOW())");

    $taskStmt = $pdo->prepare('INSERT INTO tasks (title, description, status, projectId, assigneeId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())');
    for ($p=1; $p<=2; $p++) {
        for ($t=1; $t<=10; $t++) {
            $status = ['todo', 'in_progress', 'done'][rand(0,2)];
            $assignee = rand(5, 20);
            $taskStmt->execute(['Task ' . $t . ' Project ' . $p, 'Description ' . $t, $status, $p, $assignee]);
        }
    }

    echo "Seed d? li?u thành công!";
} catch (Exception $e) {
    echo "L?i: " . $e->getMessage();
}
?>
