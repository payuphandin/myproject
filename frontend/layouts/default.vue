<script setup>
import { ref, onMounted } from 'vue'
import { useMenu } from '~/composables/useMenu'

const role = ref('user') // ควรดึงจาก store หรือ cookie
const { menu } = useMenu(role)
const drawer = ref(true)
const router = useRouter()

const userName = ref('')

// ตรวจสอบ Role จาก localStorage (ถ้ามี)
onMounted(() => {
  const user = JSON.parse(localStorage.getItem('auth_user') || '{}')
  if (user.role) role.value = user.role

  // ดึงชื่อมาแสดง (ถ้าในฐานข้อมูลใช้ชื่ออื่น เช่น name ให้เปลี่ยน user.name_th เป็นชื่อนั้น)
  userName.value = user.name_th || user.name
})
// ----------------

async function logout() {
  const ok = window.confirm('คุณต้องการออกจากระบบใช่หรือไม่?')
  if (!ok) return

  localStorage.clear()
  sessionStorage.clear()

  alert('ออกจากระบบเรียบร้อยแล้ว')
  await router.push('/login')
}
</script>

<template>
  <v-app class="main-layout-wrapper">
    <div class="layout-blobs">
      <div class="l-blob-1"></div>
      <div class="l-blob-2"></div>
    </div>

    <v-app-bar class="glass-header px-4" flat height="70">
      <v-app-bar-nav-icon @click="drawer = !drawer" />

      <div class="d-flex align-center">
        <v-avatar size="45" class="ml-2 shadow-sm border" color="white">
          <v-img src="/images/ctcda.png" alt="โลโก้ระบบ" />
        </v-avatar>

        <v-toolbar-title class="ml-3 px-0 font-weight-black text-indigo-darken-4 text-uppercase" style="width: auto;">
          ระบบประเมินบุคลากร
        </v-toolbar-title>
      </div>

      <v-spacer />

      <v-menu min-width="200px" rounded="xl" transition="slide-y-transition">
        <template v-slot:activator="{ props }">
          <v-btn v-bind="props" class="px-2 px-md-4" rounded="xl" variant="flat" color="indigo-lighten-5">
            <v-avatar size="32" color="indigo-darken-4" class="mr-0 mr-md-2 shadow-sm">
              <v-icon size="20" color="white">mdi-account</v-icon>
            </v-avatar>
            <span class="text-indigo-darken-4 font-weight-bold d-none d-md-block">
              {{ userName || 'ผู้ใช้งาน' }}
            </span>
            <v-icon end icon="mdi-chevron-down" size="small" color="indigo-darken-2" class="d-none d-md-block" />
          </v-btn>
        </template>

        <v-card border class="mt-2 glass-card shadow-xl overflow-hidden">
          <v-list density="comfortable" bg-color="transparent" class="pa-2">
            <v-list-item prepend-icon="mdi-account-details-outline" title="ข้อมูลส่วนตัว" to="/my-profile" rounded="lg"
              class="mb-1" />
            <v-list-item prepend-icon="mdi-shield-key-outline" title="เปลี่ยนรหัสผ่าน" to="/change-password"
              rounded="lg" />
            <v-divider class="my-2 border-opacity-25" />

          </v-list>
        </v-card>
      </v-menu>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" width="280" class="glass-sidebar" border="0" elevation="0">
      <div class="pa-6 text-center">
        <v-avatar size="70" color="white" class="shadow-glass mb-3">
          <v-icon size="40" color="indigo-darken-4">mdi-shield-check-outline</v-icon>
        </v-avatar>
        <div class="text-subtitle-1 font-weight-black text-indigo-darken-4">VEC Skills System</div>
        <v-chip size="x-small" color="indigo-darken-4" class="mt-1 font-weight-bold uppercase">{{ role }}</v-chip>
      </div>

      <v-list density="comfortable" nav class="px-4">
        <template v-for="(section, i) in menu" :key="i">
          <v-list-subheader class="text-indigo-lighten-1 font-weight-black text-uppercase custom-subheader">
            {{ section.label }}
          </v-list-subheader>

          <v-list-item v-for="(it, j) in section.items" :key="j" :to="it.to" :prepend-icon="it.icon" :title="it.label"
            rounded="xl" class="mb-1 menu-item" active-class="active-menu-item" />
          <v-divider class="my-4 border-opacity-25" color="indigo-lighten-1" />
        </template>
      </v-list>

      <template v-slot:append>
        <div class="pa-6">
          <v-btn block color="error" variant="flat" rounded="xl" prepend-icon="mdi-logout-variant"
            class="font-weight-bold logout-btn" @click="logout">
            ออกจากระบบ
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-main class="main-content">
      <v-container fluid class="pa-6 pa-md-10">
        <slot />
      </v-container>

      <v-footer app color="transparent" class="text-caption justify-center text-indigo-lighten-1 font-weight-medium">
        © 2026 VEC Skills — Excellence in Evaluation
      </v-footer>
    </v-main>
  </v-app>
</template>

<style scoped>
/* พื้นหลังและหมอกครอบคลุมทั้ง Layout */
.main-layout-wrapper {
  background: radial-gradient(circle at top left, #f8fafc 0%, #e0e7ff 40%, #dbeafe 100%) !important;
}

.layout-blobs {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.l-blob-1 {
  position: absolute;
  top: -10%;
  right: -5%;
  width: 500px;
  height: 500px;
  background: rgba(165, 180, 252, 0.3);
  filter: blur(100px);
  border-radius: 50%;
}

.l-blob-2 {
  position: absolute;
  bottom: -5%;
  left: -5%;
  width: 400px;
  height: 400px;
  background: rgba(165, 243, 252, 0.3);
  filter: blur(80px);
  border-radius: 50%;
}

/* Glass Effects */
.glass-header {
  background: rgba(255, 255, 255, 0.4) !important;
  backdrop-filter: blur(20px) saturate(160%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.5) !important;
}

.glass-sidebar {
  background: rgba(255, 255, 255, 0.3) !important;
  backdrop-filter: blur(25px) saturate(160%);
  border-right: 1px solid rgba(255, 255, 255, 0.5) !important;
}

/* Menu Styles */
.custom-subheader {
  font-size: 0.7rem !important;
  letter-spacing: 1.5px !important;
  padding-left: 16px !important;
}

.menu-item {
  color: #283593 !important;
  font-weight: 500 !important;
  transition: all 0.3s ease;
}

.active-menu-item {
  background: linear-gradient(135deg, #1a237e 0%, #3949ab 100%) !important;
  color: white !important;
  box-shadow: 0 8px 15px rgba(26, 35, 126, 0.2) !important;
}

/* Shadow & UI Elements */
.shadow-glass {
  box-shadow: 0 10px 30px rgba(31, 38, 135, 0.1) !important;
  border: 2px solid rgba(255, 255, 255, 0.8);
}

.logout-btn {
  box-shadow: 0 4px 15px rgba(244, 67, 54, 0.2) !important;
}

.main-content {
  position: relative;
  z-index: 1;
}

/* Scrollbar สวยๆ */
:deep(.v-navigation-drawer__content::-webkit-scrollbar) {
  width: 5px;
}

:deep(.v-navigation-drawer__content::-webkit-scrollbar-thumb) {
  background: rgba(26, 35, 126, 0.1);
  border-radius: 10px;
}
</style>