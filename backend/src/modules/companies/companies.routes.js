import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import {
  bootstrapCompanyAndAdmin,
  fetchCompanyPolicy,
  saveCompanyPolicy,
} from "./companies.controller.js";

const router = Router();
router.post("/bootstrap", bootstrapCompanyAndAdmin);
router.get("/policy", authenticate, fetchCompanyPolicy);
router.put("/policy", authenticate, authorize("admin"), saveCompanyPolicy);

export default router;
