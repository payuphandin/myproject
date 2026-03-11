<template>
  <div class="eval-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>
    <div class="blob-3"></div>

    <v-container class="py-8 relative-content">
      <v-fade-transition hide-on-leave>

        <div v-if="selected === null" key="selection">
          <div class="d-flex align-center mb-8 glass-header pa-4 rounded-xl">
            <v-avatar color="indigo-darken-4" size="56" class="mr-4 shadow-glass">
              <v-icon color="white" size="32">mdi-account-star</v-icon>
            </v-avatar>
            <div>
              <h2 class="text-h4 font-weight-black text-indigo-darken-4">ระบบประเมินผล</h2>
              <p class="text-subtitle-2 text-indigo-lighten-1 mb-0 font-weight-bold">
                รายชื่อผู้รับการประเมินที่ได้รับมอบหมาย</p>
            </div>
          </div>

          <v-row>
            <v-col v-for="item in assignments" :key="item.id" cols="12" md="4">
              <v-hover v-slot="{ isHovering, props }">
                <v-card v-bind="props" :elevation="isHovering ? 12 : 1"
                  class="rounded-xl transition-swing glass-card pa-2"
                  :style="isHovering ? 'transform: translateY(-8px); border-color: #3f51b5 !important;' : ''">
                  <v-card-item>
                    <template v-slot:prepend>
                      <v-avatar color="white" size="64" class="mr-4 shadow-sm border">
                        <v-icon color="indigo-darken-4" size="32">mdi-account-outline</v-icon>
                      </v-avatar>
                    </template>
                    <v-card-title class="text-h6 font-weight-bold text-indigo-darken-4">{{ item.evaluatee_name
                      }}</v-card-title>
                    <v-card-subtitle class="font-weight-bold text-indigo-lighten-1">{{ item.dept_name
                      }}</v-card-subtitle>
                  </v-card-item>
                  <v-card-text class="py-4">
                    <v-chip size="small" variant="flat" color="indigo-lighten-5"
                      class="text-indigo-darken-4 font-weight-black" prepend-icon="mdi-calendar-clock">
                      รอบ: {{ item.period_name }}
                    </v-chip>
                  </v-card-text>
                  <v-card-actions>
                    <v-btn block rounded="xl" variant="flat" color="indigo-darken-4"
                      class="font-weight-bold shadow-indigo" size="large" @click="openEvaluate(item)">
                      เริ่มประเมิน
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-hover>
            </v-col>
          </v-row>
        </div>

        <div v-else key="evaluation">
          <v-card border rounded="xl" class="mb-8 sticky-header glass-card shadow-xl">
            <v-card-text class="py-4 px-6">
              <div class="d-flex align-center mb-4">
                <v-btn icon="mdi-arrow-left" variant="tonal" color="indigo-darken-4" @click="back" class="mr-4"></v-btn>
                <div style="flex: 1">
                  <div class="text-h5 font-weight-black text-indigo-darken-4">{{ selected.evaluatee_name }}</div>
                  <div class="text-caption font-weight-bold text-indigo-lighten-1">ความคืบหน้า: {{ gradedCount }}/{{
                    totalIndicators }} ข้อ</div>
                </div>
                <v-spacer />
                <v-btn variant="text" color="indigo-darken-4" class="mr-2 font-weight-bold"
                  @click="save('draft')">บันทึกร่างทั้งหมด</v-btn>
                <v-btn color="indigo-darken-4" prepend-icon="mdi-check-decagram" rounded="xl"
                  class="px-8 shadow-indigo font-weight-bold" @click="save('submitted')">ยืนยันการประเมิน</v-btn>
              </div>

              <v-progress-linear :model-value="(gradedCount / totalIndicators) * 100" color="indigo-darken-4"
                height="10" rounded striped></v-progress-linear>
            </v-card-text>
          </v-card>

          <v-expansion-panels multiple variant="accordion" class="mb-8 rounded-xl overflow-hidden">
            <v-expansion-panel v-for="topic in topicGroups" :key="topic.code" class="glass-card mb-4 border">
              <v-expansion-panel-title class="py-6">
                <v-avatar color="indigo-darken-4" size="32"
                  class="me-3 text-white font-weight-bold text-caption shadow-sm">
                  {{ topic.code.replace('TOP', '') }}
                </v-avatar>
                <span class="text-h6 font-weight-black text-indigo-darken-4">{{ topic.name }}</span>
                <v-spacer></v-spacer>
                <v-chip size="small" color="indigo-darken-4" variant="flat" class="font-weight-bold text-white">
                  {{ getIndicatorsByTopic(topic.code).length }} ตัวชี้วัด
                </v-chip>
              </v-expansion-panel-title>

              <v-expansion-panel-text class="pa-2 bg-white-glass">
                <div v-for="(i, idx) in getIndicatorsByTopic(topic.code)" :key="i.id" class="mb-6 mt-2">
                  <v-card border rounded="xl"
                    :class="['bg-white overflow-hidden shadow-sm transition-swing', getCardStatusClass(i.id)]">
                    <div class="d-flex align-start pa-6">
                      <v-avatar :color="form[i.id]?.score > 0 ? 'success' : 'indigo-darken-4'"
                        class="mr-4 font-weight-black text-white shadow-sm" size="36">
                        {{ i.display_idx }}
                      </v-avatar>

                      <div style="flex: 1">
                        <div class="text-h6 font-weight-bold mb-4 text-indigo-darken-4">{{ i.name_th }}</div>

                        <div v-if="filesByIndicator(i.id).length"
                          class="mb-5 pa-4 bg-white-glass rounded-xl border-dashed">
                          <div class="text-caption font-weight-black text-indigo-darken-2 mb-2 d-flex align-center">
                            <v-icon size="small" class="mr-1">mdi-paperclip</v-icon> หลักฐานประกอบ:
                          </div>
                          <div class="d-flex flex-wrap gap-2">
                            <v-chip v-for="file in filesByIndicator(i.id)" 
                            :key="file.id" 
                            :href="`http://localhost:7000${file.storage_path.startsWith('/') ? '' : '/'}${file.storage_path}`"
                              target="_blank" size="small" color="indigo-darken-4" variant="outlined"
                              class="mr-2 mb-2 bg-white font-weight-bold" prepend-icon="mdi-file-document-outline" link>
                              {{ file.file_name }}
                            </v-chip>
                          </div>
                        </div>

                        <v-divider class="mb-6 border-opacity-25" />

                        <div v-if="form[i.id]">
                          <v-row align="center">
                            <v-col cols="12" md="5">
                              <div class="text-subtitle-2 font-weight-black mb-2 text-indigo-darken-1">
                                การตรวจสอบเบื้องต้น</div>
                              <v-btn-toggle v-model="form[i.id].value_yes_no" color="indigo-darken-4" rounded="lg"
                                mandatory variant="elevated" density="comfortable">
                                <v-btn value="1" class="px-6">ผ่าน</v-btn>
                                <v-btn value="0" class="px-6">ไม่ผ่าน</v-btn>
                              </v-btn-toggle>
                            </v-col>

                            <v-col cols="12" md="7">
                              <div class="text-subtitle-2 font-weight-black mb-1 d-flex justify-space-between">
                                <span>ระดับคะแนน</span>
                                <v-chip :color="getScoreColor(form[i.id].score)" size="x-small" variant="flat"
                                  class="font-weight-bold px-3 text-white">
                                  {{ getScoreText(form[i.id].score) }}
                                </v-chip>
                              </div>
                              <v-slider v-model="form[i.id].score" :min="0" :max="5" :step="1"
                                :color="getScoreColor(form[i.id].score)" show-ticks="always" tick-size="4" hide-details
                                thumb-label></v-slider>
                            </v-col>
                          </v-row>

                          <v-textarea v-model="form[i.id].notes" label="ความเห็นเพิ่มเติม/ข้อเสนอแนะ" variant="outlined"
                            class="mt-6 custom-field" rows="2" auto-grow hide-details
                            bg-color="rgba(255,255,255,0.5)" />

                          <div class="d-flex justify-end mt-4">
                            <div class="d-flex justify-end mt-4 gap-2">
                              <v-btn size="small" variant="tonal" color="indigo-darken-1"
                                prepend-icon="mdi-content-save-edit-outline" @click="saveSingle(i.id, 'draft')">
                                บันทึกร่าง
                              </v-btn>

                              <v-btn size="small" variant="flat"
                                :color="form[i.id].score > 0 ? 'success' : 'grey-lighten-2'"
                                :disabled="form[i.id].score === 0" prepend-icon="mdi-check-circle"
                                @click="saveSingle(i.id, 'submitted')">
                                ยืนยันผลข้อนี้
                              </v-btn>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </v-card>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>
      </v-fade-transition>
    </v-container>
  </div>
</template>

<style scoped>
/* พื้นหลังและ Blobs เหมือนเดิม */
.eval-layout {
  min-height: 100vh;
  background: radial-gradient(circle at top left, #f8fafc 0%, #e0e7ff 40%, #dbeafe 100%);
  position: relative;
  overflow: hidden;
}
.blob-1, .blob-2, .blob-3 {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  z-index: 0;
  opacity: 0.5;
}
.blob-1 { top: -100px; left: -50px; width: 600px; height: 600px; background: rgba(165, 180, 252, 0.4); }
.blob-2 { bottom: -100px; right: -50px; width: 500px; height: 500px; background: rgba(165, 243, 252, 0.4); }
.blob-3 { top: 30%; right: 30%; width: 300px; height: 300px; background: rgba(199, 210, 254, 0.3); }

.relative-content { position: relative; z-index: 1; }

/* --- [จุดที่ปรับแก้] ทำให้เป็นสีขาวหมอกที่ชัดขึ้น --- */
.glass-card {
  /* เพิ่มความทึบของสีขาวจาก 0.35 เป็น 0.75 */
  background: rgba(255, 255, 255, 0.75) !important;
  /* เพิ่มความเบลอเล็กน้อยเพื่อให้ดูฟุ้งขึ้น */
  backdrop-filter: blur(30px) saturate(180%);
  /* ปรับขอบให้ขาวขึ้น */
  border: 1px solid rgba(255, 255, 255, 0.8) !important;
}
/* -------------------------------------------------- */

.glass-header {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.sticky-header {
  position: sticky;
  top: 20px;
  z-index: 50;
}

.bg-white-glass {
  background: rgba(255, 255, 255, 0.5);
}

.border-dashed {
  border: 1px dashed rgba(63, 81, 181, 0.3) !important;
}

.shadow-indigo {
  box-shadow: 0 8px 20px rgba(26, 35, 126, 0.2) !important;
}

.card-done {
  border: 2px solid #4caf50 !important;
  background-color: #f1fcf1 !important;
}

.card-pending-files {
  border: 2px solid #fb8c00 !important;
  box-shadow: 0 0 15px rgba(251, 140, 0, 0.2) !important;
  animation: pulse-border 2s infinite;
}

@keyframes pulse-border {
  0% { border-color: rgba(251, 140, 0, 0.5); }
  50% { border-color: rgba(251, 140, 0, 1); }
  100% { border-color: rgba(251, 140, 0, 0.5); }
}

.custom-field :deep(.v-field) {
  border-radius: 12px !important;
}

.gap-2 { gap: 8px; }
</style>

<script setup>
import { computed, ref, onMounted, onUnmounted } from "vue" // เพิ่ม onUnmounted
import axios from "axios"
import { useRouter } from 'vue-router'

const router = useRouter()
const api = ref(null)
const assignments = ref([])
const attachments = ref([])
const indicators = ref([])
const selected = ref(null)
const form = ref({})

let authChecker = null // ตัวแปรสำหรับ Timer ตรวจ Token

// --- 1. ฟังก์ชันจัดการ AUTH & REDIRECT ---

const forceLogout = () => {
  localStorage.clear() // ล้างข้อมูลทั้งหมด
  router.push('/') // ดีดกลับหน้า /index ทันที
}

// --- 2. LIFE CYCLE (จุดสำคัญที่ทำให้เด้งทันที) ---

onMounted(() => {
  const token = localStorage.getItem("auth_token")
  
  // เช็คเบื้องต้นถ้าไม่มี Token ให้เด้งออกทันที
  if (!token) {
    forceLogout()
    return
  }

  // สร้าง Axios Instance พร้อม Interceptor ในตัว
  api.value = axios.create({
    baseURL: "http://localhost:7000/api/evaluator",
    headers: { Authorization: "Bearer " + token }
  })

  // ดักจับ Error 401 จาก API (กรณี Token หมดอายุระหว่างใช้งาน)
  api.value.interceptors.response.use(
    response => response,
    error => {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        forceLogout()
      }
      return Promise.reject(error)
    }
  )

  loadAssignments()

  // ** เครื่องตรวจสายตรวจ: เช็ค localStorage ทุก 0.5 วินาที **
  authChecker = setInterval(() => {
    if (!localStorage.getItem("auth_token")) {
      forceLogout()
    }
  }, 500)

  // ดักจับกรณีมีการ Logout จากหน้าต่าง (Tab) อื่น
  window.addEventListener('storage', (e) => {
    if (e.key === 'auth_token' && !e.newValue) forceLogout()
  })
})

onUnmounted(() => {
  // ล้าง Timer เมื่อปิดหน้า เพื่อไม่ให้เครื่องอืด
  if (authChecker) clearInterval(authChecker)
})

// --- 3. UI LOGIC & API FUNCTIONS (คงเดิมแต่เปลี่ยนไปใช้ api.value) ---

const topicGroups = [
  { code: 'TOP1', name: 'ด้านการจัดการเรียนการสอน' },
  { code: 'TOP2', name: 'ด้านการบริหารจัดการชั้นเรียน' },
  { code: 'TOP3', name: 'ด้านการพัฒนาตนเองและวิชาชีพ' },
  { code: 'TOP4', name: 'ด้านงานอื่นๆ ที่ได้รับมอบหมาย' }
]

const totalIndicators = computed(() => indicators.value.length)
const gradedCount = computed(() => Object.values(form.value).filter(f => f.score > 0).length)

const getScoreColor = (score) => {
  if (!score || score === 0) return 'grey-lighten-1'
  const colors = { 1: 'red-darken-1', 2: 'orange-darken-1', 3: 'blue-darken-1', 4: 'indigo-darken-1', 5: 'green-darken-1' }
  return colors[score]
}

const getScoreText = (score) => {
  if (!score || score === 0) return 'รอการประเมิน'
  const texts = { 1: 'น้อยที่สุด', 2: 'น้อย', 3: 'ปานกลาง', 4: 'ดี', 5: 'ดีเยี่ยม' }
  return texts[score]
}

const getCardStatusClass = (indicatorId) => {
  const f = form.value[indicatorId]
  const hasFiles = filesByIndicator(indicatorId).length > 0
  if (f?.status === 'submitted') return 'card-submitted'
  if (f?.score > 0) return 'card-done' 
  if (hasFiles) return 'card-pending-files'
  return ''
}

function getIndicatorsByTopic(topicCode) {
  return indicators.value.filter(ind => ind.topic_code === topicCode)
}

function filesByIndicator(indicatorId) {
  return attachments.value.filter(a => a.indicator_id === indicatorId)
}

async function loadAssignments() {
  try {
    const { data } = await api.value.get("/my-assignments")
    assignments.value = data.data
  } catch (error) {
    // Interceptor จะจัดการถ้าเป็น 401
  }
}

async function openEvaluate(row) {
  try {
    selected.value = { ...row }
    const [att, ind, res] = await Promise.all([
      api.value.get("/attachments", { params: { evaluatee_id: row.evaluatee_id, period_id: row.period_id } }),
      api.value.get("/indicators"),
      api.value.get("/results", { params: { evaluatee_id: row.evaluatee_id, period_id: row.period_id } })
    ])

    attachments.value = att.data.data
    indicators.value = ind.data.data.map((item, index) => {
      let assignedTopic = '';
      const codeStr = String(item.code || '').trim();
      if (/^1/.test(codeStr)) assignedTopic = 'TOP1';
      else if (/^2/.test(codeStr)) assignedTopic = 'TOP2';
      else if (/^3/.test(codeStr)) assignedTopic = 'TOP3';
      else if (/^4/.test(codeStr)) assignedTopic = 'TOP4';

      if (!assignedTopic) {
        if (index < 8) assignedTopic = 'TOP1';
        else if (index < 12) assignedTopic = 'TOP2';
        else if (index < 15) assignedTopic = 'TOP3';
        else assignedTopic = 'TOP4';
      }
      return { ...item, topic_code: assignedTopic, display_idx: index + 1 }
    })

    form.value = {}
    indicators.value.forEach(i => {
      const old = res.data.data.find(r => r.indicator_id === i.id) || {}
      form.value[i.id] = {
        score: old.score || 0,
        value_yes_no: old.value_yes_no?.toString() || "1",
        notes: old.notes || "",
        status: old.status || 'draft'
      }
    })
  } catch (err) {
    console.error(err)
  }
}

async function saveSingle(indicatorId, statusType = 'draft') {
    const i = indicators.value.find(ind => ind.id === indicatorId);
    const f = form.value[indicatorId];
    
    if (statusType === 'submitted' && f.score === 0) {
        alert("กรุณาให้คะแนนก่อนยืนยันผล");
        return;
    }

    const payload = [{
        period_id: selected.value.period_id,
        evaluatee_id: selected.value.evaluatee_id,
        topic_id: i.topic_id,
        indicator_id: i.id,
        score: f.score,
        value_yes_no: f.value_yes_no,
        notes: f.notes,
        status: statusType 
    }];

    try {
        await api.value.post("/save", payload);
        alert(`${statusType === 'submitted' ? 'ยืนยันผล' : 'บันทึกร่าง'}เรียบร้อย`);
        f.status = statusType; // อัปเดตสถานะในหน้าจอทันที
    } catch (err) { 
        if (err.response?.status !== 401) alert("เกิดข้อผิดพลาดในการบันทึก"); 
    }
}

async function save(statusType = 'submitted') {
  const rowsToSave = indicators.value.filter(i => form.value[i.id].score > 0);

  if (rowsToSave.length === 0) {
    alert("ยังไม่มีรายการที่ได้รับการประเมิน");
    return;
  }

  if (statusType === 'submitted' && rowsToSave.length < totalIndicators.value) {
    if (!confirm(`คุณยังประเมินไม่ครบ ต้องการยืนยันส่งผลหรือไม่?`)) return;
  }

  const payload = rowsToSave.map(i => ({
    period_id: selected.value.period_id,
    evaluatee_id: selected.value.evaluatee_id,
    topic_id: i.topic_id,
    indicator_id: i.id,
    score: form.value[i.id].score,
    value_yes_no: form.value[i.id].value_yes_no,
    notes: form.value[i.id].notes,
    status: statusType
  }));

  try {
    await api.value.post("/save", payload);
    alert(statusType === 'submitted' ? "ยืนยันผลเรียบร้อย" : "บันทึกร่างเรียบร้อย");
    if (statusType === 'submitted') back();
  } catch (err) { 
    if (err.response?.status !== 401) alert("เกิดข้อผิดพลาด"); 
  }
}

function back() {
  selected.value = null; attachments.value = []; indicators.value = []; form.value = {};
}
</script>