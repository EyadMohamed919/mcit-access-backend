const express = require("express");
const router = express.Router();
const {getPrimaryLocalIpAddress} = require("../config/network");
const {getEvent, getAllEvents} = require("../controllers/EventController");
const {getAllProjects, addNewProjects} = require("../controllers/ProjectController");
const {getAllGovernorates} = require("../controllers/GovController");
const {getAllOutputs} = require("../controllers/OutputController");
const {getProductsByProjectID} = require("../controllers/ProductController");
const {getAllProtocolsWithoutGovID} = require("../controllers/ProtocolController");
const {getAllTrainingPrograms, getAllTrainingProgramsByUser} = require("../controllers/TrainingProgramsController");
const {getTraineeByID, getAllTraineesByProjectID, getAllTraineesWithNoID} = require("../controllers/TraineesController");
const {getAllTraineeTypes, getAllAgeGroups, getAllOutputTypes, getAllTrainingProgramTypes} = require("../controllers/TypeController");
const { getAllTrainingProgramsByProjectID } = require("../models/TrainingProgramModel");
const { getProductProgressByProjectID } = require("../controllers/ProductProgressController");

const requireProjectAuth = (req, res, next) => {
    if (!req.session.username) {
        res.redirect("/");
    }
    if (req.session.projectID) {
        next();
    
    } else {
        res.redirect("/error/ErrorNoProject");
    }
};

// **************** FORMS *****************
router.get("/AddProject", requireProjectAuth, async (req, res)=>{
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    res.render("AddProject", {
        title: "Add Project Page",
        host: hostData,
    });
});

router.get("/AddEvent", requireProjectAuth, async (req, res)=>{
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const session = req.session;
    const govs = await getAllGovernorates();
    const outputs = await getAllOutputs(req.session.projectID);
    const events = await getAllEvents(req.session.projectID);
    const ageGroups = await getAllAgeGroups();

    let eventsTitle = new Map();
    events.forEach(event => {
        if(!eventsTitle.has(event.event_name))
        {
            eventsTitle.set(event.event_name, event.event_name);
        }
    });

    let eventsTitleEn = new Map();
    events.forEach(event => {
        if(!eventsTitleEn.has(event.event_name_en))
        {
            eventsTitleEn.set(event.event_name_en, event.event_name_en);
        }
    });

    eventsTitle = Array.from(eventsTitle.keys());
    res.render("AddEvent", {
        title: "Add Event Page",
        host: hostData,
        govs:govs,
        outputs:outputs,
        events:events,
        eventsTitle:eventsTitle,
        eventsTitleEn:eventsTitleEn,
        ageGroups:ageGroups,
        isAdmin:req.session.admin
    });
});

router.get("/EditEvent/:id", requireProjectAuth, async (req, res)=>{
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const session = req.session;
    const govs = await getAllGovernorates();
    const outputs = await getAllOutputs(req.session.projectID);
    const eventID = req.params.id 
    let event = [];
    const events = await getAllEvents(req.session.projectID);
    const ageGroups = await getAllAgeGroups();

    // gettings events titles
    let eventsTitle = new Map();
    events.forEach(e => {
        
        if(e.event_id == eventID)
        {
            event = e;
        }
        if(!eventsTitle.has(e.event_name))
        {
            eventsTitle.set(e.event_name, e.event_name);
        }
    });

    let eventsTitleEn = new Map();
    events.forEach(e => {
    
        if(e.event_id == eventID)
        {
            event = e;
        }
        if(!eventsTitleEn.has(e.event_name_en))
        {
            eventsTitleEn.set(e.event_name_en, e.event_name_en);
        }
    });

    
    if(event.length <= 0)
    {
        res.redirect("/error/ErrorNoEvent");
        return;
    }
    eventsTitle = Array.from(eventsTitle.keys());

    res.render("EditEvent", {
        title: "Edit Event Page",
        host: hostData,
        govs:govs,
        outputs:outputs,
        event:event,
        events:events,
        eventsTitle:eventsTitle,
        eventsTitleEn:eventsTitleEn,
        ageGroups:ageGroups,
        isAdmin:req.session.admin
    });
});

router.get("/AddTrainee", requireProjectAuth, async (req, res)=>{
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const session = req.session;
    const trainingPrograms = await getAllTrainingPrograms(req.session.projectID);
    const govs = await getAllGovernorates();
    const outputs = await getAllOutputs(req.session.projectID);
    const trainees = await getAllTraineesWithNoID();
    const traineeTypes = await getAllTraineeTypes();
    const ageGroups = await getAllAgeGroups();
    let centers = new Map();

    trainees.forEach(trainee => {
        if(!centers.has(trainee["Training Center"]))
        {
            if(trainee["Training Center"] != "" && trainee["Training Center"] != 0)
            {
                centers.set(trainee["Training Center"], trainee["Training Center"]);
            }
        }
    });

    centers = Array.from(centers.keys());
    res.render("AddTrainee", {
        title: "Add Trainee Page",
        host: hostData,
        trainingPrograms:trainingPrograms,
        govs:govs,
        centers:centers,
        projectTitle:req.session.projectTitle,
        outputs:outputs,
        traineeTypes:traineeTypes,
        ageGroups:ageGroups
    });
});

router.get("/EditTrainee/:id", requireProjectAuth, async (req, res)=>{
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const trainingPrograms = await getAllTrainingPrograms(req.session.projectID);
    const govs = await getAllGovernorates();
    const traineeID = req.params.id 
    let t = []

    const traineeTypes = await getAllTraineeTypes();
    const ageGroups = await getAllAgeGroups();
    const outputs = await getAllOutputs(req.session.projectID);
    const trainees = await getAllTraineesWithNoID();
    let centers = new Map();

    trainees.forEach(trainee => {
        if(trainee.ben_id == traineeID)
        {
            t = trainee
        }
        if(!centers.has(trainee["Training Center"]))
        {
            if(trainee["Training Center"] != "" && trainee["Training Center"] != 0)
            {
                centers.set(trainee["Training Center"], trainee["Training Center"]);
            }
        }
    });

    if(t.length <= 0)
    {
        res.redirect("/error/ErrorNoTrainee");
    }
    centers = Array.from(centers.keys());

    res.render("EditTrainee", {
        title: "Edit Trainee Page",
        host: hostData,
        govs:govs,
        trainingPrograms:trainingPrograms,
        trainee:t,
        outputs:outputs,
        projectTitle:req.session.projectTitle,
        centers:centers,
        traineeTypes:traineeTypes,
        ageGroups:ageGroups
    });
});

router.get("/AddProduct", requireProjectAuth, async (req, res) => {
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const outputs = await getAllOutputs(req.session.projectID); 
    const products = await getProductsByProjectID(req.session.projectID);
    let arabicTitles = new Map();
    let englishTitles = new Map();
    products.forEach(product => {
        if(!arabicTitles.has(product.prod_title))
        {
            if(product.prod_title != "" && product.prod_title != 0)
            {
                arabicTitles.set(product.prod_title, product.prod_title);
            }
        }

        if(!englishTitles.has(product.prod_title_en))
        {
            if(product.prod_title_en != "" && product.prod_title_en != 0)
            {
                englishTitles.set(product.prod_title_en, product.prod_title_en);
            }
        }
    });

    arabicTitles = Array.from(arabicTitles.keys());
    englishTitles = Array.from(englishTitles.keys());
    res.render("AddProduct", {
        title: "Add Product Page",
        host: hostData,
        outputs: outputs,
        englishTitles:englishTitles,
        projectTitle:req.session.projectTitle,
        arabicTitles:arabicTitles,
        isAdmin:req.session.admin
    });
});

router.get("/EditProduct/:id", requireProjectAuth, async (req, res) => {
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const outputs = await getAllOutputs(req.session.projectID); 
    const products = await getProductsByProjectID(req.session.projectID);
    const prodID = req.params.id;

    let product = null;
    let arabicTitles = new Map();
    let englishTitles = new Map();

    products.forEach(p => {
        if(p.prod_id == prodID) {
            product = p;
        }

        if(!arabicTitles.has(p.prod_title)) {
            if(p.prod_title != "" && p.prod_title != null) {
                arabicTitles.set(p.prod_title, p.prod_title);
            }
        }

        if(!englishTitles.has(p.prod_title_en)) {
            if(p.prod_title_en != "" && p.prod_title_en != null) {
                englishTitles.set(p.prod_title_en, p.prod_title_en);
            }
        }
    });

    if(!product) {
        res.redirect("/Products"); 
        return;
    }

    arabicTitles = Array.from(arabicTitles.keys());
    englishTitles = Array.from(englishTitles.keys());

    res.render("EditProduct", {
        title: "Edit Product Page",
        host: hostData,
        outputs: outputs,
        product: product,
        englishTitles: englishTitles,
        projectTitle:req.session.projectTitle,
        arabicTitles: arabicTitles,
        isAdmin: req.session.admin
    });
});

router.get("/AddProductProgress", requireProjectAuth, async (req, res) => {
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const [outputs, products, govs, traineeTypes, progressList] = await Promise.all([
        getAllOutputs(req.session.projectID),
        getProductsByProjectID(req.session.projectID),
        getAllGovernorates(),
        getAllTraineeTypes(),
        getProductProgressByProjectID(req.session.projectID)
    ]);

    const evidenceMap = new Map();
    const personnelMap = new Map();

    if (progressList && progressList.length > 0) {
        progressList.forEach((item) => {
            if (item.evidence && String(item.evidence).trim() !== "" && !evidenceMap.has(item.evidence)) {
                evidenceMap.set(item.evidence, item.evidence);
            }
            if (item.Personnel && String(item.Personnel).trim() !== "" && !personnelMap.has(item.Personnel)) {
                personnelMap.set(item.Personnel, item.Personnel);
            }
        });
    }

    res.render("AddProductProgress", {
        title: "Add Product Progress Page",
        host: hostData,
        outputs: outputs,
        products: products,
        govs: govs,
        traineeTypes: traineeTypes,
        evidenceList: Array.from(evidenceMap.keys()),
        personnelList: Array.from(personnelMap.keys()),
        projectTitle: req.session.projectTitle,
        isAdmin: req.session.admin
    });
});

router.get("/EditProductProgress/:id", requireProjectAuth, async (req, res) => {
    let hostData = "http://" + getPrimaryLocalIpAddress() + ":8080";
    const progressID = req.params.id;
    const [outputs, products, govs, traineeTypes, progressList] = await Promise.all([
        getAllOutputs(req.session.projectID),
        getProductsByProjectID(req.session.projectID),
        getAllGovernorates(),
        getAllTraineeTypes(),
        getProductProgressByProjectID(req.session.projectID)
    ]);

    let progressItem = null;
    const evidenceMap = new Map();
    const personnelMap = new Map();

    if (progressList && progressList.length > 0) {
        progressList.forEach((item) => {
            if (item.progress_id == progressID) {
                progressItem = item;
            }
            if (item.evidence && String(item.evidence).trim() !== "" && !evidenceMap.has(item.evidence)) {
                evidenceMap.set(item.evidence, item.evidence);
            }
            if (item.Personnel && String(item.Personnel).trim() !== "" && !personnelMap.has(item.Personnel)) {
                personnelMap.set(item.Personnel, item.Personnel);
            }
        });
    }

    if (!progressItem) {
        res.redirect("/ProductsProgress");
        return;
    }

    res.render("EditProductProgress", {
        title: "Edit Product Progress Page",
        host: hostData,
        outputs: outputs,
        products: products,
        govs: govs,
        traineeTypes: traineeTypes,
        progress: progressItem,
        evidenceList: Array.from(evidenceMap.keys()),
        personnelList: Array.from(personnelMap.keys()),
        projectTitle: req.session.projectTitle,
        isAdmin: req.session.admin
    });
});

module.exports = router;