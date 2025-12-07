import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { api } from './services/api';

export default function AddPersonScreen() {
  const [formData, setFormData] = useState({
    ismi: '',
    familiyasi: '',
    tugilgan_sanasi: new Date(),
    jinsi: 'erkak' as 'erkak' | 'ayol',
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowBirthDatePicker(false);
    if (selectedDate) {
      handleInputChange('tugilgan_sanasi', selectedDate);
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.ismi.trim()) {
      newErrors.ismi = 'Ism kiritish majburiy';
    }
    if (!formData.familiyasi.trim()) {
      newErrors.familiyasi = 'Familiya kiritish majburiy';
    }
    if (formData.tugilgan_sanasi > new Date()) {
      newErrors.tugilgan_sanasi = 'Tug\'ilgan sana kelajakda bo\'lishi mumkin emas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const personData = {
        ...formData,
        tugilgan_sanasi: formData.tugilgan_sanasi.toISOString().split('T')[0],
        vafot_sanasi: null,
        ota_id: null,
        ona_id: null,
        turmush_ortogi_id: null,
        rasm_url: null,
      };

      await api.createPerson(personData);
      Alert.alert('Muvaffaqiyatli', 'Shaxs qo\'shildi', [
        { text: 'OK', onPress: () => {
          router.back();
        }}
      ]);
    } catch (error: any) {
      // Handle API validation errors
      if (error.message.includes('Ism')) {
        setErrors({ ismi: error.message });
      } else if (error.message.includes('Familiya')) {
        setErrors({ familiyasi: error.message });
      } else if (error.message.includes('Tug\'ilgan')) {
        setErrors({ tugilgan_sanasi: error.message });
      } else {
        Alert.alert('Xato', 'Shaxs qo\'shishda xatolik yuz berdi');
      }
      console.error('Error creating person:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('uz-UZ');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2C3E50" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Yangi Shaxs</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Asosiy Ma'lumotlar</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ism *</Text>
            <TextInput
              style={[styles.input, errors.ismi && styles.inputError]}
              value={formData.ismi}
              onChangeText={(text) => handleInputChange('ismi', text)}
              placeholder="Ismni kiriting"
              placeholderTextColor="#95A5A6"
            />
            {errors.ismi && <Text style={styles.errorText}>{errors.ismi}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Familiya *</Text>
            <TextInput
              style={[styles.input, errors.familiyasi && styles.inputError]}
              value={formData.familiyasi}
              onChangeText={(text) => handleInputChange('familiyasi', text)}
              placeholder="Familiyani kiriting"
              placeholderTextColor="#95A5A6"
            />
            {errors.familiyasi && <Text style={styles.errorText}>{errors.familiyasi}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Jinsi</Text>
            <View style={styles.radioGroup}>
              <TouchableOpacity
                style={[
                  styles.radioButton,
                  formData.jinsi === 'erkak' && styles.radioButtonActive
                ]}
                onPress={() => handleInputChange('jinsi', 'erkak')}
              >
                <Ionicons 
                  name="male" 
                  size={20} 
                  color={formData.jinsi === 'erkak' ? 'white' : '#4A90E2'} 
                />
                <Text style={[
                  styles.radioText,
                  formData.jinsi === 'erkak' && styles.radioTextActive
                ]}>
                  Erkak
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.radioButton,
                  formData.jinsi === 'ayol' && styles.radioButtonActive
                ]}
                onPress={() => handleInputChange('jinsi', 'ayol')}
              >
                <Ionicons 
                  name="female" 
                  size={20} 
                  color={formData.jinsi === 'ayol' ? 'white' : '#E91E63'} 
                />
                <Text style={[
                  styles.radioText,
                  formData.jinsi === 'ayol' && styles.radioTextActive
                ]}>
                  Ayol
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Birth Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tug'ilgan Sana</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tug'ilgan sana *</Text>
            <TouchableOpacity
              style={[styles.dateButton, errors.tugilgan_sanasi && styles.inputError]}
              onPress={() => setShowBirthDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {formatDate(formData.tugilgan_sanasi)}
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#4A90E2" />
            </TouchableOpacity>
            {errors.tugilgan_sanasi && <Text style={styles.errorText}>{errors.tugilgan_sanasi}</Text>}
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="save-outline" size={20} color="white" />
              <Text style={styles.submitButtonText}>Saqlash</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Date Picker */}
      {showBirthDatePicker && (
        <DateTimePicker
          value={formData.tugilgan_sanasi}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date(1900, 0, 1)}
          maximumDate={new Date()}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#34495E',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2C3E50',
    backgroundColor: 'white',
  },
  inputError: {
    borderColor: '#E74C3C',
  },
  errorText: {
    color: '#E74C3C',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 15,
  },
  radioButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    backgroundColor: 'white',
  },
  radioButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  radioText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#2C3E50',
  },
  radioTextActive: {
    color: 'white',
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#2C3E50',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    marginBottom: 40,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#BDC3C7',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
}); 