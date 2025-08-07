import { body, validationResult } from "express-validator";

const validateRequest = async (req, res, next) => {
	const rules = [
		body("name").notEmpty().withMessage("Name is required"),
		body("price")
			.isFloat({ gt: 0 })
			.withMessage("Price should be a positive value"),
		body("imageUrl").custom((value, { req }) => {
			if (!req.file) {
				throw new Error("Image is required");
			}
			return true;
		}),
		// body("imageUrl").isURL().withMessage("Invalid Url"),
	];

	await Promise.all(rules.map((rule) => rule.run(req)));

	let validationErrors = validationResult(req);

	if (!validationErrors.isEmpty()) {
		return res.render("newProduct", {
			errorMessage: validationErrors.array()[0].msg,
		});
	}

	next();
};

export default validateRequest;
