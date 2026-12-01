import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';

export function isNativeMobile() {
  return Capacitor.isNativePlatform();
}

export async function getCurrentGpsCoordinates() {
  if (Capacitor.isNativePlatform()) {
    const perm = await Geolocation.requestPermissions();
    if (perm.location === 'denied') {
      throw new Error('Location permission denied');
    }
    const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
    return {
      latitude: Number(pos.coords.latitude.toFixed(6)),
      longitude: Number(pos.coords.longitude.toFixed(6)),
    };
  }

  if (!navigator.geolocation) {
    throw new Error('Geolocation not supported in this browser');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        }),
      (err) => reject(new Error(err.message || 'Unable to read GPS coordinates')),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export async function captureFieldPhoto() {
  if (!Capacitor.isNativePlatform()) {
    return null; // Caller uses standard <input type="file"> on desktop/web
  }
  const photo = await Camera.getPhoto({
    quality: 75,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Prompt,
  });
  const ext = photo.format || 'jpg';
  return {
    filename: `field_capture_${Date.now()}.${ext}`,
    dataUrl: photo.dataUrl,
  };
}
