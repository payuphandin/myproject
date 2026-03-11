const router = require("express").Router();
const controller = require("../controllers/evaluator.controller");
const auth = require("../middlewares/auth");

// ทุก route ใช้ role evaluator เท่านั้น
router.get("/my-assignments",auth("evaluator",),controller.myAssignments
);

router.get("/attachments",auth("evaluator"),controller.attachments
);

router.get("/indicators",auth("evaluator"),controller.indicators
);

router.get("/results", auth("evaluator"), controller.results
);

router.post("/save",auth("evaluator"),controller.save
);

module.exports = router;
