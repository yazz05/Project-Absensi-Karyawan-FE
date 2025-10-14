<template>
  <div v-if="show" class="modal-backdrop">
    <div class="modal-content">
      <h2>Daftarkan Perangkat Baru</h2>

      <form @submit.prevent="submitForm">
        <div class="form-group">
          <label>Nama Perangkat</label>
          <input type="text" v-model="form.device_name" required />
        </div>

        <div class="form-group">
          <label>Tipe Perangkat</label>
          <select v-model="form.type">
            <option value="laptop">Laptop</option>
            <option value="phone">Phone</option>
          </select>
        </div>

        <div class="form-actions">
          <button type="button" @click="$emit('close')">Batal</button>
          <button type="submit">Simpan</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import api from "@/services/api";

export default {
  name: "DeviceRegister",
  props: {
    show: { type: Boolean, default: false }
  },
  data() {
    return {
      form: {
        label: ""  // sesuai backend
      }
    };
  },
  methods: {
    async submitForm() {
      try {
        const payload = { label: this.form.label };

        // panggil backend
        const res = await api.post("/devices", payload);

        // simpan device_id dari backend ke localStorage
        if (res.data?.device_id) {
          localStorage.setItem("device_id", res.data.device_id);
        }

        this.$emit("success", {
          id: res.data?.id,
          label: res.data?.label,
          device_id: res.data?.device_id,
          status: "perangkat aktif"
        });

        this.$emit("close");
        this.form.label = "";
      } catch (err) {
        console.error("Gagal daftar device:", err);
        alert(err.response?.data?.msg || "Gagal mendaftarkan device");
      }
    }
  }
};
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-content {
  background: white;
  border-radius: 12px;
  padding: 20px;
  width: 400px;
  max-width: 90%;
}
.form-group {
  margin-bottom: 15px;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
