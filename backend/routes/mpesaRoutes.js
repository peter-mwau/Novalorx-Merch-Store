import { token } from "../controllers/mpesaController.js";

export const mpesaRoutes = (app) => {
    app.get("/token", token);
};