<?php
try {
    \ = new PDO('mysql:host=localhost;dbname=sourcevibe', 'root', '');
    \ = password_hash('Admin@123', PASSWORD_BCRYPT);
    \ = \->prepare('UPDATE users SET password = ? WHERE email = ?');
    \->execute([\, 'admin@sourcevibe.com']);
    echo 'Password reset successfully';
} catch (Exception \) {
    echo 'Error: ' . \->getMessage();
}
