<template>
  <div class="admin-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="pa-6 py-10 relative-content" style="max-width: 1400px">
      
      <v-row class="mb-6" align="center">
        <v-col cols="12" md="6">
          <div class="d-flex align-center">
            <v-avatar color="indigo-lighten-4" size="54" class="me-4 shadow-sm">
              <v-icon icon="mdi-format-list-checks" color="indigo-darken-2" size="30" />
            </v-avatar>
            <div>
              <h2 class="text-h5 font-weight-bold text-indigo-darken-4">จัดการตัวชี้วัด</h2>
              <p class="text-caption text-grey-darken-1 mb-0">กำหนดเกณฑ์และหัวข้อสำหรับการประเมินผลครู</p>
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="6" class="text-md-end">
          <v-btn
            color="indigo-darken-1"
            prepend-icon="mdi-plus-circle"
            rounded="xl"
            elevation="4"
            size="large"
            class="px-8"
            @click="openAddDialog"
          >
            เพิ่มตัวชี้วัดใหม่
          </v-btn>
        </v-col>
      </v-row>

      <v-card border rounded="xl" class="glass-card overflow-hidden">
        <v-data-table 
          :headers="headers" 
          :items="indicators" 
          hover
          class="bg-transparent"
        >
          <template #item.topic_id="{ item }">
            <div class="py-2">
              <div class="text-caption font-weight-bold text-indigo-darken-2">ID: {{ item.topic_id }}</div>
              <div class="text-body-2 text-truncate" style="max-width: 200px">
                {{ getTopicName(item.topic_id) }}
              </div>
            </div>
          </template>

          <template #item.code="{ value }">
            <v-chip size="x-small" variant="flat" color="blue-grey-lighten-4" class="font-weight-bold">
              {{ value }}
            </v-chip>
          </template>

          <template #item.name_th="{ value }">
            <span class="font-weight-bold text-indigo-darken-3">{{ value }}</span>
          </template>

          <template #item.type="{ value }">
            <v-chip 
              size="x-small" 
              :color="value === 'score_1_4' ? 'indigo-lighten-1' : 'teal-lighten-1'" 
              variant="tonal"
              class="font-weight-medium"
            >
              {{ value === 'score_1_4' ? 'คะแนน 1-4' : 'ผ่าน/ไม่ผ่าน' }}
            </v-chip>
          </template>

          <template #item.weight="{ value }">
  <div class="text-center">
    <span class="text-h7  text-blue-grey-darken-3">
      {{ value }}
    </span>
  </div>
</template>

          <template #item.active="{ value }">
            <v-chip size="x-small" :color="value ? 'success' : 'grey'" variant="flat" class="px-3">
              {{ value ? 'เปิดใช้งาน' : 'ปิด' }}
            </v-chip>
          </template>

          <template #item.actions="{ item }">
            <div class="d-flex ga-1">
              <v-btn icon="mdi-pencil" size="small" variant="tonal" color="indigo" @click="editIndicator(item)" />
              <v-btn icon="mdi-delete" size="small" variant="tonal" color="red" @click="deleteIndicator(item.id)" />
            </div>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog v-model="dialog" max-width="700" persistent>
      <v-card rounded="xl" class="pa-2">
        <v-card-title class="pa-4 d-flex align-center">
          <v-avatar :color="editingId ? 'orange-lighten-4' : 'indigo-lighten-4'" size="40" class="me-3">
            <v-icon :icon="editingId ? 'mdi-pencil' : 'mdi-plus'" :color="editingId ? 'orange-darken-2' : 'indigo-darken-2'" />
          </v-avatar>
          <span class="font-weight-bold">{{ editingId ? 'แก้ไขตัวชี้วัด' : 'สร้างตัวชี้วัดใหม่' }}</span>
        </v-card-title>
        
        <v-divider />

        <v-card-text class="pt-6">
          <v-row dense>
            <v-col cols="12" md="8">
              <v-select 
                v-model="form.topic_id" 
                :items="topics" 
                item-title="title_th" 
                item-value="id"
                label="หัวข้อการประเมิน (Topic)" 
                variant="outlined"
                rounded="lg"
                color="indigo"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field v-model="form.code" label="รหัสตัวชี้วัด (Code)" variant="outlined" rounded="lg" color="indigo" />
            </v-col>

            <v-col cols="12">
              <v-text-field v-model="form.name_th" label="ชื่อตัวชี้วัด" variant="outlined" rounded="lg" color="indigo" />
            </v-col>

            <v-col cols="12">
              <v-textarea v-model="form.description" label="คำอธิบายรายละเอียด" variant="outlined" rows="3" rounded="lg" color="indigo" />
            </v-col>

            <v-col cols="12" md="4">
              <v-select v-model="form.type" :items="typeOptions" label="รูปแบบการให้คะแนน" variant="outlined" rounded="lg" color="indigo" />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field v-model="form.weight" type="number" label="น้ำหนักคะแนน" variant="outlined" rounded="lg" color="indigo" />
            </v-col>

            <v-col cols="12" md="4">
              <div class="d-flex align-center h-100 px-2">
                <v-switch v-model="form.active" :true-value="1" :false-value="0" label="สถานะการใช้งาน" color="success" hide-details />
              </div>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" rounded="xl" @click="resetForm" class="px-6">ยกเลิก</v-btn>
          <v-btn 
            :color="editingId ? 'orange-darken-1' : 'indigo-darken-1'" 
            variant="elevated" 
            rounded="xl" 
            class="px-10 shadow-sm"
            @click="saveIndicator"
          >
            บันทึกข้อมูล
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import axios from "axios"

const indicators = ref([])
const topics = ref([])
const editingId = ref(null)
const dialog = ref(false)

const form = ref({
  topic_id: null,
  code: "",
  name_th: "",
  description: "",
  type: "score_1_4",
  weight: 1,
  active: 1
})

const headers = [
  { title: "หัวข้อ (Topic)", key: "topic_id", width: '250px' },
  { title: "Code", key: "code", align: 'center' },
  { title: "ตัวชี้วัด", key: "name_th" },
  { title: "ประเภท", key: "type", align: 'center' },
  { title: "น้ำหนัก", key: "weight", align: 'center' },
  { title: "สถานะ", key: "active", align: 'center' },
  { title: "จัดการ", key: "actions", sortable: false, align: 'end' }
]

const typeOptions = [
  { title: "คะแนน 1–4", value: "score_1_4" },
  { title: "ผ่าน / ไม่ผ่าน", value: "yes_no" }
]

const api = axios.create({ baseURL: "http://localhost:7000/api/admin" })

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem("auth_token")
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

onMounted(async () => {
  await Promise.all([loadIndicators(), loadTopics()])
})

async function loadIndicators() {
  const { data } = await api.get("/indicators")
  indicators.value = data.data
}

async function loadTopics() {
  const { data } = await api.get("/list_topics")
  topics.value = data.data
}

function getTopicName(id) {
  const topic = topics.value.find(t => t.id === id)
  return topic ? topic.title_th : 'ไม่ระบุ'
}

function openAddDialog() {
  resetForm()
  dialog.value = true
}

function editIndicator(item) {
  editingId.value = item.id
  form.value = { ...item }
  dialog.value = true
}

function resetForm() {
  editingId.value = null
  dialog.value = false
  form.value = {
    topic_id: null, code: "", name_th: "", description: "",
    type: "score_1_4", weight: 1, active: 1
  }
}

async function saveIndicator() {
  if (!form.value.topic_id || !form.value.code || !form.value.name_th) {
    alert("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน")
    return
  }

  try {
    if (editingId.value) {
      await api.put(`/update_indicator/${editingId.value}`, form.value)
    } else {
      await api.post("/create_indicator", form.value)
    } 
    await loadIndicators()
    resetForm()
  } catch (error) {
    alert("เกิดข้อผิดพลาดในการบันทึก")
  }
}

async function deleteIndicator(id) {
  if (!confirm("ยืนยันการลบตัวชี้วัดนี้?")) return
  try {
    await api.delete(`/indicators/${id}`)
    await loadIndicators()
  } catch (error) {
    alert("ลบไม่สำเร็จ")
  }
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f4f8 0%, #d7e3ec 100%);
  position: relative;
  overflow: hidden;
  font-family: 'Sarabun', sans-serif;
}

.blob-1 {
  position: absolute;
  top: -100px;
  left: -50px;
  width: 500px;
  height: 500px;
  background: rgba(63, 81, 181, 0.08);
  border-radius: 50%;
  filter: blur(80px);
}

.blob-2 {
  position: absolute;
  bottom: -100px;
  right: -50px;
  width: 400px;
  height: 400px;
  background: rgba(0, 188, 212, 0.08);
  border-radius: 50%;
  filter: blur(80px);
}

.relative-content {
  position: relative;
  z-index: 1;
}

.glass-card {
  background: rgba(255, 255, 255, 0.75) !important;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5) !important;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.05) !important;
}

:deep(.v-data-table-header) {
  background: rgba(63, 81, 181, 0.05);
}

:deep(.v-data-table-header th) {
  font-weight: bold !important;
  color: #3f51b5 !important;
}

.shadow-sm {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05) !important;
}
</style>