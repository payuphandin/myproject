const db = require('../db/knex')


// GET /api/evaluatee/evaluation-result
exports.evaluation_result = async (req, res) => {
    try {
        const evaluatee_id = req.user.id; 
        const { period_id } = req.query;

        if (!period_id) {
            return res.status(400).json({ message: "กรุณาระบุรอบการประเมิน (period_id)" });
        }

        const results = await db('evaluation_results as er')
            .select(
                'er.id',
                'i.code',
                'i.name_th as indicator_name',
                'u1.name_th as evaluatee_name', 
                'u2.name_th as evaluator_name',
                'er.score',
                'er.value_yes_no',
                'er.notes',
                'er.status'
            )
            .join('indicators as i', 'er.indicator_id', 'i.id')
            .join('users as u1', 'er.evaluatee_id', 'u1.id')
            .join('users as u2', 'er.evaluator_id', 'u2.id')
            .where('er.evaluatee_id', evaluatee_id)
            .andWhere('er.period_id', period_id)
            .orderBy('i.code', 'asc');

        // ✨ ปรับตรงนี้: จัด Format ให้ตรงกับที่ Frontend .evaluation_result เรียกใช้
        const formattedData = results.map(item => ({
            code: item.code,
            name_th: item.indicator_name, // ใส่ชื่อลงใน name_th เพื่อให้ตารางแสดงผล
            evaluatee_name: item.evaluatee_name,
            evaluator_name: item.evaluator_name,
            evaluation_result: {
                score: item.score,
                value_yes_no: item.value_yes_no === null ? null : !!item.value_yes_no,
                notes: item.notes,
                status: item.status
            }
        }));

        res.json(formattedData);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};

// http://localhost:7000/api/evaluatee/evidence-list
exports.evidenceList = async (req, res) => {
  try {
    const evaluatee_id = req.user.id
    // รับ period_id จาก query ถ้าไม่มีให้ใช้ตัวที่ active
    const period_id = req.query.period_id 

    let period;
    if (period_id) {
      period = await db('evaluation_periods').where('id', period_id).first()
    } else {
      period = await db('evaluation_periods').where('is_active', 1).first()
    }

    if (!period) {
      return res.status(400).json({ message: 'No active period found' })
    }

    const list = await db('evidence_types as e')
      .select(
        'e.id as evidence_type_id',
        'e.code',
        'e.name_th',
        'ie.indicator_id',
        'a.id as attachment_id',
        'a.file_name',
        db.raw('CASE WHEN a.id IS NOT NULL THEN true ELSE false END as uploaded'),
        
        // 👉 ดึงข้อมูลการประเมิน
        'er.score',
        'er.value_yes_no',
        'er.notes',
        'er.status as evaluation_status'
      )
      .join('indicator_evidence as ie', 'ie.evidence_type_id', 'e.id')
      // Join ไฟล์แนบ
      .leftJoin('attachments as a', function () {
        this.on('a.evidence_type_id', '=', 'e.id')
          .andOn('a.indicator_id', '=', 'ie.indicator_id')
          .andOn('a.evaluatee_id', '=', db.raw('?', [evaluatee_id]))
          .andOn('a.period_id', '=', db.raw('?', [period.id]))
      })
      // 👉 Left Join ผลประเมิน (เพิ่มส่วนนี้)
      .leftJoin('evaluation_results as er', function () {
        this.on('er.indicator_id', '=', 'ie.indicator_id')
          .andOn('er.evaluatee_id', '=', db.raw('?', [evaluatee_id]))
          .andOn('er.period_id', '=', db.raw('?', [period.id]))
      })

    // ตกแต่งข้อมูลก่อนส่งกลับ (Transform)
    const formattedList = list.map(row => ({
      evidence_type_id: row.evidence_type_id,
      code: row.code,
      name_th: row.name_th,
      indicator_id: row.indicator_id,
      attachment_id: row.attachment_id,
      uploaded: !!row.uploaded,
      file_name: row.file_name,
      // ยุบรวมข้อมูลประเมินเข้า object เดียวเพื่อให้ Frontend ใช้ง่าย
      evaluation_result: row.evaluation_status ? {
        score: row.score,
        value_yes_no: row.value_yes_no,
        notes: row.notes,
        status: row.evaluation_status
      } : null
    }))

    res.json(formattedList)

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

exports.listPeriods = async (req, res) => {
  const rows = await db('evaluation_periods')
    .select('id', 'name_th')
    .orderBy('id', 'desc')

  res.json(rows)
}

