import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import {
  createUser,
  listUsers,
  switchRole,
  updateUser,
} from "./users.controller.js";

const router = Router();
router.use(authenticate);
router.use(authorize("admin"));

router.get("/", listUsers);
router.post("/", createUser);
router.patch("/:id", updateUser);
router.patch("/:id/role", switchRole);

export default router;
