//import { BleManager } from "react-native-ble-plx";
//import { Platform, PermissionsAndroid } from "react-native";
//
//class BluetoothService {
//  constructor() {
//    this.manager = new BleManager();
//    this.connectedDevice = null;
//  }
//
//  // Request necessary permissions (Android)
//  async requestPermissions() {
//    if (Platform.OS === "android" && Platform.Version >= 31) {
//      const permissions = await PermissionsAndroid.requestMultiple([
//        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//      ]);
//
//      return Object.values(permissions).every(
//        (status) => status === PermissionsAndroid.RESULTS.GRANTED
//      );
//    }
//    return true;
//  }
//
//  // Start scanning for nearby devices
//  async scanDevices(onDeviceFound) {
//    const hasPermission = await this.requestPermissions();
//    if (!hasPermission) {
//      throw new Error("Bluetooth permissions not granted");
//    }
//
//    console.log("Starting scan...");
//    this.manager.startDeviceScan(null, null, (error, device) => {
//      if (error) {
//        console.error("Scan error:", error);
//        return;
//      }
//
//      if (device && device.name) {
//        console.log("Found device:", device.name);
//        onDeviceFound(device);
//      }
//    });
//  }
//
//  // Stop scanning
//  stopScan() {
//    this.manager.stopDeviceScan();
//    console.log("Scan stopped");
//  }
//
//  // Connect to a device
//  async connectToDevice(deviceId) {
//    try {
//      console.log("Connecting to device:", deviceId);
//
//      const device = await this.manager.connectToDevice(deviceId);
//      await device.discoverAllServicesAndCharacteristics();
//
//      this.connectedDevice = device;
//      console.log("Connected successfully!");
//
//      return device;
//    } catch (error) {
//      console.error("Connection error:", error);
//      throw error;
//    }
//  }
//
//  // Disconnect from device
//  async disconnect() {
//    if (this.connectedDevice) {
//      await this.connectedDevice.cancelConnection();
//      this.connectedDevice = null;
//      console.log("Disconnected");
//    }
//  }
//
//  // Send token data
//  async sendToken(token) {
//    if (!this.connectedDevice) {
//      throw new Error("No device connected");
//    }
//
//    try {
//      // Convert token to base64 string
//      const tokenString = JSON.stringify(token);
//      const base64Token = Buffer.from(tokenString).toString("base64");
//
//      // These UUIDs should match your BLE service/characteristic
//      const SERVICE_UUID = "0000FFE0-0000-1000-8000-00805F9B34FB";
//      const CHARACTERISTIC_UUID = "0000FFE1-0000-1000-8000-00805F9B34FB";
//
//      await this.connectedDevice.writeCharacteristicWithResponseForService(
//        SERVICE_UUID,
//        CHARACTERISTIC_UUID,
//        base64Token
//      );
//
//      console.log("Token sent successfully");
//      return true;
//    } catch (error) {
//      console.error("Send error:", error);
//      throw error;
//    }
//  }
//
//  // Receive token data
//  async receiveToken(onTokenReceived) {
//    if (!this.connectedDevice) {
//      throw new Error("No device connected");
//    }
//
//    const SERVICE_UUID = "0000FFE0-0000-1000-8000-00805F9B34FB";
//    const CHARACTERISTIC_UUID = "0000FFE1-0000-1000-8000-00805F9B34FB";
//
//    try {
//      this.connectedDevice.monitorCharacteristicForService(
//        SERVICE_UUID,
//        CHARACTERISTIC_UUID,
//        (error, characteristic) => {
//          if (error) {
//            console.error("Receive error:", error);
//            return;
//          }
//
//          if (characteristic?.value) {
//            // Decode base64 to token object
//            const tokenString = Buffer.from(
//              characteristic.value,
//              "base64"
//            ).toString();
//            const token = JSON.parse(tokenString);
//
//            console.log("Token received:", token);
//            onTokenReceived(token);
//          }
//        }
//      );
//    } catch (error) {
//      console.error("Monitor error:", error);
//      throw error;
//    }
//  }
//
//  // Cleanup
//  destroy() {
//    this.manager.destroy();
//  }
//}
//
//export default new BluetoothService();


import { BleManager } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';

class BluetoothService {
  constructor() {
    this.manager = new BleManager();
    this.connectedDevice = null;
  }

  // Request necessary permissions (Android)
  async requestPermissions() {
    if (Platform.OS === 'android' && Platform.Version >= 31) {
      const permissions = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);

      return Object.values(permissions).every(
        status => status === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  }

  // Start scanning for nearby devices
  async scanDevices(onDeviceFound) {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Bluetooth permissions not granted');
    }



    // Scan for ALL devices, including ones without names
    this.manager.startDeviceScan(
      null, // UUIDs - null means scan for all
      {
        allowDuplicates: false,
        scanMode: 2 // Low latency mode (Android)
      },
      (error, device) => {
        if (error) {
          console.error('Scan error:', error);
          return;
        }

        if (device) {
   console.log('--- Device Found ---');
     console.log('ID:', device.id);
     console.log('Name field:', device.name);
     console.log('LocalName field:', device.localName);
     console.log('RSSI:', device.rssi);
          onDeviceFound(device);
        }
      }
    );
  }

  // Stop scanning
  stopScan() {
    this.manager.stopDeviceScan();
    console.log('Scan stopped');
  }

  // Connect to a device
  async connectToDevice(deviceId) {
    try {
      console.log('Connecting to device:', deviceId);

      const device = await this.manager.connectToDevice(deviceId);
      await device.discoverAllServicesAndCharacteristics();

      this.connectedDevice = device;
      console.log('Connected successfully!');

      return device;
    } catch (error) {
      console.error('Connection error:', error);
      throw error;
    }
  }

  // Disconnect from device
  async disconnect() {
    if (this.connectedDevice) {
      await this.connectedDevice.cancelConnection();
      this.connectedDevice = null;
      console.log('Disconnected');
    }
  }

//  // Send token data
//  async sendToken(token) {
//    if (!this.connectedDevice) {
//      throw new Error('No device connected');
//    }
//
//    try {
//      // Convert token to base64 string
//      const tokenString = JSON.stringify(token);
//      const base64Token = btoa(tokenString); // Use btoa for base64 encoding
//
//      console.log('Sending token:', tokenString);
//
//      // Try to find available services
//      const services = await this.connectedDevice.services();
//      console.log('Available services:', services);
//
//      // Use the first available writable characteristic
//      // These are common UUIDs that nRF Connect uses
//      const possibleServiceUUIDs = [
//        '0000FFE0-0000-1000-8000-00805F9B34FB', // HM-10 module
//        '6E400001-B5A3-F393-E0A9-E50E24DCCA9E', // Nordic UART Service
//        '00001800-0000-1000-8000-00805F9B34FB', // Generic Access
//        '00001801-0000-1000-8000-00805F9B34FB', // Generic Attribute
//      ];
//
//      const possibleCharUUIDs = [
//        '0000FFE1-0000-1000-8000-00805F9B34FB', // HM-10 characteristic
//        '6E400002-B5A3-F393-E0A9-E50E24DCCA9E', // Nordic UART TX
//        '6E400003-B5A3-F393-E0A9-E50E24DCCA9E', // Nordic UART RX
//      ];
//
//      // Try each combination
//      for (const serviceUUID of possibleServiceUUIDs) {
//        for (const charUUID of possibleCharUUIDs) {
//          try {
//            await this.connectedDevice.writeCharacteristicWithResponseForService(
//              serviceUUID,
//              charUUID,
//              base64Token
//            );
//            console.log('Token sent successfully via', serviceUUID, charUUID);
//            return true;
//          } catch (e) {
//            console.log('Failed with', serviceUUID, charUUID);
//            continue;
//          }
//        }
//      }
//
//      throw new Error('Could not find writable characteristic');
//    } catch (error) {
//      console.error('Send error:', error);
//      throw error;
//    }
//  }

async sendToken(token) {
  if (!this.connectedDevice) {
    throw new Error('No device connected');
  }

  try {
    const tokenString = JSON.stringify(token);
    const base64Token = btoa(tokenString);

    // Matches the exact IDs we set in nRF Connect
    const SERVICE_UUID = '0000FFE0-0000-1000-8000-00805F9B34FB';
    const CHARACTERISTIC_UUID = '0000FFE1-0000-1000-8000-00805F9B34FB';

    // Crucial: Discover services before trying to write
    await this.connectedDevice.discoverAllServicesAndCharacteristics();

    await this.connectedDevice.writeCharacteristicWithResponseForService(
      SERVICE_UUID,
      CHARACTERISTIC_UUID,
      base64Token
    );

    console.log('Payment of 100 sent successfully!');
    return true;
  } catch (error) {
    console.error('Detailed Send Error:', error);
    throw new Error('Could not find the payment mailbox on the other phone.');
  }
}

  // Receive token data
  async receiveToken(onTokenReceived) {
    if (!this.connectedDevice) {
      throw new Error('No device connected');
    }

    const SERVICE_UUID = '0000FFE0-0000-1000-8000-00805F9B34FB';
    const CHARACTERISTIC_UUID = '0000FFE1-0000-1000-8000-00805F9B34FB';

    try {
      this.connectedDevice.monitorCharacteristicForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        (error, characteristic) => {
          if (error) {
            console.error('Receive error:', error);
            return;
          }

          if (characteristic?.value) {
            // Decode base64 to token object
            const tokenString = Buffer.from(characteristic.value, 'base64').toString();
            const token = JSON.parse(tokenString);

            console.log('Token received:', token);
            onTokenReceived(token);
          }
        }
      );
    } catch (error) {
      console.error('Monitor error:', error);
      throw error;
    }
  }

  // Cleanup
  destroy() {
    this.manager.destroy();
  }
}

export default new BluetoothService();