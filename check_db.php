<?php try { $pdo = new PDO("mysql:host=localhost;dbname=sourcevibe", "root", "root"); echo "DB_OK"; } catch (Exception $e) { echo "DB_ERROR: " . $e->getMessage(); } ?>
