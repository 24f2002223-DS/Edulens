import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ REPLACE the IP below with your laptop's WiFi IP address
// To find it: open Command Prompt and type "ipconfig"
// Look for "IPv4 Address" under your WiFi adapter e.g. 192.168.1.5
export const BASE_URL = 'http://10.218.217.7:8000';

export async function apiCall(endpoint, method = 'GET', body = null) {
  const token = await AsyncStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Request failed');
  return data;
}
