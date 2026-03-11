const db = require("../db/knex");

// --------------------------------------------------
// 1. ดึงรายชื่อครูที่ evaluator ต้องประเมิน (จาก assignments)
// --------------------------------------------------
exports.myAssignments = async (req, res) => {
  try {
    const evaluator_id = req.user.id;
    
    const data = await db("assignments as a")
      .join("users as u", "u.id", "a.evaluatee_id")
      .join("departments as d", "d.id", "a.dept_id")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .where("a.evaluator_id", evaluator_id)
      .select(
        "a.id",
        "a.period_id",
        "a.evaluatee_id",
        "u.name_th as evaluatee_name",
        "d.name_th as dept_name",
        "p.name_th as period_name"
      );

    res.json({ data });

  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    });
  }
};

// --------------------------------------------------
// 2. ดึง attachments ของครูที่ถูกประเมิน
// --------------------------------------------------
exports.attachments = async (req, res) => {
  try {
    const { evaluatee_id, period_id } = req.query;

    // ---- เพิ่ม validation ก่อน ----
    if (!evaluatee_id || !period_id) {
      return res.status(400).json({
        status: "Error",
        message: "evaluatee_id and period_id are required"
      });
    }

    const data = await db("attachments as a")
      .join("indicators as i", "i.id", "a.indicator_id")
      .join("evidence_types as e", "e.id", "a.evidence_type_id")
      .where({
        "a.evaluatee_id": evaluatee_id,
        "a.period_id": period_id
      })
      .select(
        "a.id",
        "a.indicator_id",
        "a.file_name",
        "a.storage_path",
        "i.name_th as indicator_name",
        "e.name_th as evidence_name"
      );

    res.json({ data });

  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    });
  }
};

// --------------------------------------------------
// 3. ดึง indicators ทั้งหมดเพื่อใช้สร้างฟอร์มให้คะแนน
// --------------------------------------------------
exports.indicators = async (req, res) => {
  try {
    const data = await db("indicators")
      .where("active", 1)
      .select(
        "id",
        "topic_id",
        "name_th",
        "type"
      );

    res.json({ data });

  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    });
  }
};

// --------------------------------------------------
// 4. ดึงผลคะแนนเดิม (ถ้ามี)
// --------------------------------------------------
exports.results = async (req, res) => {
  try {
    const { evaluatee_id, period_id } = req.query;
    const evaluator_id = req.user.id;

    const data = await db("evaluation_results")
      .where({
        evaluatee_id,
        period_id,
        evaluator_id
      })
      .select(
        "indicator_id",
        "score",
        "value_yes_no",
        "notes"
      );

    res.json({ data });

  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    });
  }
};

// --------------------------------------------------
// 5. บันทึกคะแนน (insert/update)
// --------------------------------------------------
exports.save = async (req, res) => {
  try {
    const evaluator_id = req.user.id;
    const rows = req.body; // ในนี้จะมีฟิลด์ status ที่ส่งมาจาก Frontend แล้ว

    for (const r of rows) {
      // ดึงค่า status จาก r ถ้าไม่มีให้ใช้ 'draft' เป็นค่าพื้นฐาน
      const currentStatus = r.status || "draft";

      const exists = await db("evaluation_results")
        .where({
          period_id: r.period_id,
          evaluatee_id: r.evaluatee_id,
          evaluator_id: evaluator_id,
          indicator_id: r.indicator_id
        })
        .first();

      if (exists) {
        // อัปเดตข้อมูลเดิม รวมถึงสถานะใหม่ด้วย
        await db("evaluation_results")
          .where({ id: exists.id })
          .update({
            score: r.score,
            value_yes_no: r.value_yes_no,
            notes: r.notes,
            status: currentStatus // <--- แก้ไขตรงนี้ให้รับจาก Frontend
          });
      } else {
        // เพิ่มข้อมูลใหม่
        await db("evaluation_results").insert({
          period_id: r.period_id,
          evaluatee_id: r.evaluatee_id,
          evaluator_id: evaluator_id,
          topic_id: r.topic_id,
          indicator_id: r.indicator_id,
          score: r.score,
          value_yes_no: r.value_yes_no,
          notes: r.notes,
          status: currentStatus // <--- แก้ไขจาก "draft" เป็นตัวแปร currentStatus
        });
      }
    }

    res.json({ message: "บันทึกข้อมูลเรียบร้อยแล้ว" });

  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    });
  }
};
