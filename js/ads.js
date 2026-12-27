// Real AdMob units already registered by the owner. Reward is earned only on the SDK reward event + dismissal.
import {AD_CONFIG} from './config.js';
import {platform} from './platform.js';
const KINDS={
 interstitial:{prepare:'prepareInterstitial',show:'showInterstitial',idKey:'interstitialId',rewarded:false,prefix:'interstitialAd'},
 rewarded:{prepare:'prepareRewardVideoAd',show:'showRewardVideoAd',idKey:'rewardedId',rewarded:true,prefix:'onRewardedVideoAd'},
 rewardedInterstitial:{prepare:'prepareRewardInterstitialAd',show:'showRewardInterstitialAd',idKey:'rewardedInterstitialId',rewarded:true,prefix:'onRewardedInterstitialAd'}
};
// Exact capacitor-community/admob event names.
const EVENTS={
 interstitial:{dismiss:'interstitialAdDismissed',fail:'interstitialAdFailedToShow'},
 rewarded:{reward:'onRewardedVideoAdReward',dismiss:'onRewardedVideoAdDismissed',fail:'onRewardedVideoAdFailedToShow'},
 rewardedInterstitial:{reward:'onRewardedInterstitialAdReward',dismiss:'onRewardedInterstitialAdDismissed',fail:'onRewardedInterstitialAdFailedToShow'}
};
export class AdsManager{
 constructor(){this.initialized=false;this.consentAllowed=false;this.ready=Object.fromEntries(Object.keys(KINDS).map(k=>[k,false]));this.preparing=new Set;this.pending=null;this.busy=false;this.lastInterstitialAt=0;this.lastRewardAt=-1e9;this.audio=null;this.quarantined=false}
 _plugin(){return window.Capacitor?.Plugins?.AdMob||window.capacitorAdMob?.AdMob||null}
 _muteGame(on){this.audio?.setBackground?.(on||document.hidden)}
 async init(audio){if(this.initialized)return;this.audio=audio;this.lastInterstitialAt=performance.now();if(!platform.isNativeApp()){this.initialized=true;return}const A=this._plugin();if(!A||!AD_CONFIG.appId)return;
  try{let info=await A.requestConsentInfo();if(info?.isConsentFormAvailable&&info.status==='REQUIRED')info=await A.showConsentForm();this.consentAllowed=info?.canRequestAds===true;if(!this.consentAllowed)return;
   await A.initialize({initializeForTesting:AD_CONFIG.isTestMode});for(const [kind,e] of Object.entries(EVENTS)){if(e.reward)await A.addListener(e.reward,()=>{if(this.pending?.kind===kind)this.pending.earned=true});await A.addListener(e.dismiss,()=>{const p=this.pending;if(p?.kind===kind)this._finish(p,!KINDS[kind].rewarded||p.earned)});await A.addListener(e.fail,()=>{const p=this.pending;if(p?.kind===kind)this._finish(p,false)})}
   this.initialized=true;for(const kind of Object.keys(KINDS))this._prepare(kind)
  }catch{this.consentAllowed=false}}
 async _prepare(kind){if(!this.consentAllowed||this.quarantined||this.preparing.has(kind)||this.pending?.kind===kind)return false;const A=this._plugin(),k=KINDS[kind];if(!A||!AD_CONFIG[k.idKey])return false;this.preparing.add(kind);try{await A[k.prepare]({adId:AD_CONFIG[k.idKey],isTesting:AD_CONFIG.isTestMode});this.ready[kind]=true;return true}catch{this.ready[kind]=false;return false}finally{this.preparing.delete(kind)}}
 _finish(req,ok){if(this.pending!==req)return;clearTimeout(req.timer);this.pending=null;this.busy=false;this._muteGame(false);if(ok&&KINDS[req.kind].rewarded)this.lastRewardAt=performance.now();if(ok&&req.kind==='interstitial')this.lastInterstitialAt=performance.now();req.resolve(!!ok);this.ready[req.kind]=false;if(!this.quarantined)this._prepare(req.kind)}
 async _show(kind){const k=KINDS[kind];if(this.busy)return false;
  // Browser preview is explicitly labeled TEST by the UI. No live advertisement is claimed.
  if(!platform.isNativeApp()){if(k.rewarded){this.lastRewardAt=performance.now();return true}return false}
  if(this.quarantined||!this.consentAllowed||!this.initialized)return false;
  if(!this.ready[kind]){this._prepare(kind);return false}
  this.ready[kind]=false;this.busy=true;this._muteGame(true);
  return new Promise(resolve=>{const req=this.pending={kind,earned:false,resolve,timer:null};req.timer=setTimeout(()=>{if(this.pending===req){this.quarantined=true;Object.keys(this.ready).forEach(k=>this.ready[k]=false);this._finish(req,false)}},150000);
   try{Promise.resolve(this._plugin()[k.show]()).catch(()=>{if(this.pending===req){this.quarantined=true;this._finish(req,false)}})}catch{this.quarantined=true;this._finish(req,false)}
  });
 }
 async privacy(){if(!platform.isNativeApp())return;const a=this._plugin();if(!a)return;try{this._muteGame(true);await a.showPrivacyOptionsForm();const info=await a.requestConsentInfo();this.consentAllowed=info?.canRequestAds===true;if(!this.consentAllowed)Object.keys(this.ready).forEach(k=>this.ready[k]=false);else for(const k of Object.keys(KINDS))this._prepare(k)}finally{this._muteGame(false)}}
 maybeInterstitial(){const now=performance.now();if(now-this.lastInterstitialAt<AD_CONFIG.interstitialCooldown*1000||now-this.lastRewardAt<AD_CONFIG.afterRewardQuiet*1000)return Promise.resolve(false);return this._show('interstitial')}
 showRewarded(){return this._show('rewarded')}
 showRewardedInterstitial(){return this._show('rewardedInterstitial')}
}
export const ads=new AdsManager();
