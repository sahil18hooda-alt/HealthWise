export type EmergencyContact = {
  name: string;
  relationship: string;
  phone: string;
};

export type MedicationInfo = {
  name: string;
  dosage: string;
};

export type EmergencyProfile = {
  name: string;
  age: number;
  bloodType: string;
  medicalConditions: string[];
  allergies: string[];
  medications: MedicationInfo[];
  emergencyContacts: EmergencyContact[];
};
