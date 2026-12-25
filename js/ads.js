// AdMob reklam modülü (@capacitor-community/admob).
// - Uygulamada (Capacitor): gerçek geçiş / ödüllü reklamları.
// Tarayıcıda reklam yok, devam ödülü ücretsiz.
// Tüm kimlikler config.js -> AD_CONFIG içinde tek merkezde.

import { AD_CONFIG } from './config.js';
import { platform } from './platform.js';

const KINDS = {
  interstitial: {
    prepare: 'prepareInterstitial',
    show: 'showInterstitial',
    idKey: 'interstitialId',
    rewarded: false,
  },
  rewardedInterstitial: {
    prepare: 'prepareRewardInterstitialAd',
    show: 'showRewardInterstitialAd',
    idKey: 'rewardedInterstitialId',
    rewarded: true,
  },
  rewarded: {
    prepare: 'prepareRewardVideoAd',
    show: 'showRewardVideoAd',
    idKey: 'rewardedId',
    rewarded: true,
  },
};

class AdsManager {
  constructor() {
    this.initialized = false;
    this.ready = Object.fromEntries(Object.keys(KINDS).map((key) => [key, false]));
    this.busy = false;
    this.lastInterstitialAt = 0;
    this.lastRewardAt = 0;
    this.audio = null;
  }

  _plugin() {
    return (
      (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) ||
      (window.capacitorAdMob && window.capacitorAdMob.AdMob) ||
      (window.capacitorStripe && window.capacitorStripe.AdMob) || // eklentinin IIFE paketi bu adı kullanıyor
      null
    );
  }

  async init(audio) {
    if (this.initialized) return;
    this.initialized = true;
    this.audio = audio || null;
    this.lastInterstitialAt = performance.now(); // açılışta hemen geçiş reklamı çıkmasın
    if (!platform.isNativeApp() || !AD_CONFIG.appId) return;
    const AdMob = this._plugin();
    if (!AdMob) return;
    try {
      await AdMob.initialize({ initializeForTesting: AD_CONFIG.isTestMode });
      try {
        const info = await AdMob.requestConsentInfo();
        if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') await AdMob.showConsentForm();
      } catch (_) {
        /* izin formu gerekmiyor */
      }
      Object.keys(KINDS).forEach((k) => this._prepare(k));
    } catch (err) {
      console.warn('[ads] AdMob başlatılamadı:', err);
    }
  }

  async _prepare(kind) {
    if (!AD_CONFIG.appId || !AD_CONFIG[KINDS[kind].idKey]) return;
    const AdMob = this._plugin();
    if (!AdMob) return;
    const k = KINDS[kind];
    try {
      await AdMob[k.prepare]({ adId: AD_CONFIG[k.idKey], isTesting: AD_CONFIG.isTestMode });
      this.ready[kind] = true;
    } catch (_) {
      this.ready[kind] = false;
    }
  }

  _muteGame(on) {
    const ctx = this.audio && this.audio.ctx;
    if (!ctx) return;
    try {
      on || document.hidden ? ctx.suspend() : ctx.resume();
    } catch (_) {}
  }

  async _show(kind) {
    if (this.busy) return false;
    this.busy = true;
    this._muteGame(true);
    const k = KINDS[kind];
    let ok = false;
    try {
      if (!platform.isNativeApp()) {
        ok = k.rewarded;
      } else {
        const AdMob = this._plugin();
        if (AdMob) {
          if (!this.ready[kind]) await this._prepare(kind);
          if (this.ready[kind]) {
            const res = await AdMob[k.show]();
            ok = k.rewarded ? Boolean(res) : true;
          }
        }
      }
    } catch (_) {
      ok = false; // kapatıldı / gösterilemedi -> ödül yok
    } finally {
      this.ready[kind] = false;
      if (platform.isNativeApp()) this._prepare(kind);
      this._muteGame(false);
      this.busy = false;
    }
    if (ok && k.rewarded) this.lastRewardAt = performance.now();
    return ok;
  }

  /** Bölüm sonu geçiş reklamı (bekleme süresine uyar). Gösterildiyse true. */
  async maybeInterstitial() {
    const now = performance.now();
    if (now - this.lastInterstitialAt < AD_CONFIG.interstitialCooldown * 1000) return false;
    if (now - this.lastRewardAt < AD_CONFIG.afterRewardQuiet * 1000) return false;
    const shown = await this._show('interstitial');
    if (shown) this.lastInterstitialAt = performance.now();
    return shown;
  }

  /** Uzun ödüllü reklam. Ödül kazanıldıysa true. */
  showRewarded() {
    return this._show('rewarded');
  }
  showRewardedInterstitial() {
    return this._show('rewardedInterstitial');
  }
}

export const ads = new AdsManager();
