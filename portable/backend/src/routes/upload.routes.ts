import { Router } from 'express';
import multer from 'multer';
import { authorize } from '../middleware/auth.middleware';
import { uploadFile } from '../controllers/upload.controller';

const router = Router();
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads');
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  }
});
const upload = multer({ storage });

router.use(authorize);
router.post('/', upload.single('file'), uploadFile);

export default router;
