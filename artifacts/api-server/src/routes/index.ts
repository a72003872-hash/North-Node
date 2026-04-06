import { Router, type IRouter } from "express";
import healthRouter from "./health";
import northNodeRouter from "./northnode";

const router: IRouter = Router();

router.use(healthRouter);
router.use(northNodeRouter);

export default router;
