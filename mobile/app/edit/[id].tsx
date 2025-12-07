import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import PersonSelector from '../components/PersonSelector';
import { api, Person } from '../services/api';

export default function EditPersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [formData, setFormData] = useState({
    ismi: '',
    familiyasi: '',
    tugilgan_sanasi: new Date(),
    jinsi: 'erkak' as 'erkak' | 'ayol',
    vafot_sanasi: null as Date | null,
    ota_id: null as number | null,
    ona_id: null as number | null,
    turmush_ortogi_id: null as number | null,
    rasm_url: null as string | null,
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
  const [showDeathDatePicker, setShowDeathDatePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [persons, setPersons] = useState<Person[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Person selector states
  const [showFatherSelector, setShowFatherSelector] = useState(false);
  const [showMotherSelector, setShowMotherSelector] = useState(false);
  const [showSpouseSelector, setShowSpouseSelector] = useState(false);

  useEffect(() => {
    if (id) {
      loadPersonData();
      loadPersons();
    }
  }, [id]);

  const loadPersonData = async () => {
    try {
      setLoading(true);
      const person = await api.getPersonById(parseInt(id));
      if (person) {
        setFormData({
          ismi: person.ismi,
          familiyasi: person.familiyasi,
          tugilgan_sanasi: new Date(person.tugilgan_sanasi),
          jinsi: person.jinsi,
          vafot_sanasi: person.vafot_sanasi ? new Date(person.vafot_sanasi) : null,
          ota_id: person.ota_id,
          ona_id: person.ona_id,
          turmush_ortogi_id: person.turmush_ortogi_id,
          rasm_url: person.rasm_url,
        });
        if (person.rasm_url) {
          setSelectedImage(`https://octo.mixmall.uz/${person.rasm_url}`);
        }
      }
    } catch (error) {
      Alert.alert('Xato', 'Ma\'lumotlarni yuklashda xatolik yuz berdi');
      console.error('Error loading person data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPersons = async () => {
    try {
      const data = await api.getAllPersons();
      setPersons(data);
    } catch (error) {
      console.error('Error loading persons:', error);
      setPersons([]);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (showBirthDatePicker) {
      setShowBirthDatePicker(false);
      if (selectedDate) {
        handleInputChange('tugilgan_sanasi', selectedDate);
      }
    } else if (showDeathDatePicker) {
      setShowDeathDatePicker(false);
      if (selectedDate) {
        handleInputChange('vafot_sanasi', selectedDate);
      }
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        console.log('Selected image:', result.assets[0]);
        setSelectedImage(result.assets[0].uri);
        await uploadImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Xato', 'Rasm tanlashda xatolik yuz berdi');
    }
  };

  const uploadImage = async (imageUri: string) => {
    try {
      setUploadingPhoto(true);
      
      console.log('Starting upload for image:', imageUri);
      
      // Create form data
      const formData = new FormData();
      const imageFile = {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      } as any;
      
      formData.append('rasm', imageFile);
      formData.append('aza_id', id); // Add family member ID

      console.log('Uploading to:', `https://octo.mixmall.uz/api/upload.php`);
      
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(`https://octo.mixmall.uz/api/upload.php`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
        // Remove Content-Type header - let the browser set it automatically for FormData
      });

      clearTimeout(timeoutId);

      console.log('Response received:', response);

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Upload response:', data);
      
      if (data.xato) {
        throw new Error(data.xabar);
      }

      if (data.fayl_url) {
        handleInputChange('rasm_url', data.fayl_url);
        
        // Show additional info if available
        let message = 'Rasm yuklandi';
        if (data.aza_yangilash && data.aza_yangilash.yangilangan) {
          message += ' va oila a\'zosiga bog\'landi';
        }
        if (data.aza_yangilash && data.aza_yangilash.eski_rasm_ochirildi) {
          message += ' (eski rasm o\'chirildi)';
        }
        
        Alert.alert('Muvaffaqiyatli', message);
      } else {
        throw new Error('Rasm URL topilmadi');
      }
    } catch (error: any) {
      console.error('Upload error details:', error);
      
      let errorMessage = 'Rasm yuklashda xatolik yuz berdi';
      
      if (error.name === 'AbortError') {
        errorMessage = 'Vaqt tugadi. Qaytadan urinib ko\'ring';
      } else if (error.message.includes('Network request failed')) {
        errorMessage = 'Tarmoq xatoligi. Internet aloqasini tekshiring';
      } else if (error.message.includes('HTTP')) {
        errorMessage = `Server xatoligi: ${error.message}`;
      } else {
        errorMessage = error.message;
      }
      
      Alert.alert('Xato', errorMessage);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removeImage = async () => {
    try {
      if (!formData.rasm_url) {
        setSelectedImage(null);
        handleInputChange('rasm_url', null);
        return;
      }

      Alert.alert(
        'Rasmni o\'chirish',
        'Rasmni o\'chirishni xohlaysizmi?',
        [
          { text: 'Bekor qilish', style: 'cancel' },
          {
            text: 'O\'chirish',
            style: 'destructive',
            onPress: async () => {
              try {
                const response = await fetch(`https://octo.mixmall.uz/api/delete_image.php?id=${id}`, {
                  method: 'DELETE'
                });

                const data = await response.json();
                
                if (data.xato) {
                  throw new Error(data.xabar);
                }

                if (data.rasm_ochirildi) {
                  setSelectedImage(null);
                  handleInputChange('rasm_url', null);
                  Alert.alert('Muvaffaqiyatli', 'Rasm o\'chirildi');
                } else {
                  // If server deletion failed, just remove from UI
                  setSelectedImage(null);
                  handleInputChange('rasm_url', null);
                  Alert.alert('Muvaffaqiyatli', 'Rasm o\'chirildi');
                }
              } catch (error: any) {
                console.error('Delete image error:', error);
                // If server deletion failed, just remove from UI
                setSelectedImage(null);
                handleInputChange('rasm_url', null);
                Alert.alert('Muvaffaqiyatli', 'Rasm o\'chirildi');
              }
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Remove image error:', error);
      Alert.alert('Xato', 'Rasmni o\'chirishda xatolik yuz berdi');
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
    if (formData.vafot_sanasi && formData.vafot_sanasi <= formData.tugilgan_sanasi) {
      newErrors.vafot_sanasi = 'Vafot sanasi tug\'ilgan sanadan keyin bo\'lishi kerak';
    }

    // Validate father gender
    if (formData.ota_id) {
      const father = persons.find(p => p.id === formData.ota_id);
      if (father && father.jinsi !== 'erkak') {
        newErrors.ota_id = 'Ota erkak jinsli oila a\'zosi bo\'lishi kerak';
      }
      // Check if user is selecting themselves as father
      if (formData.ota_id === parseInt(id)) {
        newErrors.ota_id = 'O\'zi o\'zining otasi bo\'la olmaydi';
      }
    }

    // Validate mother gender
    if (formData.ona_id) {
      const mother = persons.find(p => p.id === formData.ona_id);
      if (mother && mother.jinsi !== 'ayol') {
        newErrors.ona_id = 'Ona ayol jinsli oila a\'zosi bo\'lishi kerak';
      }
      // Check if user is selecting themselves as mother
      if (formData.ona_id === parseInt(id)) {
        newErrors.ona_id = 'O\'zi o\'zining onasi bo\'la olmaydi';
      }
    }

    // Validate spouse gender (should be opposite)
    if (formData.turmush_ortogi_id) {
      const spouse = persons.find(p => p.id === formData.turmush_ortogi_id);
      if (spouse && spouse.jinsi === formData.jinsi) {
        newErrors.turmush_ortogi_id = 'Turmush o\'rtog\'i boshqa jinsda bo\'lishi kerak';
      }
      // Check if user is selecting themselves as spouse
      if (formData.turmush_ortogi_id === parseInt(id)) {
        newErrors.turmush_ortogi_id = 'O\'zi o\'zining turmush o\'rtog\'i bo\'la olmaydi';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      const personData = {
        ...formData,
        tugilgan_sanasi: formData.tugilgan_sanasi.toISOString().split('T')[0],
        vafot_sanasi: formData.vafot_sanasi ? formData.vafot_sanasi.toISOString().split('T')[0] : null,
      };

      await api.updatePerson(parseInt(id), personData);
      Alert.alert('Muvaffaqiyatli', 'Shaxs ma\'lumotlari yangilandi', [
        { text: 'OK', onPress: () => {
          router.back();
        }}
      ]);
    } catch (error: any) {
      // Handle API validation errors
      if (error.message.includes('Ota erkak jinsli')) {
        setErrors({ ota_id: 'Ota erkak jinsli oila a\'zosi bo\'lishi kerak' });
      } else if (error.message.includes('Ona ayol jinsli')) {
        setErrors({ ona_id: 'Ona ayol jinsli oila a\'zosi bo\'lishi kerak' });
      } else if (error.message.includes('Turmush o\'rtog\'i')) {
        setErrors({ turmush_ortogi_id: 'Turmush o\'rtog\'i boshqa jinsda bo\'lishi kerak' });
      } else if (error.message.includes('O\'zi o\'zining otasi')) {
        setErrors({ ota_id: 'O\'zi o\'zining otasi bo\'la olmaydi' });
      } else if (error.message.includes('O\'zi o\'zining onasi')) {
        setErrors({ ona_id: 'O\'zi o\'zining onasi bo\'la olmaydi' });
      } else if (error.message.includes('O\'zi o\'zining turmush')) {
        setErrors({ turmush_ortogi_id: 'O\'zi o\'zining turmush o\'rtog\'i bo\'la olmaydi' });
      } else {
      Alert.alert('Xato', 'Ma\'lumotlarni yangilashda xatolik yuz berdi');
      }
      console.error('Error updating person:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('uz-UZ');
  };

  const getPersonName = (id: number | null) => {
    if (!id) return 'Tanlanmagan';
    const person = persons.find(p => p.id === id);
    return person ? `${person.ismi} ${person.familiyasi}` : 'Topilmadi';
  };

  const handlePersonSelect = (field: 'ota_id' | 'ona_id' | 'turmush_ortogi_id', person: Person) => {
    handleInputChange(field, person.id);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Yuklanmoqda...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2C3E50" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shaxsni Tahrirlash</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Photo Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rasm</Text>
          
          <View style={styles.photoContainer}>
            {selectedImage ? (
              <View style={styles.photoWrapper}>
                <Image source={{ uri: selectedImage }} style={styles.photo} />
                <TouchableOpacity style={styles.removePhotoButton} onPress={removeImage}>
                  <Ionicons name="close-circle" size={24} color="#E74C3C" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.photoPlaceholder} onPress={pickImage}>
                <Ionicons name="camera-outline" size={40} color="#95A5A6" />
                <Text style={styles.photoPlaceholderText}>Rasm qo'shish</Text>
              </TouchableOpacity>
            )}
            
            {uploadingPhoto && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="small" color="#4A90E2" />
                <Text style={styles.uploadingText}>Yuklanmoqda...</Text>
              </View>
            )}
          </View>
        </View>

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

        {/* Dates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sanalar</Text>
          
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

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Vafot sanasi</Text>
            <TouchableOpacity
              style={[styles.dateButton, errors.vafot_sanasi && styles.inputError]}
              onPress={() => setShowDeathDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {formData.vafot_sanasi ? formatDate(formData.vafot_sanasi) : 'Tanlanmagan'}
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#4A90E2" />
            </TouchableOpacity>
            {formData.vafot_sanasi && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => handleInputChange('vafot_sanasi', null)}
              >
                <Ionicons name="close-circle" size={16} color="#E74C3C" />
              </TouchableOpacity>
            )}
            {errors.vafot_sanasi && <Text style={styles.errorText}>{errors.vafot_sanasi}</Text>}
          </View>
        </View>

        {/* Family Relations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Oilaviy Bog'lanishlar</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ota</Text>
            <TouchableOpacity
              style={[styles.selectButton, errors.ota_id && styles.inputError]}
              onPress={() => setShowFatherSelector(true)}
            >
              <Text style={styles.selectButtonText}>
                {getPersonName(formData.ota_id)}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#95A5A6" />
            </TouchableOpacity>
            {errors.ota_id && <Text style={styles.errorText}>{errors.ota_id}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ona</Text>
            <TouchableOpacity
              style={[styles.selectButton, errors.ona_id && styles.inputError]}
              onPress={() => setShowMotherSelector(true)}
            >
              <Text style={styles.selectButtonText}>
                {getPersonName(formData.ona_id)}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#95A5A6" />
            </TouchableOpacity>
            {errors.ona_id && <Text style={styles.errorText}>{errors.ona_id}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Turmush o'rtog'i</Text>
            <TouchableOpacity
              style={[styles.selectButton, errors.turmush_ortogi_id && styles.inputError]}
              onPress={() => setShowSpouseSelector(true)}
            >
              <Text style={styles.selectButtonText}>
                {getPersonName(formData.turmush_ortogi_id)}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#95A5A6" />
            </TouchableOpacity>
            {errors.turmush_ortogi_id && <Text style={styles.errorText}>{errors.turmush_ortogi_id}</Text>}
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, saving && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="save-outline" size={20} color="white" />
              <Text style={styles.submitButtonText}>Saqlash</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Date Pickers */}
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

      {showDeathDatePicker && (
        <DateTimePicker
          value={formData.vafot_sanasi || new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={formData.tugilgan_sanasi}
          maximumDate={new Date()}
        />
      )}

      {/* Person Selectors */}
      <PersonSelector
        visible={showFatherSelector}
        onClose={() => setShowFatherSelector(false)}
        onSelect={(person) => handlePersonSelect('ota_id', person)}
        title="Otani tanlang"
        excludeId={id ? parseInt(id) : undefined}
      />

      <PersonSelector
        visible={showMotherSelector}
        onClose={() => setShowMotherSelector(false)}
        onSelect={(person) => handlePersonSelect('ona_id', person)}
        title="Onani tanlang"
        excludeId={id ? parseInt(id) : undefined}
      />

      <PersonSelector
        visible={showSpouseSelector}
        onClose={() => setShowSpouseSelector(false)}
        onSelect={(person) => handlePersonSelect('turmush_ortogi_id', person)}
        title="Turmush o'rtog'ini tanlang"
        excludeId={id ? parseInt(id) : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7F8C8D',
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
  photoContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#4A90E2',
  },
  removePhotoButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#E9ECEF',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  photoPlaceholderText: {
    marginTop: 8,
    fontSize: 12,
    color: '#95A5A6',
    textAlign: 'center',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 60,
  },
  uploadingText: {
    marginTop: 8,
    fontSize: 12,
    color: '#4A90E2',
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
  clearButton: {
    position: 'absolute',
    right: 15,
    top: 12,
  },
  selectButton: {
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
  selectButtonText: {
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