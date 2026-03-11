<template>
  <div class="evidence-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>
    <div class="blob-3"></div>

    <v-container class="pa-4 py-8 relative-content" style="max-width: 1200px">
      <v-row class="mb-6" align="center">
        <v-col cols="12">
          <div class="d-flex align-center justify-space-between header-blur pa-4 rounded-xl shadow-glass">
            <div class="d-flex align-center">
              <v-avatar color="indigo-darken-4" size="64" class="me-4 shadow-indigo">
                <v-icon icon="mdi-folder-upload" color="white" size="34" />
              </v-avatar>
              <div>
                <h2 class="text-h4 font-weight-black text-indigo-darken-4">ระบบจัดการเอกสารหลักฐาน</h2>
                <p class="text-subtitle-2 text-indigo-lighten-1 mb-0 font-weight-medium">
                  สำหรับการตรวจสอบและประเมินผลแยกตามด้านการปฏิบัติงาน
                </p>
              </div>
            </div>
            <v-chip v-if="selectedPeriod" color="indigo-darken-4" variant="flat" size="large" class="font-weight-bold">
              ความคืบหน้า: {{ uploadedCount }} / {{ evidences.length }}
            </v-chip>
          </div>
        </v-col>
      </v-row>

      <v-card border rounded="xl" class="glass-card pa-6 mb-8">
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-select v-model="selectedPeriod" :items="periods" item-title="name_th" item-value="id"
              label="เลือกปีการศึกษา / รอบการประเมิน" prepend-inner-icon="mdi-calendar-multiselect" variant="outlined"
              rounded="lg" color="indigo-darken-2" bg-color="white" hide-details @update:modelValue="loadData" />
          </v-col>
          <v-col v-if="selectedPeriod" cols="12" md="6">
            <div class="d-flex align-center justify-end">
              <div class="text-right me-4">
                <div class="text-caption font-weight-bold text-indigo-lighten-1">ภาพรวมการส่งเอกสาร</div>
                <div class="text-h7 font-weight-black text-indigo-darken-4">
                  {{ evidences.length > 0 ? Math.round((uploadedCount / evidences.length) * 100) : 0 }}%
                </div>
              </div>
              <div style="width: 200px">
                <v-progress-linear :model-value="evidences.length > 0 ? (uploadedCount / evidences.length) * 100 : 0" 
                  color="indigo-darken-2" height="12" rounded striped />
              </div>
            </div>
          </v-col>
        </v-row>
      </v-card>

      <div v-if="selectedPeriod">
        <div class="d-flex align-center mb-4">
          <v-icon icon="mdi-file-document-edit" color="indigo-darken-2" class="me-2" />
          <h3 class="text-h5 font-weight-bold text-indigo-darken-4">รายการส่งเอกสารแยกตามด้าน</h3>
        </div>

        <v-expansion-panels multiple variant="accordion" class="custom-panels mb-8">
          <v-expansion-panel v-for="topic in topicGroups" :key="topic.code" class="glass-panel mb-4 overflow-hidden">
            <v-expansion-panel-title class="py-4">
              <div class="d-flex align-center w-100">
                <v-avatar :color="topic.color" size="32" class="me-3 text-white font-weight-bold text-caption shadow-sm">
                  {{ topic.code.replace('TOP', '') }}
                </v-avatar>
                <div class="text-h6 font-weight-bold text-indigo-darken-4">{{ topic.name }}</div>
                <v-spacer />
                <v-chip size="small" variant="flat" :color="topic.color" class="text-white">
                  {{ getEvidencesByTopic(topic.code).length }} รายการ
                </v-chip>
              </div>
            </v-expansion-panel-title>

            <v-expansion-panel-text>
              <v-data-table :headers="headers" :items="getEvidencesByTopic(topic.code)" class="bg-transparent" hover
                hide-default-footer :items-per-page="-1">
                <template #item.code="{ value }">
                  <span class="font-weight-bold text-indigo-darken-2">{{ value }}</span>
                </template>

                <template #item.file="{ item }">
                  <v-file-input v-model="item.file" density="compact" label="เลือกไฟล์เพื่อส่ง" hide-details
                    variant="outlined" rounded="lg" accept=".pdf,.jpg,.png,.doc,.docx"
                    prepend-inner-icon="mdi-paperclip" class="my-2" :disabled="item.uploaded" />
                </template>

                <template #item.status="{ item }">
                  <v-chip :color="item.uploaded ? 'success' : 'warning'" size="small" variant="tonal"
                    class="font-weight-bold" :prepend-icon="item.uploaded ? 'mdi-check-circle' : 'mdi-clock-outline'">
                    {{ item.uploaded ? 'ส่งไฟล์สำเร็จ' : 'ยังไม่ได้ส่ง' }}
                  </v-chip>
                </template>

                <template #item.action="{ item }">
                  <v-btn v-if="item.uploaded" icon="mdi-trash-can-outline" color="error" size="x-small" variant="text"
                    @click="deleteFile(item)" />
                </template>
              </v-data-table>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <div class="text-center mb-12">
          <v-btn color="indigo-darken-4" size="x-large" rounded="xl" @click="uploadAll" :loading="uploadingAll"
            prepend-icon="mdi-cloud-upload" class="px-12 shadow-indigo font-weight-bold">
            ยืนยันการส่งเอกสารทั้งหมดที่เลือก
          </v-btn>
        </div>

        <v-divider class="mb-10" />

        <div v-if="evaluationResults.length > 0">
          <div class="d-flex align-center mb-4">
            <v-icon icon="mdi-shield-check" color="teal-darken-2" class="me-2" />
            <h3 class="text-h5 font-weight-black text-teal-darken-4">ผลการประเมิน</h3>
          </div>
          <v-card border rounded="xl" class="glass-card mb-10 overflow-hidden">
            <v-data-table :headers="historyHeaders" :items="evaluationResults" class="bg-transparent"
              hide-default-footer :items-per-page="-1">
              
              <template #item.code="{ value }">
                <v-chip size="x-small" label color="grey-lighten-4" class="text-indigo-darken-4 font-weight-bold">
                  {{ value }}
                </v-chip>
              </template>

              <template #item.result="{ item }">
                <div v-if="item.evaluation_result?.score !== null" class="d-flex align-center">
                  <span class="text-h6 font-weight-black text-indigo-darken-2 me-2">
                    {{ item.evaluation_result.score }}
                  </span>
                  <v-rating :model-value="Number(item.evaluation_result.score)" readonly density="compact"
                    size="x-small" color="amber-darken-3" half-increments />
                </div>
                <span v-else class="text-caption text-grey">รอการประเมิน</span>
              </template>

              <template #item.value_yes_no="{ item }">
                <v-chip v-if="item.evaluation_result?.value_yes_no !== null"
                  :color="item.evaluation_result.value_yes_no ? 'success' : 'error'" size="small" variant="flat">
                  {{ item.evaluation_result.value_yes_no ? 'ผ่านเกณฑ์' : 'ปรับปรุง' }}
                </v-chip>
                <span v-else>-</span>
              </template>

              <template #item.notes="{ item }">
                <span class="text-body-2 text-grey-darken-2">
                  {{ item.evaluation_result?.notes || 'ไม่มีข้อความตอบกลับ' }}
                </span>
              </template>

              <template #item.status="{ item }">
                <v-chip :color="item.evaluation_result?.status === 'submitted' ? 'indigo-darken-2' : 'grey'"
                  size="x-small" variant="outlined" class="font-weight-bold">
                  {{ item.evaluation_result?.status === 'submitted' ? 'ประกาศผลแล้ว' : 'รอยืนยัน' }}
                </v-chip>
              </template>
            </v-data-table>
          </v-card>
        </div>
      </div>

      <v-alert v-else type="info" variant="tonal" class="rounded-xl" icon="mdi-information">
        กรุณาเลือกปีการศึกษาหรือรอบการประเมิน เพื่อเข้าถึงระบบจัดการเอกสารหลักฐาน
      </v-alert>

    </v-container>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const { $api } = useNuxtApp()

// --- State Management ---
const periods = ref([])
const selectedPeriod = ref(null)
const evidences = ref([]) // สำหรับตารางส่งเอกสาร
const evaluationResults = ref([]) // สำหรับตารางผลประเมิน (แยก API)
const uploadingAll = ref(false)

const topicGroups = [
  { code: 'TOP1', name: 'ด้านที่ 1 การจัดการเรียนรู้', color: 'indigo-darken-1' },
  { code: 'TOP2', name: 'ด้านที่ 2 การบริหารจัดการชั้นเรียน', color: 'teal-darken-2' },
  { code: 'TOP3', name: 'ด้านที่ 3 การพัฒนาตนเองและวิชาชีพ', color: 'purple-darken-1' },
  { code: 'TOP4', name: 'ด้านที่ 4 ภาระงานอื่นๆ', color: 'orange-darken-4' }
]

const headers = [
  { title: 'รหัส', key: 'code', width: '90px', sortable: false },
  { title: 'รายการเอกสารหลักฐาน', key: 'name_th', sortable: false },
  { title: 'สถานะการส่ง', key: 'status', width: '180px', sortable: false },
  { title: 'แนบไฟล์ (PDF/JPG)', key: 'file', width: '250px', sortable: false },
  { title: 'ลบ', key: 'action', width: '60px', align: 'center', sortable: false }
]

const historyHeaders = [
  { title: 'รหัสตัวบ่งชี้', key: 'code', width: '110px' },
  { title: 'ผู้รับการประเมิน', key: 'evaluatee_name', width: '150px' },
  { title: 'ผู้ประเมิน', key: 'evaluator_name', width: '150px' },
  { title: 'ตัวชี้วัดที่ประเมิน', key: 'name_th' },
  { title: 'คะแนน', key: 'result', width: '200px' },
  { title: 'ข้อเสนอแนะจากกรรมการ', key: 'notes' },
  { title: 'ผ่าน/ไม่ผ่าน', key: 'value_yes_no' },
  { title: 'สถานะ', key: 'status', width: '140px', align: 'center' }
]

// --- Computed Properties ---
const uploadedCount = computed(() => evidences.value.filter(e => e.uploaded).length)

// --- Logic Functions ---

async function loadPeriods() {
  try {
    const token = localStorage.getItem("auth_token");
    const { data } = await $api.get('/api/evaluatee/periods-list', {
      headers: { Authorization: `Bearer ${token}` }
    })
    periods.value = data
  } catch (e) {
    if (e.response?.status === 401) { localStorage.clear(); router.push('/login') }
  }
}

// ฟังก์ชันหลักที่ใช้เรียกข้อมูลทั้งหมด
async function loadData() {
  if (!selectedPeriod.value) return
  await Promise.all([
    loadEvidences(),
    loadEvaluationResults()
  ])
}

// API เส้นเดิม: สำหรับรายการเอกสารหลักฐาน
async function loadEvidences() {
  try {
    const token = localStorage.getItem("auth_token");
    const { data } = await $api.get('/api/evaluatee/evidence-list', {
      params: { period_id: selectedPeriod.value },
      headers: { Authorization: `Bearer ${token}` }
    })

    evidences.value = data.map(e => {
      let assignedTopic = '';
      const codeStr = String(e.code || '');
      // Auto-Grouping Logic (TOP1-TOP4)
      if (codeStr.startsWith('1') || codeStr.includes('ด้านที่ 1')) assignedTopic = 'TOP1';
      else if (codeStr.startsWith('2') || codeStr.includes('ด้านที่ 2')) assignedTopic = 'TOP2';
      else if (codeStr.startsWith('3') || codeStr.includes('ด้านที่ 3')) assignedTopic = 'TOP3';
      else if (codeStr.startsWith('4') || codeStr.includes('ด้านที่ 4')) assignedTopic = 'TOP4';
      
      if (!assignedTopic) {
        const id = parseInt(e.indicator_id);
        if (id <= 8) assignedTopic = 'TOP1';
        else if (id <= 12) assignedTopic = 'TOP2';
        else if (id <= 15) assignedTopic = 'TOP3';
        else assignedTopic = 'TOP4';
      }

      return {
        ...e,
        topic_code: assignedTopic || 'TOP1',
        file: null,
        uploaded: !!e.uploaded,
        file_name: e.file_name || null,
        id: e.attachment_id
      }
    })
  } catch (e) { console.error("Evidence Load failed:", e) }
}

// API เส้นใหม่: สำหรับผลการประเมินโดยเฉพาะ
async function loadEvaluationResults() {
  try {
    const token = localStorage.getItem("auth_token");
    const { data } = await $api.get('/api/evaluatee/evaluation_result', {
      params: { period_id: selectedPeriod.value },
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("Data from API:", data); // 👈 เพิ่ม log เพื่อเช็คใน Inspect > Console

    // ไม่ต้องกรองออก (filter) เผื่อข้อมูลบางตัวเป็น null จะได้เห็นว่าแถวขึ้น
    evaluationResults.value = data; 
    
  } catch (e) { 
    console.error("Evaluation Results Load failed:", e); 
  }
}

function getEvidencesByTopic(topicCode) {
  return evidences.value.filter(e => e.topic_code === topicCode)
}

// --- Upload & Delete Functions (ใช้ API เดิม) ---
async function uploadAll() {
  const pending = evidences.value.filter(item => item.file && !item.uploaded);
  if (pending.length === 0) return alert("ไม่พบไฟล์ที่รอการอัปโหลด");
  uploadingAll.value = true;
  const token = localStorage.getItem("auth_token");
  try {
    for (const item of pending) {
      const fd = new FormData();
      fd.append("file", item.file);
      fd.append("period_id", selectedPeriod.value);
      fd.append("indicator_id", item.indicator_id);
      fd.append("evidence_type_id", item.evidence_type_id);

      if (item.id) {
        await $api.put(`/api/upload/evaluatee_upload/${item.id}/file`, fd, {
          headers: { "Content-Type": "multipart/form-data", "Authorization": `Bearer ${token}` }
        });
      } else {
        await $api.post("/api/upload/upload_evidence", fd, {
          headers: { "Content-Type": "multipart/form-data", "Authorization": `Bearer ${token}` }
        });
      }
    }
    alert("ดำเนินการส่งเอกสารสำเร็จ");
    await loadData();
  } catch (e) { alert("การอัปโหลดขัดข้อง"); }
  finally { uploadingAll.value = false; }
}

async function deleteFile(item) {
  if (!confirm(`ยืนยันการลบไฟล์: ${item.file_name}?`)) return;
  try {
    const token = localStorage.getItem("auth_token");
    await $api.delete(`/api/upload/${item.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert("ลบไฟล์สำเร็จ");
    await loadData();
  } catch (e) { alert("ลบไม่สำเร็จ"); }
}

onMounted(async () => {
  if (!localStorage.getItem("auth_token")) { router.push('/login'); return }
  await loadPeriods()
})
</script>

<style scoped>
/* รักษาสไตล์เดิมของคุณไว้ได้เลยครับ */
.evidence-layout { min-height: 100vh; background: #f8fafc; position: relative; overflow: hidden; }
.header-blur { background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(10px); }
.glass-card { background: rgba(255, 255, 255, 0.8) !important; backdrop-filter: blur(12px); }
/* ... สไตล์อื่นๆ ... */
</style>