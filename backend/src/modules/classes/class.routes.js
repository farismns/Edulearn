import { Router } from "express";
import { createClass, deleteClass, getClass, getClasses, updateClass } from "./class.controller.js";

const classRouter = Router();
classRouter.get("/", getClasses);
classRouter.post("/", createClass);
classRouter.get("/:id", getClass);
classRouter.patch("/:id", updateClass);
classRouter.delete("/:id", deleteClass);

export default classRouter;
