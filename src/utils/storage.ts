export const STORAGE_KEYS = {
  MEDICINES: 'med_flow_medicines',
  PATIENT_HISTORY: 'med_flow_patient_history',
  DISEASE_ALERTS: 'med_flow_disease_alerts',
  HOSPITALS: 'med_flow_hospitals',
  INSURANCE: 'med_flow_insurance',
  DIET_PLAN: 'med_flow_diet_plan',
  SETTINGS: 'med_flow_settings',
  GEMINI_KEY: 'med_flow_gemini_key',
  CHAT_HISTORY: 'med_flow_chat_history',
  PRESCRIPTIONS: 'med_flow_prescriptions',
};

export const getStorageItem = <T>(key: string): T | null => {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : null;
};

export const setStorageItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const removeStorageItem = (key: string): void => {
  localStorage.removeItem(key);
};

export const exportData = (): string => {
  const data: Record<string, any> = {};
  
  Object.values(STORAGE_KEYS).forEach(key => {
    const value = localStorage.getItem(key);
    if (value) {
      data[key] = JSON.parse(value);
    }
  });
  
  // Add users data
  const users = localStorage.getItem('med_flow_users');
  if (users) {
    data['med_flow_users'] = JSON.parse(users);
  }
  
  return JSON.stringify(data, null, 2);
};

export const importData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    
    Object.entries(data).forEach(([key, value]) => {
      localStorage.setItem(key, JSON.stringify(value));
    });
    
    return true;
  } catch (error) {
    console.error('Import failed:', error);
    return false;
  }
};