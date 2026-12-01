import ApiModel from "./models/apiModel.js";
import AuthController from "./controllers/authController.js";
import ProductsController from "./controllers/productsController.js";
import CartController from "./controllers/cartController.js";
import OrdersController from "./controllers/ordersController.js";
import AdminController from "./controllers/adminController.js";
import NavigationController from "./controllers/navigationController.js";

/**
 * Point d’entrée client : assemble le modèle et les contrôleurs, puis démarre l’application.
 */
export default class App {
    // Assemble le modèle, les contrôleurs et la navigation.
    constructor() {
        const model = new ApiModel();
        this.controllers = {
            auth: new AuthController(this, model),
            products: new ProductsController(this, model),
            cart: new CartController(this, model),
            orders: new OrdersController(this, model),
            admin: new AdminController(this, model),
        };
        this.navigation = new NavigationController(this);
    }

    // Délègue le changement de vue au contrôleur de navigation.
    navigate(viewName) {
        return this.navigation.navigate(viewName);
    }
    // Actualise le menu selon la session active.
    updateNav() {
        this.navigation.updateNav();
    }
    // Initialise la session et affiche la vue de départ.
    start() {
        return this.navigation.mount();
    }
}

const app = new App();
app.start();
