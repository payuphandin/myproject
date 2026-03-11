<template>
  <div class="admin-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="pa-4 py-8 relative-content" style="max-width: 1000px">
      <v-row class="mb-6" align="center">
        <v-col>
          <div class="d-flex align-center">
            <v-avatar color="indigo-lighten-4" size="54" class="me-4 shadow-sm">
              <v-icon icon="mdi-shape-outline" color="indigo-darken-2" size="30" />
            </v-avatar>
            <div>
              <h2 class="text-h5 font-weight-bold text-indigo-darken-4">ประเภทสาขาอาชีพ</h2>
              <p class="text-caption text-grey-darken-1 mb-0">จัดการหมวดหมู่และรหัสสาขาอาชีพในระบบ</p>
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
            class="px-6"
            @click="add"
          >
            เพิ่มสาขาอาชีพ
          </v-btn>
        </v-col>
      </v-row>

      <v-card border rounded="xl" class="glass-card overflow-hidden">
        <v-data-table 
          :headers="headers" 
          :items="categories"
          :hide-default-footer="categories.length < 11"
          class="bg-transparent"
        >
          <template #item.id="{ value }">
            <span class="font-weight-medium text-grey">#{{ value }}</span>
          </template>

          <template #item.name_th="{ item }">
            <v-chip variant="text" class="px-0 font-weight-bold text-indigo-darken-2">
              {{ item.name_th }}
            </v-chip>
            <div class="text-caption text-grey-darken-1">Code: {{ item.code }}</div>
          </template>

          <template #item.created_at="{ value }">
            <div class="text-caption">
              <v-icon size="14" class="me-1">mdi-clock-outline</v-icon>
              {{ formatDateDisplay(value) }}
            </div>
          </template>

          <template #item.actions="{ item }">
  <div class="d-flex justify-end ga-2">
    <v-btn
      icon="mdi-pencil"
      variant="tonal"
      color="indigo-darken-2"
      size="small"
      class="rounded-lg"
      @click="edit(item.id)"
    >
      <v-icon size="20">mdi-pencil</v-icon>
      <v-tooltip activator="parent" location="top">แก้ไขข้อมูล</v-tooltip>
    </v-btn>

    <v-btn
      icon="mdi-delete"
      variant="tonal"
      color="error"
      size="small"
      class="rounded-lg"
      @click="openConfirm(item.id)"
    >
      <v-icon size="20">mdi-delete</v-icon>
      <v-tooltip activator="parent" location="top">ลบรายการ</v-tooltip>
    </v-btn>
  </div>
</template>

          <template #no-data>
            <div class="py-12 text-center text-grey">
              <v-icon size="48" class="mb-2 opacity-20">mdi-database-off</v-icon>
              <p>ยังไม่มีข้อมูลประเภทสาขาอาชีพ</p>
              <v-btn variant="outlined" size="small" class="mt-2" @click="reset">รีเซ็ตข้อมูล</v-btn>
            </div>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog v-model="dialog" max-width="500" persistent>
      <v-card rounded="xl" class="pa-2 shadow-24">
        <v-card-title class="d-flex align-center py-4">
          <v-avatar :color="isEditing ? 'orange-lighten-4' : 'indigo-lighten-4'" size="40" class="me-3">
            <v-icon :icon="isEditing ? 'mdi-pencil' : 'mdi-plus'" :color="isEditing ? 'orange-darken-2' : 'indigo-darken-2'" />
          </v-avatar>
          <span class="font-weight-bold">
            {{ isEditing ? 'แก้ไขสาขาอาชีพ' : 'เพิ่มสาขาอาชีพใหม่' }}
          </span>
        </v-card-title>

        <v-divider />

        <v-card-text class="pt-6">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="formModel.name_th"
                label="ชื่อสาขาอาชีพ (ภาษาไทย)"
                variant="outlined"
                rounded="lg"
                prepend-inner-icon="mdi-briefcase-outline"
                placeholder="ระบุชื่อสาขา..."
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="formModel.code"
                label="รหัสอ้างอิง (Code)"
                variant="outlined"
                rounded="lg"
                prepend-inner-icon="mdi-tag-outline"
              />
            </v-col>

            <v-col cols="12" md="6" v-if="isEditing">
              <v-text-field
                v-model="formModel.id"
                label="ID ระบบ"
                variant="filled"
                rounded="lg"
                readonly
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" rounded="xl" class="px-6" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn
            color="indigo-darken-1"
            variant="elevated"
            rounded="xl"
            class="px-8 shadow-sm"
            @click="save"
          >
            บันทึกข้อมูล
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, shallowRef, toRef } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const categories = ref([])
const dialog = shallowRef(false)
const formModel = ref({ code: '', name_th: '' })
const isEditing = toRef(() => !!formModel.value.id)

const headers = [
  { title: 'ID', key: 'id', align: 'start', width: '80px' },
  { title: 'ชื่อและรหัสสาขาอาชีพ', key: 'name_th', align: 'start' },
  { title: 'วันที่สร้าง', key: 'created_at', align: 'end' },
  { title: 'จัดการ', key: 'actions', align: 'end', sortable: false },
]

// ฟังก์ชันจัดรูปแบบวันที่ให้สวยงาม
function formatDateDisplay(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('th-TH', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

// โหลดข้อมูล
async function load() {
  try {
    const token = localStorage.getItem('auth_token')
    const { data } = await axios.get("http://localhost:7000/api/admin/list_category", {
      headers: { Authorization: "Bearer " + token }
    })
    categories.value = data.data
  } catch (error) {
    console.error("Load error:", error)
  }
}

onMounted(load)

function add() {
  formModel.value = { code: '', name_th: '' }
  dialog.value = true
}

function edit(id) {
  const found = categories.value.find(c => c.id === id)
  formModel.value = { ...found }
  dialog.value = true
}

async function save() {
  try {
    const token = localStorage.getItem("auth_token")
    const config = { headers: { Authorization: "Bearer " + token } }

    if (isEditing.value) {
      await axios.put(`http://localhost:7000/api/admin/update_cat/${formModel.value.id}`, formModel.value, config)
    } else {
      await axios.post('http://localhost:7000/api/admin/create_cat/', formModel.value, config)
    }

    dialog.value = false
    await load()
    // คุณสามารถใช้ Snackbar แทน Alert ได้เพื่อให้ดูโปรขึ้น
  } catch (error) {
    alert("ผิดพลาด: " + (error.response?.data?.message || error.message))
  }
}

function openConfirm(id) {
  if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?")) {
    remove(id)
  }
}

async function remove(id) {
  try {
    const token = localStorage.getItem('auth_token')
    await axios.delete(`http://localhost:7000/api/admin/delete_cat/${id}`, {
      headers: { Authorization: "Bearer " + token }
    })
    load()
  } catch (error) {
    console.error(error)
  }
}

function reset() {
  load()
}
</script>

<style scoped>
/* พื้นหลังไล่เฉดสี */
.admin-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f4f8 0%, #d7e3ec 100%);
  position: relative;
  overflow: hidden;
}

/* วงกลมฟุ้งๆ */
.blob-1 {
  position: absolute;
  top: -100px;
  left: -50px;
  width: 400px;
  height: 400px;
  background: rgba(63, 81, 181, 0.08);
  border-radius: 50%;
  filter: blur(35px);
}

.blob-2 {
  position: absolute;
  bottom: -50px;
  right: -50px;
  width: 300px;
  height: 300px;
  background: rgba(0, 188, 212, 0.08);
  border-radius: 50%;
  filter: blur(60px);
}

.relative-content {
  position: relative;
  z-index: 1;
}

/* การ์ดกระจกฝ้า */
.glass-card {
  background: rgba(255, 255, 255, 0.7) !important;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03) !important;
}

:deep(.v-data-table-header) {
  background: rgba(232, 236, 241, 0.5);
}

:deep(.v-data-table-header th) {
  font-weight: 700 !important;
  color: #3f51b5 !important;
  text-transform: uppercase;
  font-size: 0.75rem !important;
  letter-spacing: 1px;
}

.shadow-sm {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05) !important;
}

/* เมื่อ Hover แถว ให้สีพื้นหลังเข้มขึ้นและมีเงาเล็กน้อย */
:deep(.v-data-table__tr:hover) {
  background: rgba(255, 255, 255, 0.9) !important;
  box-shadow: inset 4px 0 0 0 #3f51b5; /* เพิ่มแถบสี Indigo ด้านหน้าแถว */
  transition: all 0.2s ease-in-out;
}

/* ปรับให้ Icon ในปุ่มดูเข้มชัดขึ้น */
.v-btn .v-icon {
  opacity: 1 !important;
}

</style>