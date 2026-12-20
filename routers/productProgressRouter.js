const express = require("express");
const router = express.Router();
const {
    addNewProductProgress,
    deleteProductProgressByID,
    editProductProgressRecord
} = require("../controllers/ProductProgressController");

router.post("/AddProductProgress", addNewProductProgress);
router.post("/DeleteProductProgress", deleteProductProgressByID);
router.post("/EditProductProgress", editProductProgressRecord);

module.exports = router;