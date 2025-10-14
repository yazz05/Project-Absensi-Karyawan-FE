<template>
  <div class="modal-backdrop">
    <div class="modal-box">
      <h3>Konfirmasi Check Out</h3>
      <p>Anda yakin mau checkout?</p>

      <div class="modal-actions">
        <button class="btn-cancel" @click="$emit('close')">Batal</button>
        <button class="btn-confirm" @click="$emit('confirm')">Ya, Checkout</button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Modal ini hanya memancarkan event ke parent:
// - 'close' → kalau user batal
// - 'confirm' → kalau user setuju checkout
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.modal-box {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  width: 360px;
  max-width: 90%;
  text-align: center;
  box-shadow: 0 8px 20px rgba(0,0,0,.2);
}

.modal-box h3 {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.modal-box p {
  margin-bottom: 20px;
  color: #374151;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-cancel {
  background: #e5e7eb;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.btn-confirm {
  background: #ef4444;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  color: #fff;
}
.btn-cancel:hover { background: #d1d5db; }
.btn-confirm:hover { filter: brightness(1.1); }
</style>
