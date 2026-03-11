// ~/composables/useMenu.js
import { ref, computed } from 'vue'

function normalizeRole(r) {
  const x = (r || '').toString().toLowerCase()
  if (x === 'evaluatee') return 'user'
  return ['admin', 'evaluator', 'user'].includes(x) ? x : 'user'
}

const MAP = {
  admin: [
    {
      label: 'MAIN',
      items: [
        { label: 'จัดการรอบประเมิน', to: '/list_periods', icon: 'mdi-alarm-panel' },
        { label: 'จับคู่ผู้ประเมินกับบุคลากร', to: '/assignments', icon: 'mdi-account-multiple-outline' },
        { label: 'ผู้ใช้งานทั้งหมด', to: '/list_user', icon: 'mdi-account' },
        { label: 'หมวดหมู่', to: '/list_categories', icon: 'mdi-view-grid-outline' },
        { label: 'หัวข้อการประเมิน', to: '/list_topics', icon: 'mdi-book' },
        { label: 'ตัวชี้วัด', to: '/list_indicators', icon: 'mdi-poll' }
      ]
      
    },
    {
      label: 'การประเมิน',
      items: [
        { label: 'ประเมินบุคลาการ', to: '/admin_evaluation', icon: 'mdi-view-dashboard-outline' },
      ]
      
    }
  ],

  evaluator: [
    {
      label: 'การประเมินบุคลาการ',
      items: [
        { label: 'ประเมินบุคลการ', to: '/evaluator-evaluation', icon: 'mdi-view-dashboard-outline' },
      ]
    }
  ],

  user: [
    {
      label: 'ส่งเอกสารการประเมิน',
      items: [
        { label: 'ส่งหลักฐานการประเมิน', to: '/evaluatee-upload', icon: 'mdi-tray-arrow-up' },
      ]
    }
  ]
}

// ===== ฟังก์ชันสำคัญ =====
export function useMenu() {

  const role = ref('user')

  function loadRoleFromStorage() {
    try {
      const userRaw = localStorage.getItem('auth_user')

      if (!userRaw) {
        role.value = 'user'
        return
      }

      const user = JSON.parse(userRaw)

      role.value = normalizeRole(user.role)

    } catch (err) {
      console.error('useMenu parse error:', err)
      role.value = 'user'
    }
  }

  // โหลด role ตอนเริ่มต้น (client side)
  if (process.client) {
    loadRoleFromStorage()
  }

  const menu = computed(() => {
    return MAP[role.value] || MAP.user
  })

  return {
    menu,
    role,
    reloadRole: loadRoleFromStorage
  }
}
