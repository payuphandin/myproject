<template>
  <div class="admin-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="pa-6 py-10 relative-content" style="max-width: 1200px">
      
      <div class="d-flex align-center mb-8">
        <v-avatar color="indigo-lighten-4" size="54" class="me-4 shadow-sm">
          <v-icon icon="mdi-format-list-bulleted-type" color="indigo-darken-2" size="30" />
        </v-avatar>
        <div>
          <h2 class="text-h4 font-weight-bold text-indigo-darken-4">จัดการหัวข้อประเมิน</h2>
          <p class="text-caption text-grey-darken-1 mb-0">สร้างและแก้ไขหัวข้อหลักที่ใช้ในการประเมินผล</p>
        </div>
      </div>

      <v-row>
        <v-col cols="12" md="8">
          <v-card border rounded="xl" class="glass-card">
            <v-card-title class="pa-4 font-weight-bold text-indigo-darken-3 d-flex align-center">
              <v-icon start size="20">mdi-table</v-icon>
              รายการหัวข้อปัจจุบัน
            </v-card-title>
            
            <v-divider class="opacity-20" />

            <v-data-table :headers="headers" :items="topics" item-key="id" hover class="bg-transparent">
              <template #item.active="{ value }">
                <v-chip :color="value === 'active' ? 'green' : 'grey'" size="small" variant="flat" class="text-uppercase">
                  {{ value }}
                </v-chip>
              </template>

              <template #item.weight="{ value }">
                <span class="font-weight-bold">{{ value }}%</span>
              </template>

              <template #item.actions="{ item }">
                <div class="d-flex justify-center ga-1">
                  <v-btn icon="mdi-pencil" size="small" variant="tonal" color="indigo" @click="editTopic(item)" />
                  <v-btn icon="mdi-delete" size="small" variant="tonal" color="red" @click="deleteTopic(item.id)" />
                </div>
              </template>
            </v-data-table>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card class="rounded-xl glass-card border-indigo-lighten-4 sticky-form" :elevation="editingId ? 10 : 2">
            <v-toolbar color="transparent" flat>
              <v-toolbar-title class="font-weight-bold" :class="editingId ? 'text-orange-darken-3' : 'text-indigo-darken-3'">
                <v-icon start :icon="editingId ? 'mdi-pencil-circle' : 'mdi-plus-circle'" class="me-2" />
                {{ editingId ? "แก้ไขหัวข้อ" : "เพิ่มหัวข้อใหม่" }}
              </v-toolbar-title>
            </v-toolbar>

            <v-card-text class="pt-2">
              <v-text-field v-model="form.code" label="รหัสหัวข้อ (เช่น TOP1)" variant="outlined" rounded="lg" color="indigo" bg-color="white" class="mb-2" />
              
              <v-text-field v-model="form.title_th" label="ชื่อหัวข้อ (ภาษาไทย)" variant="outlined" rounded="lg" color="indigo" bg-color="white" class="mb-2" />

              <v-text-field v-model.number="form.weight" label="น้ำหนักคะแนน (%)" type="number" variant="outlined" rounded="lg" color="indigo" bg-color="white" class="mb-2" />

              <v-select
                v-model="form.active"
                :items="[
                { title: 'เปิดใช้งาน', value: 1 },
                { title: 'ปิดใช้งาน', value: 0 }
                ]"
                item-title="title"
                item-value="value"
                label="สถานะการใช้งาน"
                variant="outlined"
              />

              <v-textarea v-model="form.description" label="คำอธิบายเพิ่มเติม" variant="outlined" rounded="lg" rows="3" color="indigo" bg-color="white" />
            </v-card-text>

            <v-divider class="opacity-20" />

            <v-card-actions class="pa-4">
              <v-btn v-if="editingId" variant="text" color="grey-darken-1" rounded="xl" @click="resetForm">ยกเลิกแก้ไข</v-btn>
              <v-spacer />
              <v-btn :color="editingId ? 'orange-darken-1' : 'indigo-darken-2'" variant="elevated" rounded="xl" class="px-8 font-weight-bold" @click="saveTopic">
                {{ editingId ? "บันทึกการแก้ไข" : "บันทึกข้อมูล" }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import axios from "axios"

const topics = ref([])
const editingId = ref(null)
// เพิ่มฟิลด์ให้ครบในก้อน form
const form = ref({ code: "", title_th: "", description: "", weight: 0, active: "active" })

const headers = [
  { title: "รหัส", key: "code", width: "100px" },
  { title: "ชื่อหัวข้อ", key: "title_th" },
  { title: "คำอธิบาย", key: "description", width: "100px" },
  { title: "น้ำหนัก", key: "weight", width: "100px" },
  { title: "สถานะ", key: "active", width: "120px" },
  { title: "จัดการ", key: "actions", sortable: false, align: "center", width: "120px" }
]

const api = axios.create({ baseURL: "http://localhost:7000/api/admin" })
const getAuth = () => ({ headers: { Authorization: "Bearer " + localStorage.getItem("auth_token") } })

onMounted(loadTopics)

async function loadTopics() {
  try {
    const { data } = await api.get("/list_topics", getAuth())
    topics.value = data.data
  } catch (err) { console.error(err) }
}

function editTopic(item) {
  editingId.value = item.id
  // เลือกเฉพาะฟิลด์ที่ DB ต้องการอัปเดต ไม่เอา id ใส่เข้าไปใน form.value
  form.value = { 
    code: item.code,
    title_th: item.title_th,
    description: item.description,
    weight: item.weight,
    active: item.active // จะเป็น 1/0 หรือ active/inactive ก็ได้ตามที่คุณสะดวก
  }
}

// และแก้จุดนี้ด้วยครับ (ค่า Default ตอนล้างฟอร์ม)
function resetForm() {
  editingId.value = null;
  form.value = { code: "", title_th: "", description: "", weight: 0, active: 1 }; // ให้เป็นเลข 1
}


async function saveTopic() {
  if (!form.value.title_th || !form.value.code) return alert("กรุณากรอกข้อมูลให้ครบ")

  try {
    if (editingId.value) {
      await api.put(`/update_topics/${editingId.value}`, form.value, getAuth())
    } else {
      await api.post("/create_topics", form.value, getAuth())
      alert("เพิ่มหัวข้อสำเร็จ")
    }
    await loadTopics()
    resetForm()
  } catch (err) { alert("บันทึกไม่สำเร็จ") }
}

async function deleteTopic(id) {
  if (!confirm("ต้องการลบหัวข้อนี้หรือไม่?")) return
  try {
    await api.delete(`/delete_topic/${id}`, getAuth())
    alert("ลบหัวข้อสำเร็จ")
    await loadTopics()
  } catch (err) { alert("ลบไม่สำเร็จ") }
}
</script>