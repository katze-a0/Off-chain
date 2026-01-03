import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import BluetoothService from '../services/BluetoothService';
import TokenGenerator from '../services/TokenGenerator';

export default function BluetoothPaymentScreen() {
  const [devices, setDevices] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [connected, setConnected] = useState(false);
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('send'); // 'send' or 'receive'

  useEffect(() => {
    return () => {
      BluetoothService.stopScan();
      BluetoothService.disconnect();
    };
  }, []);

  // Start scanning for devices
  const startScan = async () => {
    try {
      setScanning(true);
      setDevices([]);

      await BluetoothService.scanDevices((device) => {
        setDevices((prev) => {
          if (prev.find((d) => d.id === device.id)) return prev;

          // Look for the name in all possible BLE fields
          const detectedName = device.name || device.localName || device.solicitedServiceUuids?.[0];

          const deviceInfo = {
            ...device,
            // Fallback hierarchy: Real Name -> MAC Address
            displayName: detectedName ? detectedName : `Unknown (${device.id.slice(-5)})`,
            signalStrength: getSignalStrength(device.rssi),
          };

          return [...prev, deviceInfo];
        });
      });

      // Stop scan after 10 seconds
      setTimeout(() => {
        BluetoothService.stopScan();
        setScanning(false);
      }, 10000);
    } catch (error) {
      Alert.alert('Error', error.message);
      setScanning(false);
    }
  };

  // Helper: Get device type from MAC address
  const getDeviceTypeFromMAC = (mac) => {
    const prefix = mac.substring(0, 8).toUpperCase();
    const deviceTypes = {
      '78:F0:00': 'Phone',
      '28:7D:A5': ' Phone',
      '20:17:39': ' Laptop/PC',
      'F1:BA:B9': ' Phone',
      'CF:3B:A0': 'Device',
    };

    return deviceTypes[prefix] || `📡 Device`;
  };

  // Helper: Get signal strength indicator
  const getSignalStrength = (rssi) => {
    if (rssi >= -50) return '🟢 Strong';
    if (rssi >= -70) return '🟡 Medium';
    if (rssi >= -90) return '🟠 Weak';
    return '🔴 Very Weak';
  };

  // Connect to selected device
  const connectDevice = async (deviceId) => {
    try {
      BluetoothService.stopScan();
      setScanning(false);

      await BluetoothService.connectToDevice(deviceId);
      setConnected(true);
      Alert.alert('Success', 'Connected to device!');
    } catch (error) {
      Alert.alert('Connection Failed', error.message);
    }
  };

  // Send payment token
  const sendPayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    try {
      // Create token
      const token = await TokenGenerator.createToken(
        parseFloat(amount),
        'buyer_public_key', // In real app, get from user's wallet
        'seller_public_key'  // In real app, get from seller's device
      );

      // Authorize token
      const authorizedToken = await TokenGenerator.authorizeToken(
        token,
        'buyer_private_key' // In real app, get from secure storage
      );

      // Send via Bluetooth
      await BluetoothService.sendToken(authorizedToken);

      Alert.alert('Success', `Payment of NPR ${amount} sent!`);
      setAmount('');
    } catch (error) {
      Alert.alert('Payment Failed', error.message);
    }
  };

  // Start receiving payments
  const startReceiving = async () => {
    try {
      await BluetoothService.receiveToken((token) => {
        // Validate token
        const validation = TokenGenerator.validateToken(token);

        if (validation.valid) {
          Alert.alert(
            'Payment Received!',
            `Amount: NPR ${token.amount}\nToken ID: ${token.token_id}`,
            [
              {
                text: 'Accept',
                onPress: () => {
                  // In real app, store token for later redemption
                  console.log('Token accepted:', token);
                },
              },
              { text: 'Reject', style: 'cancel' },
            ]
          );
        } else {
          Alert.alert('Invalid Token', validation.error);
        }
      });

      Alert.alert('Listening', 'Ready to receive payments');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offline Payment</Text>

      {/* Mode Selector */}
      <View style={styles.modeContainer}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'send' && styles.modeActive]}
          onPress={() => setMode('send')}
        >
          <Text style={styles.modeText}>Send Money</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'receive' && styles.modeActive]}
          onPress={() => setMode('receive')}
        >
          <Text style={styles.modeText}>Receive Money</Text>
        </TouchableOpacity>
      </View>

      {/* Connection Status */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          Status: {connected ? '🟢 Connected' : '🔴 Disconnected'}
        </Text>
      </View>

      {!connected ? (
        <>
          {/* Scan Button */}
          <TouchableOpacity
            style={styles.scanButton}
            onPress={startScan}
            disabled={scanning}
          >
            {scanning ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {devices.length > 0 ? 'Scan Again' : 'Scan for Devices'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Device List */}
          <FlatList
            data={devices}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.deviceItem}
                onPress={() => connectDevice(item.id)}
              >
                <Text style={styles.deviceName}>{item.name || 'Unknown Device'}</Text>
                <Text style={styles.deviceId}>{item.id}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {scanning ? 'Scanning...' : 'No devices found. Tap scan to start.'}
              </Text>
            }
          />
        </>
      ) : (
        <>
          {mode === 'send' ? (
            <>
              {/* Amount Input */}
              <TextInput
                style={styles.input}
                placeholder="Enter amount (NPR)"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />

              {/* Send Button */}
              <TouchableOpacity style={styles.sendButton} onPress={sendPayment}>
                <Text style={styles.buttonText}>Send Payment</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* Receive Button */}
              <TouchableOpacity style={styles.receiveButton} onPress={startReceiving}>
                <Text style={styles.buttonText}>Start Receiving</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Disconnect Button */}
          <TouchableOpacity
            style={styles.disconnectButton}
            onPress={async () => {
              await BluetoothService.disconnect();
              setConnected(false);
              setDevices([]);
            }}
          >
            <Text style={styles.buttonText}>Disconnect</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 40,
  },
  modeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  modeButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#ddd',
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeActive: {
    backgroundColor: '#4CAF50',
  },
  modeText: {
    color: '#000',
    fontWeight: 'bold',
  },
  statusContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 16,
    textAlign: 'center',
  },
  scanButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  deviceItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  deviceId: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  deviceRssi: {
    fontSize: 11,
    color: '#999',
  },
  deviceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  nearbyBadge: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    fontSize: 18,
    marginBottom: 20,
  },
  sendButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  receiveButton: {
    backgroundColor: '#FF9800',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  disconnectButton: {
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
