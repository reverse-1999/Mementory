<script>
export default {
	onLaunch: function() {},
	onShow: function() {},
	onHide: function() {}
}
</script>

<style>
page {
	--memo-bg: #F8F9FB;
	--memo-bg-secondary: #FFFFFF;
	--memo-card-bg: #FFFFFF;
	--memo-card-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.08);
	--memo-card-radius: 32rpx;
	--memo-primary: #6366F1;
	--memo-primary-light: #EEF2FF;
	--memo-accent: #F59E0B;
	--memo-text: #1F2937;
	--memo-text-secondary: #6B7280;
	--memo-text-tertiary: #9CA3AF;
	--memo-border: #E5E7EB;
	--memo-navbar-bg: rgba(248, 249, 251, 0.85);
	--memo-search-bg: #F3F4F6;
	--memo-tabbar-bg: rgba(255, 255, 255, 0.92);
	--memo-fab-shadow: 0 8rpx 24rpx rgba(99, 102, 241, 0.35);
	--memo-divider: #F3F4F6;
	--memo-success: #10B981;
	--memo-danger: #EF4444;
	--memo-danger-bg: #FEF2F2;
	--memo-md-edit-bg: #EEF2FF;
	--memo-md-edit-text: #1F2937;
	background: var(--memo-bg);
	color: var(--memo-text);
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
	box-sizing: border-box;
}

.theme-ink {
	--memo-bg: #F5F0EB;
	--memo-bg-secondary: #FAF7F2;
	--memo-card-bg: #FEFCF8;
	--memo-card-shadow: 2rpx 4rpx 12rpx rgba(0,0,0,0.08);
	--memo-card-radius: 8rpx;
	--memo-primary: #4A4A4A;
	--memo-primary-light: #F0EDE8;
	--memo-accent: #8B4513;
	--memo-text: #2C2C2C;
	--memo-text-secondary: #6B5E53;
	--memo-text-tertiary: #A0988E;
	--memo-border: #D4C9BC;
	--memo-divider: #E8E0D5;
	--memo-navbar-bg: rgba(245,240,235,0.92);
	--memo-search-bg: #EDE8E0;
	--memo-tabbar-bg: rgba(245,240,235,0.95);
	--memo-fab-shadow: 0 6rpx 20rpx rgba(74,74,74,0.25);
	--memo-md-edit-bg: #F0EDE8;
	--memo-md-edit-text: #2C2C2C;
}

.theme-vintage {
	--memo-bg: #FDF6E3;
	--memo-bg-secondary: #FEFBF0;
	--memo-card-bg: #FFFDF5;
	--memo-card-shadow: 2rpx 4rpx 12rpx rgba(139,90,43,0.12);
	--memo-card-radius: 12rpx;
	--memo-primary: #B87333;
	--memo-primary-light: #FDF0E0;
	--memo-accent: #D4956B;
	--memo-text: #4A3728;
	--memo-text-secondary: #8B7355;
	--memo-text-tertiary: #B8A088;
	--memo-border: #E8D5B7;
	--memo-divider: #F0E5D0;
	--memo-navbar-bg: rgba(253,246,227,0.92);
	--memo-search-bg: #F5ECD7;
	--memo-tabbar-bg: rgba(253,246,227,0.95);
	--memo-fab-shadow: 0 6rpx 20rpx rgba(184,115,51,0.3);
	--memo-md-edit-bg: #FDF0E0;
	--memo-md-edit-text: #4A3728;
}

.theme-healing {
	--memo-bg: #F0F9F4;
	--memo-bg-secondary: #F8FDF9;
	--memo-card-bg: #FFFFFF;
	--memo-card-shadow: 0 2rpx 16rpx rgba(16,185,129,0.08);
	--memo-card-radius: 20rpx;
	--memo-primary: #6EE7B7;
	--memo-primary-light: #ECFDF5;
	--memo-accent: #F472B6;
	--memo-text: #064E3B;
	--memo-text-secondary: #047857;
	--memo-text-tertiary: #6EE7B7;
	--memo-border: #A7F3D0;
	--memo-divider: #D1FAE5;
	--memo-navbar-bg: rgba(240,249,244,0.88);
	--memo-search-bg: #D1FAE5;
	--memo-tabbar-bg: rgba(240,249,244,0.94);
	--memo-fab-shadow: 0 8rpx 24rpx rgba(110,231,183,0.3);
	--memo-md-edit-bg: #ECFDF5;
	--memo-md-edit-text: #064E3B;
}

.theme-lavender {
	--memo-bg: #F5F3FF;
	--memo-bg-secondary: #FAF8FF;
	--memo-card-bg: #FFFFFF;
	--memo-card-shadow: 0 2rpx 16rpx rgba(139,92,246,0.08);
	--memo-card-radius: 18rpx;
	--memo-primary: #A78BFA;
	--memo-primary-light: #F5F3FF;
	--memo-accent: #C4B5FD;
	--memo-text: #3B2F5E;
	--memo-text-secondary: #6D5C9E;
	--memo-text-tertiary: #A094C4;
	--memo-border: #DDD6FE;
	--memo-divider: #EDE9FE;
	--memo-navbar-bg: rgba(245,243,255,0.88);
	--memo-search-bg: #EDE9FE;
	--memo-tabbar-bg: rgba(245,243,255,0.94);
	--memo-fab-shadow: 0 8rpx 24rpx rgba(167,139,250,0.3);
	--memo-md-edit-bg: #EDE9FE;
	--memo-md-edit-text: #3B2F5E;
}

.theme-sunset {
	--memo-bg: #FFF7ED;
	--memo-bg-secondary: #FFFCF8;
	--memo-card-bg: #FFFFFF;
	--memo-card-shadow: 0 2rpx 16rpx rgba(249,115,22,0.08);
	--memo-card-radius: 16rpx;
	--memo-primary: #FB923C;
	--memo-primary-light: #FFF7ED;
	--memo-accent: #F97316;
	--memo-text: #431407;
	--memo-text-secondary: #9A3412;
	--memo-text-tertiary: #FDBA74;
	--memo-border: #FED7AA;
	--memo-divider: #FFEDD5;
	--memo-navbar-bg: rgba(255,247,237,0.88);
	--memo-search-bg: #FFEDD5;
	--memo-tabbar-bg: rgba(255,247,237,0.94);
	--memo-fab-shadow: 0 8rpx 24rpx rgba(251,146,60,0.3);
	--memo-md-edit-bg: #FFEDD5;
	--memo-md-edit-text: #431407;
}
</style>
