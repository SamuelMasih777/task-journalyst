import { Router } from "express";
import { Trade } from "../models/Trade";
import { Types } from "mongoose";
import dataController from "../controllers/data.controller";

const router: Router = Router();

router.get("/optimize/:userId", async (req, res) => {
  const { userId } = req.params;
  const data = await dataController.getUserData(userId);
  res.status(data.status).send(data);
});

export default router;
