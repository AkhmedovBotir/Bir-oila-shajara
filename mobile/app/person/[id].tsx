import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { api, Person } from '../services/api';

export default function PersonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  const [familyMembers, setFamilyMembers] = useState<Person[]>([]);
  const [showFullScreenImage, setShowFullScreenImage] = useState(false);

  useEffect(() => {
    if (id) {
      loadPersonDetails();
      loadFamilyMembers();
    }
  }, [id]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (id) {
        // Force refresh with a small delay to ensure fresh data
        setTimeout(() => {
          loadPersonDetails();
          loadFamilyMembers();
        }, 100);
      }
    }, [id])
  );

  const loadPersonDetails = async () => {
    try {
      setLoading(true);
      // Clear existing data first
      setPerson(null);
      
      const data = await api.getPersonById(parseInt(id));
      if (data) {
        setPerson(data);
      } else {
        Alert.alert('Xato', 'Shaxs topilmadi', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (error) {
      Alert.alert('Xato', 'Ma\'lumotlarni yuklashda xatolik yuz berdi');
      console.error('Error loading person details:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFamilyMembers = async () => {
    try {
      // Clear existing data first
      setFamilyMembers([]);
      
      const data = await api.getAllPersons();
      setFamilyMembers(data);
    } catch (error) {
      console.error('Error loading family members:', error);
    }
  };

  const handleDelete = () => {
    if (!person) return;

    Alert.alert(
      'O\'chirish',
      `${person.ismi} ${person.familiyasi} ni o\'chirishni xohlaysizmi?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        {
          text: 'O\'chirish',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deletePerson(person.id);
              Alert.alert('Muvaffaqiyatli', 'Shaxs o\'chirildi', [
                { text: 'OK', onPress: () => router.back() }
              ]);
            } catch (error) {
              Alert.alert('Xato', 'O\'chirishda xatolik yuz berdi');
            }
          },
        },
      ]
    );
  };

  const getFamilyMember = (memberId: number | null) => {
    if (!memberId) return null;
    return familyMembers.find(member => member.id === memberId) || null;
  };

  const getStatusText = (vafot_sanasi: string | null) => {
    if (vafot_sanasi) return 'Vafot etgan';
    return 'Tirik';
  };

  const getStatusColor = (vafot_sanasi: string | null) => {
    if (vafot_sanasi) return '#E74C3C';
    return '#27AE60';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uz-UZ');
  };

  const calculateAge = (birthDate: string, deathDate?: string | null) => {
    const birth = new Date(birthDate);
    const end = deathDate ? new Date(deathDate) : new Date();
    const age = end.getFullYear() - birth.getFullYear();
    const monthDiff = end.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && end.getDate() < birth.getDate())) {
      return age - 1;
    }
    return age;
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

  if (!person) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="person-outline" size={64} color="#BDC3C7" />
          <Text style={styles.errorText}>Shaxs topilmadi</Text>
        </View>
      </SafeAreaView>
    );
  }

  const father = getFamilyMember(person.ota_id);
  const mother = getFamilyMember(person.ona_id);
  const spouse = getFamilyMember(person.turmush_ortogi_id);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2C3E50" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shaxs Ma'lumotlari</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push(`/edit/${person.id}`)}
          >
            <Ionicons name="create-outline" size={20} color="#4A90E2" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={20} color="#E74C3C" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Person Avatar and Basic Info */}
        <View style={styles.profileSection}>
          {person.rasm_url ? (
            <TouchableOpacity onPress={() => setShowFullScreenImage(true)}>
              <Image 
                source={{ uri: `https://octo.mixmall.uz/${person.rasm_url}` }} 
                style={styles.avatar}
              />
            </TouchableOpacity>
          ) : (
            <View style={[styles.avatar, { backgroundColor: person.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
              <Text style={styles.avatarText}>
                {person.ismi.charAt(0)}{person.familiyasi.charAt(0)}
              </Text>
            </View>
          )}
          
          <Text style={styles.personName}>
            {person.ismi} {person.familiyasi}
          </Text>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(person.vafot_sanasi) }]}>
              <Text style={styles.statusText}>{getStatusText(person.vafot_sanasi)}</Text>
            </View>
            <View style={[styles.genderBadge, { backgroundColor: person.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
              <Ionicons 
                name={person.jinsi === 'erkak' ? 'male' : 'female'} 
                size={16} 
                color="white" 
              />
            </View>
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shaxsiy Ma'lumotlar</Text>
          
          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="calendar-outline" size={20} color="#95A5A6" />
              <Text style={styles.labelText}>Tug'ilgan sana</Text>
            </View>
            <Text style={styles.infoValue}>{formatDate(person.tugilgan_sanasi)}</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="time-outline" size={20} color="#95A5A6" />
              <Text style={styles.labelText}>Yoshi</Text>
            </View>
            <Text style={styles.infoValue}>
              {calculateAge(person.tugilgan_sanasi, person.vafot_sanasi)} yosh
            </Text>
          </View>

          {person.vafot_sanasi && (
            <View style={styles.infoRow}>
              <View style={styles.infoLabel}>
                <Ionicons name="close-circle-outline" size={20} color="#E74C3C" />
                <Text style={styles.labelText}>Vafot sanasi</Text>
              </View>
              <Text style={styles.infoValue}>{formatDate(person.vafot_sanasi)}</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="time-outline" size={20} color="#95A5A6" />
              <Text style={styles.labelText}>Qo'shilgan sana</Text>
            </View>
            <Text style={styles.infoValue}>
              {new Date(person.yaratilgan_sana).toLocaleDateString('uz-UZ')}
            </Text>
          </View>
        </View>

        {/* Family Relations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Oilaviy Bog'lanishlar</Text>
          
          {father && (
            <TouchableOpacity
              style={styles.familyMemberCard}
              onPress={() => router.push(`/person/${father.id}`)}
            >
              <View style={styles.familyMemberInfo}>
                <View style={[styles.familyAvatar, { backgroundColor: '#4A90E2' }]}>
                  <Ionicons name="male" size={20} color="white" />
                </View>
                <View style={styles.familyMemberDetails}>
                  <Text style={styles.familyMemberName}>
                    {father.ismi} {father.familiyasi}
                  </Text>
                  <Text style={styles.familyMemberRelation}>Ota</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#95A5A6" />
            </TouchableOpacity>
          )}

          {mother && (
            <TouchableOpacity
              style={styles.familyMemberCard}
              onPress={() => router.push(`/person/${mother.id}`)}
            >
              <View style={styles.familyMemberInfo}>
                <View style={[styles.familyAvatar, { backgroundColor: '#E91E63' }]}>
                  <Ionicons name="female" size={20} color="white" />
                </View>
                <View style={styles.familyMemberDetails}>
                  <Text style={styles.familyMemberName}>
                    {mother.ismi} {mother.familiyasi}
                  </Text>
                  <Text style={styles.familyMemberRelation}>Ona</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#95A5A6" />
            </TouchableOpacity>
          )}

          {spouse && (
            <TouchableOpacity
              style={styles.familyMemberCard}
              onPress={() => router.push(`/person/${spouse.id}`)}
            >
              <View style={styles.familyMemberInfo}>
                <View style={[styles.familyAvatar, { backgroundColor: spouse.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
                  <Ionicons name={spouse.jinsi === 'erkak' ? 'male' : 'female'} size={20} color="white" />
                </View>
                <View style={styles.familyMemberDetails}>
                  <Text style={styles.familyMemberName}>
                    {spouse.ismi} {spouse.familiyasi}
                  </Text>
                  <Text style={styles.familyMemberRelation}>Turmush o'rtog'i</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#95A5A6" />
            </TouchableOpacity>
          )}

          {!father && !mother && !spouse && (
            <View style={styles.emptyFamily}>
              <Ionicons name="people-outline" size={48} color="#BDC3C7" />
              <Text style={styles.emptyFamilyText}>Oilaviy bog'lanishlar yo'q</Text>
            </View>
          )}
        </View>

        {/* Children */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Farzandlar</Text>
          
          {(() => {
            const children = familyMembers.filter(member => 
              member.ota_id === person.id || member.ona_id === person.id
            );
            
            if (children.length === 0) {
              return (
                <View style={styles.emptyFamily}>
                  <Ionicons name="people-outline" size={48} color="#BDC3C7" />
                  <Text style={styles.emptyFamilyText}>Farzandlar yo'q</Text>
                </View>
              );
            }

            return children.map(child => (
              <TouchableOpacity
                key={child.id}
                style={styles.familyMemberCard}
                onPress={() => router.push(`/person/${child.id}`)}
              >
                <View style={styles.familyMemberInfo}>
                  <View style={[styles.familyAvatar, { backgroundColor: child.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
                    <Text style={styles.familyAvatarText}>
                      {child.ismi.charAt(0)}{child.familiyasi.charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.familyMemberDetails}>
                    <Text style={styles.familyMemberName}>
                      {child.ismi} {child.familiyasi}
                    </Text>
                    <Text style={styles.familyMemberRelation}>
                      {child.ota_id === person.id ? 'Ota' : 'Ona'} - {calculateAge(child.tugilgan_sanasi)} yosh
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#95A5A6" />
              </TouchableOpacity>
            ));
          })()}
        </View>
      </ScrollView>

      {/* Full Screen Image Modal */}
      <Modal
        visible={showFullScreenImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFullScreenImage(false)}
      >
        <View style={styles.fullScreenContainer}>
          <StatusBar barStyle="light-content" backgroundColor="#000000" />
          
          {/* Header */}
          <View style={styles.fullScreenHeader}>
            <TouchableOpacity
              style={styles.fullScreenCloseButton}
              onPress={() => setShowFullScreenImage(false)}
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.fullScreenTitle}>
              {person.ismi} {person.familiyasi}
            </Text>
            <View style={styles.fullScreenPlaceholder} />
          </View>

          {/* Image */}
          <View style={styles.fullScreenImageContainer}>
            <Image
              source={{ uri: `https://octo.mixmall.uz/${person.rasm_url}` }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          </View>
        </View>
      </Modal>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
  },
  avatarText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  personName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 12,
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  genderBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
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
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  labelText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#34495E',
  },
  infoValue: {
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '500',
  },
  familyMemberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  familyMemberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  familyAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  familyAvatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  familyMemberDetails: {
    flex: 1,
  },
  familyMemberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 2,
  },
  familyMemberRelation: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  emptyFamily: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyFamilyText: {
    marginTop: 12,
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  fullScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  fullScreenCloseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  fullScreenPlaceholder: {
    width: 44,
  },
  fullScreenImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
  },
}); 