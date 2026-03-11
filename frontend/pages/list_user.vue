<template>
  <div class="admin-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="pa-4 py-8 relative-content" style="max-width: 1400px">

      <v-row class="mb-6" align="center">
        <v-col cols="12" md="6">
          <div class="d-flex align-center">
            <v-avatar color="indigo-lighten-4" size="54" class="me-4 shadow-sm">
              <v-icon icon="mdi-account-group" color="indigo-darken-2" size="30" />
            </v-avatar>
            <div>
              <h2 class="text-h5 font-weight-bold text-indigo-darken-4">จัดการผู้ใช้งานระบบ</h2>
              <p class="text-caption text-grey-darken-1 mb-0">บริหารจัดการข้อมูลบัญชีผู้ใช้ บทบาท และการเข้าถึงระบบ</p>
            </div>
          </div>
        </v-col>
        <v-col cols="12" md="6" class="text-md-end">
          <v-btn color="indigo-darken-1" prepend-icon="mdi-account-plus" rounded="xl" elevation="4" size="large"
            class="px-8 shadow-sm" @click="add">
            เพิ่มผู้ใช้งานใหม่
          </v-btn>
        </v-col>
      </v-row>

      <v-card border rounded="xl" class="glass-card overflow-hidden">
        <v-data-table :headers="headers" :items="user2" :hide-default-footer="user2.length < 11" class="bg-transparent"
          hover>
          <template #item.email="{ value }">
            <div class="d-flex align-center">
              <v-icon size="16" color="indigo-lighten-2" class="me-2">mdi-email-outline</v-icon>
              <span class="text-body-2 font-weight-medium">{{ value }}</span>
            </div>
          </template>

          <template #item.name_th="{ value }">
            <span class="font-weight-bold text-indigo-darken-3">{{ value }}</span>
          </template>

          <template #item.role="{ value }">
            <v-chip :color="getRoleColor(value)" size="small" variant="flat" class="font-weight-bold px-3">
              {{ value.toUpperCase() }}
            </v-chip>
          </template>

          <template #item.status="{ value }">
            <v-chip :color="value === 'active' ? 'success' : 'error'" size="x-small" variant="tonal"
              class="font-weight-bold">
              <v-icon start icon="mdi-circle" size="8" />
              {{ value.toUpperCase() }}
            </v-chip>
          </template>

          <template #item.department_name="{ value }">
            <v-chip v-if="value" size="small" variant="outlined" color="blue-grey-darken-1" class="px-2">
              <v-icon start icon="mdi-office-building-outline" size="14" />
              {{ value }}
            </v-chip>
            <span v-else class="text-caption text-grey-lighten-1">ไม่ได้ระบุ</span>
          </template>

          <template #item.org_group_name="{ value }">
            <div v-if="value" class="text-caption font-weight-medium text-grey-darken-1">
              <v-icon icon="mdi-layers-outline" size="14" class="me-1" />
              {{ value }}
            </div>
            <span v-else>-</span>
          </template>

          <template #item.created_at="{ value }">
            <span class="text-caption text-grey">{{ formatDate(value) }}</span>
          </template>

          <template #item.actions="{ item }">
            <div class="d-flex justify-end ga-2">
              <v-btn icon="mdi-pencil" variant="tonal" color="indigo-darken-2" size="small" class="rounded-lg"
                @click="edit(item.id)">
                <v-icon size="20">mdi-pencil</v-icon>
                <v-tooltip activator="parent" location="top">แก้ไขข้อมูล</v-tooltip>
              </v-btn>
              <v-btn icon="mdi-delete" variant="tonal" color="red-darken-1" size="small" class="rounded-lg"
                @click="remove(item.id)">
                <v-icon size="20">mdi-delete</v-icon>
                <v-tooltip activator="parent" location="top">ลบผู้ใช้</v-tooltip>
              </v-btn>
            </div>
          </template>

          <template #no-data>
            <div class="py-12 text-center">
              <v-icon size="64" color="grey-lighten-2" class="mb-4">mdi-account-search-outline</v-icon>
              <p class="text-grey-darken-1">ไม่พบข้อมูลรายชื่อผู้ใช้งานในระบบ</p>
              <v-btn variant="outlined" color="indigo" class="mt-4" @click="reset">โหลดข้อมูลใหม่</v-btn>
            </div>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog v-model="dialog" max-width="700" persistent>
      <v-card rounded="xl" class="pa-2 shadow-24">
        <v-card-title class="pa-4 d-flex align-center">
          <v-avatar :color="isEditing ? 'orange-lighten-4' : 'indigo-lighten-4'" size="40" class="me-3">
            <v-icon :icon="isEditing ? 'mdi-account-edit' : 'mdi-account-plus'"
              :color="isEditing ? 'orange-darken-2' : 'indigo-darken-2'" />
          </v-avatar>
          <span class="font-weight-bold">
            {{ isEditing ? 'แก้ไขข้อมูลผู้ใช้งาน' : 'เพิ่มผู้ใช้งานระบบ' }}
          </span>
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-6">
          <v-row dense>
            <v-col cols="12" md="4" v-if="isEditing">
              <v-text-field v-model="formModel.id" label="User ID" variant="filled" readonly rounded="lg" />
            </v-col>

            <v-col cols="12" :md="isEditing ? '8' : '12'">
              <v-text-field v-model="formModel.email" label="อีเมลผู้ใช้งาน" variant="outlined" rounded="lg"
                prepend-inner-icon="mdi-email-outline" color="indigo" />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="formModel.name_th" label="ชื่อ-นามสกุล" variant="outlined" rounded="lg"
                prepend-inner-icon="mdi-account-box-outline" color="indigo" />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="formModel.password" label="รหัสผ่าน" placeholder="กรอกเฉพาะเมื่อต้องการเปลี่ยน"
                variant="outlined" rounded="lg" type="password" prepend-inner-icon="mdi-lock-outline" color="indigo" />
            </v-col>

            <v-col cols="12" md="6">
              <v-select v-model="formModel.role" :items="['admin', 'evaluatee', 'evaluator']" label="บทบาท (Role)"
                variant="outlined" rounded="lg" prepend-inner-icon="mdi-shield-account-outline" color="indigo" />
            </v-col>


            <v-select v-model="formModel.department_id" :items="departments" item-title="department_name"
              item-value="id" label="เลือกแผนก" variant="outlined" rounded="lg" prepend-inner-icon="mdi-office-building"
              color="indigo" :loading="departments.length === 0" />


            <v-col cols="12" md="6">
              <v-select v-model="formModel.status" :items="['active', 'disabled']" label="สถานะการใช้งาน"
                variant="outlined" rounded="lg" prepend-inner-icon="mdi-check-circle-outline" color="indigo" />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" rounded="xl" class="px-6" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn :color="isEditing ? 'orange-darken-1' : 'indigo-darken-1'" variant="elevated" rounded="xl"
            class="px-10 shadow-sm" @click="save">
            {{ isEditing ? 'อัปเดตข้อมูล' : 'บันทึกข้อมูล' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, shallowRef, toRef } from 'vue'
import axios from 'axios'

const user2 = ref([])
const dialog = shallowRef(false)
const formModel = ref({ email: '', name_th: '', role: 'evaluatee', status: 'active' })
const isEditing = toRef(() => !!formModel.value.id)
const departments = ref([]) // เก็บรายชื่อแผนกที่ดึงมา

const headers = [
  { title: 'บัญชีผู้ใช้งาน', key: 'email', align: 'start' },
  { title: 'ชื่อ-นามสกุล', key: 'name_th' },
  { title: 'บทบาท', key: 'role', width: '120px' },
  { title: 'สถานะ', key: 'status', width: '100px' },
  { title: 'แผนก/ฝ่าย', key: 'department_name' },
  { title: 'วันที่สร้าง', key: 'created_at', align: 'end' },
  { title: 'จัดการ', key: 'actions', align: 'end', sortable: false },
]

function getRoleColor(role) {
  switch (role) {
    case 'superadmin': return 'deep-purple-darken-1';
    case 'admin': return 'indigo-darken-1';
    case 'evaluator': return 'cyan-darken-2';
    default: return 'blue-grey-darken-1';
  }
}

function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' });
}

onMounted(async () => {
  await Promise.all([loadData(), loadDepartments()])
})

async function loadData() {
  try {
    const token = localStorage.getItem("auth_token")
    const { data } = await axios.get("http://localhost:7000/api/users/list_all", {
      headers: { Authorization: "Bearer " + token }
    });
    user2.value = data.data;
  } catch (error) { console.error(error); }
}

async function loadDepartments() {
  try {
    const token = localStorage.getItem("auth_token")
    const { data } = await axios.get("http://localhost:7000/api/users/list_departments", { // แก้ URL ให้ตรงกับที่พี่ตั้ง
      headers: { Authorization: "Bearer " + token }
    });
    // นำข้อมูลที่ได้มาเก็บไว้ใน departments
    departments.value = data.data;
  } catch (error) {
    console.error("โหลดแผนกไม่สำเร็จ:", error);
  }
}

// 1. ปรับการดึงข้อมูลตอน Edit (ในฟังก์ชัน edit)
function edit(id) {
  const found = user2.value.find(u => u.id === id)
  if (found) {
    // ต้อง Mapping ค่าจาก department_id ไม่ใช่ department_name
    formModel.value = {
      ...found,
      password: '',
      department_id: found.department_id // ส่ง ID ไปแทนชื่อ
    }
    dialog.value = true
  }
}

// 2. ปรับโครงสร้างข้อมูลเบื้องต้น (ในฟังก์ชัน add)
function add() {
  formModel.value = {
    email: '',
    name_th: '',
    role: 'evaluatee',
    status: 'active',
    department_id: null // เพิ่มอันนี้เข้าไป
  }
  dialog.value = true
}

async function save() {
  try {
    const token = localStorage.getItem("auth_token")
    const config = { headers: { Authorization: "Bearer " + token } }
    
    // ตรวจสอบข้อมูลก่อนส่ง (Optional)
    console.log("Payload to send:", formModel.value);

    if (isEditing.value) {
      await axios.put(`http://localhost:7000/api/users/update/${formModel.value.id}`, formModel.value, config)
    } else {
      await axios.post('http://localhost:7000/api/users/create_user', formModel.value, config)
    }
    
    alert("บันทึกข้อมูลสำเร็จ"); // เพิ่มเพื่อให้รู้ว่าทำงานเสร็จ
    dialog.value = false
    await loadData() // โหลดข้อมูลใหม่มาโชว์ในตาราง
  } catch (error) { 
    const msg = error.response?.data?.message || error.message;
    alert("เกิดข้อผิดพลาด: " + msg); 
  }
}

async function remove(id) {
  if (confirm(`ยืนยันการลบผู้ใช้งาน ID: ${id}?`)) {
    try {
      const token = localStorage.getItem("auth_token")
      await axios.delete(`http://localhost:7000/api/users/deleteUser/${id}`, {
        headers: { Authorization: "Bearer " + token }
      })
      await loadData()
    } catch (error) { alert(error.message); }
  }
}

function reset() { loadData(); }
</script>

<style scoped>
/* ธีมหลัก Admin (เหมือนหน้าอื่น) */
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

/* เอฟเฟกต์การ์ดกระจก */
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

/* ปรับ Hover แถว */
:deep(.v-data-table__tr:hover) {
  background: rgba(255, 255, 255, 0.9) !important;
  transition: 0.2s;
}

.shadow-sm {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05) !important;
}

/* บังคับให้ Icon ชัดเจน */
.v-btn .v-icon {
  opacity: 1 !important;
}
</style>