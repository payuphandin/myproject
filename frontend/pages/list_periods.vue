<template>
  <div class="admin-layout">
    
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="pa-4 py-8 relative-content" style="max-width: 1200px">
      <v-row class="mb-6" align="center">
        <v-col>
          <div class="d-flex align-center">
            <v-avatar color="indigo-lighten-4" size="48" class="me-3">
              <v-icon icon="mdi-calendar-clock" color="indigo-darken-2" />
            </v-avatar>
            <div>
              <h2 class="text-h5 font-weight-bold text-indigo-darken-4">จัดการรอบประเมิน</h2>
              <p class="text-caption text-grey-darken-1 mb-0">จัดการและกำหนดช่วงเวลาการประเมินผลพนักงาน</p>
            </div>
          </div>
        </v-col>
        <v-col class="text-end">
          <v-btn
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            rounded="xl"
            elevation="4"
            size="large"
            class="text-none"
            @click="openAdd"
          >
            เพิ่มรอบประเมิน
          </v-btn>
        </v-col>
      </v-row>

      <v-card elevation="0" rounded="xl" class="glass-card">
        <v-data-table 
          :headers="headers" 
          :items="items" 
          hover
          class="bg-transparent"
        >
          <template #item.name_th="{ item }">
            <div class="font-weight-bold text-indigo-darken-3">{{ item.name_th }}</div>
            <div class="text-caption text-grey font-italic">Code: {{ item.code }}</div>
          </template>

          <template #item.is_active="{ item }">
            <v-chip
              :color="item.is_active ? 'success' : 'grey'"
              size="small"
              variant="flat"
              class="px-3"
            >
              {{ item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน' }}
            </v-chip>
          </template>

          <template #item.actions="{ item }">
            <div class="d-flex justify-center">
              <v-btn icon="mdi-pencil" size="x-small" variant="text" color="indigo" @click="openEdit(item)" />
              <v-btn icon="mdi-delete" size="x-small" variant="text" color="red-lighten-1" @click="remove(item)" />
            </div>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog v-model="dialog" max-width="600" persistent>
      <v-card rounded="xl" class="pa-4 shadow-24">
        <v-card-title class="text-h6 font-weight-bold text-indigo">
          {{ editMode ? '📝 แก้ไขรอบประเมิน' : '✨ เพิ่มรอบประเมินใหม่' }}
        </v-card-title>
        <v-divider class="mb-4" />
        <v-card-text>
            <v-row dense>
                <v-col cols="12" md="8"><v-text-field label="ชื่อรอบประเมิน" v-model="form.name_th" variant="outlined" rounded="lg" /></v-col>
                <v-col cols="12" md="4"><v-text-field label="รหัส" v-model="form.code" variant="outlined" rounded="lg" /></v-col>
                <v-col cols="12" md="6"><v-text-field label="ปี พ.ศ." v-model="form.buddhist_year" type="number" variant="outlined" rounded="lg" /></v-col>
                <v-col cols="12" md="6"><v-switch v-model="form.is_active" label="เปิดใช้งาน" color="success" inset /></v-col>
                <v-col cols="12" md="6"><v-text-field label="วันที่เริ่ม" v-model="form.start_date" type="date" variant="outlined" rounded="lg" /></v-col>
                <v-col cols="12" md="6"><v-text-field label="วันที่สิ้นสุด" v-model="form.end_date" type="date" variant="outlined" rounded="lg" /></v-col>
            </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" rounded="xl" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn color="indigo-darken-1" variant="elevated" rounded="xl" class="px-6" @click="save">บันทึกข้อมูล</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
/* พื้นหลังไล่เฉดสีแบบนุ่มนวล */
.admin-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
  overflow: hidden;
  font-family: 'Sarabun', sans-serif;
}

/* ตกแต่งวงกลมฟุ้งๆ (Blobs) ให้ดูมีมิติ */
.blob-1 {
  position: absolute;
  top: -100px;
  right: -50px;
  width: 400px;
  height: 400px;
  background: rgba(63, 81, 181, 0.1);
  border-radius: 50%;
  filter: blur(80px);
  z-index: 0;
}

.blob-2 {
  position: absolute;
  bottom: -50px;
  left: -50px;
  width: 300px;
  height: 300px;
  background: rgba(0, 188, 212, 0.1);
  border-radius: 50%;
  filter: blur(60px);
  z-index: 0;
}

.relative-content {
  position: relative;
  z-index: 1;
}

/* เอฟเฟกต์การ์ดกระจก (Glassmorphism) */
.glass-card {
  background: rgba(255, 255, 255, 0.7) !important;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.07) !important;
}

/* ปรับแต่ง Table ให้ดูคลีน */
:deep(.v-data-table-header) {
  background: rgba(63, 81, 181, 0.05);
}

:deep(.v-data-table-header th) {
  font-weight: bold !important;
  color: #3949ab !important;
  text-transform: uppercase;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
}

/* เพิ่ม Transition เมื่อ Hover แถว */
:deep(.v-data-table__tr:hover) {
  background: rgba(255, 255, 255, 0.5) !important;
  transition: all 0.3s ease;
}
</style>


<script setup>
import { ref, onMounted, onUnmounted } from "vue" // เพิ่ม onUnmounted
import axios from "axios"
import { useRouter } from 'vue-router'

const router = useRouter()
const items = ref([])
const dialog = ref(false)
const editMode = ref(false)
const form = ref({
    id: null, code: "", name_th: "", buddhist_year: "", 
    start_date: "", end_date: "", is_active: true
})

let authChecker = null // ตัวแปรสำหรับเก็บ Timer

// --- 1. จัดการ AUTH & REDIRECT ---

// ฟังก์ชันสำหรับเตะผู้ใช้ออก
const forceLogout = () => {
    localStorage.removeItem("auth_token")
    router.push('/')
}

// ตั้งค่า Axios Interceptor (ถ้า Token บูดหรือหมดอายุระหว่างใช้งาน ให้เด้งทันที)
axios.interceptors.response.use(
    response => response,
    error => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            forceLogout()
        }
        return Promise.reject(error)
    }
)

const getAuth = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
})

// --- 2. LIFE CYCLE ---

onMounted(() => {
    // เช็คครั้งแรกตอนโหลดหน้า
    if (!localStorage.getItem("auth_token")) {
        forceLogout()
        return
    }
    load()

    // เฝ้าดู localStorage ทุกๆ 500ms (หายปุ๊บ ดีดปั๊บ ไม่ต้องรีเฟรช)
    authChecker = setInterval(() => {
        if (!localStorage.getItem("auth_token")) {
            forceLogout()
        }
    }, 500)

    // ดักฟังกรณีมีการลบ Token จาก Tab อื่นใน Browser เดียวกัน
    window.addEventListener('storage', (e) => {
        if (e.key === 'auth_token' && !e.newValue) {
            forceLogout()
        }
    })
})

onUnmounted(() => {
    // ล้าง Timer เมื่อออกจากหน้า เพื่อประหยัด RAM
    if (authChecker) clearInterval(authChecker)
})

// --- 3. API FUNCTIONS ---

async function load() {
    try {
        const { data } = await axios.get("http://localhost:7000/api/admin/list_periods", getAuth())
        items.value = data.data
    } catch (err) {
        // Interceptor ด้านบนจะจัดการเรื่อง 401 ให้โดยอัตโนมัติ
    }
}

async function save() {
    try {
        const payload = {
            ...form.value,
            start_date: formatDate(form.value.start_date),
            end_date: formatDate(form.value.end_date)
        }

        if (editMode.value) {
            await axios.put(`http://localhost:7000/api/admin/update_periods/${form.value.id}`, payload, getAuth())
        } else {
            await axios.post("http://localhost:7000/api/admin/create_periods", payload, getAuth())
        }

        dialog.value = false
        load()
    } catch (err) {
        if (err.response?.status !== 401) {
            alert("พลาด: " + (err.response?.data?.message || err.message))
        }
    }
}

async function remove(item) {
    if (!confirm(`ต้องการลบ "${item.name_th}" หรือไม่?`)) return
    try {
        await axios.delete(`http://localhost:7000/api/admin/delete_periods/${item.id}`, getAuth())
        load()
    } catch (err) {
        if (err.response?.status !== 401) alert("ลบไม่ได้")
    }
}

// --- 4. UI & FORMATTING ---

function formatDate(d) {
    if (!d) return ""
    return d.toString().split("T")[0]
}

const openAdd = () => {
    editMode.value = false
    form.value = { id: null, code: "", name_th: "", buddhist_year: 2569, start_date: "", end_date: "", is_active: true }
    dialog.value = true
}

const openEdit = (item) => {
    editMode.value = true
    form.value = { ...item }
    dialog.value = true
}

const headers = [
    { title: "ไอดี", key: "id" },
    { title: "ชื่อรอบ", key: "name_th" },
    { title: "รหัส", key: "code" },
    { title: "ปีพุทธศักราช", key: "buddhist_year" },
    { title: "เริ่ม", key: "start_date" },
    { title: "สิ้นสุด", key: "end_date" },
    { title: "สถานะ", key: "is_active" },
    { title: "จัดการ", key: "actions", align: 'center', sortable: false }
]
</script>