import express from "express";
import expressEjsLayouts from "express-ejs-layouts";
import path from "path";
import ProductController from "./src/controllers/product.controller.js";
import UserController from "./src/controllers/user.controller.js";
import { uploadFile } from "./src/middlewares/fileUpload.middleware.js";
import validationMiddleware from "./src/middlewares/validation.middleware.js";
import session from "express-session";
import { auth } from "./src/middlewares/auth.middleware.js";
import cookieParser from "cookie-parser";
import { setLastVisit } from "./src/middlewares/lastVisit.middleware.js";

const server = express();

server.use(
	session({
		secret: "SecretKey",
		resave: false,
		saveUninitialized: true,
		cookie: { secure: false },
	})
);

server.use(cookieParser());

server.use(express.static("public"));

server.use(express.urlencoded({ extended: true }));

server.set("view engine", "ejs");
server.set("views", path.resolve("src", "views"));

server.use(expressEjsLayouts);

const productController = new ProductController();

const userController = new UserController();

server.get("/", setLastVisit, auth, productController.getProducts);
server.get("/new", auth, productController.getAddForm);
server.get("/update/:id", auth, productController.getUpdateProductView);

server.post(
	"/",
	auth,
	uploadFile.single("imageUrl"),
	validationMiddleware,
	productController.addNewProduct
);

server.post(
	"/update",
	auth,
	validationMiddleware,
	productController.postUpdateProduct
);

server.post("/delete/:id", auth, productController.deleteProduct);

server.get("/register", userController.getRegister);
server.get("/login", userController.getLogin);

server.post("/register", userController.postRegister);
server.post("/login", userController.postLogin);

server.get("/logout", userController.logout);

server.use(express.static("src/views"));

server.listen(3100, () => {
	console.log("server is listening at port 3100");
});
