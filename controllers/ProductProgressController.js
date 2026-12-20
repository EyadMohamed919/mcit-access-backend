const {
    getAllProductProgressByProjectID,
    addProductProgress,
    updateProductProgress,
    deleteProductProgress
} = require("../models/ProductProgressModel");

const getProductProgressByProjectID = async (projectID) => {
    return await getAllProductProgressByProjectID(projectID);
};

const addNewProductProgress = async (req, res) => {
    try {
        await addProductProgress(req.body);
        res.redirect("/ProductsProgress");
    } catch (error) {
        console.error("Failed to add product progress record:", error.message);
        res.status(500).send("خطأ في حفظ بيانات تقدم المنتج");
    }
};

const deleteProductProgressByID = async (req, res) => {
    try {
        const { progressID } = req.body;
        await deleteProductProgress(progressID);
        res.redirect("/ProductsProgress");
    } catch (error) {
        console.error("Failed to delete product progress:", error.message);
        res.status(500).send("خطأ أثناء حذف بيانات تقدم المنتج");
    }
};

const editProductProgressRecord = async (req, res) => {
    try {
        await updateProductProgress(req.body);
        res.redirect("/ProductsProgress");
    } catch (error) {
        console.error("Failed to update product progress record:", error.message);
        res.status(500).send("خطأ في تعديل بيانات تقدم المنتج");
    }
};

module.exports = {
    getProductProgressByProjectID,
    addNewProductProgress,
    deleteProductProgressByID,
    editProductProgressRecord
};