<template>
  <div class="auth-layout">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <v-container class="fill-height d-flex align-center justify-center relative-content">
      <v-card border rounded="xl" class="glass-card overflow-hidden" max-width="1000" width="100%">
        <v-row no-gutters>

          <v-col cols="12" md="6" class="branding-side d-none d-md-flex align-center justify-center">
            <div class="mesh-gradient"></div>
            <div class="floating-circles">
              <div class="circle c-1"></div>
              <div class="circle c-2"></div>
              <div class="circle c-3"></div>
            </div>

            <div class="text-center pa-10 text-white z-10">
              <v-avatar size="155" class="mb-6 shadow-xl logo-box">
                <v-img src="/images/ctcda.png" alt="College Logo" cover class="pa-2" />
              </v-avatar>

              <h1 class="text-h3 font-weight-black mb-2 tracking-tighter">JOIN US</h1>
              <p class="text-h6 font-weight-light opacity-80">เริ่มต้นใช้งานระบบประเมินผล</p>

              <div class="mt-8 branding-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
            <div class="branding-overlay"></div>
          </v-col>

          <v-col cols="12" md="6" class="pa-8 pa-md-12 d-flex flex-column justify-center bg-white-opacity">
            <div class="mb-6">
              <h2 class="text-h4 font-weight-bold text-indigo-darken-4 mb-1">สร้างบัญชีใหม่</h2>
              <p class="text-grey-darken-2">กรุณากรอกข้อมูลเพื่อลงทะเบียน</p>
            </div>

            <form class="d-flex flex-column ga-2" @submit.prevent="onSubmit">
              <v-text-field v-model="name_th" label="ชื่อ-นามสกุล" variant="outlined" rounded="lg" color="indigo"
                bg-color="white" prepend-inner-icon="mdi-account-outline" :error-messages="nameErr"
                hide-details="auto" />

              <v-text-field v-model="email" label="อีเมล" type="email" variant="outlined" rounded="lg" color="indigo"
                bg-color="white" prepend-inner-icon="mdi-email-outline" :error-messages="emailErr"
                hide-details="auto" />

              <v-select v-model="department_id" :items="departments" item-title="department_name" item-value="id"
                label="แผนกวิชา" variant="outlined" rounded="lg" color="indigo" bg-color="white"
                prepend-inner-icon="mdi-domain" :error-messages="deptErr" hide-details="auto" />


              <v-select v-model="org_group_id" :items="orgGroups" item-title="org_groups_name" item-value="id"
                label="ฝ่าย" variant="outlined" rounded="lg" color="indigo" bg-color="white"
                prepend-inner-icon="mdi-sitemap-outline" :error-messages="orgErr" hide-details="auto" />


              <v-row no-gutters class="ga-2">
                <v-col>
                  <v-text-field v-model="password" label="รหัสผ่าน" :type="showPw ? 'text' : 'password'"
                    variant="outlined" rounded="lg" color="indigo" bg-color="white"
                    prepend-inner-icon="mdi-lock-outline" :append-inner-icon="showPw ? 'mdi-eye-off' : 'mdi-eye'"
                    @click:append-inner="showPw = !showPw" :error-messages="passwordErr" hide-details="auto" />
                </v-col>
                <v-col>
                  <v-text-field v-model="confirmPassword" label="ยืนยันรหัสผ่าน" :type="showPw ? 'text' : 'password'"
                    variant="outlined" rounded="lg" color="indigo" bg-color="white"
                    prepend-inner-icon="mdi-lock-check-outline" :append-inner-icon="showPw ? 'mdi-eye-off' : 'mdi-eye'"
                    @click:append-inner="showPw = !showPw" :error-messages="confirmPasswordErr" hide-details="auto" />
                </v-col>
              </v-row>

              <v-btn :loading="loading" color="indigo-darken-2" type="submit" block size="x-large" rounded="xl"
                class="font-weight-bold shadow-sm mt-6">
                ลงชื่อสมัครสมาชิก
              </v-btn>
            </form>

            <div class="text-center mt-6">
              <p class="text-body-2 text-grey-darken-1">
                มีบัญชีอยู่แล้ว? <NuxtLink to="/" class="text-indigo-darken-2 font-weight-bold decoration-none">
                  เข้าสู่ระบบที่นี่</NuxtLink>
              </p>
            </div>
          </v-col>

        </v-row>
      </v-card>
    </v-container>
  </div>
</template>

<style scoped>
/* --- ก๊อปจากหน้า LOGIN ที่พี่ส่งมาเป๊ะๆ --- */
.auth-layout {
  height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  position: relative;
  overflow: hidden;
}

.branding-side {
  background: #1a237e;
  position: relative;
  overflow: hidden;
}

.mesh-gradient {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(at 0% 0%, #3949ab 0px, transparent 50%),
    radial-gradient(at 100% 0%, #283593 0px, transparent 50%),
    radial-gradient(at 100% 100%, #1a237e 0px, transparent 50%),
    radial-gradient(at 0% 100%, #3f51b5 0px, transparent 50%),
    radial-gradient(at 50% 50%, #303f9f 0px, transparent 50%);
  filter: blur(40px);
  animation: meshFlow 10s ease infinite alternate;
}

@keyframes meshFlow {
  0% {
    transform: scale(1) rotate(0deg);
  }

  50% {
    transform: scale(1.2) rotate(5deg);
  }

  100% {
    transform: scale(1) rotate(0deg);
  }
}

.floating-circles {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.circle {
  position: absolute;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 50%;
  animation: float 15s infinite linear;
}

.c-1 {
  width: 200px;
  height: 200px;
  top: -10%;
  left: 10%;
  animation-duration: 18s;
}

.c-2 {
  width: 150px;
  height: 150px;
  bottom: 10%;
  right: 5%;
  animation-duration: 22s;
  animation-direction: reverse;
}

.c-3 {
  width: 100px;
  height: 100px;
  top: 40%;
  left: 50%;
  animation-duration: 15s;
}

@keyframes float {
  0% {
    transform: translate(0, 0) rotate(0deg);
  }

  33% {
    transform: translate(30px, 50px) rotate(10deg);
  }

  66% {
    transform: translate(-20px, 20px) rotate(-10deg);
  }

  100% {
    transform: translate(0, 0) rotate(0deg);
  }
}

.branding-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('https://www.transparenttextures.com/patterns/cubes.png');
  opacity: 0.15;
  pointer-events: none;
}

.z-10 {
  position: relative;
  z-index: 10;
}

.blob-1,
.blob-2 {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  z-index: 0;
}

.blob-1 {
  top: -100px;
  right: -50px;
  width: 600px;
  height: 600px;
  background: rgba(63, 81, 181, 0.1);
}

.blob-2 {
  bottom: -50px;
  left: -50px;
  width: 500px;
  height: 500px;
  background: rgba(0, 188, 212, 0.1);
}

.glass-card {
  background: rgba(255, 255, 255, 0.4) !important;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.6) !important;
  animation: fadeInUp 0.8s ease-out;
}

.bg-white-opacity {
  background: rgba(255, 255, 255, 0.7);
}

.logo-box {
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3) !important;
  border: 4px solid rgba(255, 255, 255, 0.2);
  background: white;
}

.branding-dots span {
  display: inline-block;
  width: 8px;
  height: 8px;
  background: white;
  margin: 0 4px;
  border-radius: 50%;
  opacity: 0.5;
  animation: dotPulse 2s infinite;
}

.branding-dots span:nth-child(2) {
  animation-delay: 0.3s;
}

.branding-dots span:nth-child(3) {
  animation-delay: 0.6s;
}

@keyframes dotPulse {

  0%,
  100% {
    opacity: 0.3;
    transform: scale(1);
  }

  50% {
    opacity: 1;
    transform: scale(1.3);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.decoration-none {
  text-decoration: none;
}
</style>

<script setup>
definePageMeta({ layout: 'auth-login', ssr: false })
import { ref, onMounted } from 'vue'
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'

const { $api } = useNuxtApp()
const router = useRouter()
const errorMsg = ref('')
const showPw = ref(false)
const loading = ref(false)
const departments = ref([])
const orgGroups = ref([]) // ✨ เพิ่ม State สำหรับเก็บข้อมูลฝ่าย

onMounted(async () => {
  try {
    // ดึงข้อมูลแผนก
    const resDept = await $api.get('http://localhost:7000/api/users/list_departments')
    departments.value = resDept.data?.data || resDept.data

    // ดึงข้อมูลฝ่าย (Org Groups)
    const resOrg = await $api.get('http://localhost:7000/api/users/list_org_groups')
    orgGroups.value = resOrg.data?.data || resOrg.data
  } catch (e) {
    console.error('Failed to fetch initial data', e)
  }
})

const schema = yup.object({
  name_th: yup.string().required('กรุณากรอกชื่อ-นามสกุล'),
  email: yup.string().email('รูปแบบอีเมลไม่ถูกต้อง').required('กรุณากรอกอีเมล'),
  department_id: yup.number().required('กรุณาเลือกแผนก'),
  org_group_id: yup.number().required('กรุณาเลือกฝ่าย'), // ✨ เพิ่ม Validation ฝ่าย
  password: yup.string().min(6, 'รหัสผ่านอย่างน้อย 6 ตัว').required('กรุณากรอกรหัสผ่าน'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'รหัสผ่านไม่ตรงกัน')
    .required('กรุณายืนยันรหัสผ่าน')
})

const { handleSubmit } = useForm({ validationSchema: schema })
const { value: name_th, errorMessage: nameErr } = useField('name_th')
const { value: email, errorMessage: emailErr } = useField('email')
const { value: department_id, errorMessage: deptErr } = useField('department_id')
const { value: org_group_id, errorMessage: orgErr } = useField('org_group_id') // ✨ Field ฝ่าย
const { value: password, errorMessage: passwordErr } = useField('password')
const { value: confirmPassword, errorMessage: confirmPasswordErr } = useField('confirmPassword')

const onSubmit = handleSubmit(async (values) => {
  errorMsg.value = ''
  loading.value = true
  try {
    await $api.post('/api/users/create_user', {
      ...values,
      role: 'evaluatee',
      status: 'active'
    })
    router.push('/')
  } catch (e) {
    errorMsg.value = e.response?.data?.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก'
  } finally {
    loading.value = false
  }
})
</script>