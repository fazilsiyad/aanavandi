import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS } from '../constants/config';

export default function QRScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  if (!permission) return <View style={styles.center}><Text>Requesting camera...</Text></View>;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Camera access is needed to scan stop QR codes.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }) => {
    if (scanned) return;
    setScanned(true);
    // Navigate to StopDetail with the QR code
    navigation.replace('StopDetail', { qrCode: data });
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />
      {/* Overlay */}
      <View style={styles.overlay}>
        <Text style={styles.overlayTitle}>Scan QR at Bus Stop</Text>
        <Text style={styles.overlaySubtitle}>Point camera at the QR code on the stop board</Text>
        <View style={styles.frame}>
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
        </View>
        <Text style={styles.overlayHint}>QR codes are on yellow boards at every stop</Text>
        {scanned && (
          <TouchableOpacity style={styles.rescanBtn} onPress={() => setScanned(false)}>
            <Text style={styles.rescanText}>Scan Again</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const CORNER = 24;
const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#000' },
  center:         { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: COLORS.background },
  permText:       { fontSize: 16, color: COLORS.text, textAlign: 'center', marginBottom: 20 },
  permBtn:        { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  permBtnText:    { color: '#fff', fontWeight: '700', fontSize: 15 },
  overlay:        { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  overlayTitle:   { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 8, textShadowColor:'#000', textShadowRadius:4 },
  overlaySubtitle:{ color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center', marginBottom: 40 },
  overlayHint:    { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 40, textAlign: 'center' },
  frame:          { width: 220, height: 220, position: 'relative' },
  corner:         { position: 'absolute', width: CORNER, height: CORNER, borderColor: COLORS.primary, borderWidth: 3 },
  tl:             { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  tr:             { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  bl:             { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  br:             { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  rescanBtn:      { marginTop: 20, backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  rescanText:     { color: '#fff', fontWeight: '700', fontSize: 15 },
});
