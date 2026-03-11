const db = require("../db/knex");

// ดึงรอบการประเมินทั้งหมด
exports.list = async (req, res) => {
  try {
    const data = await db("evaluation_periods")
      .select("*")
      .orderBy("id", "desc");

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// แสดงผู้ใช้ที่เป็น evaluatee
exports.list_evaluatee = async (req, res) => {
  try {
    // default role = evaluatee
    const role = req.query.role || "evaluatee"

    const data = await db("users as u")
      .leftJoin("departments as d", "d.id", "u.department_id")
      .leftJoin("org_groups as g", "g.id", "u.org_group_id")
      .select(
        "u.id",
        "u.name_th",
        "u.email",
        "u.role",
        "d.id as department_id",
        "d.name_th as department_name",
        "g.id as org_group_id",
        "g.name_th as org_group_name"
      )
      .where("u.role", role)
      .orderBy("u.name_th", "asc")

    res.json({ data })
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    })
  }
}


// แสดงผู้ใช้ที่เป็น evaluator
exports.list_evaluator = async (req, res) => {
  try {


    const data = await db("users as u")
      .leftJoin("departments as d", "d.id", "u.department_id")
      .leftJoin("org_groups as g", "g.id", "u.org_group_id")
      .select(
        "u.id",
        "u.name_th",
        "u.email",
        "u.role",
        "d.id as department_id",
        "d.name_th as department_name",
        "g.id as org_group_id",
        "g.name_th as org_group_name"
      )
      .where("u.role", "evaluator")
      .orderBy("u.name_th", "asc")

    res.json({ data })
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    })
  }
}


// แสดงรายชื่อแผนก
exports.list_departments = async (req, res) => {
  try {
    const data = await db("departments as d")
      .leftJoin("vocational_categories as c", "c.id", "d.category_id")
      .leftJoin("org_groups as og", "og.id", "d.org_group_id")
      .select(
        "d.id",
        "d.code",
        "d.name_th as department_name",
        "c.id as category_id",
        "c.name_th as category_name",
        "og.id as org_group_id",
        "og.name_th as org_group_name"
      )
      .orderBy("d.name_th", "asc")

    res.json({ data })
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    })
  }
}



// ดึงการจับคู่ผู้ประเมินกับคุณครู
exports.list_assignments = async (req, res) => {
  try {
    const data = await db("assignments as a")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .join("users as evalr", "evalr.id", "a.evaluator_id")
      .join("users as evale", "evale.id", "a.evaluatee_id")
      .leftJoin("departments as d", "d.id", "a.dept_id")
      .select(
        "a.id",

        // 🔥 id ที่จำเป็นสำหรับ edit
        "a.period_id",
        "a.evaluator_id",
        "a.evaluatee_id",
        "a.dept_id",

        // ชื่อไว้แสดง
        "p.name_th as period_name",
        "p.buddhist_year",
        "evalr.name_th as evaluator_name",
        "evale.name_th as evaluatee_name",
        "d.name_th as department_name",

        "a.created_at"
      )
      .orderBy("a.id", "desc")

    res.json({ data })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// สร้างการจับคู่
exports.create_assignments = async (req, res) => {
  try {
    const { period_id, evaluator_id, evaluatee_id, dept_id } = req.body;

    await db("assignments").insert({
      period_id,
      evaluator_id,
      evaluatee_id,
      dept_id
    });

    res.json({ success: true });
  } catch (err) {
    // uniq_asg จะกันไม่ให้จับคู่ซ้ำ
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

exports.update_assignments = async (req, res) => {
  try {
    const { id } = req.params;
    const { period_id, evaluator_id, evaluatee_id, dept_id } = req.body;
    await db("assignments")
      .where({ id })
      .update({
        period_id,
        evaluator_id,
        evaluatee_id,
        dept_id
      });

    res.json({ message: "updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// เพิ่มรอบประเมิน
exports.create = async (req, res) => {
  try {
    const { code, name_th, buddhist_year, start_date, end_date, is_active } = req.body;
    if (is_active == 1) {
      await db('evaluation_periods').update({ is_active: 0 });
    }
    // สร้างปีใหม่ (Default active = 0 ไปก่อน เดี๋ยวค่อยสั่งเปิด)
    await db('evaluation_periods').insert({
      code,
      name_th,
      buddhist_year,
      start_date,
      end_date,
      is_active: is_active ? 1 : 0,
    });
    res.json({ message: "สร้างปีการประเมินเรียบร้อย" });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// แก้ไขรอบประเมิน
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, name_th, buddhist_year, start_date, end_date, is_active } = req.body;

    // ถ้าเปิดใช้งานตัวนี้ ให้ปิดตัวอื่นทั้งหมดก่อน
    if (is_active == 1) {
      await db("evaluation_periods").update({ is_active: 0 });
    }

    await db("evaluation_periods")
      .where({ id })
      .update({
        code,
        name_th,
        buddhist_year,
        start_date,
        end_date,
        is_active: is_active ? 1 : 0
      });

    res.json({ message: "updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ลบรอบการประเมิน
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;

    await db("evaluation_periods")
      .where({ id })
      .del();

    res.json({ message: "deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.remove_assignments = async (req, res) => {
  try {
    const { id } = req.params;

    await db("assignments")
      .where({ id })
      .del();

    res.json({ message: "deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ดึง cat
exports.list_categories = async (req, res) => {
  try {
    const data = await db("vocational_categories")
      .select("*")
      .orderBy("id", "desc");

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


//เพิ่ม cat
exports.create_cat = async (req, res) => {
  try {
    const { code, name_th, created_at } = req.body;
    await db('vocational_categories').insert({
      code,
      name_th,
      created_at
    });
    res.json({ message: "สร้างหมวดหมู่เรียบร้อย" });
  } catch (err) { res.status(500).json({ error: err.message }); }
};


// แก้ไข cat
exports.update_cat = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, name_th } = req.body;


    await db("vocational_categories")
      .where({ id })
      .update({
        code,
        name_th
      });

    res.json({ message: "updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ลบ cat
exports.remove_cat = async (req, res) => {
  try {
    const { id } = req.params;

    const deleteData = await db("vocational_categories")
      .where({ id: id })
      .del();
    res.json({ message: deleteData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};










//หน้าส่องการประเมินจาก evaluator
exports.myassignments = async (req, res) => {
  try {
    const { id, role } = req.user

    const q = db("assignments as a")
      .join("users as u", "u.id", "a.evaluatee_id")
      .leftJoin("departments as d", "d.id", "a.dept_id")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .select(
        "a.id",
        "a.period_id",
        "a.evaluatee_id",
        "a.evaluator_id",
        "u.name_th as evaluatee_name",
        "d.name_th as dept_name",
        "p.name_th as period_name"
      )

    // ✅ evaluator → เห็นเฉพาะของตัวเอง
    if (role === "evaluator") {
      q.where("a.evaluator_id", id)
    }

    // ✅ admin → ไม่ต้อง where อะไร เห็นทั้งหมด

    const data = await q.orderBy("a.id", "desc")

    res.json({ data })
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    })
  }
}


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
      .select(
        "*"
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
    const rows = req.body;

    for (const r of rows) {
      const exists = await db("evaluation_results")
        .where({
          period_id: r.period_id,
          evaluatee_id: r.evaluatee_id,
          evaluator_id: evaluator_id,
          indicator_id: r.indicator_id
        })
        .first();

      if (exists) {
        await db("evaluation_results")
          .where({ id: exists.id })
          .update({
            score: r.score,
            value_yes_no: r.value_yes_no,
            notes: r.notes
          });
      } else {
        await db("evaluation_results").insert({
          period_id: r.period_id,
          evaluatee_id: r.evaluatee_id,
          evaluator_id: evaluator_id,
          topic_id: r.topic_id,
          indicator_id: r.indicator_id,
          score: r.score,
          value_yes_no: r.value_yes_no,
          notes: r.notes,
          status: "draft"
        });
      }
    }

    res.json({ message: "saved" });

  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    });
  }
};
//หน้าส่องการประเมินจาก evaluator -----------------------------




// ดึง topics
exports.list_topics = async (req, res) => {
  try {
    const rows = await db("evaluation_topics")
      .select(
        "id",
        "code",
        "title_th",
        "description",
        "weight",
        "active",
        "created_at"
      )
      .orderBy("id", "asc");

    // แปลงค่า active จาก 1/0 เป็น active/inactive
    const data = rows.map(item => ({
      ...item,
      active: item.active === 1 ? "active" : "inactive"
    }));

    res.json({ data });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};



// อัพเดท Topics
exports.update_topics = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, title_th, description, weight, active } = req.body;
    await db("evaluation_topics")
      .where({ id })
      .update({
        code,
        title_th,
        description,
        weight,
        active
      });

    res.json({ message: "updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// เพิ่ม topics
exports.create_topics = async (req, res) => {
  try {
    // ลอง Log ดูว่า Frontend ส่งอะไรมาบ้าง
    console.log("Request Body:", req.body);

    const { code, title_th, description, weight, active } = req.body;

    // ตรวจสอบค่าว่างเบื้องต้น
    if (!code || !title_th) {
      return res.status(400).json({ message: "กรุณาระบุรหัสและชื่อหัวข้อ" });
    }

    await db("evaluation_topics").insert({
      code: code,
      title_th: title_th,
      description: description || "", // ถ้าว่างให้ใส่ String ว่าง
      weight: parseFloat(weight) || 0, // แปลงเป็นตัวเลข ถ้าไม่ใช่เลขให้เป็น 0
      active: active === "active" ? 1 : 0,
      created_at: new Date() // ใส่เผื่อฐานข้อมูลต้องการ
    });

    res.json({ success: true, message: "สร้างสำเร็จ" });
  } catch (err) {
    // พิมพ์ Error ออกมาดูที่หน้าจอ Terminal (สำคัญมาก)
    console.error("Database Error:", err.sqlMessage || err.message);
    
    res.status(500).json({ 
      success: false, 
      message: "เกิดข้อผิดพลาดที่ระบบฐานข้อมูล",
      error: err.sqlMessage || err.message // ส่ง error กลับไปดูที่ Browser Console ด้วย
    });
  }
};


exports.delete_topic = async (req, res) => {
  try {
    const {id} = req.params;

    await db("evaluation_topics")
      .where({ id })
      .del();

    res.json({ message: "deleted"});
  } catch (error) {
    res.status(500).json({message: error.message})
  }
}


// อัพเดท indicators
exports.update_indicator = async (req, res) => {
  try {
    const { id } = req.params;
    const { topic_id ,code , name_th , description ,  type , weight , min_score , max_score , active } = req.body;
    await db("indicators")
      .where({ id })
      .update({
        topic_id ,code , name_th , description ,  type , weight , min_score , max_score , active
      });

    res.json({ message: "updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// เพิ่ม indicators
exports.create_indicator = async (req, res) => {
  try {
    const { topic_id ,code , name_th , description ,  type , weight , min_score , max_score , active = 1 } = req.body;

    // สร้างปีใหม่ (Default active = 0 ไปก่อน เดี๋ยวค่อยสั่งเปิด)
    await db('indicators').insert({
      topic_id ,code , name_th , description ,  type , weight , min_score , max_score , active
    });
    res.json({ message: "สร้างตัวชี้วัดเรียบร้อย" });
  } catch (err) { res.status(500).json({ error: err.message }); }
};



exports.delete_indicator = async (req, res) => {
  try {
    const {id} = req.params;

    await db("indicators")
      .where({ id })
      .del();

    res.json({ message: "deleted"});
  } catch (error) {
    res.status(500).json({message: error.message})
  }
}




