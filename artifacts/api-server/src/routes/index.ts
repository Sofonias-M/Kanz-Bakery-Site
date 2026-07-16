import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import menuRouter from "./menu";
import ratingsRouter from "./ratings";
import ordersRouter from "./orders";
import telebirrRouter from "./telebirr";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(menuRouter);
router.use(ratingsRouter);
router.use(ordersRouter);
router.use(telebirrRouter);

export default router;
