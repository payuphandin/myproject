<template>
  <div class="admin-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="py-8 relative-content" style="max-width: 1200px">
      <v-fade-transition hide-on-leave>
        
        <div v-if="selected === null" key="selection">
          <div class="d-flex align-center mb-8">
            <v-avatar color="indigo-lighten-4" size="54" class="me-4 shadow-sm">
              <v-icon color="indigo-darken-2" size="30">mdi-account-star</v-icon>
            </v-avatar>
            <div>
              <h2 class="text-h4 font-weight-bold text-indigo-darken-4">เลือกครูเพื่อทำการประเมิน</h2>
              <p class="text-caption text-grey-darken-1 mb-0">รายการครูที่คุณได้รับมอบหมายให้เข้าประเมินผล</p>
            </div>
          </div>

          <v-row>
            <v-col v-for="item in assignments" :key="item.id" cols="12" md="4">
              <v-hover v-slot="{ isHovering, props }">
                <v-card
                  v-bind="props"
                  :elevation="isHovering ? 12 : 0"
                  class="glass-card rounded-xl transition-swing pa-2 position-relative"
                  :style="isHovering ? 'transform: translateY(-8px)' : ''"
                >
                  <v-btn
                    icon="mdi-delete-outline"
                    variant="tonal"
                    color="red-lighten-1"
                    size="x-small"
                    class="position-absolute"
                    style="top: 12px; right: 12px; z-index: 2"
                    @click.stop="confirmDeleteAssignment(item.id)"
                  >
                    <v-icon size="18">mdi-delete</v-icon>
                    <v-tooltip activator="parent" location="top">ลบการจับคู่นี้</v-tooltip>
                  </v-btn>

                  <v-card-item class="pt-4">
                    <template v-slot:prepend>
                      <v-avatar color="indigo-lighten-4" size="64" class="shadow-sm">
                        <v-icon color="indigo-darken-1" size="32">mdi-account-outline</v-icon>
                      </v-avatar>
                    </template>
                    <v-card-title class="text-h6 font-weight-bold text-indigo-darken-3">{{ item.evaluatee_name }}</v-card-title>
                    <v-card-subtitle class="text-indigo-lighten-1 font-weight-medium">
                      <v-icon size="14" class="me-1">mdi-office-building</v-icon>
                      {{ item.dept_name || 'ไม่ระบุแผนก' }}
                    </v-card-subtitle>
                  </v-card-item>

                  <v-card-text class="py-4">
                    <div class="d-flex align-center mb-1 text-body-2 bg-indigo-lighten-5 pa-2 rounded-lg">
                      <v-icon size="18" class="mr-2 text-indigo">mdi-calendar-clock</v-icon>
                      <span class="text-indigo-darken-2 font-weight-medium">รอบ: {{ item.period_name }}</span>
                    </div>
                  </v-card-text>

                  <v-card-actions class="px-4 pb-4">
                    <v-btn
                      block
                      rounded="xl"
                      variant="flat"
                      color="indigo-darken-1"
                      prepend-icon="mdi-clipboard-check"
                      size="large"
                      class="shadow-sm font-weight-bold"
                      @click="openEvaluate(item)"
                    >
                      เริ่มประเมินผล
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-hover>
            </v-col>
          </v-row>

          <div v-if="assignments.length === 0" class="text-center mt-12 py-12 glass-card rounded-xl">
            <v-icon size="80" color="indigo-lighten-4">mdi-account-search-outline</v-icon>
            <div class="text-h6 text-indigo-lighten-1 mt-4">ไม่มีรายชื่อครูที่ได้รับมอบหมาย</div>
          </div>
        </div>

        <div v-else key="evaluation">
          <v-card class="mb-8 rounded-xl sticky-header glass-card border-indigo-lighten-4" elevation="8">
            <v-card-text class="d-flex align-center py-4 px-6">
              <v-btn icon="mdi-chevron-left" variant="tonal" color="indigo" @click="back" class="mr-4"></v-btn>
              
              <div class="me-6">
                <div class="text-h6 font-weight-bold text-indigo-darken-4">{{ selected.evaluatee_name }}</div>
                <div class="text-caption text-indigo-lighten-1">ความคืบหน้าหลักฐาน: {{ uploadedCount }}/{{ totalIndicators }} ตัวชี้วัด</div>
              </div>
              
              <v-spacer />
              
              <div class="d-none d-md-block mr-6" style="width: 200px">
                <v-progress-linear
                  :model-value="(uploadedCount / totalIndicators) * 100"
                  color="indigo" height="10" rounded stripe
                ></v-progress-linear>
              </div>

              <v-btn 
                color="indigo-darken-1" 
                prepend-icon="mdi-content-save-check" 
                rounded="xl" 
                size="large"
                class="px-8 shadow-sm"
                @click="save"
              >
                บันทึกผลการประเมิน
              </v-btn>
            </v-card-text>
          </v-card>

          <h3 class="mb-6 ml-2 font-weight-bold text-indigo-darken-3 d-flex align-center">
            <v-icon class="mr-2" color="indigo">mdi-format-list-bulleted-type</v-icon>
            รายการตัวชี้วัดความสำเร็จ
          </h3>

          <div v-for="(i, idx) in indicators" :key="i.id" class="mb-6">
            <v-card elevation="0" class="rounded-xl glass-card border-indigo-lighten-5 pa-2">
              <div class="d-flex align-start pa-5">
                <v-avatar color="indigo-darken-1" class="mr-5 text-subtitle-1 font-weight-bold shadow-sm" size="40">
                  {{ idx + 1 }}
                </v-avatar>
                
                <div style="flex: 1">
                  <div class="text-h6 font-weight-bold text-indigo-darken-4 mb-4">{{ i.name_th }}</div>

                  <div v-if="filesByIndicator(i.id).length" class="mb-6 bg-white pa-4 rounded-xl border-dashed">
                    <div class="text-caption font-weight-bold text-indigo mb-3">เอกสารหลักฐานประกอบ:</div>
                    <div class="d-flex flex-wrap ga-2">
                      <v-chip
                        v-for="file in filesByIndicator(i.id)" :key="file.id"
                        :href="file.storage_path" target="_blank"
                        size="small" color="indigo-darken-1" variant="tonal"
                        prepend-icon="mdi-file-pdf-box" class="hover-chip" link
                      >
                        {{ file.file_name }}
                      </v-chip>
                    </div>
                  </div>

                  <v-divider class="mb-6 opacity-20" />

                  <div v-if="form[i.id]">
                    <v-row align="center">
                      <v-col cols="12" md="4">
                        <div class="text-caption font-weight-bold text-grey-darken-1 mb-3 text-uppercase">1. ผลการประเมิน</div>
                        <v-btn-toggle
                          v-model="form[i.id].value_yes_no"
                          color="indigo" rounded="xl" mandatory variant="outlined" divided
                        >
                          <v-btn value="1" class="px-6" prepend-icon="mdi-check-bold">ผ่าน</v-btn>
                          <v-btn value="0" class="px-6" prepend-icon="mdi-close-thick">ไม่ผ่าน</v-btn>
                        </v-btn-toggle>
                      </v-col>

                      <v-col cols="12" md="8">
                        <div class="text-caption font-weight-bold text-grey-darken-1 mb-1 d-flex justify-space-between">
                          <span>2. ระดับคะแนน (1-4)</span>
                          <v-chip :color="getScoreColor(form[i.id].score)" size="small" variant="flat" class="font-weight-bold px-4">
                            ระดับ: {{ getScoreText(form[i.id].score) }}
                          </v-chip>
                        </div>
                        <v-slider
                          v-model="form[i.id].score"
                          :min="1" :max="4" :step="1"
                          :color="getScoreColor(form[i.id].score)"
                          thumb-label="always"
                          show-ticks="always" tick-size="4"
                        >
                        </v-slider>
                      </v-col>
                    </v-row>

                    <v-textarea
                      v-model="form[i.id].notes"
                      label="ความคิดเห็นของคณะกรรมการประเมิน"
                      variant="outlined" class="mt-4 rounded-xl"
                      rows="2" auto-grow color="indigo"
                      bg-color="white"
                      prepend-inner-icon="mdi-comment-text-outline"
                    />
                  </div>
                </div>
              </div>
            </v-card>
          </div>
        </div>

      </v-fade-transition>
    </v-container>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue"
import axios from "axios"

const api = ref(null)
const assignments = ref([])
const attachments = ref([])
const indicators = ref([])
const selected = ref(null)
const form = ref({})

const totalIndicators = computed(() => indicators.value.length)
const uploadedCount = computed(() => {
    const unique = new Set(attachments.value.map(a => a.indicator_id))
    return unique.size
})

const getScoreColor = (score) => {
  const colors = { 1: 'red-darken-1', 2: 'orange-darken-1', 3: 'blue-darken-1', 4: 'green-darken-1' }
  return colors[score] || 'grey'
}

const getScoreText = (score) => {
  const texts = { 1: 'ควรปรับปรุง', 2: 'พอใช้', 3: 'ดี', 4: 'ดีเยี่ยม' }
  return texts[score] || 'รอประเมิน'
}

onMounted(() => {
    api.value = axios.create({
        baseURL: "http://localhost:7000/api/admin",
        headers: { Authorization: "Bearer " + localStorage.getItem("auth_token") }
    })
    loadAssignments()
})

async function loadAssignments() {
    try {
      const { data } = await api.value.get("/admin_list_assignments")
      assignments.value = data.data
    } catch (err) { console.error(err) }
}

async function openEvaluate(row) {
    selected.value = { ...row }
    try {
      const [att, ind, res] = await Promise.all([
        api.value.get("/attachments", { params: { evaluatee_id: row.evaluatee_id, period_id: row.period_id } }),
        api.value.get("/indicators"),
        api.value.get("/results", { params: { evaluatee_id: row.evaluatee_id, period_id: row.period_id } })
      ])

      attachments.value = att.data.data
      indicators.value = ind.data.data
      
      form.value = {}
      indicators.value.forEach(i => {
          const old = res.data.data.find(r => r.indicator_id === i.id) || {}
          form.value[i.id] = {
              score: old.score || 1,
              value_yes_no: old.value_yes_no?.toString() || "1",
              notes: old.notes || ""
          }
      })
    } catch (err) { console.error(err) }
}

async function confirmDeleteAssignment(id) {
    if (confirm("ยืนยันการลบการจับคู่ประเมินครูท่านนี้? (ข้อมูลคะแนนที่เคยประเมินไว้จะยังอยู่ในฐานข้อมูลแต่การจับคู่จะหายไป)")) {
        try {
            await api.value.delete(`/delete_assignments/${id}`)
            await loadAssignments()
            alert("ลบการจับคู่เรียบร้อย")
        } catch (err) {
            alert("ลบไม่สำเร็จ")
        }
    }
}

function back() {
    selected.value = null
    attachments.value = []
    indicators.value = []
    form.value = {}
}

function filesByIndicator(indicatorId) {
    return attachments.value.filter(a => a.indicator_id === indicatorId)
}

async function save() {
    const payload = indicators.value.map(i => ({
        period_id: selected.value.period_id,
        evaluatee_id: selected.value.evaluatee_id,
        topic_id: i.topic_id,
        indicator_id: i.id,
        score: form.value[i.id].score,
        value_yes_no: form.value[i.id].value_yes_no,
        notes: form.value[i.id].notes
    }))

    try {
      await api.value.post("/save", payload)
      alert("บันทึกคะแนนเรียบร้อย")
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึก")
    }
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
  position: relative;
  overflow: hidden;
  font-family: 'Sarabun', sans-serif;
}

.blob-1 {
  position: absolute;
  top: -100px;
  right: -50px;
  width: 500px;
  height: 500px;
  background: rgba(63, 81, 181, 0.08);
  border-radius: 50%;
  filter: blur(80px);
}

.blob-2 {
  position: absolute;
  bottom: -100px;
  left: -50px;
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
  background: rgba(255, 255, 255, 0.7) !important;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.8) !important;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.03) !important;
}

.sticky-header {
  position: sticky;
  top: 20px;
  z-index: 10;
}

.border-dashed {
  border: 1.5px dashed #c5cae9 !important;
}

.hover-chip {
  transition: 0.2s;
}
.hover-chip:hover {
  transform: scale(1.05);
  background-color: #3f51b5 !important;
  color: white !important;
}

.shadow-sm {
  box-shadow: 0 4px 12px rgba(63, 81, 181, 0.15) !important;
}

.transition-swing {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}
</style>