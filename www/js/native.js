// Alles, was nur in der iPhone- oder Android-App geht. Im Browser passiert hier nichts.
const C=()=>window.Capacitor,P=()=>C()?.Plugins||{};
export const isApp=()=>!!C()?.isNativePlatform?.();
export const haptic=()=>{if(isApp())P().Haptics?.impact?.({style:"LIGHT"})?.catch?.(()=>{})};
export const onBack=fn=>{if(isApp())P().App?.addListener?.("backButton",()=>{if(!fn())P().App.minimizeApp?.()})};
export const bar=dark=>{if(isApp())P().StatusBar?.setStyle?.({style:dark?"DARK":"LIGHT"})?.catch?.(()=>{})};
