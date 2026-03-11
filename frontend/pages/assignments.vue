<template>
    <div class="admin-layout">
        <div class="blob-1"></div>
        <div class="blob-2"></div>

        <v-container class="pa-4 py-8 relative-content" style="max-width: 1200px">

            <v-row class="mb-6" align="center">
                <v-col cols="12">
                    <div class="d-flex align-center">
                        <v-avatar color="indigo-lighten-4" size="54" class="me-4 shadow-sm">
                            <v-icon icon="mdi-account-switch-outline" color="indigo-darken-2" size="30" />
                        </v-avatar>
                        <div>
                            <h2 class="text-h5 font-weight-bold text-indigo-darken-4">จัดการการจับคู่รอบประเมิน</h2>
                            <p class="text-caption text-grey-darken-1 mb-0">
                                กำหนดความสัมพันธ์ระหว่างผู้ประเมินและผู้ถูกประเมินในแต่ละรอบ</p>
                        </div>
                    </div>
                </v-col>
            </v-row>

            <v-card elevation="0" rounded="xl" class="glass-card mb-8">
                <v-card-title class="pa-4 font-weight-bold d-flex align-center text-indigo-darken-3">
                    <v-icon icon="mdi-table-account" class="me-2" />
                    รายการการจับคู่ปัจจุบัน
                </v-card-title>

                <v-divider />

                <v-data-table :headers="headers" :items="assignments" class="bg-transparent" hover>
                    <template #item.period_name="{ item }">
                        <div class="font-weight-bold text-indigo-darken-2">{{ item.period_name }}</div>
                        <div class="text-caption text-grey">ปีพุทธศักราช {{ item.buddhist_year }}</div>
                    </template>

                    <template #item.evaluator_name="{ value }">
                        <v-chip size="small" color="indigo-darken-1" variant="flat" class="font-weight-medium">
                            <v-icon start icon="mdi-account-tie" size="16" />
                            {{ value }}
                        </v-chip>
                    </template>

                    <template #item.evaluatee_name="{ value }">
                        <v-chip size="small" color="cyan-darken-2" variant="flat" class="font-weight-medium">
                            <v-icon start icon="mdi-account" size="16" />
                            {{ value }}
                        </v-chip>
                    </template>

                    <template #item.department_name="{ value }">
                        <v-chip v-if="value" size="small" color="blue-grey-lighten-1" variant="tonal"
                            class="px-3 font-weight-medium">
                            <v-icon start icon="mdi-office-building-marker-outline" size="16" />
                            {{ value }}
                        </v-chip>

                        <span v-else class="text-caption text-grey-lighten-1 font-italic">
                            <v-icon icon="mdi-minus-circle-outline" size="14" class="me-1" />
                            ไม่ได้ระบุ
                        </span>
                    </template>

                    <template #item.actions="{ item }">
                        <div class="d-flex justify-center ga-2">
                            <v-btn icon="mdi-pencil" size="small" variant="tonal" color="indigo-darken-2"
                                @click="openEdit(item)">
                                <v-icon size="18">mdi-pencil</v-icon>
                                <v-tooltip activator="parent" location="top">แก้ไขการจับคู่</v-tooltip>
                            </v-btn>

                            <v-btn icon="mdi-delete" size="small" variant="tonal" color="error"
                                @click="deleteAssignment(item.id)">
                                <v-icon size="18">mdi-delete</v-icon>
                                <v-tooltip activator="parent" location="top">ลบการจับคู่</v-tooltip>
                            </v-btn>
                        </div>
                    </template>
                </v-data-table>
            </v-card>

            <v-card elevation="0" rounded="xl" class="glass-card border-indigo-lighten-4">
                <v-card-title class="pa-4 font-weight-bold d-flex align-center text-indigo-darken-3">
                    <v-icon icon="mdi-link-plus" class="me-2" color="indigo" />
                    สร้างการจับคู่ใหม่
                </v-card-title>

                <v-divider />

                <v-card-text class="pa-6">
                    <v-row dense>
                        <v-col cols="12" md="6">
                            <v-select v-model="form.period_id" :items="periods" item-title="name_th" item-value="id"
                                label="เลือกชื่อรอบประเมิน" prepend-inner-icon="mdi-calendar-check" variant="outlined"
                                rounded="lg" color="indigo" />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select v-model="form.dept_id" :items="departments" item-title="department_name"
                                item-value="id" label="แผนก (ระบุหรือไม่ก็ได้)"
                                prepend-inner-icon="mdi-office-building-outline" variant="outlined" rounded="lg"
                                color="indigo" clearable />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select v-model="form.evaluator_id" :items="evaluators" item-title="name_th"
                                item-value="id" label="เลือกผู้ประเมิน" prepend-inner-icon="mdi-account-tie-outline"
                                variant="outlined" rounded="lg" color="indigo-darken-1" />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select v-model="form.evaluatee_id" :items="evaluatees" item-title="name_th"
                                item-value="id" label="เลือกผู้ถูกประเมิน" prepend-inner-icon="mdi-account-outline"
                                variant="outlined" rounded="lg" color="cyan-darken-1" />
                        </v-col>
                    </v-row>
                </v-card-text>

                <v-card-actions class="px-6 pb-6">
                    <v-spacer />
                    <v-btn color="indigo-darken-1" variant="elevated" size="large" rounded="xl"
                        prepend-icon="mdi-check-circle" class="px-10 shadow-sm" @click="createAssignment">
                        ยืนยันการจับคู่
                    </v-btn>
                </v-card-actions>
            </v-card>

        </v-container>

        <v-dialog v-model="editDialog" max-width="550" persistent>
            <v-card rounded="xl" class="pa-2 shadow-24">
                <v-card-title class="text-h6 font-weight-bold text-indigo d-flex align-center">
                    <v-icon icon="mdi-pencil-box-multiple" class="me-2" />
                    แก้ไขการจับคู่
                </v-card-title>
                <v-divider class="mb-4" />

                <v-card-text>
                    <v-row dense>
                        <v-col cols="12">
                            <v-select v-model="editForm.period_id" :items="periods" item-title="name_th" item-value="id"
                                label="รอบประเมิน" variant="outlined" rounded="lg" />
                        </v-col>
                        <v-col cols="12">
                            <v-select v-model="editForm.dept_id" :items="departments" item-title="department_name"
                                item-value="id" label="แผนก" variant="outlined" rounded="lg" clearable />
                        </v-col>
                        <v-col cols="12" md="6">
                            <v-select v-model="editForm.evaluator_id" :items="evaluators" item-title="name_th"
                                item-value="id" label="ผู้ประเมิน" variant="outlined" rounded="lg" />
                        </v-col>
                        <v-col cols="12" md="6">
                            <v-select v-model="editForm.evaluatee_id" :items="evaluatees" item-title="name_th"
                                item-value="id" label="ผู้ถูกประเมิน" variant="outlined" rounded="lg" />
                        </v-col>
                    </v-row>
                </v-card-text>

                <v-card-actions class="pa-4 pt-0">
                    <v-spacer />
                    <v-btn variant="text" rounded="xl" class="px-6" @click="editDialog = false">ยกเลิก</v-btn>
                    <v-btn color="indigo-darken-1" variant="elevated" rounded="xl" class="px-8"
                        @click="updateAssignment">อัปเดตข้อมูล</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue" // เพิ่ม onUnmounted สำหรับเคลียร์ Timer
import axios from "axios"
import { useRouter } from 'vue-router' // เพิ่ม useRouter

const router = useRouter()
const assignments = ref([])
const periods = ref([])
const evaluators = ref([])
const evaluatees = ref([])
const departments = ref([])

const form = ref({ period_id: null, evaluator_id: null, evaluatee_id: null, dept_id: null })
const editDialog = ref(false)
const editForm = ref({ id: null, period_id: null, evaluator_id: null, evaluatee_id: null, dept_id: null })

let authChecker = null // ตัวแปรสำหรับเก็บ Timer ตรวจ Token

const headers = [
    { title: "รอบประเมิน", key: "period_name", width: '25%' },
    { title: "ผู้ประเมิน", key: "evaluator_name" },
    { title: "ผู้ถูกประเมิน", key: "evaluatee_name" },
    { title: "แผนก", key: "department_name" },
    { title: "จัดการ", key: "actions", sortable: false, align: 'center', width: '150px' }
]

// --- 1. จัดการ AUTH & REDIRECT ---

const forceLogout = () => {
    localStorage.removeItem("auth_token")
    router.push('/') // ดีดไปหน้า /index ทันที
}

// ตั้งค่า Axios Interceptor ดัก Error 401 (Token หมดอายุ) จาก Server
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
    headers: { Authorization: "Bearer " + localStorage.getItem("auth_token") }
})

// --- 2. LIFE CYCLE ---

onMounted(async () => {
    const token = localStorage.getItem("auth_token")
    
    // เช็คเบื้องต้น
    if (!token) {
        forceLogout()
        return
    }

    await fetchAssignments()
    await loadFormOptions()

    // ตั้งสายตรวจเช็ค Token ทุก 0.5 วินาที (หายปุ๊บ ดีดปั๊บ)
    authChecker = setInterval(() => {
        if (!localStorage.getItem("auth_token")) {
            forceLogout()
        }
    }, 500)

    // ดักฟังการ Logout จาก Tab อื่น
    window.addEventListener('storage', (e) => {
        if (e.key === 'auth_token' && !e.newValue) forceLogout()
    })
})

onUnmounted(() => {
    if (authChecker) clearInterval(authChecker) // ล้าง Timer เมื่อปิดหน้า
})

// --- 3. API FUNCTIONS ---

async function fetchAssignments() {
    try {
        const { data } = await axios.get("http://localhost:7000/api/admin/list_assignments", getAuth())
        assignments.value = data.data
    } catch (err) { /* Interceptor จะจัดการ 401 ให้ */ }
}

async function loadFormOptions() {
    try {
        const auth = getAuth()
        const [p, evaee, evalr, dept] = await Promise.all([
            axios.get("http://localhost:7000/api/admin/list_periods", auth),
            axios.get("http://localhost:7000/api/admin/list_evaluatee", auth),
            axios.get("http://localhost:7000/api/admin/list_evaluator", auth),
            axios.get("http://localhost:7000/api/admin/list_departments", auth)
        ])
        periods.value = p.data.data
        evaluatees.value = evaee.data.data
        evaluators.value = evalr.data.data
        departments.value = dept.data.data
    } catch (err) { console.error("Load Options Error", err) }
}

async function updateAssignment() {
    try {
        const { id, ...payload } = editForm.value
        await axios.put(`http://localhost:7000/api/admin/update_assignments/${id}`, payload, getAuth())
        editDialog.value = false
        await fetchAssignments()
    } catch (err) {
        if (err.response?.status !== 401) alert("แก้ไขไม่สำเร็จ")
    }
}

async function deleteAssignment(id) {
    if (!confirm("คุณต้องการลบรายการจับคู่นี้ใช่หรือไม่?")) return
    try {
        await axios.delete(`http://localhost:7000/api/admin/delete_assignments/${id}`, getAuth())
        await fetchAssignments()
    } catch (err) {
        if (err.response?.status !== 401) alert("ลบไม่สำเร็จ")
    }
}

async function createAssignment() {
    try {
        if (!form.value.period_id || !form.value.evaluator_id || !form.value.evaluatee_id) {
            alert("กรุณาเลือกข้อมูลพื้นฐานให้ครบ (รอบประเมิน, ผู้ประเมิน, ผู้ถูกประเมิน)")
            return
        }
        await axios.post("http://localhost:7000/api/admin/create_assignments", { ...form.value }, getAuth())
        await fetchAssignments()
        form.value = { period_id: null, evaluator_id: null, evaluatee_id: null, dept_id: null }
    } catch (err) {
        if (err.response?.status !== 401) alert(err.response?.data?.message || err.message)
    }
}

function openEdit(item) {
    editForm.value = { ...item }
    editDialog.value = true
}
</script>

<style scoped>
/* พื้นหลังธีมแอดมิน */
.admin-layout {
    min-height: 100vh;
    background: linear-gradient(135deg, #f5f7fa 0%, #dbeafe 100%);
    position: relative;
    overflow: hidden;
    font-family: 'Sarabun', sans-serif;
}

/* วงกลมฟุ้งกระจายด้านหลัง */
.blob-1 {
    position: absolute;
    top: -100px;
    right: -50px;
    width: 450px;
    height: 450px;
    background: rgba(63, 81, 181, 0.08);
    border-radius: 50%;
    filter: blur(80px);
}

.blob-2 {
    position: absolute;
    bottom: -50px;
    left: -50px;
    width: 350px;
    height: 350px;
    background: rgba(0, 188, 212, 0.08);
    border-radius: 50%;
    filter: blur(60px);
}

.relative-content {
    position: relative;
    z-index: 1;
}

/* เอฟเฟกต์การ์ดกระจก */
.glass-card {
    background: rgba(255, 255, 255, 0.75) !important;
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.5) !important;
    box-shadow: 0 10px 40px rgba(31, 38, 135, 0.05) !important;
}

/* ปรับแต่งส่วนหัวตาราง */
:deep(.v-data-table-header) {
    background: rgba(63, 81, 181, 0.05);
}

:deep(.v-data-table-header th) {
    font-weight: bold !important;
    color: #303f9f !important;
    font-size: 0.85rem !important;
    text-transform: uppercase;
}

/* การเน้นแถวเมื่อเอาเมาส์ชี้ */
:deep(.v-data-table__tr:hover) {
    background: rgba(255, 255, 255, 0.6) !important;
    transition: 0.3s;
}

.shadow-sm {
    box-shadow: 0 4px 15px rgba(63, 81, 181, 0.2) !important;
}

/* ปรับ Icon ให้ชัด */
.v-btn .v-icon {
    opacity: 1 !important;
}


/* ขยายขนาดตัวอักษรในตารางให้ครูอ่านง่ายขึ้น */
:deep(.v-data-table .v-data-table__th) {
  font-size: 0.95rem !important; /* หัวตารางใหญ่ขึ้นนิดหน่อย */
}

:deep(.v-data-table .v-data-table__td) {
  font-size: 0.9rem !important; /* เนื้อหาตารางใหญ่ขึ้น */
  padding-top: 12px !important;   /* เพิ่มช่องว่างบน-ล่างให้ไม่อึดอัด */
  padding-bottom: 12px !important;
}

/* ปรับความกว้างของ Chip ให้ตัวหนังสือไม่เบียดกัน */
.v-chip {
  letter-spacing: 0.3px;
}
</style>