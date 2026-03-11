<template>
  <div>
    <v-sheet border rounded>
      <v-data-table :headers="headers" :hide-default-footer="categories.length < 11" :items="categories">
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title>
              <v-icon color="medium-emphasis" icon="mdi-book-multiple" size="x-small" start></v-icon>
              ผู้ใช้งานทั้งหมด
            </v-toolbar-title>
            <v-btn class="me-2" prepend-icon="mdi-plus" rounded="lg" text="Add a Book" border @click="add"></v-btn>
          </v-toolbar>
        </template>

        <template v-slot:item.title="{ value }">
          <v-chip :text="value" border="thin opacity-25" prepend-icon="mdi-book" label>
            <template v-slot:prepend>
              <v-icon color="medium-emphasis"></v-icon>
            </template>
          </v-chip>
        </template>

        <template v-slot:item.actions="{ item }">
          <div class="d-flex ga-2 justify-end">
            <v-icon color="medium-emphasis" icon="mdi-pencil" size="small" @click="edit(item.id)"></v-icon>
            <v-icon color="medium-emphasis" icon="mdi-delete" size="small" @click="remove(item.id)"></v-icon>
          </div>
        </template>

        <template v-slot:no-data>
          <v-btn prepend-icon="mdi-backup-restore" rounded="lg" text="Reset data" variant="text" border @click="reset"></v-btn>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog v-model="dialog" max-width="500">
      <v-card :subtitle="`${isEditing ? 'Update' : 'Create'} your favorite book`" :title="`${isEditing ? 'Edit' : 'Add'} a Book`">
        <template v-slot:text>
          <v-row>
            <v-col cols="12"><v-text-field v-model="formModel.id" label="id" readonly></v-text-field></v-col>
            <v-col cols="12" md="6"><v-text-field v-model="formModel.email" label="email"></v-text-field></v-col>
            <v-col cols="12" md="6"><v-text-field v-model="formModel.name_th" label="ชื่อ"></v-text-field></v-col>
            <v-col cols="12" md="6"><v-text-field v-model="formModel.created_at" label="สร้าง"></v-text-field></v-col>
          </v-row>
        </template>

        <v-divider></v-divider>

        <v-card-actions class="bg-surface-light">
          <v-btn text="Cancel" variant="plain" @click="dialog = false"></v-btn>
          <v-spacer></v-spacer>
          <v-btn text="Save" @click="save"></v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, shallowRef, toRef } from 'vue'
import axios from 'axios'

function createNewRecord () {
  return { id:'', email:'', name_th:'', role:'', status:'', department_id:'', org_group_id:'', created_at:'', updated_at:'' }
}

const categories = ref([])
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const isEditing = toRef(() => !!formModel.value.id)

const headers = [
  { title:'ID', key:'id', align:'start' },
  { title:'email', key:'email' },
  { title:'password', key:'password_hash' },
  { title:'name', key:'name_th' },
  { title:'role', key:'role' },
  { title:'status', key:'status' },
  { title:'department_id', key:'department_id' },
  { title:'org_group_id', key:'org_group_id' },
  { title:'created_at', key:'created_at' },
  { title:'updated_at', key:'update_at', align:'end', sortable:false },
  { title:'Actions', key:'actions', align:'end', sortable:false },
]

async function fetchData() {
  try {
    const token = localStorage.getItem("auth_token")
    const { data } = await axios.get("http://localhost:7000/api/users/list_all",
        {
        headers: {
          Authorization: "Bearer " + token
        }
      }
    )
    
    categories.value = data.data
  } catch(e){ console.error(e) }
}

onMounted(async ()=>{ await fetchData() })

function add() {
  formModel.value = createNewRecord()
  dialog.value = true
}



// edit function ***************************
 function edit (id) {
    const found = categories.value.find(categories => categories.id === id)
    formModel.value = {
      id: found.id,
      code: found.code,
      name_th: found.name_th,
      created_at: found.created_at,
    }
    dialog.value = true
  }
   async function save () {
    if (isEditing.value) {
      const {data} =  await axios.put(`http://localhost:7000/api/user2/updateUser/${formModel.value.id}`, formModel.value)
      console.log('Response after update=', data)
    } else {
      const {data} = await axios.post('http://localhost:7000/api/user2/createUser/', formModel.value)
      console.log('Response after create=', data)
    }
    await fetchData()
    dialog.value = false
  }
async function remove(id) {
  try {
    console.log('Delete id=', id)
    const { data } = await axios.delete(`http://localhost:7000/api/user2/deleteUser/${id}`)
    console.log('Response after delete=', data)
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
  await fetchData()
};



async function reset() {
  dialog.value = false
  formModel.value = createNewRecord()
  await fetchData()
}
</script>
