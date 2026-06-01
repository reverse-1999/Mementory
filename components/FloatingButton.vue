<template>
  <view class="fab" @click="$emit('click')">
    <text class="fab__icon">+</text>
  </view>
</template>

<script>
export default {
  name: 'FloatingButton',
  emits: ['click']
}
</script>

<style scoped>
.fab {
  position: fixed;
  right: 36rpx;
  bottom: 140rpx;
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  background: var(--memo-primary);
  box-shadow: var(--memo-fab-shadow);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fab:active {
  transform: scale(0.9);
}

.fab__icon {
  font-size: 52rpx;
  color: #fff;
  font-weight: 300;
  line-height: 1;
  margin-top: -2rpx;
}
</style>
