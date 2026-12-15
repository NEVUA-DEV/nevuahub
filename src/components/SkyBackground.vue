<template>
  <!-- Kanvas langit cerah tanpa gambar eksternal agar efek Liquid Glass tetap membiaskan nuansa langit -->
  <div
    class="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    aria-hidden="true"
    style="
      background:
        radial-gradient(900px 520px at 18% 8%, rgba(125, 198, 255, 0.42), transparent 70%),
        radial-gradient(760px 480px at 82% 14%, rgba(178, 222, 255, 0.45), transparent 70%),
        linear-gradient(180deg, #d7ecff 0%, #eaf4ff 46%, #f5f7fa 100%);
    "
  />
</template>
